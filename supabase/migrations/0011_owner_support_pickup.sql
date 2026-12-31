-- Pickup location details, the owner account rule, and chat status.

alter table public.pickup_locations
  add column map_embed_url text check (map_embed_url is null or map_embed_url like 'https://www.google.com/maps/embed?%'),
  add column position text check (position is null or position ~ '^-?[0-9]{1,2}(\.[0-9]+)?, ?-?[0-9]{1,3}(\.[0-9]+)?$'),
  add column hours text,
  add column instructions text;

-- The first Super Admin: only the address saved in setting "owner_email", only once that address is confirmed,
-- and only while there is no Super Admin. Without the setting nobody is promoted.
create or replace function public.claim_owner() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.email_confirmed_at is not null
    and lower(new.email) = (select lower(value #>> '{}') from public.platform_settings where key = 'owner_email')
    and not exists (select 1 from public.user_roles ur join public.roles r on r.id = ur.role_id where r.key = 'super_admin')
  then
    insert into public.user_roles (user_id, role_id) select new.id, id from public.roles where key = 'super_admin';
  end if;
  return new;
end $$;
revoke execute on function public.claim_owner() from public, anon, authenticated;
-- Named to run after on_auth_user_created, which makes the profile.
create trigger on_auth_user_owner after insert or update of email_confirmed_at on auth.users for each row execute function public.claim_owner();

-- "open" waits for staff, "pending" waits for the customer.
create or replace function public.touch_ticket() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  update public.support_tickets set status = case when new.author = user_id then 'open' else 'pending' end
  where id = new.ticket_id and status is distinct from case when new.author = user_id then 'open' else 'pending' end;
  return new;
end $$;
revoke execute on function public.touch_ticket() from public, anon, authenticated;
create trigger support_message_status after insert on public.support_messages for each row execute function public.touch_ticket();
