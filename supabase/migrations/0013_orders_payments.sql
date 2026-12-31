-- Orders are created and marked paid only by these functions. Prices, fees and stock come from the database.

-- The delivery and returns settings that applied when the order was placed.
alter table public.orders add column terms jsonb not null default '{}';

create or replace function public.release_reservations(p_order uuid default null) returns void
language plpgsql security definer set search_path = '' as $$
declare r record;
begin
  -- One order's holds, or every expired hold when no order is given.
  for r in select id, variant_id, quantity from public.inventory_reservations
    where released_at is null and case when p_order is null then expires_at < now() else order_id = p_order end for update loop
    update public.inventory set reserved = greatest(reserved - r.quantity, 0) where variant_id = r.variant_id;
    update public.inventory_reservations set released_at = now() where id = r.id;
  end loop;
end $$;

create or replace function public.place_order(p jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_user uuid := auth.uid();
  v_method text := p->>'method';
  v_address jsonb := coalesce(p->'address', '{}');
  v_ref text := 'BY-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 12));
  v_email text; v_order uuid; v_pickup uuid; v_subtotal bigint := 0; v_fee bigint := 0; v_held int;
  l record; v record; z public.delivery_zones;
begin
  select email into v_email from public.profiles where id = v_user and status = 'active';
  if v_email is null then raise exception 'sign in to place an order'; end if;
  if v_method not in ('delivery', 'pickup') then raise exception 'choose delivery or pickup'; end if;
  -- Stops one account from holding all the stock with orders it never pays for.
  if (select count(*) from public.orders where user_id = v_user and status = 'awaiting_payment' and created_at > now() - interval '1 hour') >= 5 then
    raise exception 'you have several unpaid orders, please try again in an hour';
  end if;
  if jsonb_array_length(coalesce(p->'items', '[]')) not between 1 and 50 then raise exception 'your cart is empty'; end if;
  perform public.release_reservations();

  create temp table if not exists order_lines (variant_id uuid, quantity int) on commit drop;
  truncate order_lines;
  insert into order_lines select (e->>'variant_id')::uuid, sum((e->>'quantity')::int) from jsonb_array_elements(p->'items') e group by 1;
  if exists (select 1 from order_lines where quantity not between 1 and 99) then raise exception 'check the quantities in your cart'; end if;

  -- Locked in a fixed order so two buyers cannot deadlock or both take the last unit.
  for l in select * from order_lines order by variant_id loop
    select pv.*, pr.title into v from public.product_variants pv join public.products pr on pr.id = pv.product_id
      where pv.id = l.variant_id and pv.is_active and pr.status = 'published' and pv.availability in ('in_stock', 'preorder') for update of pv;
    if not found then raise exception 'an item in your cart is no longer available'; end if;
    if v_method = 'pickup' and not v.pickup_available then raise exception '% cannot be picked up', v.title; end if;
    if v.availability = 'in_stock' then
      perform 1 from public.inventory where variant_id = l.variant_id and on_hand - reserved >= l.quantity for update;
      if not found then raise exception 'there is not enough stock of %', v.title; end if;
    elsif v.preorder_limit is not null then
      select coalesce(sum(i.quantity), 0) into v_held from public.order_items i join public.orders o on o.id = i.order_id
        where i.variant_id = l.variant_id and i.is_preorder and o.status = 'awaiting_payment' and o.created_at > now() - interval '30 minutes';
      if v.preorder_count + v_held + l.quantity > v.preorder_limit then raise exception 'the preorder limit for % has been reached', v.title; end if;
    end if;
    v_subtotal := v_subtotal + v.price_minor * l.quantity;
  end loop;

  if v_method = 'delivery' then
    select * into z from public.delivery_zones where id = (p->>'zone_id')::uuid and is_active and lower(region) = lower(v_address->>'region');
    if not found then raise exception 'choose a delivery area for your region'; end if;
    v_fee := case when z.free_over_minor is not null and v_subtotal >= z.free_over_minor then 0 else z.fee_minor end;
  else
    select id into v_pickup from public.pickup_locations where id = (p->>'pickup_id')::uuid and is_active;
    if v_pickup is null then raise exception 'choose a pickup point'; end if;
  end if;
  if v_subtotal + v_fee <= 0 then raise exception 'this order has nothing to pay'; end if;

  insert into public.orders (reference, user_id, subtotal_minor, delivery_minor, total_minor, contact_name, contact_phone, contact_email, fulfilment_method, address, pickup_location_id, terms)
  values (v_ref, v_user, v_subtotal, v_fee, v_subtotal + v_fee, p->>'name', p->>'phone', v_email, v_method, v_address, v_pickup,
    coalesce((select jsonb_object_agg(key, value) from public.platform_settings where is_public and key in ('delivery', 'policy')), '{}'))
  returning id into v_order;

  for l in select * from order_lines order by variant_id loop
    select pv.*, pr.title into v from public.product_variants pv join public.products pr on pr.id = pv.product_id where pv.id = l.variant_id;
    insert into public.order_items (order_id, variant_id, title, variant_label, image_url, unit_price_minor, quantity, is_preorder, expected_arrival_from, expected_arrival_to)
    values (v_order, l.variant_id, v.title, concat_ws(' · ', v.colour, v.size),
      (select url from public.product_images where product_id = v.product_id order by sort_order limit 1),
      v.price_minor, l.quantity, v.availability = 'preorder',
      case when v.availability = 'preorder' then v.expected_arrival_from end, case when v.availability = 'preorder' then v.expected_arrival_to end);
    if v.availability = 'in_stock' then
      update public.inventory set reserved = reserved + l.quantity where variant_id = l.variant_id;
      insert into public.inventory_reservations (variant_id, order_id, quantity, expires_at) values (l.variant_id, v_order, l.quantity, now() + interval '30 minutes');
    end if;
  end loop;

  insert into public.order_status_history (order_id, status, customer_message, actor) values (v_order, 'awaiting_payment', 'Order created. Waiting for payment.', v_user);
  insert into public.payments (order_id, reference, amount_minor) values (v_order, v_ref, v_subtotal + v_fee);
  return jsonb_build_object('order_id', v_order, 'reference', v_ref, 'total_minor', v_subtotal + v_fee, 'email', v_email);
end $$;

-- Called by the server only, after Paystack itself has confirmed the amount. Safe to call again.
create or replace function public.confirm_payment(p_reference text, p_amount bigint, p_currency text, p_channel text) returns text
language plpgsql security definer set search_path = '' as $$
declare pay public.payments; o public.orders; i record;
begin
  select * into pay from public.payments where reference = p_reference for update;
  if not found then return 'unknown'; end if;
  if pay.status = 'succeeded' then return 'already'; end if;
  if p_amount is distinct from pay.amount_minor or p_currency is distinct from pay.currency then
    insert into public.payment_events (payment_id, event, payload) values (pay.id, 'mismatch', jsonb_build_object('amount', p_amount, 'currency', p_currency));
    insert into public.order_notes (order_id, body) values (pay.order_id, 'Paystack reported a different amount or currency. Check this payment before acting.');
    return 'mismatch';
  end if;

  update public.payments set status = 'succeeded', channel = p_channel, verified_at = now() where id = pay.id;
  update public.orders set status = 'processing' where id = pay.order_id returning * into o;

  for i in select * from public.order_items where order_id = o.id order by variant_id loop
    if i.is_preorder then
      update public.order_items set preorder_stage = 'payment_confirmed' where id = i.id;
      insert into public.preorder_status_history (order_item_id, stage, customer_message) values (i.id, 'payment_confirmed', 'Payment received. Waiting for the product to arrive.');
      if exists (select 1 from public.product_variants where id = i.variant_id and preorder_limit is not null and preorder_count + i.quantity > preorder_limit) then
        insert into public.order_notes (order_id, body) values (o.id, 'This paid preorder goes over the preorder limit: ' || i.title);
      end if;
      update public.product_variants set preorder_count = least(preorder_count + i.quantity, coalesce(preorder_limit, preorder_count + i.quantity)) where id = i.variant_id;
    else
      if exists (select 1 from public.inventory_reservations where order_id = o.id and variant_id = i.variant_id and released_at is null) then
        update public.inventory set on_hand = on_hand - i.quantity, reserved = reserved - i.quantity where variant_id = i.variant_id;
        update public.inventory_reservations set released_at = now() where order_id = o.id and variant_id = i.variant_id;
      else
        -- The hold ran out before the money arrived: take the stock if it is still free.
        update public.inventory set on_hand = on_hand - i.quantity where variant_id = i.variant_id and on_hand - reserved >= i.quantity;
        if not found then
          insert into public.order_notes (order_id, body) values (o.id, 'Paid, but the stock hold had expired and there is not enough of: ' || i.title);
          continue;
        end if;
      end if;
      insert into public.inventory_movements (variant_id, delta, reason, reference) values (i.variant_id, -i.quantity, 'sale', o.reference);
    end if;
  end loop;

  insert into public.order_status_history (order_id, status, customer_message) values (o.id, 'processing', 'Payment confirmed.');
  insert into public.notifications (user_id, type, title, body, href)
  values (o.user_id, 'payment', 'Payment confirmed', 'We received your payment for order ' || o.reference || '.', '/account/orders/' || o.id);
  return 'paid';
end $$;

create or replace function public.fail_payment(p_reference text) returns void
language plpgsql security definer set search_path = '' as $$
declare v_order uuid;
begin
  update public.payments set status = 'failed' where reference = p_reference and status in ('initialised', 'pending') returning order_id into v_order;
  if v_order is null then return; end if;
  perform public.release_reservations(v_order);
  update public.orders set status = 'cancelled' where id = v_order and status = 'awaiting_payment';
  insert into public.order_status_history (order_id, status, customer_message) values (v_order, 'cancelled', 'The payment did not go through. Nothing was charged.');
end $$;

revoke execute on function public.release_reservations(uuid), public.place_order(jsonb), public.confirm_payment(text, bigint, text, text), public.fail_payment(text) from public, anon, authenticated;
grant execute on function public.place_order(jsonb) to authenticated;
grant execute on function public.confirm_payment(text, bigint, text, text), public.fail_payment(text) to service_role;
