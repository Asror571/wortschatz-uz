-- Lummeo: Wisdom-grade German Dictionary Schema (pg_trgm fuzzy search) + Startup Billing & Referrals

do $$
begin
  create extension if not exists pg_trgm;
exception when others then
  -- Embedded test runtimes (e.g. PGLite) may not bundle pg_trgm; Supabase Postgres enables it.
  null;
end $$;

-- 1. Core Dictionary Entries (draft -> reviewed workflow)
create table if not exists public.dict_entries (
  id uuid primary key default gen_random_uuid(),
  lemma text not null,
  slug text unique not null,
  pos text not null check (pos in ('noun', 'verb', 'adjective', 'adverb', 'phrase', 'other')),
  gender text check (gender in ('der', 'die', 'das')),
  plural text,
  cefr_level text not null default 'A1' check (cefr_level in ('A0', 'A1', 'A2', 'B1', 'B2', 'C1')),
  cert_tag text check (cert_tag in ('Goethe', 'ÖSD', 'telc')),
  frequency_rank int,
  ipa text,
  audio_url text,
  image_url text,
  status text not null default 'draft' check (status in ('draft', 'reviewed')),
  verified_by uuid references public.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.dict_translations (
  id uuid primary key default gen_random_uuid(),
  entry_id uuid not null references public.dict_entries(id) on delete cascade,
  sense_order int not null default 1,
  uz_text text not null,
  definition_de text,
  note_uz text,
  status text not null default 'draft' check (status in ('draft', 'reviewed'))
);

create table if not exists public.dict_examples (
  id uuid primary key default gen_random_uuid(),
  entry_id uuid not null references public.dict_entries(id) on delete cascade,
  de_text text not null,
  uz_text text not null,
  pattern_tag text,
  cefr_level text not null default 'A1'
);

create table if not exists public.dict_collocations (
  id uuid primary key default gen_random_uuid(),
  entry_id uuid not null references public.dict_entries(id) on delete cascade,
  group_title text not null default 'Asosiy birikmalar',
  de_text text not null,
  uz_text text not null,
  rection text,
  example_de text
);

create table if not exists public.dict_verb_forms (
  entry_id uuid primary key references public.dict_entries(id) on delete cascade,
  praesens text not null,
  praeteritum text not null,
  perfekt text not null,
  aux text not null check (aux in ('haben', 'sein')),
  separable boolean not null default false
);

create table if not exists public.dict_differences (
  id uuid primary key default gen_random_uuid(),
  entry_a uuid not null references public.dict_entries(id) on delete cascade,
  entry_b uuid not null references public.dict_entries(id) on delete cascade,
  pair_label text not null,
  uz_explanation text not null,
  examples jsonb not null default '[]'::jsonb
);

-- 2. Custom User Word Lists (My Words with icon/cover)
create table if not exists public.user_word_lists (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  title text not null,
  icon_emoji text not null default '📚',
  cover_color text not null default '#4338CA',
  created_at timestamptz not null default now()
);

create table if not exists public.user_word_list_items (
  id uuid primary key default gen_random_uuid(),
  list_id uuid not null references public.user_word_lists(id) on delete cascade,
  entry_slug text not null,
  german text not null,
  uzbek text not null,
  article text check (article in ('der', 'die', 'das')),
  added_at timestamptz not null default now(),
  unique (list_id, entry_slug)
);

-- 3. Startup Monetization: Subscriptions & Referrals
create table if not exists public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  plan text not null check (plan in ('free', 'monthly', 'semiannual', 'yearly')),
  provider text not null check (provider in ('payme', 'click', 'uzum', 'apple', 'google', 'test')),
  external_order_id text,
  amount_uzs int not null default 0,
  status text not null default 'active' check (status in ('pending', 'active', 'cancelled', 'expired')),
  started_at timestamptz not null default now(),
  expires_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.referrals (
  id uuid primary key default gen_random_uuid(),
  referrer_id uuid not null references public.users(id) on delete cascade,
  code text unique not null,
  referred_user_id uuid references public.users(id) on delete set null,
  reward_days int not null default 7,
  redeemed_at timestamptz,
  created_at timestamptz not null default now()
);

-- Trigram & Full-Text Search Indexes (DE -> UZ and UZ -> DE)
create index if not exists idx_dict_entries_lemma_lower
  on public.dict_entries (lower(lemma));
create index if not exists idx_dict_entries_freq
  on public.dict_entries (frequency_rank asc nulls last);
create index if not exists idx_dict_translations_uz_lower
  on public.dict_translations (lower(uz_text));
create index if not exists idx_subscriptions_user
  on public.subscriptions (user_id, status);

do $$
begin
  if exists (select 1 from pg_extension where extname = 'pg_trgm') then
    execute 'create index if not exists idx_dict_entries_lemma_trgm on public.dict_entries using gin (lemma gin_trgm_ops)';
    execute 'create index if not exists idx_dict_translations_uz_trgm on public.dict_translations using gin (uz_text gin_trgm_ops)';
  end if;
end $$;

-- Enable RLS
alter table public.dict_entries enable row level security;
alter table public.dict_translations enable row level security;
alter table public.dict_examples enable row level security;
alter table public.dict_collocations enable row level security;
alter table public.dict_verb_forms enable row level security;
alter table public.dict_differences enable row level security;
alter table public.user_word_lists enable row level security;
alter table public.user_word_list_items enable row level security;
alter table public.subscriptions enable row level security;
alter table public.referrals enable row level security;

-- Public read on dictionary tables; admin full write
drop policy if exists "dict_entries_public_read" on public.dict_entries;
create policy "dict_entries_public_read" on public.dict_entries for select using (true);
drop policy if exists "dict_entries_admin_write" on public.dict_entries;
create policy "dict_entries_admin_write" on public.dict_entries
  for all using (public.is_lummeo_admin()) with check (public.is_lummeo_admin());

drop policy if exists "dict_translations_public_read" on public.dict_translations;
create policy "dict_translations_public_read" on public.dict_translations for select using (true);
drop policy if exists "dict_examples_public_read" on public.dict_examples;
create policy "dict_examples_public_read" on public.dict_examples for select using (true);
drop policy if exists "dict_collocations_public_read" on public.dict_collocations;
create policy "dict_collocations_public_read" on public.dict_collocations for select using (true);
drop policy if exists "dict_verb_forms_public_read" on public.dict_verb_forms;
create policy "dict_verb_forms_public_read" on public.dict_verb_forms for select using (true);
drop policy if exists "dict_differences_public_read" on public.dict_differences;
create policy "dict_differences_public_read" on public.dict_differences for select using (true);

-- User-owned tables
drop policy if exists "user_word_lists_own" on public.user_word_lists;
create policy "user_word_lists_own" on public.user_word_lists
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "user_word_list_items_own" on public.user_word_list_items;
create policy "user_word_list_items_own" on public.user_word_list_items
  for all using (
    exists (
      select 1 from public.user_word_lists l
      where l.id = list_id and l.user_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.user_word_lists l
      where l.id = list_id and l.user_id = auth.uid()
    )
  );

drop policy if exists "subscriptions_own_read" on public.subscriptions;
create policy "subscriptions_own_read" on public.subscriptions
  for select using (auth.uid() = user_id or public.is_lummeo_admin());

drop policy if exists "referrals_own" on public.referrals;
create policy "referrals_own" on public.referrals
  for all using (auth.uid() = referrer_id) with check (auth.uid() = referrer_id);
