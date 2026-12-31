-- Deny by default: RLS on everything, then grant exactly what each role needs.
do $$ declare t text; begin
  for t in select tablename from pg_tables where schemaname = 'public' loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon, authenticated', t);
    execute format('grant all on public.%I to service_role', t);
  end loop;
end $$;

-- Public catalogue (anonymous browsing).
do $$ declare r record; begin
  for r in select * from (values
    ('categories', 'is_visible'),
    ('brands', 'true'),
    ('products', $q$status = 'published'$q$),
    ('product_variants', $q$is_active and exists (select 1 from public.products p where p.id = product_id and p.status = 'published')$q$),
    ('product_images', $q$exists (select 1 from public.products p where p.id = product_id and p.status = 'published')$q$),
    ('product_attributes', $q$exists (select 1 from public.products p where p.id = product_id and p.status = 'published')$q$),
    ('product_categories', $q$exists (select 1 from public.products p where p.id = product_id and p.status = 'published')$q$),
    ('collections', 'is_published'),
    ('collection_products', $q$exists (select 1 from public.collections c where c.id = collection_id and c.is_published)$q$),
    ('banners', $q$is_visible and archived_at is null and (starts_at is null or starts_at <= now()) and (ends_at is null or ends_at > now())$q$),
    ('homepage_sections', $q$status = 'published' and (starts_at is null or starts_at <= now()) and (ends_at is null or ends_at > now())$q$),
    ('reviews', $q$status = 'approved'$q$),
    ('pickup_locations', 'is_active'),
    ('delivery_zones', 'is_active'),
    ('currencies', 'is_enabled'),
    ('platform_settings', 'is_public'),
    ('feature_flags', 'true')
  ) v(tbl, cond) loop
    execute format('grant select on public.%I to anon, authenticated', r.tbl);
    execute format('create policy public_read on public.%I for select to anon, authenticated using (%s)', r.tbl, r.cond);
  end loop;
end $$;

-- Staff management, gated by permission.
do $$ declare r record; begin
  for r in select * from (values
    ('categories','catalogue.manage'),('brands','catalogue.manage'),('products','catalogue.manage'),
    ('product_variants','catalogue.manage'),('product_images','catalogue.manage'),('product_attributes','catalogue.manage'),
    ('product_categories','catalogue.manage'),('collections','catalogue.manage'),('collection_products','catalogue.manage'),
    ('suppliers','suppliers.manage'),('supplier_products','suppliers.manage'),('import_jobs','suppliers.manage'),('product_imports','suppliers.manage'),
    ('pricing_rules','pricing.manage'),('exchange_rates','pricing.manage'),('price_history','pricing.manage'),('currencies','settings.manage'),
    ('inventory','inventory.manage'),('inventory_movements','inventory.manage'),('inventory_reservations','inventory.manage'),
    ('inventory_receipts','inventory.manage'),('inventory_allocations','inventory.manage'),
    ('supplier_shipments','fulfilment.manage'),('supplier_shipment_items','fulfilment.manage'),
    ('preorder_status_history','fulfilment.manage'),('preorder_date_history','fulfilment.manage'),
    ('fulfilment_groups','fulfilment.manage'),('fulfilment_items','fulfilment.manage'),('shipments','fulfilment.manage'),
    ('delivery_schedules','fulfilment.manage'),('customer_contact_logs','fulfilment.manage'),
    ('pickup_locations','shipping.manage'),('delivery_zones','shipping.manage'),
    ('order_notes','orders.manage'),('order_status_history','orders.manage'),
    ('campaigns','marketing.manage'),('promotions','marketing.manage'),('coupons','marketing.manage'),('banners','marketing.manage'),
    ('homepage_sections','marketing.manage'),('reviews','support.manage'),('review_images','support.manage'),
    ('support_tickets','support.manage'),('support_messages','support.manage'),
    ('roles','roles.manage'),('role_permissions','roles.manage'),('user_roles','roles.manage'),
    ('feature_flags','settings.manage'),('platform_settings','settings.manage')
  ) v(tbl, perm) loop
    execute format('grant select, insert, update, delete on public.%I to authenticated', r.tbl);
    execute format('create policy staff_manage on public.%I for all to authenticated using (public.has_permission(%L)) with check (public.has_permission(%L))', r.tbl, r.perm, r.perm);
  end loop;
end $$;

