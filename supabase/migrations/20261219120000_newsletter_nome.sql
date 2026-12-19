-- Newsletter: guardar também o primeiro nome (opcional)
alter table public.newsletter_subscribers
  add column if not exists first_name text;
