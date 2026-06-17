-- Building Materials Bot - Initial Schema

create extension if not exists "pgcrypto";
create extension if not exists "pg_trgm";

-- Enums
create type public.language as enum ('uz', 'ru');
create type public.user_role as enum ('buyer', 'store_owner', 'store_staff', 'super_admin');
create type public.order_status as enum ('new', 'confirmed', 'ready', 'delivered', 'cancelled');
create type public.delivery_type as enum ('pickup', 'delivery');
create type public.lead_status as enum ('new', 'contacted', 'closed');
create type public.store_status as enum ('pending', 'approved', 'rejected', 'suspended');
create type public.import_status as enum ('pending', 'processing', 'completed', 'failed');

-- Geography
create table public.regions (
  id uuid primary key default gen_random_uuid(),
  name_uz text not null,
  name_ru text not null,
  code text not null unique,
  created_at timestamptz not null default now()
);

create table public.cities (
  id uuid primary key default gen_random_uuid(),
  region_id uuid not null references public.regions(id) on delete cascade,
  name_uz text not null,
  name_ru text not null,
  lat double precision,
  lng double precision,
  created_at timestamptz not null default now()
);

create table public.districts (
  id uuid primary key default gen_random_uuid(),
  city_id uuid not null references public.cities(id) on delete cascade,
  name_uz text not null,
  name_ru text not null,
  created_at timestamptz not null default now()
);

