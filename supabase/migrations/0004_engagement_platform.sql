-- Marketing, engagement and platform tables.
create table public.campaigns (id uuid primary key default gen_random_uuid(), name text not null, starts_at timestamptz, ends_at timestamptz, created_at timestamptz not null default now());
create table public.promotions (
  id uuid primary key default gen_random_uuid(),
  campaign_id uuid references public.campaigns on delete set null,
  name text not null,
  kind text not null check (kind in ('percent','fixed','free_delivery','flash_sale')),
  value bigint not null default 0 check (value >= 0),
  target jsonb not null default '{}',
  min_purchase_minor bigint, usage_limit int,
  starts_at timestamptz not null, ends_at timestamptz not null,
  is_active boolean not null default false,
  check (ends_at > starts_at),
  check (kind <> 'percent' or value <= 100)
);
create table public.coupons (id uuid primary key default gen_random_uuid(), code text not null unique check (code = upper(code)), promotion_id uuid not null references public.promotions on delete cascade, per_user_limit int not null default 1);
create table public.coupon_redemptions (
  id uuid primary key default gen_random_uuid(),
  coupon_id uuid not null references public.coupons on delete restrict,
  user_id uuid not null references public.profiles on delete restrict,
  order_id uuid not null references public.orders on delete restrict,
  created_at timestamptz not null default now(), unique (coupon_id, order_id)
);
create table public.banners (
  id uuid primary key default gen_random_uuid(),
  campaign_id uuid references public.campaigns on delete set null,
  title text not null, description text, alt text not null,
  desktop_image_url text not null, mobile_image_url text,
  href text not null check (href ~ '^/($|[^/\\])'),
  placement text not null default 'home_primary' check (placement in ('home_primary','home_secondary','category')),
  interval_ms int not null default 5000 check (interval_ms between 2000 and 30000),
  sort_order int not null default 0,
  is_visible boolean not null default false,
  starts_at timestamptz, ends_at timestamptz, archived_at timestamptz,
  created_at timestamptz not null default now()
);
create table public.homepage_sections (
  id uuid primary key default gen_random_uuid(),
  type text not null, heading text, description text,
  settings jsonb not null default '{}',
  sort_order int not null default 0,
  status text not null default 'draft' check (status in ('draft','published')),
  is_visible boolean not null default true,
  starts_at timestamptz, ends_at timestamptz
);
create table public.reviews (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products on delete cascade,
  user_id uuid not null references public.profiles on delete cascade,
  rating smallint not null check (rating between 1 and 5),
  body text not null default '',
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  created_at timestamptz not null default now(),
  unique (product_id, user_id)
);
create table public.review_images (id uuid primary key default gen_random_uuid(), review_id uuid not null references public.reviews on delete cascade, url text not null);
create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles on delete cascade,
  type text not null, title text not null, body text not null default '', href text,
  read_at timestamptz, created_at timestamptz not null default now()
);
create index notifications_user on public.notifications (user_id, created_at desc);
create table public.notification_preferences (
  user_id uuid not null references public.profiles on delete cascade,
  channel text not null check (channel in ('in_app','push','email','sound')),
  event text not null, enabled boolean not null default true,
  primary key (user_id, channel, event)
);
create table public.push_subscriptions (id uuid primary key default gen_random_uuid(), user_id uuid not null references public.profiles on delete cascade, endpoint text not null unique, keys jsonb not null, created_at timestamptz not null default now());
create table public.support_tickets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles on delete cascade,
  subject text not null,
  status text not null default 'open' check (status in ('open','pending','resolved','closed')),
  assigned_to uuid references public.profiles on delete set null,
  created_at timestamptz not null default now()
);
create table public.support_messages (
  id uuid primary key default gen_random_uuid(),
  ticket_id uuid not null references public.support_tickets on delete cascade,
  author uuid not null references public.profiles on delete cascade,
  body text not null check (length(body) between 1 and 5000),
  created_at timestamptz not null default now()
);
create table public.newsletter_subscribers (
  email text primary key check (email = lower(email) and email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' and length(email) <= 254),
  created_at timestamptz not null default now()
);
create table public.analytics_events (id bigint generated always as identity primary key, name text not null, anonymous_id uuid, user_id uuid references public.profiles on delete set null, props jsonb not null default '{}', created_at timestamptz not null default now());
create table public.audit_logs (
  id bigint generated always as identity primary key,
  actor uuid, action text not null, resource text not null, resource_id text,
  before jsonb, after jsonb,
  result text not null default 'success' check (result in ('success','failure')),
  created_at timestamptz not null default now()
);
create or replace function public.forbid_change() returns trigger language plpgsql as $$
begin raise exception '% is append-only', tg_table_name; end $$;
create trigger audit_logs_append_only before update or delete on public.audit_logs for each row execute function public.forbid_change();
create table public.feature_flags (key text primary key, enabled boolean not null default false, description text not null);
create table public.platform_settings (key text primary key, value jsonb not null, is_public boolean not null default false);
create table public.system_events (id bigint generated always as identity primary key, level text not null check (level in ('info','warning','error','critical')), source text not null, message text not null, created_at timestamptz not null default now());
create table public.webhook_events (
  id bigint generated always as identity primary key,
  provider text not null, event_id text not null, payload jsonb not null,
  processed_at timestamptz, error text,
  received_at timestamptz not null default now(),
  unique (provider, event_id)
);
