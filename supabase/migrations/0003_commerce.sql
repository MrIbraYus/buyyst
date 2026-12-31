-- Inventory, shopping, orders, payments, preorders, pricing.
create table public.pickup_locations (
  id uuid primary key default gen_random_uuid(),
  name text not null, address text not null, region text not null, phone text,
  is_active boolean not null default true
);
create table public.delivery_zones (
  id uuid primary key default gen_random_uuid(),
  region text not null, name text not null,
  fee_minor bigint not null check (fee_minor >= 0),
  free_over_minor bigint check (free_over_minor >= 0),
  is_active boolean not null default true,
  unique (region, name)
);
create table public.inventory (
  variant_id uuid primary key references public.product_variants on delete cascade,
  on_hand int not null default 0 check (on_hand >= 0),
  reserved int not null default 0 check (reserved >= 0),
  low_stock_at int not null default 0,
  check (reserved <= on_hand)
);
create table public.inventory_movements (
  id bigint generated always as identity primary key,
  variant_id uuid not null references public.product_variants on delete restrict,
  delta int not null, reason text not null, reference text,
  actor uuid references public.profiles on delete set null,
  created_at timestamptz not null default now()
);

create table public.carts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references public.profiles on delete cascade,
  updated_at timestamptz not null default now()
);
-- No prices here: they are always computed on the server.
create table public.cart_items (
  cart_id uuid not null references public.carts on delete cascade,
  variant_id uuid not null references public.product_variants on delete cascade,
  quantity int not null check (quantity between 1 and 99),
  saved_for_later boolean not null default false,
  primary key (cart_id, variant_id)
);
create table public.wishlists (id uuid primary key default gen_random_uuid(), user_id uuid not null unique references public.profiles on delete cascade);
create table public.wishlist_items (
  wishlist_id uuid not null references public.wishlists on delete cascade,
  product_id uuid not null references public.products on delete cascade,
  created_at timestamptz not null default now(),
  primary key (wishlist_id, product_id)
);
create table public.recently_viewed (
  user_id uuid not null references public.profiles on delete cascade,
  product_id uuid not null references public.products on delete cascade,
  viewed_at timestamptz not null default now(),
  primary key (user_id, product_id)
);

create type public.order_status as enum
  ('awaiting_payment','processing','ready_for_delivery','ready_for_pickup','shipped','completed','cancelled','refunded');
create type public.preorder_stage as enum
  ('payment_confirmed','preorder_received','supplier_order_placed','supplier_processing','dispatched','international_transit',
   'arrived_in_ghana','quality_inspection','available','ready','out_or_awaiting_collection','fulfilled');

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  reference text not null unique,
  user_id uuid not null references public.profiles on delete restrict,
  status public.order_status not null default 'awaiting_payment',
  currency text not null default 'GHS',
  subtotal_minor bigint not null check (subtotal_minor >= 0),
  discount_minor bigint not null default 0 check (discount_minor >= 0),
  delivery_minor bigint not null default 0 check (delivery_minor >= 0),
  total_minor bigint not null check (total_minor >= 0),
  contact_name text not null, contact_phone text not null, contact_email text not null,
  fulfilment_method text not null check (fulfilment_method in ('delivery','pickup')),
  split_preference text not null default 'wait_all' check (split_preference in ('available_first','wait_all','pickup_when_ready')),
  address jsonb, pickup_location_id uuid references public.pickup_locations on delete restrict,
  created_at timestamptz not null default now(),
  check (total_minor = subtotal_minor - discount_minor + delivery_minor),
  check ((fulfilment_method = 'delivery' and address is not null) or (fulfilment_method = 'pickup' and pickup_location_id is not null))
);
create index orders_user on public.orders (user_id, created_at desc);
create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders on delete restrict,
  variant_id uuid references public.product_variants on delete set null,
  title text not null, variant_label text not null default '', image_url text,
  unit_price_minor bigint not null check (unit_price_minor >= 0),
  quantity int not null check (quantity > 0),
  is_preorder boolean not null default false,
  preorder_stage public.preorder_stage,
  expected_arrival_from date, expected_arrival_to date,
  allocated_quantity int not null default 0 check (allocated_quantity >= 0),
  check (allocated_quantity <= quantity)
);
create index order_items_order on public.order_items (order_id);
create index order_items_open_preorders on public.order_items (variant_id) where is_preorder and allocated_quantity < quantity;

-- The purchase snapshot can never be rewritten.
create or replace function public.protect_order_item_snapshot() returns trigger language plpgsql as $$
begin
  if (new.order_id, new.title, new.variant_label, new.unit_price_minor, new.quantity, new.is_preorder)
     is distinct from (old.order_id, old.title, old.variant_label, old.unit_price_minor, old.quantity, old.is_preorder)
  then raise exception 'order item snapshot is immutable'; end if;
  return new;
end $$;
create trigger order_items_snapshot before update on public.order_items for each row execute function public.protect_order_item_snapshot();

