-- Tabelas para o projeto MozFloods (Next.js + Supabase)

create table if not exists public.donations (
  id uuid primary key default gen_random_uuid(),
  amount numeric(10, 2) not null check (amount > 0),
  frequency text not null check (frequency in ('once', 'monthly')),
  donor_name text,
  donor_email text,
  created_at timestamptz not null default now()
);

create table if not exists public.newsletter_subscribers (
  id uuid primary key default gen_random_uuid(),
  email text unique not null,
  created_at timestamptz not null default now()
);

alter table public.donations enable row level security;
alter table public.newsletter_subscribers enable row level security;
