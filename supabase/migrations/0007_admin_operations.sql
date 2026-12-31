-- Atomic admin operations, audit trail and price history.
create or replace function public.adjust_stock(p_variant uuid, p_delta int, p_reason text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.has_permission('inventory.manage') then raise exception 'not allowed' using errcode = '42501'; end if;
  if p_delta = 0 or length(trim(coalesce(p_reason, ''))) = 0 then raise exception 'a change and a reason are required'; end if;
  insert into public.inventory (variant_id) values (p_variant) on conflict (variant_id) do nothing;
  -- The row check constraints reject negative stock and stock below what is reserved.
  update public.inventory set on_hand = on_hand + p_delta where variant_id = p_variant;
  insert into public.inventory_movements (variant_id, delta, reason, actor) values (p_variant, p_delta, trim(p_reason), auth.uid());
end $$;

create or replace function public.set_user_status(p_user uuid, p_status text) returns void
language plpgsql security definer set search_path = '' as $$
declare v_old text;
begin
  if not public.has_permission('roles.manage') then raise exception 'not allowed' using errcode = '42501'; end if;
  if p_user = auth.uid() then raise exception 'you cannot change your own status'; end if;
  if public.is_super_admin(p_user) and not public.is_super_admin(auth.uid()) then raise exception 'only a super admin can change a super admin'; end if;
  select status into v_old from public.profiles where id = p_user;
  update public.profiles set status = p_status where id = p_user;
  insert into public.audit_logs (actor, action, resource, resource_id, before, after)
  values (auth.uid(), 'status', 'profiles', p_user::text, jsonb_build_object('status', v_old), jsonb_build_object('status', p_status));
end $$;

revoke execute on function public.adjust_stock(uuid, int, text), public.set_user_status(uuid, text) from public, anon;
grant execute on function public.adjust_stock(uuid, int, text), public.set_user_status(uuid, text) to authenticated;

create or replace function public.audit_change() returns trigger
language plpgsql security definer set search_path = '' as $$
declare v_old jsonb; v_new jsonb;
begin
  if auth.uid() is not null then
    if tg_op <> 'INSERT' then v_old := to_jsonb(old) - 'search_vector'; end if;
    if tg_op <> 'DELETE' then v_new := to_jsonb(new) - 'search_vector'; end if;
    insert into public.audit_logs (actor, action, resource, resource_id, before, after)
    values (auth.uid(), lower(tg_op), tg_table_name, coalesce(v_new, v_old)->>'id', v_old, v_new);
  end if;
  return null;
end $$;
revoke execute on function public.audit_change() from public, anon, authenticated;

do $$ declare t text; begin
  foreach t in array array['products','product_variants','categories','collections','banners','homepage_sections','promotions','delivery_zones',
    'pickup_locations','suppliers','feature_flags','platform_settings','roles','role_permissions','user_roles','reviews','support_tickets'] loop
    execute format('create trigger audit_%s after insert or update or delete on public.%I for each row execute function public.audit_change()', t, t);
  end loop;
end $$;

create or replace function public.record_price_change() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.price_minor is distinct from old.price_minor then
    insert into public.price_history (variant_id, old_minor, new_minor, actor) values (new.id, old.price_minor, new.price_minor, auth.uid());
  end if;
  return null;
end $$;
revoke execute on function public.record_price_change() from public, anon, authenticated;
create trigger variants_price_history after update on public.product_variants for each row execute function public.record_price_change();