create table public.order_status_history (
  id bigint generated always as identity primary key,
  order_id uuid not null references public.orders on delete restrict,
  status public.order_status not null, customer_message text,
  actor uuid references public.profiles on delete set null,
  created_at timestamptz not null default now()
);
create table public.order_notes (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders on delete cascade,
  body text not null, author uuid references public.profiles on delete set null,
  created_at timestamptz not null default now()
);
create table public.payments (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders on delete restrict,
  provider text not null default 'paystack',
  reference text not null unique,
  amount_minor bigint not null check (amount_minor > 0),
  currency text not null default 'GHS',
  status text not null default 'initialised' check (status in ('initialised','pending','succeeded','failed','abandoned')),
  channel text, verified_at timestamptz,
  created_at timestamptz not null default now()
);
create unique index payments_one_success on public.payments (order_id) where status = 'succeeded';
create table public.payment_events (
  id bigint generated always as identity primary key,
  payment_id uuid references public.payments on delete restrict,
  event text not null, payload jsonb not null,
  created_at timestamptz not null default now()
);
create table public.refunds (
  id uuid primary key default gen_random_uuid(),
  payment_id uuid not null references public.payments on delete restrict,
  amount_minor bigint not null check (amount_minor > 0),
  status text not null default 'requested' check (status in ('requested','approved','processing','completed','rejected','failed')),
  reason text not null, provider_reference text unique,
  requested_by uuid references public.profiles on delete set null,
  approved_by uuid references public.profiles on delete set null,
  created_at timestamptz not null default now()
);

create table public.inventory_reservations (
  id uuid primary key default gen_random_uuid(),
  variant_id uuid not null references public.product_variants on delete restrict,
  order_id uuid references public.orders on delete cascade,
  quantity int not null check (quantity > 0),
  expires_at timestamptz, released_at timestamptz,
  created_at timestamptz not null default now()
);
create table public.supplier_shipments (
  id uuid primary key default gen_random_uuid(),
  supplier_id uuid references public.suppliers on delete restrict,
  tracking_reference text,
  status text not null default 'ordered' check (status in ('ordered','processing','dispatched','in_transit','arrived','received')),
  expected_at date, created_at timestamptz not null default now()
);
create table public.supplier_shipment_items (
  shipment_id uuid not null references public.supplier_shipments on delete cascade,
  variant_id uuid not null references public.product_variants on delete restrict,
  quantity int not null check (quantity > 0),
  primary key (shipment_id, variant_id)
);
create table public.inventory_receipts (
  id uuid primary key default gen_random_uuid(),
  variant_id uuid not null references public.product_variants on delete restrict,
  shipment_id uuid references public.supplier_shipments on delete set null,
  quantity int not null check (quantity > 0),
  received_by uuid references public.profiles on delete set null,
  created_at timestamptz not null default now()
);
-- Single allocation table serves both stock and preorder allocations.
create table public.inventory_allocations (
  id uuid primary key default gen_random_uuid(),
  order_item_id uuid not null references public.order_items on delete restrict,
  receipt_id uuid references public.inventory_receipts on delete restrict,
  quantity int not null check (quantity > 0),
  created_at timestamptz not null default now()
);
create table public.preorder_status_history (
  id bigint generated always as identity primary key,
  order_item_id uuid not null references public.order_items on delete cascade,
  stage public.preorder_stage not null, customer_message text,
  actor uuid references public.profiles on delete set null,
  created_at timestamptz not null default now()
);
create table public.preorder_date_history (
  id bigint generated always as identity primary key,
  order_item_id uuid not null references public.order_items on delete cascade,
  previous_from date, previous_to date, new_from date, new_to date,
  reason text not null,
  actor uuid references public.profiles on delete set null,
  created_at timestamptz not null default now()
);

create table public.fulfilment_groups (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders on delete restrict,
  method text not null check (method in ('delivery','pickup')),
  status text not null default 'queued' check (status in ('queued','contacted','scheduled','out_for_delivery','awaiting_collection','delivered','collected','cancelled')),
  assigned_to uuid references public.profiles on delete set null,
  created_at timestamptz not null default now()
);
create table public.fulfilment_items (
  group_id uuid not null references public.fulfilment_groups on delete cascade,
  order_item_id uuid not null references public.order_items on delete restrict,
  quantity int not null check (quantity > 0),
  primary key (group_id, order_item_id)
);
create table public.shipments (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references public.fulfilment_groups on delete cascade,
  partner text, tracking_reference text, dispatched_at timestamptz, delivered_at timestamptz
);
create table public.delivery_schedules (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references public.fulfilment_groups on delete cascade,
  window_start timestamptz not null, window_end timestamptz not null,
  check (window_end > window_start)
);
create table public.customer_contact_logs (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references public.fulfilment_groups on delete cascade,
  staff uuid references public.profiles on delete set null,
  method text not null check (method in ('call','whatsapp','sms','email','in_person')),
  outcome text not null, notes text,
  created_at timestamptz not null default now()
);

create table public.currencies (code text primary key check (code ~ '^[A-Z]{3}$'), name text not null, minor_digits smallint not null default 2, is_enabled boolean not null default false);
create table public.exchange_rates (
  id bigint generated always as identity primary key,
  base text not null references public.currencies, quote text not null references public.currencies,
  rate numeric(18,8) not null check (rate > 0), source text,
  effective_at timestamptz not null default now()
);
create table public.pricing_rules (
  id uuid primary key default gen_random_uuid(),
  scope text not null check (scope in ('global','category','supplier','product','variant')),
  scope_id uuid, settings jsonb not null, is_active boolean not null default true,
  created_at timestamptz not null default now(),
  check ((scope = 'global') = (scope_id is null))
);
create table public.price_history (
  id bigint generated always as identity primary key,
  variant_id uuid not null references public.product_variants on delete cascade,
  old_minor bigint, new_minor bigint not null,
  actor uuid references public.profiles on delete set null,
  created_at timestamptz not null default now()
);
