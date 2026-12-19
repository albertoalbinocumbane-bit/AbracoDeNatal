-- Cadastro de doadores (via Supabase Auth) e de beneficiários

-- Cada doação passa a ficar ligada ao doador que fez login
alter table public.donations
  add column if not exists user_id uuid references auth.users (id) on delete set null;

-- Famílias que se cadastram para receber apoio
create table if not exists public.beneficiaries (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  phone text not null unique,          -- número M-Pesa / e-Mola
  province text not null,
  district text not null,
  family_size int not null check (family_size > 0),
  needs text,
  status text not null default 'pendente'
    check (status in ('pendente', 'aprovado', 'rejeitado')),
  created_at timestamptz not null default now()
);

alter table public.beneficiaries enable row level security;
