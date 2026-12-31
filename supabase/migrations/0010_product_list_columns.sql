-- More columns for the admin product list. New columns go last so the view can be replaced.
create or replace view public.admin_product_list with (security_invoker = true) as
select p.id, p.title, p.slug, p.status, p.is_featured, p.brand_id, b.name as brand, p.created_at, p.updated_at,
  (select url from public.product_images i where i.product_id = p.id order by sort_order limit 1) as image_url,
  (select string_agg(c.name, ', ' order by c.name) from public.product_categories pc join public.categories c on c.id = pc.category_id where pc.product_id = p.id) as categories,
  array(select pc.category_id from public.product_categories pc where pc.product_id = p.id) as category_ids,
  v.skus, v.variant_count, v.price_minor, v.availability, v.expected_arrival, v.preorder_count,
  concat_ws(' ', p.title, v.skus, p.id::text) as search_text,
  s.stock,
  coalesce((select sum(oi.quantity) from public.order_items oi join public.product_variants x on x.id = oi.variant_id join public.orders o on o.id = oi.order_id
    where x.product_id = p.id and o.status not in ('awaiting_payment','cancelled','refunded')), 0)::int as sold,
  (select string_agg(distinct su.name, ', ') from public.supplier_products sp join public.suppliers su on su.id = sp.supplier_id
    join public.product_variants x on x.id = sp.variant_id where x.product_id = p.id) as supplier,
  v.compare_at_minor,
  -- Null unless the caller may read supplier records. Costs stay in their own currency.
  (select string_agg(distinct concat_ws(' ', sp.cost_currency, to_char(sp.cost_minor / 100.0, 'FM999999990.00')), ', ')
    from public.supplier_products sp join public.product_variants x on x.id = sp.variant_id where x.product_id = p.id and sp.cost_minor is not null) as supplier_cost,
  case when s.stock <= 0 then 'out' when s.low then 'low' else 'ok' end as stock_level,
  case when exists (select 1 from public.supplier_products sp join public.product_variants x on x.id = sp.variant_id where x.product_id = p.id)
    then 'imported' else 'manual' end as origin
from public.products p
left join public.brands b on b.id = p.brand_id
left join lateral (
  select string_agg(sku, ' ' order by sku) as skus, count(*)::int as variant_count, min(price_minor) as price_minor, min(compare_at_minor) as compare_at_minor,
    case when count(distinct availability) > 1 then 'mixed' else min(availability::text) end as availability,
    min(expected_arrival_from) filter (where availability = 'preorder') as expected_arrival, coalesce(sum(preorder_count), 0)::int as preorder_count
  from public.product_variants where product_id = p.id
) v on true
left join lateral (
  select coalesce(sum(i.on_hand - i.reserved), 0)::int as stock, coalesce(bool_or(i.on_hand - i.reserved <= i.low_stock_at), false) as low
  from public.inventory i join public.product_variants x on x.id = i.variant_id where x.product_id = p.id
) s on true;
