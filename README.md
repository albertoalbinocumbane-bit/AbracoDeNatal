# AbracoDeNatal.com — Natal dos Pequenos Guerreiros (Projeto Escolar)

Plataforma educativa de doações dedicada exclusivamente a **crianças em situação de vulnerabilidade e orfanatos** em Moçambique.
Stack: **Next.js (App Router) + React + TypeScript + CSS + Supabase/SQL**.

## Estrutura
- `src/app/` — rotas (`/` e `/natal`), layout, `globals.css` e *Server Actions* (`actions/`: doações, orfanatos, cadastro, newsletter).
- `src/components/` — interface (`Hero`, `DonationModal`, `BeneficiaryForm`, `AuthModal`, ...) e `natal/` (página do Natal).
- `src/lib/` — tipos, dados, `objectives.ts` (objetivos de doação e tipos de cadastro) e clientes Supabase.
- `supabase/migrations/` — SQL: tabelas base, cadastro e foco em crianças/orfanatos (executar por ordem).

## Como executar
1. `npm install`
2. Copie `.env.example` para `.env.local` e preencha as chaves do Supabase.
3. Execute as migrações SQL no Supabase (SQL Editor), por ordem de data.
4. `npm run dev` e abra `http://localhost:3000`.
