-- Lummeo: levels, sentences, favorites, and tests schema

create table if not exists public.levels (
  id uuid primary key default gen_random_uuid(),
  code text unique not null check (code in ('A1', 'A2', 'B1', 'B2', 'C1')),
  title_uz text not null,
  title_ru text,
  title_en text,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

insert into public.levels (code, title_uz, title_ru, title_en, sort_order)
values
  ('A1', 'Boshlang‘ich (A1)', 'Начальный (A1)', 'Beginner (A1)', 1),
  ('A2', 'Asosiy (A2)', 'Базовый (A2)', 'Elementary (A2)', 2),
  ('B1', 'O‘rta (B1)', 'Средний (B1)', 'Intermediate (B1)', 3),
  ('B2', 'Yuqori o‘rta (B2)', 'Выше среднего (B2)', 'Upper Intermediate (B2)', 4)
on conflict (code) do nothing;

create table if not exists public.sentences (
  id uuid primary key default gen_random_uuid(),
  word_id uuid references public.words(id) on delete cascade,
  german text not null,
  uzbek text not null,
  russian text,
  english text,
  audio_url text,
  created_at timestamptz not null default now()
);

create table if not exists public.favorites (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  word_id uuid not null references public.words(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (user_id, word_id)
);

create table if not exists public.tests (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title_uz text not null,
  title_ru text,
  title_en text,
  description_uz text,
  level_code text not null default 'A1',
  time_limit_seconds int not null default 300,
  is_published boolean not null default true,
  created_by uuid references public.users(id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.test_questions (
  id uuid primary key default gen_random_uuid(),
  test_id uuid not null references public.tests(id) on delete cascade,
  word_id uuid references public.words(id) on delete set null,
  question_type text not null check (question_type in ('multiple_choice', 'article', 'translation', 'listening')),
  prompt text not null,
  options jsonb not null default '[]'::jsonb,
  correct_answer text not null,
  explanation_uz text,
  sort_order int not null default 0
);

create table if not exists public.test_attempts (
  id uuid primary key default gen_random_uuid(),
  test_id uuid not null references public.tests(id) on delete cascade,
  user_id uuid not null references public.users(id) on delete cascade,
  score int not null default 0,
  total_questions int not null default 0,
  duration_seconds int not null default 0,
  completed_at timestamptz not null default now()
);

create table if not exists public.test_answers (
  id uuid primary key default gen_random_uuid(),
  attempt_id uuid not null references public.test_attempts(id) on delete cascade,
  question_id uuid not null references public.test_questions(id) on delete cascade,
  selected_answer text not null,
  is_correct boolean not null default false
);

-- Indexes
create index if not exists idx_sentences_word_id on public.sentences(word_id);
create index if not exists idx_favorites_user_id on public.favorites(user_id);
create index if not exists idx_test_questions_test_id on public.test_questions(test_id);
create index if not exists idx_test_attempts_user_id on public.test_attempts(user_id);

-- RLS Policies
alter table public.levels enable row level security;
alter table public.sentences enable row level security;
alter table public.favorites enable row level security;
alter table public.tests enable row level security;
alter table public.test_questions enable row level security;
alter table public.test_attempts enable row level security;
alter table public.test_answers enable row level security;

drop policy if exists "levels_public_read" on public.levels;
create policy "levels_public_read" on public.levels for select using (true);

drop policy if exists "sentences_public_read" on public.sentences;
create policy "sentences_public_read" on public.sentences for select using (true);

drop policy if exists "favorites_own_all" on public.favorites;
create policy "favorites_own_all" on public.favorites
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "tests_public_read" on public.tests;
create policy "tests_public_read" on public.tests for select using (is_published = true);

drop policy if exists "test_questions_public_read" on public.test_questions;
create policy "test_questions_public_read" on public.test_questions for select using (true);

drop policy if exists "test_attempts_own_all" on public.test_attempts;
create policy "test_attempts_own_all" on public.test_attempts
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "test_answers_own_all" on public.test_answers;
create policy "test_answers_own_all" on public.test_answers
  for all using (
    exists (
      select 1 from public.test_attempts a
      where a.id = attempt_id and a.user_id = auth.uid()
    )
  );
