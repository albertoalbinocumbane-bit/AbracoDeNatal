begin;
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


-- AbracoDeNatal.com: foco exclusivo em crianças vulneráveis e orfanatos
-- Executar DEPOIS de 20261217120000 e 20261218120000

-- 1) Orfanatos verificados (só o administrador insere/aprova)
create table if not exists public.orphanages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  location text not null,
  children_count integer not null check (children_count > 0),
  verified boolean not null default false,
  created_at timestamptz not null default now()
);
alter table public.orphanages enable row level security;

-- 2) Doações: objetivo obrigatório (só objetivos infantis) + orfanato opcional
alter table public.donations
  add column if not exists objective text not null default 'apoio_orfanatos',
  add column if not exists orphanage_id uuid references public.orphanages (id) on delete set null;

alter table public.donations drop constraint if exists donations_objective_check;
alter table public.donations
  add constraint donations_objective_check
  check (objective in (
    'alimentacao_infantil',
    'apoio_orfanatos',
    'saude_higiene',
    'educacao_material_escolar',
    'natal_brinquedos_roupa'
  ));

-- 3) Beneficiários: orfanatos, centros de acolhimento ou tutores legais
do $$
begin
  if exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'beneficiaries' and column_name = 'family_size'
  ) then
    alter table public.beneficiaries rename column family_size to children_count;
  end if;
end $$;

alter table public.beneficiaries
  add column if not exists organization_type text not null default 'legal_guardian',
  add column if not exists organization_name text,
  add column if not exists registration_number text;

alter table public.beneficiaries drop constraint if exists beneficiaries_organization_type_check;
alter table public.beneficiaries
  add constraint beneficiaries_organization_type_check
  check (organization_type in ('orphanage', 'child_shelter', 'legal_guardian'));


-- Newsletter: guardar também o primeiro nome (opcional)
alter table public.newsletter_subscribers
  add column if not exists first_name text;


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

grant select, insert, update, delete on public.staff_roles, public.audit_logs, public.site_content,
public.donations, public.beneficiaries, public.orphanages, public.newsletter_subscribers to service_role;
notify pgrst, 'reload schema';
commit;
select to_regclass('public.staff_roles') as tabela_criada;