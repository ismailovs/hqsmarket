alter table public.store_applications
  add column if not exists oferta_version text,
  add column if not exists oferta_accepted_at timestamptz;
