-- Área de gestão: papéis (Super Admin / Admin), auditoria, conteúdo editável e estado das doações
-- Executar DEPOIS das migrações anteriores.

-- 1) Quem faz parte da equipa e com que papel
create table if not exists public.staff_roles (
  user_id uuid primary key references auth.users (id) on delete cascade,
  role text not null check (role in ('super_admin', 'admin')),
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now()
);

-- 2) Registo de auditoria (quem fez o quê e quando)
create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid,
  actor_email text,
  action text not null,
  entity text not null,
  entity_id text,
  details jsonb,
  created_at timestamptz not null default now()
);
create index if not exists audit_logs_created_at_idx on public.audit_logs (created_at desc);

-- 3) Conteúdo do site editável (hero, necessidades, transparência, FAQ)
create table if not exists public.site_content (
  key text primary key,
  value jsonb not null,
  updated_by uuid references auth.users (id) on delete set null,
  updated_at timestamptz not null default now()
);

-- 4) Estado das doações
alter table public.donations
  add column if not exists status text not null default 'pendente';
alter table public.donations drop constraint if exists donations_status_check;
alter table public.donations
  add constraint donations_status_check check (status in ('pendente', 'confirmada', 'cancelada'));

-- Só o servidor (chave de serviço) acede a estas tabelas
alter table public.staff_roles enable row level security;
alter table public.audit_logs enable row level security;
alter table public.site_content enable row level security;

-- 5) PRIMEIRO SUPER ADMINISTRADOR
-- Crie primeiro uma conta no site com o seu e-mail e depois execute (troque o e-mail):
--
-- insert into public.staff_roles (user_id, role)
-- select id, 'super_admin' from auth.users where email = 'SEU_EMAIL@gmail.com'
-- on conflict (user_id) do update set role = 'super_admin';
