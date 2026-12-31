-- Catalogue and suppliers. Money is always integer minor units.
create type public.availability as enum ('in_stock','preorder','out_of_stock','coming_soon');
create type public.publish_status as enum ('draft','pending_review','published','hidden','archived');

create table public.categories (
  id uuid primary key default gen_random_uuid(),
  parent_id uuid references public.categories on delete restrict,
  slug text not null unique,
  name text not null,
  description text,
  image_url text,
  banner_url text,
  seo_title text,
  seo_description text,
  is_visible boolean not null default true,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  check (parent_id is distinct from id)
);
create table public.brands (id uuid primary key default gen_random_uuid(), slug text not null unique, name text not null);
create table public.products (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  description text not null default '',
  specifications jsonb not null default '{}',
  brand_id uuid references public.brands on delete set null,
  status public.publish_status not null default 'draft',
  is_featured boolean not null default false,
  published_at timestamptz,
  search_vector tsvector generated always as
    (setweight(to_tsvector('english', title), 'A') || setweight(to_tsvector('english', description), 'B')) stored,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index products_search on public.products using gin (search_vector);
create index products_title_trgm on public.products using gin (title gin_trgm_ops);
create index products_published on public.products (published_at desc) where status = 'published';
create trigger products_updated before update on public.products for each row execute function public.set_updated_at();

create table public.product_variants (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products on delete cascade,
  sku text not null unique,
  colour text,
  size text,
  price_minor bigint not null check (price_minor >= 0),
  compare_at_minor bigint check (compare_at_minor is null or compare_at_minor > price_minor),
  currency text not null default 'GHS' check (currency = 'GHS'),
  availability public.availability not null default 'out_of_stock',
  preorder_limit int check (preorder_limit is null or preorder_limit >= 0),
  preorder_count int not null default 0 check (preorder_count >= 0),
  expected_arrival_from date,
  expected_arrival_to date,
  preorder_message text,
  preorder_terms text,
  pickup_available boolean not null default true,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (preorder_limit is null or preorder_count <= preorder_limit),
  check (expected_arrival_to is null or expected_arrival_from is null or expected_arrival_to >= expected_arrival_from)
);
create index product_variants_product on public.product_variants (product_id);
create trigger variants_updated before update on public.product_variants for each row execute function public.set_updated_at();

create table public.product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products on delete cascade,
  variant_id uuid references public.product_variants on delete set null,
  url text not null,
  cloudinary_public_id text,
  alt text not null default '',
  kind text not null default 'image' check (kind in ('image','video')),
  sort_order int not null default 0
);
create index product_images_product on public.product_images (product_id, sort_order);
create table public.product_attributes (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products on delete cascade,
  name text not null, value text not null
);
create table public.product_categories (
  product_id uuid not null references public.products on delete cascade,
  category_id uuid not null references public.categories on delete cascade,
  primary key (product_id, category_id)
);
create index product_categories_category on public.product_categories (category_id);
create table public.collections (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique, title text not null, description text, image_url text,
  is_published boolean not null default false, sort_order int not null default 0
);
create table public.collection_products (
  collection_id uuid not null references public.collections on delete cascade,
  product_id uuid not null references public.products on delete cascade,
  sort_order int not null default 0,
  primary key (collection_id, product_id)
);

-- Supplier data (including costs) lives only in staff-readable tables.
create table public.suppliers (
  id uuid primary key default gen_random_uuid(),
  name text not null, platform text not null, website text, notes text,
  is_approved boolean not null default false,
  created_at timestamptz not null default now()
);
create table public.supplier_products (
  id uuid primary key default gen_random_uuid(),
  supplier_id uuid not null references public.suppliers on delete restrict,
  variant_id uuid references public.product_variants on delete set null,
  external_id text not null, source_url text,
  cost_minor bigint check (cost_minor >= 0), cost_currency text,
  available boolean,
  unique (supplier_id, external_id)
);
create table public.import_jobs (
  id uuid primary key default gen_random_uuid(),
  supplier_id uuid references public.suppliers on delete set null,
  source text not null check (source in ('manual','csv','json','url','api','feed')),
  status text not null default 'queued' check (status in ('queued','running','completed','failed')),
  total int not null default 0, failed int not null default 0, error text,
  created_by uuid references public.profiles on delete set null,
  created_at timestamptz not null default now()
);
create table public.product_imports (
  id uuid primary key default gen_random_uuid(),
  job_id uuid not null references public.import_jobs on delete cascade,
  payload jsonb not null,
  status text not null default 'pending' check (status in ('pending','invalid','duplicate','drafted','approved','rejected')),
  errors jsonb, product_id uuid references public.products on delete set null
);
