-- Arrivals, allocation, arrival-date changes, order progress and the notices customers get for them.

create or replace function public.notify_customer(p_order uuid, p_type text, p_title text, p_body text) returns void
language sql security definer set search_path = '' as $$
  insert into public.notifications (user_id, type, title, body, href)
  select user_id, p_type, p_title, p_body, '/account/orders/' || id from public.orders where id = p_order
$$;

-- Gives received units to paid preorders, oldest order first. Anything left over goes into stock.
create or replace function public.record_arrival(p_variant uuid, p_quantity int) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare i record; v_receipt uuid; v_left int := p_quantity; v_take int; v_done int := 0; v_given int := 0;
begin
  if not public.has_permission('inventory.manage') then raise exception 'not allowed' using errcode = '42501'; end if;
  if p_quantity is null or p_quantity not between 1 and 100000 then raise exception 'enter how many units arrived'; end if;
  insert into public.inventory_receipts (variant_id, quantity, received_by) values (p_variant, p_quantity, auth.uid()) returning id into v_receipt;

  for i in select oi.id, oi.order_id, oi.title, oi.quantity, oi.allocated_quantity, o.reference from public.order_items oi join public.orders o on o.id = oi.order_id
    where oi.variant_id = p_variant and oi.is_preorder and oi.preorder_stage is not null and oi.allocated_quantity < oi.quantity and o.status not in ('cancelled', 'refunded')
    order by o.created_at, oi.id for update of oi loop
    exit when v_left = 0;
    v_take := least(v_left, i.quantity - i.allocated_quantity);
    v_left := v_left - v_take;
    v_given := v_given + v_take;
    insert into public.inventory_allocations (order_item_id, receipt_id, quantity) values (i.id, v_receipt, v_take);
    if i.allocated_quantity + v_take = i.quantity then
      v_done := v_done + 1;
      update public.order_items set allocated_quantity = quantity, preorder_stage = 'available' where id = i.id;
      insert into public.preorder_status_history (order_item_id, stage, customer_message, actor) values (i.id, 'available', 'Your product has arrived.', auth.uid());
      perform public.notify_customer(i.order_id, 'preorder', 'Product now available',
        i.title || ' has arrived and is now available. Our team will contact you to arrange delivery or pickup.');
    else
      update public.order_items set allocated_quantity = allocated_quantity + v_take where id = i.id;
      perform public.notify_customer(i.order_id, 'preorder', 'Part of your preorder has arrived',
        (i.allocated_quantity + v_take) || ' of ' || i.quantity || ' units of ' || i.title || ' are set aside for you. The rest are still on the way.');
    end if;
  end loop;

  if v_left > 0 then
    insert into public.inventory (variant_id) values (p_variant) on conflict (variant_id) do nothing;
    update public.inventory set on_hand = on_hand + v_left where variant_id = p_variant;
    insert into public.inventory_movements (variant_id, delta, reason, actor) values (p_variant, v_left, 'arrival not needed by preorders', auth.uid());
  end if;
  return jsonb_build_object('allocated', v_given, 'completed', v_done, 'to_stock', v_left);
end $$;

create or replace function public.set_preorder_date(p_variant uuid, p_from date, p_to date, p_reason text) returns int
language plpgsql security definer set search_path = '' as $$
declare i record; v_reason text := left(trim(coalesce(p_reason, '')), 300); v_orders uuid[] := '{}';
begin
  if not public.has_permission('orders.manage') then raise exception 'not allowed' using errcode = '42501'; end if;
  if p_from is null or v_reason = '' then raise exception 'a new date and a short explanation are required'; end if;
  if p_to < p_from then raise exception 'the latest date is before the first date'; end if;
  update public.product_variants set expected_arrival_from = p_from, expected_arrival_to = p_to where id = p_variant;
  for i in select oi.* from public.order_items oi join public.orders o on o.id = oi.order_id
    where oi.variant_id = p_variant and oi.is_preorder and oi.preorder_stage is not null and oi.allocated_quantity < oi.quantity and o.status not in ('cancelled', 'refunded')
      and (oi.expected_arrival_from, oi.expected_arrival_to) is distinct from (p_from, p_to) for update of oi loop
    insert into public.preorder_date_history (order_item_id, previous_from, previous_to, new_from, new_to, reason, actor)
    values (i.id, i.expected_arrival_from, i.expected_arrival_to, p_from, p_to, v_reason, auth.uid());
    update public.order_items set expected_arrival_from = p_from, expected_arrival_to = p_to where id = i.id;
    if not (i.order_id = any (v_orders)) then
      v_orders := v_orders || i.order_id;
      perform public.notify_customer(i.order_id, 'preorder', 'New expected date',
        i.title || ' is now expected on ' || to_char(p_from, 'FMDD Mon YYYY') || '. ' || v_reason);
    end if;
  end loop;
  return cardinality(v_orders);
