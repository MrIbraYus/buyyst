-- One save for the whole product editor: details, options, stock, images, categories and collections.
create or replace function public.has_open_preorders(p_variant uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.order_items where variant_id = p_variant and is_preorder and preorder_stage is not null and allocated_quantity < quantity)
$$;
revoke execute on function public.has_open_preorders(uuid) from public, anon, authenticated;

create or replace function public.save_product(p jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_id uuid := (p->>'id')::uuid;
  d public.products := jsonb_populate_record(null::public.products, p->'product');
  x public.product_variants;
  v jsonb; i jsonb; v_slug text; v_variant uuid; v_delta int; v_note text; v_n int := 0;
  v_keep uuid[] := '{}';
begin
  if not public.has_permission('catalogue.manage') then raise exception 'not allowed' using errcode = '42501'; end if;
  if jsonb_array_length(coalesce(p->'variants', '[]')) not between 1 and 50 then raise exception 'a product needs between 1 and 50 options'; end if;

  v_slug := coalesce(nullif(d.slug, ''), nullif(trim(both '-' from regexp_replace(lower(d.title), '[^a-z0-9]+', '-', 'g')), ''), 'product');
  if nullif(d.slug, '') is null and exists (select 1 from public.products where slug = v_slug and id is distinct from v_id) then
    v_slug := v_slug || '-' || substr(gen_random_uuid()::text, 1, 6);
  end if;

  if v_id is null then
    insert into public.products (title, slug, short_description, description, brand_id, item_condition, tags, specifications, seo_title, seo_description, is_featured)
    values (d.title, v_slug, d.short_description, coalesce(d.description, ''), d.brand_id, d.item_condition, coalesce(d.tags, '{}'), coalesce(d.specifications, '{}'), d.seo_title, d.seo_description, coalesce(d.is_featured, false))
    returning id into v_id;
  else
    update public.products set title = d.title, slug = v_slug, short_description = d.short_description, description = coalesce(d.description, ''), brand_id = d.brand_id,
      item_condition = d.item_condition, tags = coalesce(d.tags, '{}'), specifications = coalesce(d.specifications, '{}'), seo_title = d.seo_title,
      seo_description = d.seo_description, is_featured = coalesce(d.is_featured, false)
    where id = v_id;
    if not found then raise exception 'product not found'; end if;
  end if;

  for v in select * from jsonb_array_elements(p->'variants') loop
    x := jsonb_populate_record(null::public.product_variants, v);
    if x.id is null then
      insert into public.product_variants (product_id, sku, colour, size, price_minor, compare_at_minor, availability, preorder_limit, expected_arrival_from, expected_arrival_to, preorder_message, preorder_terms, pickup_available, is_active)
      values (v_id, coalesce(nullif(x.sku, ''), 'BY-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 10))), x.colour, x.size, x.price_minor, x.compare_at_minor, x.availability,
        x.preorder_limit, x.expected_arrival_from, x.expected_arrival_to, x.preorder_message, x.preorder_terms, coalesce(x.pickup_available, true), coalesce(x.is_active, true))
      returning id into v_variant;
    else
      -- The arrival date of goods customers already paid for is changed only from Preorders, which tells them.
      update public.product_variants set sku = coalesce(nullif(x.sku, ''), sku), colour = x.colour, size = x.size, price_minor = x.price_minor, compare_at_minor = x.compare_at_minor,
        availability = x.availability, preorder_limit = x.preorder_limit, expected_arrival_from = case when public.has_open_preorders(x.id) then expected_arrival_from else x.expected_arrival_from end,
        expected_arrival_to = case when public.has_open_preorders(x.id) then expected_arrival_to else x.expected_arrival_to end,
        preorder_message = x.preorder_message, preorder_terms = x.preorder_terms, pickup_available = coalesce(x.pickup_available, true), is_active = coalesce(x.is_active, true)
      where id = x.id and product_id = v_id returning id into v_variant;
      if v_variant is null then raise exception 'that option belongs to another product'; end if;
    end if;

    -- Apply the change the editor made, not the number, so a sale made meanwhile is not undone.
    v_delta := coalesce((v->>'stock')::int - coalesce((v->>'stock_before')::int, 0), 0);
    if v_delta <> 0 then
      if not public.has_permission('inventory.manage') then raise exception 'you do not have permission to change stock'; end if;
      insert into public.inventory (variant_id) values (v_variant) on conflict (variant_id) do nothing;
      update public.inventory set on_hand = on_hand + v_delta where variant_id = v_variant;
      insert into public.inventory_movements (variant_id, delta, reason, actor) values (v_variant, v_delta, 'product editor', auth.uid());
    end if;
  end loop;

  select coalesce(array_agg((e->>'id')::uuid) filter (where e->>'id' is not null), '{}') into v_keep from jsonb_array_elements(coalesce(p->'images', '[]')) e;
  delete from public.product_images where product_id = v_id and not (id = any (v_keep));
  for i in select * from jsonb_array_elements(coalesce(p->'images', '[]')) loop
    if i->>'id' is null then
      insert into public.product_images (product_id, url, cloudinary_public_id, alt, sort_order) values (v_id, i->>'url', i->>'publicId', coalesce(nullif(i->>'alt', ''), d.title), v_n);
    else
      update public.product_images set sort_order = v_n where id = (i->>'id')::uuid and product_id = v_id;
    end if;
    v_n := v_n + 1;
  end loop;

  delete from public.product_categories where product_id = v_id;
  insert into public.product_categories (product_id, category_id) select v_id, c::uuid from jsonb_array_elements_text(coalesce(p->'categories', '[]')) c on conflict do nothing;
  delete from public.collection_products where product_id = v_id and not (coalesce(p->'collections', '[]') ? collection_id::text);
  insert into public.collection_products (product_id, collection_id) select v_id, c::uuid from jsonb_array_elements_text(coalesce(p->'collections', '[]')) c on conflict do nothing;

  if p->>'status' in ('draft', 'hidden') then
    update public.products set status = (jsonb_populate_record(null::public.products, jsonb_build_object('status', p->>'status'))).status where id = v_id;
  elsif p->>'status' = 'published' then
    -- A missing requirement leaves the work saved and says what to add.
    begin
      update public.products set status = 'published' where id = v_id;
    exception when raise_exception then v_note := sqlerrm;
    end;
  end if;
  return jsonb_build_object('id', v_id, 'note', v_note);
end $$;
revoke execute on function public.save_product(jsonb) from public, anon;
grant execute on function public.save_product(jsonb) to authenticated;
