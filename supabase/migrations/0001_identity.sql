-- Identity, roles and permissions.
create extension if not exists pg_trgm;

create or replace function public.set_updated_at() returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end $$;

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  full_name text not null default '',
  phone text check (phone is null or phone ~ '^\+[1-9][0-9]{7,14}$'),
  alt_phone text check (alt_phone is null or alt_phone ~ '^\+[1-9][0-9]{7,14}$'),
  avatar_url text,
  status text not null default 'active' check (status in ('active','suspended')),
  deletion_requested_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table public.roles (
  id uuid primary key default gen_random_uuid(),
  key text not null unique,
  name text not null,
  is_system boolean not null default false,
  created_at timestamptz not null default now()
);
create table public.permissions (key text primary key, description text not null);
create table public.role_permissions (
  role_id uuid not null references public.roles on delete cascade,
  permission_key text not null references public.permissions on delete cascade,
  primary key (role_id, permission_key)
);
create table public.user_roles (
  user_id uuid not null references public.profiles on delete cascade,
  role_id uuid not null references public.roles on delete restrict,
  granted_by uuid references public.profiles on delete set null,
  created_at timestamptz not null default now(),
  primary key (user_id, role_id)
);
create table public.user_preferences (
  user_id uuid primary key references public.profiles on delete cascade,
  theme text not null default 'system' check (theme in ('light','dark','system')),
  currency text not null default 'GHS',
  sound_enabled boolean not null default true,
  sound_volume smallint not null default 60 check (sound_volume between 0 and 100),
  updated_at timestamptz not null default now()
);
create table public.user_addresses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles on delete cascade,
  full_name text not null,
  phone text not null check (phone ~ '^\+[1-9][0-9]{7,14}$'),
  region text not null,
  city text not null,
  area text not null,
  street text not null,
  ghana_post_gps text,
  landmark text,
  instructions text,
  is_default boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create unique index user_addresses_one_default on public.user_addresses (user_id) where is_default;
create table public.user_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles on delete cascade,
  anonymous_id uuid,
  device text,
  area text,
  started_at timestamptz not null default now(),
  last_seen_at timestamptz not null default now()
);

create trigger profiles_updated before update on public.profiles for each row execute function public.set_updated_at();
create trigger addresses_updated before update on public.user_addresses for each row execute function public.set_updated_at();

create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
declare v_phone text := new.raw_user_meta_data->>'phone';
begin
  if v_phone is not null and v_phone !~ '^\+[1-9][0-9]{7,14}$' then v_phone := null; end if;
  insert into public.profiles (id, email, full_name, phone)
  values (new.id, new.email, coalesce(new.raw_user_meta_data->>'full_name', ''), v_phone);
  insert into public.user_preferences (user_id) values (new.id);
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

create or replace function public.has_permission(p text) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.user_roles ur
    join public.profiles pr on pr.id = ur.user_id and pr.status = 'active'
    join public.role_permissions rp on rp.role_id = ur.role_id
    where ur.user_id = auth.uid() and rp.permission_key = p
  )
$$;

create or replace function public.is_super_admin(p_user uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.user_roles ur join public.roles r on r.id = ur.role_id
    where ur.user_id = p_user and r.key = 'super_admin')
$$;

-- Only a super admin (or a server-side connection with no user) may grant or revoke super_admin,
-- and the last active super admin can never be removed.
create or replace function public.guard_super_admin_role() returns trigger
language plpgsql security definer set search_path = '' as $$
declare v_super uuid; v_role uuid := case when tg_op = 'DELETE' then old.role_id else new.role_id end;
begin
  select id into v_super from public.roles where key = 'super_admin';
  if v_role = v_super or (tg_op = 'UPDATE' and old.role_id = v_super) then
    if auth.uid() is not null and not public.is_super_admin(auth.uid()) then
      raise exception 'only a super admin can change super admin membership';
    end if;
    if tg_op <> 'INSERT' and old.role_id = v_super and not exists (
      select 1 from public.user_roles ur join public.profiles p on p.id = ur.user_id
      where ur.role_id = v_super and p.status = 'active' and ur.user_id <> old.user_id
    ) then
      raise exception 'cannot remove the last active super admin';
    end if;
  end if;
  return case when tg_op = 'DELETE' then old else new end;
end $$;
create trigger guard_super_admin before insert or update or delete on public.user_roles
  for each row execute function public.guard_super_admin_role();

create or replace function public.guard_super_admin_suspension() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if old.status = 'active' and new.status <> 'active' and public.is_super_admin(old.id) and not exists (
    select 1 from public.profiles p where p.id <> old.id and p.status = 'active' and public.is_super_admin(p.id)
  ) then raise exception 'cannot suspend the last active super admin'; end if;
  return new;
end $$;
create trigger guard_super_admin_status before update of status on public.profiles
  for each row execute function public.guard_super_admin_suspension();
