alter table public.store_applications
  add column if not exists shop_name text,
  add column if not exists organization_name text,
  add column if not exists landmark text,
  add column if not exists contact_person text;

-- Backfill shop_name from legacy name column
update public.store_applications
set shop_name = name
where shop_name is null;
