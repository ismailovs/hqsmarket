-- Public search should only return active (in-stock) store products.
-- Store panel "pause" sets in_stock = false.
drop function if exists public.search_products(
  text, uuid, uuid, boolean, boolean, double precision, double precision, integer
);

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
  store_landmark text,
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
    s.landmark as store_landmark,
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
    and sp.in_stock = true
    and (p_city_id is null or s.city_id = p_city_id)
    and (p_category_id is null or p.category_id = p_category_id)
    and (not p_delivery_only or s.delivery_available = true)
    and (
      p.search_vector @@ ts_query
      or p.name_uz ilike '%' || search_query || '%'
      or p.name_ru ilike '%' || search_query || '%'
      or coalesce(p.brand, '') ilike '%' || search_query || '%'
      or coalesce(p.sku, '') ilike '%' || search_query || '%'
    )
  order by
    sp.price asc,
    distance_km asc nulls last
  limit p_limit;
end;
$$;
