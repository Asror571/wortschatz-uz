-- Phase 6 Migration: Editable CEFR Score Mapping Table + Shareable Test Certificates
-- ROLLBACK NOTES:
--   drop table if exists public.test_certificates cascade;
--   drop table if exists public.cefr_score_mappings cascade;

create table if not exists public.cefr_score_mappings (
  level text primary key check (level in ('A0', 'A1', 'A2', 'B1', 'B2')),
  min_score integer not null check (min_score between 0 and 100),
  max_score integer not null check (max_score between 0 and 100 and max_score >= min_score),
  label_uz text not null,
  updated_at timestamptz not null default now()
);

insert into public.cefr_score_mappings (level, min_score, max_score, label_uz)
values
  ('A0', 0, 24, 'A0 — Mutlaq boshlang‘ich'),
  ('A1', 25, 49, 'A1 — Boshlang‘ich'),
  ('A2', 50, 69, 'A2 — Asosiy daraja'),
  ('B1', 70, 84, 'B1 — Mustaqil daraja'),
  ('B2', 85, 100, 'B2 — Yuqori o‘rta daraja')
on conflict (level) do nothing;

create table if not exists public.test_certificates (
  id uuid primary key default gen_random_uuid(),
  code text unique not null,
  user_id uuid references auth.users(id) on delete set null,
  display_name text not null,
  estimated_cefr text not null check (estimated_cefr in ('A0', 'A1', 'A2', 'B1', 'B2')),
  overall_score integer not null check (overall_score between 0 and 100),
  skill_scores jsonb not null default '{}'::jsonb,
  issued_at timestamptz not null default now()
);

alter table public.cefr_score_mappings enable row level security;
alter table public.test_certificates enable row level security;

drop policy if exists "cefr_mappings_public_read" on public.cefr_score_mappings;
create policy "cefr_mappings_public_read" on public.cefr_score_mappings
  for select using (true);

drop policy if exists "test_certificates_public_verify" on public.test_certificates;
create policy "test_certificates_public_verify" on public.test_certificates
  for select using (true);

drop policy if exists "test_certificates_own_insert" on public.test_certificates;
create policy "test_certificates_own_insert" on public.test_certificates
  for insert to authenticated
  with check (auth.uid() = user_id);
