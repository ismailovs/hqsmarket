alter table public.stores
  add column if not exists organization_name text,
  add column if not exists landmark text,
  add column if not exists contact_person text;
