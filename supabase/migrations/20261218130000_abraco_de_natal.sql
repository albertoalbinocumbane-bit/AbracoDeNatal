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