-- Users (Telegram buyers + staff linked via telegram_id)
create table public.users (
  id uuid primary key default gen_random_uuid(),
  telegram_id bigint not null unique,
  language public.language not null default 'uz',
  city_id uuid references public.cities(id) on delete set null,
  district_id uuid references public.districts(id) on delete set null,
  lat double precision,
  lng double precision,
  phone text,
  role public.user_role not null default 'buyer',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Categories & Products
create table public.categories (
  id uuid primary key default gen_random_uuid(),
  name_uz text not null,
  name_ru text not null,
  slug text not null unique,
  created_at timestamptz not null default now()
);

create table public.products (
  id uuid primary key default gen_random_uuid(),
  category_id uuid not null references public.categories(id) on delete restrict,
  name_uz text not null,
  name_ru text not null,
  brand text,
  unit text not null,
  sku text,
  search_vector tsvector generated always as (
    setweight(to_tsvector('simple', coalesce(name_uz, '')), 'A') ||
    setweight(to_tsvector('simple', coalesce(name_ru, '')), 'A') ||
    setweight(to_tsvector('simple', coalesce(brand, '')), 'B') ||
    setweight(to_tsvector('simple', coalesce(sku, '')), 'B')
  ) stored,
  created_at timestamptz not null default now()
);

create index products_search_idx on public.products using gin (search_vector);
create index products_name_uz_trgm on public.products using gin (name_uz gin_trgm_ops);
create index products_name_ru_trgm on public.products using gin (name_ru gin_trgm_ops);

-- Stores
create table public.stores (
  id uuid primary key default gen_random_uuid(),
  city_id uuid not null references public.cities(id) on delete restrict,
  district_id uuid references public.districts(id) on delete set null,
  name text not null,
  phone text not null,
  address text not null,
  lat double precision not null,
  lng double precision not null,
  working_hours jsonb not null default '{"mon-fri":"09:00-18:00","sat":"09:00-15:00","sun":"closed"}'::jsonb,
  is_active boolean not null default true,
  delivery_available boolean not null default false,
  delivery_radius_km integer not null default 10,
  min_order_amount numeric(12,2) not null default 0,
  owner_telegram_id bigint,
  status public.store_status not null default 'pending',
  rating_avg numeric(3,2) not null default 0,
  rating_count integer not null default 0,
  api_key text unique,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.store_staff (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores(id) on delete cascade,
  user_id uuid not null references public.users(id) on delete cascade,
  role text not null default 'staff',
  created_at timestamptz not null default now(),
  unique (store_id, user_id)
);

create table public.store_products (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores(id) on delete cascade,
  product_id uuid not null references public.products(id) on delete cascade,
  price numeric(12,2) not null check (price >= 0),
  price_bulk numeric(12,2) check (price_bulk >= 0),
  bulk_min_qty integer check (bulk_min_qty > 0),
  stock_qty integer not null default 0 check (stock_qty >= 0),
  in_stock boolean not null default true,
  updated_at timestamptz not null default now(),
  unique (store_id, product_id)
);

create index store_products_store_idx on public.store_products(store_id);
create index store_products_product_idx on public.store_products(product_id);
create index store_products_price_idx on public.store_products(price);

-- Orders & Leads
create table public.orders (
  id uuid primary key default gen_random_uuid(),
  telegram_user_id bigint not null,
  store_id uuid not null references public.stores(id) on delete restrict,
  status public.order_status not null default 'new',
  total numeric(12,2) not null default 0,
  delivery_type public.delivery_type not null default 'pickup',
  delivery_address text,
  phone text not null,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  store_product_id uuid not null references public.store_products(id) on delete restrict,
  product_name text not null,
  unit text not null,
  quantity integer not null check (quantity > 0),
  unit_price numeric(12,2) not null,
  total_price numeric(12,2) not null
);

create table public.leads (
  id uuid primary key default gen_random_uuid(),
  telegram_user_id bigint not null,
  store_id uuid not null references public.stores(id) on delete cascade,
  store_product_id uuid references public.store_products(id) on delete set null,
  product_name text not null,
  quantity integer not null default 1,
  phone text,
  message text,
  status public.lead_status not null default 'new',
  created_at timestamptz not null default now()
);

create table public.complaints (
  id uuid primary key default gen_random_uuid(),
  telegram_user_id bigint not null,
  store_id uuid not null references public.stores(id) on delete cascade,
  store_product_id uuid references public.store_products(id) on delete set null,
  message text not null,
  created_at timestamptz not null default now()
);

create table public.store_ratings (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores(id) on delete cascade,
  telegram_user_id bigint not null,
  order_id uuid references public.orders(id) on delete set null,
  rating integer not null check (rating between 1 and 5),
  comment text,
  created_at timestamptz not null default now(),
  unique (store_id, telegram_user_id, order_id)
);

-- Price imports
create table public.price_imports (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores(id) on delete cascade,
  source text not null default 'csv',
  status public.import_status not null default 'pending',
  items_total integer not null default 0,
  items_success integer not null default 0,
  items_failed integer not null default 0,
  error_log jsonb,
  created_at timestamptz not null default now(),
  completed_at timestamptz
);

-- Store applications
create table public.store_applications (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  phone text not null,
  address text not null,
  city_id uuid not null references public.cities(id) on delete restrict,
  owner_telegram_id bigint not null,
  status public.store_status not null default 'pending',
  notes text,
  created_at timestamptz not null default now()
);

-- Search function
create or replace function public.search_products(
  search_query text,
  p_city_id uuid default null,
  p_category_id uuid default null,
  p_in_stock_only boolean default false,
  p_delivery_only boolean default false,
  p_user_lat double precision default null,
  p_user_lng double precision default null,
  p_limit integer default 20
)
returns table (
  store_product_id uuid,
  product_id uuid,
  store_id uuid,
  product_name_uz text,
  product_name_ru text,
  brand text,
  unit text,
  category_name_uz text,
  category_name_ru text,
  store_name text,
  store_phone text,
  store_address text,
  lat double precision,
  lng double precision,
  price numeric,
  price_bulk numeric,
  bulk_min_qty integer,
  stock_qty integer,
  in_stock boolean,
  updated_at timestamptz,
  distance_km double precision,
  delivery_available boolean,
  store_rating_avg numeric
)
language plpgsql
stable
as $$
declare
  ts_query tsquery;
begin
  ts_query := plainto_tsquery('simple', search_query);

  return query
  select
    sp.id as store_product_id,
    p.id as product_id,
    s.id as store_id,
    p.name_uz as product_name_uz,
    p.name_ru as product_name_ru,
    p.brand,
    p.unit,
    c.name_uz as category_name_uz,
    c.name_ru as category_name_ru,
    s.name as store_name,
    s.phone as store_phone,
    s.address as store_address,
    s.lat,
    s.lng,
    sp.price,
    sp.price_bulk,
    sp.bulk_min_qty,
    sp.stock_qty,
    sp.in_stock,
    sp.updated_at,
    case
      when p_user_lat is not null and p_user_lng is not null then
        6371 * acos(
          least(1.0, greatest(-1.0,
            cos(radians(p_user_lat)) * cos(radians(s.lat)) *
            cos(radians(s.lng) - radians(p_user_lng)) +
            sin(radians(p_user_lat)) * sin(radians(s.lat))
          ))
        )
      else null
    end as distance_km,
    s.delivery_available,
    s.rating_avg as store_rating_avg
  from public.store_products sp
  join public.products p on p.id = sp.product_id
  join public.categories c on c.id = p.category_id
  join public.stores s on s.id = sp.store_id
  where s.is_active = true
    and s.status = 'approved'
    and (p_city_id is null or s.city_id = p_city_id)
    and (p_category_id is null or p.category_id = p_category_id)
    and (not p_in_stock_only or sp.in_stock = true)
    and (not p_delivery_only or s.delivery_available = true)
    and (
      p.search_vector @@ ts_query
      or p.name_uz ilike '%' || search_query || '%'
      or p.name_ru ilike '%' || search_query || '%'
      or coalesce(p.brand, '') ilike '%' || search_query || '%'
      or coalesce(p.sku, '') ilike '%' || search_query || '%'
    )
  order by
    ts_rank(p.search_vector, ts_query) desc,
    sp.price asc,
    distance_km asc nulls last,
    s.rating_avg desc
  limit p_limit;
end;
$$;

-- Multi-item search: stores covering most items
create or replace function public.search_multi_products(
  search_queries text[],
  p_city_id uuid default null,
  p_user_lat double precision default null,
  p_user_lng double precision default null,
  p_limit integer default 10
)
returns table (
  store_id uuid,
  store_name text,
  store_phone text,
  store_address text,
  lat double precision,
  lng double precision,
  items_found integer,
  items_total integer,
  total_price numeric,
  distance_km double precision,
  delivery_available boolean,
  store_rating_avg numeric,
  matched_items jsonb
)
language plpgsql
stable
as $$
begin
  return query
  with queries as (
    select unnest(search_queries) as q
  ),
  matches as (
    select distinct on (s.id, p.id, q.q)
      s.id as store_id,
      s.name as store_name,
      s.phone as store_phone,
      s.address as store_address,
      s.lat,
      s.lng,
      s.delivery_available,
      s.rating_avg,
      q.q as query_text,
      p.id as product_id,
      p.name_uz,
      p.name_ru,
      p.unit,
      sp.id as store_product_id,
      sp.price,
      sp.in_stock
    from queries q
    cross join lateral public.search_products(
      q.q, p_city_id, null, false, false, p_user_lat, p_user_lng, 5
    ) sr
    join public.store_products sp on sp.id = sr.store_product_id
    join public.products p on p.id = sp.product_id
    join public.stores s on s.id = sp.store_id
  ),
  aggregated as (
    select
      m.store_id,
      max(m.store_name) as store_name,
      max(m.store_phone) as store_phone,
      max(m.store_address) as store_address,
      max(m.lat) as lat,
      max(m.lng) as lng,
      max(m.delivery_available::int)::boolean as delivery_available,
      max(m.rating_avg) as store_rating_avg,
      count(distinct m.query_text) as items_found,
      (select count(*) from queries) as items_total,
      sum(m.price) as total_price,
      jsonb_agg(jsonb_build_object(
        'query', m.query_text,
        'product_name_uz', m.name_uz,
        'product_name_ru', m.name_ru,
        'unit', m.unit,
        'price', m.price,
        'in_stock', m.in_stock,
        'store_product_id', m.store_product_id
      )) as matched_items
    from matches m
    group by m.store_id
  )
  select
    a.store_id,
    a.store_name,
    a.store_phone,
    a.store_address,
    a.lat,
    a.lng,
    a.items_found::integer,
    a.items_total::integer,
    a.total_price,
    case
      when p_user_lat is not null and p_user_lng is not null then
        6371 * acos(
          least(1.0, greatest(-1.0,
            cos(radians(p_user_lat)) * cos(radians(a.lat)) *
            cos(radians(a.lng) - radians(p_user_lng)) +
            sin(radians(p_user_lat)) * sin(radians(a.lat))
          ))
        )
      else null
    end as distance_km,
    a.delivery_available,
    a.store_rating_avg,
    a.matched_items
  from aggregated a
  order by a.items_found desc, a.total_price asc, distance_km asc nulls last
  limit p_limit;
end;
$$;

-- Updated_at triggers
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger users_updated_at before update on public.users
  for each row execute function public.set_updated_at();
create trigger stores_updated_at before update on public.stores
  for each row execute function public.set_updated_at();
create trigger store_products_updated_at before update on public.store_products
  for each row execute function public.set_updated_at();
create trigger orders_updated_at before update on public.orders
  for each row execute function public.set_updated_at();

-- RLS
alter table public.regions enable row level security;
alter table public.cities enable row level security;
alter table public.districts enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.stores enable row level security;
alter table public.store_products enable row level security;
alter table public.users enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.leads enable row level security;
alter table public.complaints enable row level security;
alter table public.store_ratings enable row level security;
alter table public.price_imports enable row level security;
alter table public.store_applications enable row level security;
alter table public.store_staff enable row level security;

-- Public read policies
create policy "Public read regions" on public.regions for select using (true);
create policy "Public read cities" on public.cities for select using (true);
create policy "Public read districts" on public.districts for select using (true);
create policy "Public read categories" on public.categories for select using (true);
create policy "Public read products" on public.products for select using (true);
create policy "Public read approved stores" on public.stores for select using (status = 'approved' and is_active = true);
create policy "Public read store products" on public.store_products for select using (
  exists (select 1 from public.stores s where s.id = store_id and s.status = 'approved' and s.is_active = true)
);

-- Service role handles writes via backend; anon can read search data
create policy "Users read own" on public.users for select using (true);
create policy "Users insert own" on public.users for insert with check (true);
create policy "Users update own" on public.users for update using (true);

create policy "Orders readable" on public.orders for select using (true);
create policy "Orders insertable" on public.orders for insert with check (true);
create policy "Orders updatable" on public.orders for update using (true);

create policy "Order items readable" on public.order_items for select using (true);
create policy "Order items insertable" on public.order_items for insert with check (true);

create policy "Leads readable" on public.leads for select using (true);
create policy "Leads insertable" on public.leads for insert with check (true);
create policy "Leads updatable" on public.leads for update using (true);

create policy "Complaints insertable" on public.complaints for insert with check (true);
create policy "Ratings insertable" on public.store_ratings for insert with check (true);
create policy "Ratings readable" on public.store_ratings for select using (true);
create policy "Store applications insertable" on public.store_applications for insert with check (true);
create policy "Store applications readable" on public.store_applications for select using (true);
create policy "Price imports readable" on public.price_imports for select using (true);
create policy "Price imports insertable" on public.price_imports for insert with check (true);
