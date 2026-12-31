-- Product fields, admin list view, publish rules, bulk actions and duplication.
alter table public.products
  add column short_description text,
  add column seo_title text,
  add column seo_description text,
  add column tags text[] not null default '{}',
  add column item_condition text not null default 'new' check (item_condition in ('new','refurbished','used'));

-- security_invoker: every row and column obeys the caller's Row Level Security.
create view public.admin_product_list with (security_invoker = true) as
select p.id, p.title, p.slug, p.status, p.is_featured, p.brand_id, b.name as brand, p.created_at, p.updated_at,
  (select url from public.product_images i where i.product_id = p.id order by sort_order limit 1) as image_url,
  (select string_agg(c.name, ', ' order by c.name) from public.product_categories pc join public.categories c on c.id = pc.category_id where pc.product_id = p.id) as categories,
  array(select pc.category_id from public.product_categories pc where pc.product_id = p.id) as category_ids,
  v.skus, v.variant_count, v.price_minor, v.availability, v.expected_arrival, v.preorder_count,
  concat_ws(' ', p.title, v.skus, p.id::text) as search_text,
  coalesce((select sum(i.on_hand - i.reserved) from public.inventory i join public.product_variants x on x.id = i.variant_id where x.product_id = p.id), 0)::int as stock,
  coalesce((select sum(oi.quantity) from public.order_items oi join public.product_variants x on x.id = oi.variant_id join public.orders o on o.id = oi.order_id
    where x.product_id = p.id and o.status not in ('awaiting_payment','cancelled','refunded')), 0)::int as sold,
  (select string_agg(distinct s.name, ', ') from public.supplier_products sp join public.suppliers s on s.id = sp.supplier_id
    join public.product_variants x on x.id = sp.variant_id where x.product_id = p.id) as supplier
from public.products p
left join public.brands b on b.id = p.brand_id
left join lateral (
  select string_agg(sku, ' ' order by sku) as skus, count(*)::int as variant_count, min(price_minor) as price_minor,
    case when count(distinct availability) > 1 then 'mixed' else min(availability::text) end as availability,
    min(expected_arrival_from) filter (where availability = 'preorder') as expected_arrival, coalesce(sum(preorder_count), 0)::int as preorder_count
  from public.product_variants where product_id = p.id
) v on true;
revoke all on public.admin_product_list from public, anon, authenticated;
grant select on public.admin_product_list to authenticated, service_role;

create or replace function public.publish_problems(p public.products) returns text[]
language sql stable security definer set search_path = '' as $$
  select array_remove(array[
    case when length(trim(p.title)) = 0 then 'a name' end,
    case when not exists (select 1 from public.product_categories where product_id = p.id) then 'a category' end,
    case when not exists (select 1 from public.product_images where product_id = p.id) then 'an image' end,
    case when not exists (select 1 from public.product_variants where product_id = p.id and is_active) then 'a variant on sale' end,
    case when exists (select 1 from public.product_variants where product_id = p.id and is_active and price_minor = 0) then 'a price on every variant' end,
    case when exists (select 1 from public.product_variants where product_id = p.id and is_active and availability = 'preorder' and expected_arrival_from is null)
      then 'an expected arrival date on preorder variants' end,
    case when exists (select 1 from public.product_variants v left join public.inventory i on i.variant_id = v.id
      where v.product_id = p.id and v.is_active and v.availability = 'in_stock' and coalesce(i.on_hand - i.reserved, 0) <= 0)
      then 'local stock for variants marked in stock' end
  ], null)
$$;
revoke execute on function public.publish_problems(public.products) from public, anon, authenticated;

create or replace function public.enforce_publish_rules() returns trigger
language plpgsql security definer set search_path = '' as $$
declare v_missing text[];
begin
  if new.status = 'published' and (tg_op = 'INSERT' or old.status is distinct from 'published') then
    if auth.uid() is not null then
      v_missing := public.publish_problems(new);
      if cardinality(v_missing) > 0 then raise exception 'to publish, add %', array_to_string(v_missing, ', ') using errcode = 'P0001'; end if;
    end if;
    new.published_at := coalesce(new.published_at, now());
  end if;
  return new;
end $$;
revoke execute on function public.enforce_publish_rules() from public, anon, authenticated;
create trigger products_publish_rules before insert or update on public.products for each row execute function public.enforce_publish_rules();