-- Read-only for staff: money and records are written by server code only.
do $$ declare r record; begin
  for r in select * from (values
    ('orders','orders.manage'),('order_items','orders.manage'),('payments','finance.view'),('payment_events','finance.view'),
    ('refunds','finance.view'),('coupon_redemptions','marketing.manage'),('permissions','roles.manage'),
    ('audit_logs','audit.view'),('system_events','system.view'),('webhook_events','system.view'),
    ('analytics_events','analytics.view'),('newsletter_subscribers','marketing.manage'),
    ('profiles','customers.view'),('user_addresses','customers.view'),('user_sessions','system.view')
  ) v(tbl, perm) loop
    execute format('grant select on public.%I to authenticated', r.tbl);
    execute format('create policy staff_read on public.%I for select to authenticated using (public.has_permission(%L))', r.tbl, r.perm);
  end loop;
end $$;

-- Customers: their own data only.
create policy own_read on public.profiles for select to authenticated using (id = auth.uid());
create policy own_update on public.profiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid());
grant update (full_name, phone, alt_phone, avatar_url, deletion_requested_at) on public.profiles to authenticated;
create policy own_roles on public.user_roles for select to authenticated using (user_id = auth.uid());

do $$ declare t text; begin
  foreach t in array array['user_preferences','user_addresses','carts','wishlists','recently_viewed','notification_preferences','push_subscriptions'] loop
    execute format('grant select, insert, update, delete on public.%I to authenticated', t);
    execute format('create policy own_rows on public.%I for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid())', t);
  end loop;
end $$;
grant select, insert, update, delete on public.cart_items, public.wishlist_items to authenticated;
create policy own_rows on public.cart_items for all to authenticated
  using (exists (select 1 from public.carts c where c.id = cart_id and c.user_id = auth.uid()))
  with check (exists (select 1 from public.carts c where c.id = cart_id and c.user_id = auth.uid()));
create policy own_rows on public.wishlist_items for all to authenticated
  using (exists (select 1 from public.wishlists w where w.id = wishlist_id and w.user_id = auth.uid()))
  with check (exists (select 1 from public.wishlists w where w.id = wishlist_id and w.user_id = auth.uid()));

grant select on public.orders, public.order_items, public.order_status_history, public.payments, public.fulfilment_groups to authenticated;
create policy own_read on public.orders for select to authenticated using (user_id = auth.uid());
do $$ declare t text; begin
  foreach t in array array['order_items','order_status_history','payments','fulfilment_groups'] loop
    execute format('create policy own_read on public.%I for select to authenticated using (exists (select 1 from public.orders o where o.id = order_id and o.user_id = auth.uid()))', t);
  end loop;
  foreach t in array array['preorder_status_history','preorder_date_history'] loop
    execute format('create policy own_read on public.%I for select to authenticated using (exists (select 1 from public.order_items i join public.orders o on o.id = i.order_id where i.id = order_item_id and o.user_id = auth.uid()))', t);
  end loop;
end $$;

create policy own_read on public.notifications for select to authenticated using (user_id = auth.uid());
create policy own_update on public.notifications for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
grant select on public.notifications to authenticated;
grant update (read_at) on public.notifications to authenticated;

grant select, insert on public.support_tickets, public.support_messages to authenticated;
grant select, insert on public.reviews to authenticated;
create policy own_insert on public.reviews for insert to authenticated with check (user_id = auth.uid() and status = 'pending');
create policy own_read on public.reviews for select to authenticated using (user_id = auth.uid());

create policy own_read on public.support_tickets for select to authenticated using (user_id = auth.uid());
create policy own_insert on public.support_tickets for insert to authenticated with check (user_id = auth.uid() and status = 'open' and assigned_to is null);
create policy own_read on public.support_messages for select to authenticated
  using (exists (select 1 from public.support_tickets t where t.id = ticket_id and t.user_id = auth.uid()));
create policy own_insert on public.support_messages for insert to authenticated
  with check (author = auth.uid() and exists (select 1 from public.support_tickets t where t.id = ticket_id and t.user_id = auth.uid()));

grant insert (email) on public.newsletter_subscribers to anon, authenticated;
create policy subscribe on public.newsletter_subscribers for insert to anon, authenticated with check (true);

revoke execute on function public.handle_new_user(), public.guard_super_admin_role(), public.guard_super_admin_suspension() from public, anon, authenticated;
revoke execute on function public.is_super_admin(uuid) from public, anon, authenticated;
revoke execute on function public.has_permission(text) from public;
grant execute on function public.has_permission(text) to anon, authenticated, service_role;