end $$;

create or replace function public.set_preorder_stage(p_item uuid, p_stage public.preorder_stage, p_message text) returns void
language plpgsql security definer set search_path = '' as $$
declare i public.order_items; v_message text := nullif(left(trim(coalesce(p_message, '')), 300), '');
begin
  if not public.has_permission('orders.manage') then raise exception 'not allowed' using errcode = '42501'; end if;
  select * into i from public.order_items where id = p_item and is_preorder and preorder_stage is not null for update;
  if not found then raise exception 'only a paid preorder can be updated'; end if;
  if p_stage >= 'available' and i.allocated_quantity < i.quantity then raise exception 'record the arrival first: not every unit is set aside yet'; end if;
  if p_stage < 'available' and i.allocated_quantity = i.quantity then raise exception 'these units have already arrived'; end if;
  update public.order_items set preorder_stage = p_stage where id = i.id;
  insert into public.preorder_status_history (order_item_id, stage, customer_message, actor) values (i.id, p_stage, v_message, auth.uid());
  perform public.notify_customer(i.order_id, 'preorder', 'Preorder update', i.title || ': ' || coalesce(v_message, replace(p_stage::text, '_', ' ')));
end $$;

create or replace function public.set_order_status(p_order uuid, p_status public.order_status, p_message text) returns void
language plpgsql security definer set search_path = '' as $$
declare o public.orders; v_message text := nullif(left(trim(coalesce(p_message, '')), 300), '');
begin
  if not public.has_permission('orders.manage') then raise exception 'not allowed' using errcode = '42501'; end if;
  select * into o from public.orders where id = p_order for update;
  if not found then raise exception 'order not found'; end if;
  if o.status in ('completed', 'cancelled', 'refunded') then raise exception 'this order is closed'; end if;
  if o.status = 'awaiting_payment' then
    if p_status <> 'cancelled' then raise exception 'this order has not been paid'; end if;
    perform public.release_reservations(o.id);
    update public.payments set status = 'abandoned' where order_id = o.id and status in ('initialised', 'pending');
  else
    -- Cancelling a paid order means returning money, which is not handled here.
    if p_status in ('awaiting_payment', 'cancelled', 'refunded') then raise exception 'a paid order cannot be cancelled or refunded here'; end if;
    if p_status = 'ready_for_delivery' and o.fulfilment_method <> 'delivery' then raise exception 'this is a pickup order'; end if;
    if p_status in ('ready_for_pickup') and o.fulfilment_method <> 'pickup' then raise exception 'this is a delivery order'; end if;
    if p_status in ('ready_for_delivery', 'ready_for_pickup', 'shipped', 'completed')
      and exists (select 1 from public.order_items where order_id = o.id and is_preorder and allocated_quantity < quantity) then
      raise exception 'some preorder items have not arrived yet';
    end if;
  end if;
  update public.orders set status = p_status where id = o.id;
  if p_status = 'completed' then update public.order_items set preorder_stage = 'fulfilled' where order_id = o.id and is_preorder; end if;
  insert into public.order_status_history (order_id, status, customer_message, actor) values (o.id, p_status, v_message, auth.uid());
  perform public.notify_customer(o.id, 'order', 'Order ' || o.reference || ': ' || replace(p_status::text, '_', ' '), coalesce(v_message, 'Your order status changed.'));
end $$;

revoke execute on function public.notify_customer(uuid, text, text, text), public.record_arrival(uuid, int), public.set_preorder_date(uuid, date, date, text),
  public.set_preorder_stage(uuid, public.preorder_stage, text), public.set_order_status(uuid, public.order_status, text) from public, anon, authenticated;
grant execute on function public.record_arrival(uuid, int), public.set_preorder_date(uuid, date, date, text),
  public.set_preorder_stage(uuid, public.preorder_stage, text), public.set_order_status(uuid, public.order_status, text) to authenticated;