create or replace function public.bulk_product_action(p_ids uuid[], p_action text, p_value text default null) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare v_id uuid; v_done int := 0; v_skipped jsonb := '[]'; v_title text; v_percent int;
begin
  if not public.has_permission('catalogue.manage') then raise exception 'not allowed' using errcode = '42501'; end if;
  if coalesce(cardinality(p_ids), 0) not between 1 and 500 then raise exception 'choose between 1 and 500 products'; end if;
  if p_action not in ('publish','unpublish','archive','restore','delete','feature','unfeature','category','collection','price_percent','availability','arrival') then
    raise exception 'unknown action';
  end if;
  if p_action = 'price_percent' then
    v_percent := p_value::int;
    if v_percent is null or v_percent not between -90 and 500 then raise exception 'use a percentage between -90 and 500'; end if;
  elsif p_action in ('category','collection','availability','arrival') and coalesce(p_value, '') = '' then
    raise exception 'choose a value';
  end if;

  foreach v_id in array p_ids loop
    select title into v_title from public.products where id = v_id;
    if not found then continue; end if;
    begin
      case p_action
        when 'publish' then update public.products set status = 'published' where id = v_id;
        when 'unpublish' then update public.products set status = 'hidden' where id = v_id;
        when 'archive' then update public.products set status = 'archived' where id = v_id;
        when 'restore' then
          update public.products set status = 'draft' where id = v_id and status = 'archived';
          if not found then raise exception 'it is not archived'; end if;
        when 'feature' then update public.products set is_featured = true where id = v_id;
        when 'unfeature' then update public.products set is_featured = false where id = v_id;
        when 'delete' then
          if exists (select 1 from public.products where id = v_id and status = 'published') then raise exception 'unpublish it first'; end if;
          if exists (select 1 from public.order_items i join public.product_variants v on v.id = i.variant_id where v.product_id = v_id) then
            raise exception 'it appears in orders, archive it instead';
          end if;
          if exists (select 1 from public.inventory_movements m join public.product_variants v on v.id = m.variant_id where v.product_id = v_id) then
            raise exception 'it has stock history, archive it instead';
          end if;
          delete from public.products where id = v_id;
        when 'category' then insert into public.product_categories (product_id, category_id) values (v_id, p_value::uuid) on conflict do nothing;
        when 'collection' then insert into public.collection_products (collection_id, product_id) values (p_value::uuid, v_id) on conflict do nothing;
        when 'price_percent' then
          update public.product_variants set
            price_minor = round(price_minor * (100 + v_percent) / 100.0),
            compare_at_minor = case when compare_at_minor > round(price_minor * (100 + v_percent) / 100.0) then compare_at_minor end
          where product_id = v_id;
        when 'availability' then update public.product_variants set availability = p_value::public.availability where product_id = v_id;
        when 'arrival' then update public.product_variants set expected_arrival_from = p_value::date, expected_arrival_to = null where product_id = v_id and availability = 'preorder';
      end case;
      v_done := v_done + 1;
    exception when others then
      v_skipped := v_skipped || jsonb_build_object('title', v_title, 'reason', sqlerrm);
    end;
  end loop;
  insert into public.audit_logs (actor, action, resource, after) values (auth.uid(), 'bulk_' || p_action, 'products', jsonb_build_object('count', v_done, 'value', p_value));
  return jsonb_build_object('done', v_done, 'skipped', v_skipped);
end $$;

create or replace function public.duplicate_product(p_id uuid) returns uuid
language plpgsql security definer set search_path = '' as $$
declare v_new uuid; v_tag text := substr(replace(gen_random_uuid()::text, '-', ''), 1, 6);
begin
  if not public.has_permission('catalogue.manage') then raise exception 'not allowed' using errcode = '42501'; end if;
  insert into public.products (slug, title, description, short_description, specifications, brand_id, seo_title, seo_description, tags, item_condition)
  select slug || '-' || v_tag, title || ' (copy)', description, short_description, specifications, brand_id, seo_title, seo_description, tags, item_condition
  from public.products where id = p_id returning id into v_new;
  if v_new is null then raise exception 'product not found'; end if;
  insert into public.product_variants (product_id, sku, colour, size, price_minor, compare_at_minor, availability, preorder_limit, expected_arrival_from,
    expected_arrival_to, preorder_message, preorder_terms, pickup_available, is_active)
  select v_new, sku || '-' || v_tag, colour, size, price_minor, compare_at_minor, availability, preorder_limit, expected_arrival_from,
    expected_arrival_to, preorder_message, preorder_terms, pickup_available, is_active from public.product_variants where product_id = p_id;
  insert into public.product_images (product_id, url, cloudinary_public_id, alt, kind, sort_order)
  select v_new, url, cloudinary_public_id, alt, kind, sort_order from public.product_images where product_id = p_id;
  insert into public.product_categories (product_id, category_id) select v_new, category_id from public.product_categories where product_id = p_id;
  return v_new;
end $$;

revoke execute on function public.bulk_product_action(uuid[], text, text), public.duplicate_product(uuid) from public, anon;
grant execute on function public.bulk_product_action(uuid[], text, text), public.duplicate_product(uuid) to authenticated;
