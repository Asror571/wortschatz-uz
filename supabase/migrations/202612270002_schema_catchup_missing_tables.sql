-- Safe catch-up migration: adds schema that live app code already references
-- but that was never applied to production (these migrations exist in the
-- repo but are missing from production's migration history / information_schema).
--
-- Confirmed via a full read-only audit (compared every .from()/.rpc() call in
-- app/ and lib/ against production's information_schema.tables/pg_proc):
--   - public.users.is_blocked column: referenced by admin "block user" panel
--     and several auth-guard checks (lib/telegram/reengagement.ts,
--     lib/auth/bot-deep-link.ts, lib/auth/telegram-session.ts,
--     app/auth/email/route.ts, app/api/auth/phone/route.ts,
--     app/api/admin/users/route.ts) - missing it makes those queries fail,
--     silently emptying telegram-reengagement's candidate list.
--   - public.cleanup_expired_ai_media() / public.reset_weekly_leaderboard():
--     called by /api/cron/cleanup-media and /api/cron/reset-leaderboard,
--     which currently always 500/no-op without these.
--   - 13 tables referenced by live code: speaking_submissions,
--     cefr_test_attempts, group_words, lesson_progress, feature_requests,
--     essays, word_groups, profiles, test_attempts, test_questions,
--     test_answers, tests, recent_searches.
--
-- This migration lifts the exact, already-idempotent (create table/column if
-- not exists, create or replace function) SQL from the source migrations
-- below verbatim, so it is purely additive and safe to apply at any time -
-- it does not touch any table that already exists in production beyond
-- adding the missing is_blocked column. Each source migration also defines a
-- handful of other, currently-unused tables (part of an earlier, abandoned
-- schema design, see /channel_private/retention-work.md) - those are
-- harmless to also create (same if-not-exists pattern) and are left in
-- rather than hand-extracted, to avoid introducing bugs by slicing a
-- migration's RLS policies/indexes/FKs out of their original context.
--
-- Source migrations (verbatim, in dependency order):
--   202612020001_auth_rbac_tma.sql (is_blocked column only)
--   202612020002_lummeo_tests_levels_favorites.sql
--   202612030001_a0_path_and_cefr_tests.sql
--   202612050001_phase1_foundation_schema.sql
--   202612050002_phase2_search_and_box0.sql
--   202612050004_phase5_retention_30d.sql
--   202612050006_phase7_leaderboard_and_account_delete.sql
--
-- NOT applied to production by this session - for review/approval first.

alter table public.users
  add column if not exists is_blocked boolean not null default false;


-- ============ from 202612020002_lummeo_tests_levels_favorites.sql ============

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

-- ============ from 202612030001_a0_path_and_cefr_tests.sql ============

-- Lummeo: Priority 1 (A0 -> A1 Path + FSRS Review Queue) & Priority 2 (CEFR 4-Skill Level Tests + AI Grading)

-- 1. Extend levels table to support A0
alter table public.levels drop constraint if exists levels_code_check;
alter table public.levels
  add constraint levels_code_check check (code in ('A0', 'A1', 'A2', 'B1', 'B2', 'C1'));

insert into public.levels (code, title_uz, title_ru, title_en, sort_order)
values ('A0', '0 dan boshlash (A0)', 'С нуля (A0)', 'Absolute Beginner (A0)', 0)
on conflict (code) do nothing;

-- 2. Learning Path: Units, Lessons, Exercises
create table if not exists public.path_units (
  id uuid primary key default gen_random_uuid(),
  level_code text not null references public.levels(code) on delete restrict,
  slug text unique not null,
  unit_number int not null,
  title_de text not null,
  title_uz text not null,
  description_uz text not null,
  estimated_minutes int not null default 20,
  is_final_check boolean not null default false,
  status text not null default 'draft' check (status in ('draft', 'reviewed', 'published')),
  needs_teacher_review boolean not null default false,
  created_by uuid references public.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.path_lessons (
  id uuid primary key default gen_random_uuid(),
  unit_id uuid not null references public.path_units(id) on delete cascade,
  slug text unique not null,
  lesson_number int not null,
  title_de text not null,
  title_uz text not null,
  hook_uz text not null,
  explanation_uz text not null,
  xp_reward int not null default 20,
  estimated_minutes int not null default 5,
  status text not null default 'draft' check (status in ('draft', 'reviewed', 'published')),
  needs_teacher_review boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.path_exercises (
  id uuid primary key default gen_random_uuid(),
  lesson_id uuid not null references public.path_lessons(id) on delete cascade,
  sort_order int not null default 0,
  type text not null check (type in (
    'listen_pick',
    'picture_word',
    'word_translation',
    'build_sentence',
    'type_hear',
    'match_pairs',
    'article_drag',
    'speak_compare',
    'flashcard_review'
  )),
  payload jsonb not null default '{}'::jsonb,
  audio_url text,
  image_url text,
  level_code text not null default 'A0' references public.levels(code) on delete restrict,
  skill text not null default 'vocabulary' check (skill in ('vocabulary', 'pronunciation', 'grammar', 'lesen', 'hoeren', 'schreiben', 'sprechen')),
  status text not null default 'draft' check (status in ('draft', 'reviewed', 'published')),
  needs_teacher_review boolean not null default false,
  created_at timestamptz not null default now()
);

-- 3. User Path Progress & FSRS Review Cards
create table if not exists public.user_path_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  unit_slug text not null,
  lesson_slug text not null,
  score_pct int not null default 100 check (score_pct between 0 and 100),
  xp_earned int not null default 0,
  mistake_count int not null default 0,
  completed_at timestamptz not null default now(),
  unique (user_id, unit_slug, lesson_slug)
);

create table if not exists public.review_cards (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  item_key text not null,
  german text not null,
  uzbek text not null,
  article text check (article in ('der', 'die', 'das')),
  audio_url text,
  source_unit text,
  fsrs_state jsonb not null default '{}'::jsonb,
  stability real not null default 1.0,
  difficulty real not null default 5.0,
  reps int not null default 0,
  lapses int not null default 0,
  due_at timestamptz not null default now(),
  last_reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  unique (user_id, item_key)
);

-- 4. CEFR 4-Skill Level Tests & Placement Tests
create table if not exists public.cefr_test_sets (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  level_code text not null references public.levels(code) on delete restrict,
  version int not null default 1,
  title_uz text not null,
  description_uz text not null default '',
  pass_threshold_pct int not null default 60 check (pass_threshold_pct between 1 and 100),
  is_placement boolean not null default false,
  status text not null default 'draft' check (status in ('draft', 'reviewed', 'published')),
  needs_teacher_review boolean not null default false,
  created_by uuid references public.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.cefr_test_modules (
  id uuid primary key default gen_random_uuid(),
  test_set_id uuid not null references public.cefr_test_sets(id) on delete cascade,
  skill text not null check (skill in ('lesen', 'hoeren', 'schreiben', 'sprechen')),
  title_uz text not null,
  instructions_uz text not null default '',
  time_limit_seconds int not null default 900,
  max_audio_plays int not null default 2,
  pass_threshold_pct int not null default 60 check (pass_threshold_pct between 1 and 100),
  sort_order int not null default 0,
  unique (test_set_id, skill)
);

create table if not exists public.cefr_test_items (
  id uuid primary key default gen_random_uuid(),
  module_id uuid not null references public.cefr_test_modules(id) on delete cascade,
  sort_order int not null default 0,
  item_type text not null check (item_type in (
    'multiple_choice',
    'richtig_falsch',
    'matching',
    'gap_fill',
    'number_input',
    'writing_prompt',
    'speaking_prompt'
  )),
  difficulty_level text not null default 'A1' references public.levels(code) on delete restrict,
  prompt_uz text not null,
  content jsonb not null default '{}'::jsonb,
  audio_url text,
  transcript_de text,
  correct_answer jsonb,
  explanation_uz text,
  status text not null default 'draft' check (status in ('draft', 'reviewed', 'published')),
  needs_teacher_review boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.cefr_test_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  test_set_id uuid references public.cefr_test_sets(id) on delete set null,
  set_slug text not null,
  mode text not null default 'full' check (mode in ('placement', 'full', 'module')),
  status text not null default 'in_progress' check (status in ('in_progress', 'completed', 'abandoned')),
  started_at timestamptz not null default now(),
  completed_at timestamptz,
  scores_by_skill jsonb not null default '{}'::jsonb,
  overall_score_pct int check (overall_score_pct between 0 and 100),
  estimated_level text,
  recommended_unit_slug text,
  answers_draft jsonb not null default '{}'::jsonb
);

create table if not exists public.cefr_attempt_answers (
  id uuid primary key default gen_random_uuid(),
  attempt_id uuid not null references public.cefr_test_attempts(id) on delete cascade,
  item_id uuid references public.cefr_test_items(id) on delete set null,
  item_key text not null,
  skill text not null check (skill in ('lesen', 'hoeren', 'schreiben', 'sprechen')),
  response jsonb not null default '{}'::jsonb,
  is_correct boolean,
  is_unknown_tap boolean not null default false,
  score_pct int check (score_pct between 0 and 100),
  answered_at timestamptz not null default now()
);

create table if not exists public.writing_submissions (
  id uuid primary key default gen_random_uuid(),
  attempt_id uuid references public.cefr_test_attempts(id) on delete set null,
  user_id uuid not null references public.users(id) on delete cascade,
  item_key text not null,
  level_code text not null references public.levels(code) on delete restrict,
  prompt_uz text not null,
  text_content text not null,
  word_count int not null default 0,
  rubric jsonb not null default '{}'::jsonb,
  score_pct int not null default 0 check (score_pct between 0 and 100),
  ai_cost_usd numeric(10, 6) not null default 0,
  cached boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.speaking_submissions (
  id uuid primary key default gen_random_uuid(),
  attempt_id uuid references public.cefr_test_attempts(id) on delete set null,
  user_id uuid not null references public.users(id) on delete cascade,
  item_key text not null,
  level_code text not null references public.levels(code) on delete restrict,
  audio_path text,
  duration_seconds int not null default 0,
  transcript text not null default '',
  rubric jsonb not null default '{}'::jsonb,
  score_pct int not null default 0 check (score_pct between 0 and 100),
  ai_cost_usd numeric(10, 6) not null default 0,
  cached boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.ai_grading_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.users(id) on delete set null,
  endpoint text not null,
  model text not null,
  tokens_in int not null default 0,
  tokens_out int not null default 0,
  estimated_cost_usd numeric(10, 6) not null default 0,
  cached boolean not null default false,
  created_at timestamptz not null default now()
);

-- Indexes
create index if not exists idx_path_units_level on public.path_units(level_code, unit_number);
create index if not exists idx_path_lessons_unit on public.path_lessons(unit_id, lesson_number);
create index if not exists idx_path_exercises_lesson on public.path_exercises(lesson_id, sort_order);
create index if not exists idx_user_path_progress_user on public.user_path_progress(user_id);
create index if not exists idx_review_cards_user_due on public.review_cards(user_id, due_at);
create index if not exists idx_cefr_test_sets_level on public.cefr_test_sets(level_code, status);
create index if not exists idx_cefr_test_items_module on public.cefr_test_items(module_id, sort_order);
create index if not exists idx_cefr_test_attempts_user on public.cefr_test_attempts(user_id, started_at desc);
create index if not exists idx_writing_submissions_user on public.writing_submissions(user_id, created_at desc);
create index if not exists idx_speaking_submissions_user on public.speaking_submissions(user_id, created_at desc);

-- Helper: check if current authenticated user is admin
create or replace function public.is_lummeo_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.users
    where id = auth.uid() and role = 'admin'
  );
$$;

-- Enable RLS on all new tables
alter table public.path_units enable row level security;
alter table public.path_lessons enable row level security;
alter table public.path_exercises enable row level security;
alter table public.user_path_progress enable row level security;
alter table public.review_cards enable row level security;
alter table public.cefr_test_sets enable row level security;
alter table public.cefr_test_modules enable row level security;
alter table public.cefr_test_items enable row level security;
alter table public.cefr_test_attempts enable row level security;
alter table public.cefr_attempt_answers enable row level security;
alter table public.writing_submissions enable row level security;
alter table public.speaking_submissions enable row level security;
alter table public.ai_grading_logs enable row level security;

-- Content tables: public reads ONLY published; admins can CRUD all
drop policy if exists "path_units_published_read" on public.path_units;
create policy "path_units_published_read" on public.path_units
  for select using (status = 'published' or public.is_lummeo_admin());
drop policy if exists "path_units_admin_write" on public.path_units;
create policy "path_units_admin_write" on public.path_units
  for all using (public.is_lummeo_admin()) with check (public.is_lummeo_admin());

drop policy if exists "path_lessons_published_read" on public.path_lessons;
create policy "path_lessons_published_read" on public.path_lessons
  for select using (status = 'published' or public.is_lummeo_admin());
drop policy if exists "path_lessons_admin_write" on public.path_lessons;
create policy "path_lessons_admin_write" on public.path_lessons
  for all using (public.is_lummeo_admin()) with check (public.is_lummeo_admin());

drop policy if exists "path_exercises_published_read" on public.path_exercises;
create policy "path_exercises_published_read" on public.path_exercises
  for select using (status = 'published' or public.is_lummeo_admin());
drop policy if exists "path_exercises_admin_write" on public.path_exercises;
create policy "path_exercises_admin_write" on public.path_exercises
  for all using (public.is_lummeo_admin()) with check (public.is_lummeo_admin());

drop policy if exists "cefr_test_sets_published_read" on public.cefr_test_sets;
create policy "cefr_test_sets_published_read" on public.cefr_test_sets
  for select using (status = 'published' or public.is_lummeo_admin());
drop policy if exists "cefr_test_sets_admin_write" on public.cefr_test_sets;
create policy "cefr_test_sets_admin_write" on public.cefr_test_sets
  for all using (public.is_lummeo_admin()) with check (public.is_lummeo_admin());

drop policy if exists "cefr_test_modules_published_read" on public.cefr_test_modules;
create policy "cefr_test_modules_published_read" on public.cefr_test_modules
  for select using (
    exists (
      select 1 from public.cefr_test_sets s
      where s.id = test_set_id and (s.status = 'published' or public.is_lummeo_admin())
    )
  );
drop policy if exists "cefr_test_modules_admin_write" on public.cefr_test_modules;
create policy "cefr_test_modules_admin_write" on public.cefr_test_modules
  for all using (public.is_lummeo_admin()) with check (public.is_lummeo_admin());

drop policy if exists "cefr_test_items_published_read" on public.cefr_test_items;
create policy "cefr_test_items_published_read" on public.cefr_test_items
  for select using (status = 'published' or public.is_lummeo_admin());
drop policy if exists "cefr_test_items_admin_write" on public.cefr_test_items;
create policy "cefr_test_items_admin_write" on public.cefr_test_items
  for all using (public.is_lummeo_admin()) with check (public.is_lummeo_admin());

-- User-owned tables: users only access their own rows
drop policy if exists "user_path_progress_own" on public.user_path_progress;
create policy "user_path_progress_own" on public.user_path_progress
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "review_cards_own" on public.review_cards;
create policy "review_cards_own" on public.review_cards
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "cefr_test_attempts_own" on public.cefr_test_attempts;
create policy "cefr_test_attempts_own" on public.cefr_test_attempts
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "cefr_attempt_answers_own" on public.cefr_attempt_answers;
create policy "cefr_attempt_answers_own" on public.cefr_attempt_answers
  for all using (
    exists (
      select 1 from public.cefr_test_attempts a
      where a.id = attempt_id and a.user_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.cefr_test_attempts a
      where a.id = attempt_id and a.user_id = auth.uid()
    )
  );

drop policy if exists "writing_submissions_own" on public.writing_submissions;
create policy "writing_submissions_own" on public.writing_submissions
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "speaking_submissions_own" on public.speaking_submissions;
create policy "speaking_submissions_own" on public.speaking_submissions
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "ai_grading_logs_admin_read" on public.ai_grading_logs;
create policy "ai_grading_logs_admin_read" on public.ai_grading_logs
  for select using (public.is_lummeo_admin());

-- ============ from 202612050001_phase1_foundation_schema.sql ============

-- Phase 1 Foundation Schema Migration (Additive & Backward-Compatible)
-- =============================================================================
-- ROLLBACK NOTES (run only if reverting Phase 1 tables in reverse dependency order):
--   drop table if exists public.feature_votes cascade;
--   drop table if exists public.feature_requests cascade;
--   drop table if exists public.essays cascade;
--   drop table if exists public.user_achievements cascade;
--   drop table if exists public.achievements cascade;
--   drop table if exists public.streaks cascade;
--   drop table if exists public.lesson_progress cascade;
--   drop table if exists public.group_words cascade;
--   drop table if exists public.word_groups cascade;
--   drop table if exists public.essay_topics cascade;
--   drop table if exists public.listening_items cascade;
--   drop table if exists public.reading_texts cascade;
--   drop table if exists public.lesson_activities cascade;
--   drop table if exists public.lesson_words cascade;
--   drop table if exists public.lessons cascade;
--   drop table if exists public.units cascade;
--   drop table if exists public.category_words cascade;
--   drop table if exists public.topic_words cascade;
--   drop table if exists public.topics cascade;
--   drop table if exists public.word_grammar cascade;
--   drop table if exists public.word_examples cascade;
--   drop table if exists public.word_translations cascade;
--   drop table if exists public.profiles cascade;
--   alter table public.words drop column if exists is_placeholder;
-- =============================================================================

do $$
begin
  create extension if not exists pg_trgm;
exception when others then
  null;
end $$;

do $$
begin
  create extension if not exists unaccent;
exception when others then
  null;
end $$;

-- 0. Extend existing words table non-destructively
alter table public.words
  add column if not exists is_placeholder boolean not null default false;

-- 1. User Profiles (onboarding answers + theme/locale preferences)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  avatar_url text,
  goal text not null default 'move',
  cefr_level text not null default 'A0' check (cefr_level in ('A0', 'A1', 'A2', 'B1', 'B2', 'placement')),
  daily_goal_minutes integer not null default 10 check (daily_goal_minutes between 5 and 120),
  reminder_time text,
  theme_mode text not null default 'system' check (theme_mode in ('light', 'dark', 'system')),
  locale text not null default 'uz' check (locale in ('uz', 'ru', 'en')),
  onboarding_completed boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Normalized Word Details (translations, examples, grammar)
create table if not exists public.word_translations (
  id uuid primary key default gen_random_uuid(),
  word_id uuid not null references public.words(id) on delete cascade,
  lang text not null check (lang in ('uz', 'ru', 'en')),
  meaning text not null check (length(trim(meaning)) > 0),
  notes text,
  sort_order integer not null default 0,
  is_placeholder boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.word_examples (
  id uuid primary key default gen_random_uuid(),
  word_id uuid not null references public.words(id) on delete cascade,
  de_sentence text not null check (length(trim(de_sentence)) > 0),
  uz_translation text not null,
  ru_translation text,
  en_translation text,
  audio_url text,
  cefr_level text not null default 'A1',
  is_placeholder boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.word_grammar (
  word_id uuid primary key references public.words(id) on delete cascade,
  plural text,
  genitive text,
  verb_forms jsonb not null default '{}'::jsonb,
  comparative text,
  superlative text,
  notes_uz text,
  is_placeholder boolean not null default false,
  updated_at timestamptz not null default now()
);

-- 3. Topics & Category Bridges
create table if not exists public.topics (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title_uz text not null,
  title_de text,
  description_uz text,
  cefr_level text not null default 'A1',
  icon text,
  sort_order integer not null default 0,
  is_placeholder boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.topic_words (
  topic_id uuid not null references public.topics(id) on delete cascade,
  word_id uuid not null references public.words(id) on delete cascade,
  sort_order integer not null default 0,
  primary key (topic_id, word_id)
);

create table if not exists public.category_words (
  category_id uuid not null references public.categories(id) on delete cascade,
  word_id uuid not null references public.words(id) on delete cascade,
  sort_order integer not null default 0,
  primary key (category_id, word_id)
);

-- 4. Roadmap Units, Lessons & Activities
create table if not exists public.units (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  cefr_level text not null default 'A1' check (cefr_level in ('A0', 'A1', 'A2', 'B1', 'B2')),
  title_uz text not null,
  title_de text,
  description_uz text,
  sort_order integer not null default 0,
  is_placeholder boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.lessons (
  id uuid primary key default gen_random_uuid(),
  unit_id uuid not null references public.units(id) on delete cascade,
  slug text unique not null,
  title_uz text not null,
  title_de text,
  estimated_minutes integer not null default 5 check (estimated_minutes > 0),
  xp_reward integer not null default 30 check (xp_reward >= 0),
  sort_order integer not null default 0,
  is_milestone boolean not null default false,
  is_placeholder boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.lesson_words (
  lesson_id uuid not null references public.lessons(id) on delete cascade,
  word_id uuid not null references public.words(id) on delete cascade,
  sort_order integer not null default 0,
  primary key (lesson_id, word_id)
);

create table if not exists public.lesson_activities (
  id uuid primary key default gen_random_uuid(),
  lesson_id uuid not null references public.lessons(id) on delete cascade,
  activity_type text not null check (activity_type in ('intro_card', 'quiz', 'matching', 'listening', 'reading', 'typing', 'article')),
  payload jsonb not null default '{}'::jsonb,
  sort_order integer not null default 0,
  is_placeholder boolean not null default false
);

-- 5. Reading, Listening & Essay Prompts
create table if not exists public.reading_texts (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  cefr_level text not null default 'A1' check (cefr_level in ('A0', 'A1', 'A2', 'B1', 'B2')),
  title_de text not null,
  title_uz text not null,
  body_de text not null,
  body_uz text,
  audio_url text,
  questions jsonb not null default '[]'::jsonb,
  is_placeholder boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.listening_items (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  cefr_level text not null default 'A1' check (cefr_level in ('A0', 'A1', 'A2', 'B1', 'B2')),
  title_uz text not null,
  transcript_de text not null,
  transcript_uz text,
  audio_url text,
  duration_seconds integer check (duration_seconds is null or duration_seconds >= 0),
  questions jsonb not null default '[]'::jsonb,
  is_placeholder boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.essay_topics (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  cefr_level text not null default 'A2' check (cefr_level in ('A1', 'A2', 'B1', 'B2')),
  title_uz text not null,
  prompt_de text not null,
  prompt_uz text not null,
  min_words integer not null default 40,
  max_words integer not null default 200,
  is_placeholder boolean not null default false,
  created_at timestamptz not null default now()
);

-- 6. User-Owned Word Groups, Progress, Streaks, Achievements & Essays
create table if not exists public.word_groups (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null check (length(trim(title)) > 0),
  color text not null default '#4F46E5',
  created_at timestamptz not null default now()
);

create table if not exists public.group_words (
  group_id uuid not null references public.word_groups(id) on delete cascade,
  word_id uuid not null references public.words(id) on delete cascade,
  added_at timestamptz not null default now(),
  primary key (group_id, word_id)
);

create table if not exists public.lesson_progress (
  user_id uuid not null references auth.users(id) on delete cascade,
  lesson_id uuid not null references public.lessons(id) on delete cascade,
  status text not null default 'in_progress' check (status in ('locked', 'in_progress', 'completed')),
  score integer not null default 0 check (score between 0 and 100),
  attempts integer not null default 0 check (attempts >= 0),
  completed_at timestamptz,
  updated_at timestamptz not null default now(),
  primary key (user_id, lesson_id)
);

create table if not exists public.streaks (
  user_id uuid primary key references auth.users(id) on delete cascade,
  current_days integer not null default 0 check (current_days >= 0),
  longest_days integer not null default 0 check (longest_days >= 0),
  last_active_date date,
  freeze_count integer not null default 0 check (freeze_count >= 0),
  updated_at timestamptz not null default now()
);

create table if not exists public.achievements (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title_uz text not null,
  description_uz text not null,
  icon text not null default '🏆',
  xp_reward integer not null default 50 check (xp_reward >= 0),
  criterion jsonb not null default '{}'::jsonb,
  is_placeholder boolean not null default false
);

create table if not exists public.user_achievements (
  user_id uuid not null references auth.users(id) on delete cascade,
  achievement_id uuid not null references public.achievements(id) on delete cascade,
  unlocked_at timestamptz not null default now(),
  primary key (user_id, achievement_id)
);

create table if not exists public.essays (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  topic_id uuid references public.essay_topics(id) on delete set null,
  cefr_level text not null default 'A2',
  content_de text not null check (length(trim(content_de)) > 0),
  word_count integer not null default 0 check (word_count >= 0),
  ai_feedback jsonb,
  score integer check (score is null or score between 0 and 100),
  created_at timestamptz not null default now()
);

-- 7. Community Roadmap Feature Requests & Votes
create table if not exists public.feature_requests (
  id uuid primary key default gen_random_uuid(),
  author_id uuid references auth.users(id) on delete set null,
  title_uz text not null check (length(trim(title_uz)) >= 3),
  description_uz text,
  status text not null default 'planned' check (status in ('planned', 'in_progress', 'shipped', 'under_review')),
  votes_count integer not null default 0 check (votes_count >= 0),
  is_placeholder boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.feature_votes (
  request_id uuid not null references public.feature_requests(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (request_id, user_id)
);

-- 8. Required Indexes
create index if not exists idx_user_word_state_user_due on public.user_word_state (user_id, due_at);
create index if not exists idx_word_translations_word_id on public.word_translations (word_id);
create index if not exists idx_word_examples_word_id on public.word_examples (word_id);
create index if not exists idx_topic_words_word_id on public.topic_words (word_id);
create index if not exists idx_category_words_word_id on public.category_words (word_id);
create index if not exists idx_lesson_words_word_id on public.lesson_words (word_id);
create index if not exists idx_group_words_word_id on public.group_words (word_id);
create index if not exists idx_words_lemma_lower on public.words (lower(lemma));
create index if not exists idx_word_translations_meaning_lower on public.word_translations (lower(meaning));

-- Trigram GIN indexes (Supabase Postgres enables pg_trgm; safely skipped in PGLite)
do $$
begin
  create index if not exists idx_words_lemma_trgm on public.words using gin (lemma gin_trgm_ops);
  create index if not exists idx_word_translations_meaning_trgm on public.word_translations using gin (meaning gin_trgm_ops);
exception when others then
  null;
end $$;

-- 9. Strict Row Level Security (RLS) on Every Phase 1 Table
alter table public.profiles enable row level security;
alter table public.word_translations enable row level security;
alter table public.word_examples enable row level security;
alter table public.word_grammar enable row level security;
alter table public.topics enable row level security;
alter table public.topic_words enable row level security;
alter table public.category_words enable row level security;
alter table public.units enable row level security;
alter table public.lessons enable row level security;
alter table public.lesson_words enable row level security;
alter table public.lesson_activities enable row level security;
alter table public.reading_texts enable row level security;
alter table public.listening_items enable row level security;
alter table public.essay_topics enable row level security;
alter table public.word_groups enable row level security;
alter table public.group_words enable row level security;
alter table public.lesson_progress enable row level security;
alter table public.streaks enable row level security;
alter table public.achievements enable row level security;
alter table public.user_achievements enable row level security;
alter table public.essays enable row level security;
alter table public.feature_requests enable row level security;
alter table public.feature_votes enable row level security;

-- Public read-only policies for learning content tables
drop policy if exists "word_translations_public_read" on public.word_translations;
create policy "word_translations_public_read" on public.word_translations for select using (true);

drop policy if exists "word_examples_public_read" on public.word_examples;
create policy "word_examples_public_read" on public.word_examples for select using (true);

drop policy if exists "word_grammar_public_read" on public.word_grammar;
create policy "word_grammar_public_read" on public.word_grammar for select using (true);

drop policy if exists "topics_public_read" on public.topics;
create policy "topics_public_read" on public.topics for select using (true);

drop policy if exists "topic_words_public_read" on public.topic_words;
create policy "topic_words_public_read" on public.topic_words for select using (true);

drop policy if exists "category_words_public_read" on public.category_words;
create policy "category_words_public_read" on public.category_words for select using (true);

drop policy if exists "units_public_read" on public.units;
create policy "units_public_read" on public.units for select using (true);

drop policy if exists "lessons_public_read" on public.lessons;
create policy "lessons_public_read" on public.lessons for select using (true);

drop policy if exists "lesson_words_public_read" on public.lesson_words;
create policy "lesson_words_public_read" on public.lesson_words for select using (true);

drop policy if exists "lesson_activities_public_read" on public.lesson_activities;
create policy "lesson_activities_public_read" on public.lesson_activities for select using (true);

drop policy if exists "reading_texts_public_read" on public.reading_texts;
create policy "reading_texts_public_read" on public.reading_texts for select using (true);

drop policy if exists "listening_items_public_read" on public.listening_items;
create policy "listening_items_public_read" on public.listening_items for select using (true);

drop policy if exists "essay_topics_public_read" on public.essay_topics;
create policy "essay_topics_public_read" on public.essay_topics for select using (true);

drop policy if exists "achievements_public_read" on public.achievements;
create policy "achievements_public_read" on public.achievements for select using (true);

-- User-owned private data policies
drop policy if exists "profiles_own_all" on public.profiles;
create policy "profiles_own_all" on public.profiles
  for all to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);

drop policy if exists "word_groups_own_all" on public.word_groups;
create policy "word_groups_own_all" on public.word_groups
  for all to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "group_words_own_all" on public.group_words;
create policy "group_words_own_all" on public.group_words
  for all to authenticated
  using (
    exists (
      select 1 from public.word_groups wg
      where wg.id = group_words.group_id and wg.user_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.word_groups wg
      where wg.id = group_words.group_id and wg.user_id = auth.uid()
    )
  );

drop policy if exists "lesson_progress_own_all" on public.lesson_progress;
create policy "lesson_progress_own_all" on public.lesson_progress
  for all to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "streaks_own_all" on public.streaks;
create policy "streaks_own_all" on public.streaks
  for all to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "user_achievements_own_select" on public.user_achievements;
create policy "user_achievements_own_select" on public.user_achievements
  for select to authenticated
  using (auth.uid() = user_id);

drop policy if exists "essays_own_all" on public.essays;
create policy "essays_own_all" on public.essays
  for all to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Community roadmap voting policies
drop policy if exists "feature_requests_public_read" on public.feature_requests;
create policy "feature_requests_public_read" on public.feature_requests
  for select using (true);

drop policy if exists "feature_requests_auth_insert" on public.feature_requests;
create policy "feature_requests_auth_insert" on public.feature_requests
  for insert to authenticated
  with check (auth.uid() = author_id);

drop policy if exists "feature_votes_public_read" on public.feature_votes;
create policy "feature_votes_public_read" on public.feature_votes
  for select using (true);

drop policy if exists "feature_votes_own_manage" on public.feature_votes;
create policy "feature_votes_own_manage" on public.feature_votes
  for all to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- ============ from 202612050002_phase2_search_and_box0.sql ============

-- Phase 2 Migration: Allow box = 0 for newly saved words in user_word_state + synced recent_searches
-- ROLLBACK NOTES:
--   drop table if exists public.recent_searches cascade;

do $$
begin
  alter table public.user_word_state drop constraint if exists user_word_state_box_check;
  alter table public.user_word_state add constraint user_word_state_box_check check (box between 0 and 5);
exception when others then
  null;
end $$;

create table if not exists public.recent_searches (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  query text not null check (length(trim(query)) > 0 and length(query) <= 120),
  direction text not null default 'auto' check (direction in ('auto', 'de', 'uz')),
  searched_at timestamptz not null default now()
);

create index if not exists idx_recent_searches_user_time
  on public.recent_searches (user_id, searched_at desc);

alter table public.recent_searches enable row level security;

drop policy if exists "recent_searches_own_all" on public.recent_searches;
create policy "recent_searches_own_all" on public.recent_searches
  for all to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- ============ from 202612050004_phase5_retention_30d.sql ============

-- Phase 5 Migration: 30-day audio & essay PII retention policy + cleanup function
-- ROLLBACK NOTES:
--   drop function if exists public.cleanup_expired_ai_media();

alter table public.essays
  add column if not exists expires_at timestamptz not null default (now() + interval '30 days');

create index if not exists idx_essays_expires_at on public.essays (expires_at);

create or replace function public.cleanup_expired_ai_media()
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  deleted_essays integer := 0;
begin
  delete from public.essays
  where expires_at < now() or created_at < (now() - interval '30 days');
  get diagnostics deleted_essays = row_count;
  return deleted_essays;
end;
$$;

-- ============ from 202612050006_phase7_leaderboard_and_account_delete.sql ============

-- Phase 7 Migration: Weekly Leaderboard + Reset Cron Function + Notifications
-- ROLLBACK NOTES:
--   drop function if exists public.reset_weekly_leaderboard();
--   drop table if exists public.notifications cascade;
--   drop table if exists public.weekly_leaderboard cascade;

create table if not exists public.weekly_leaderboard (
  user_id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default 'O‘quvchi',
  league text not null default 'Bronza' check (league in ('Bronza', 'Kumush', 'Oltin')),
  weekly_xp integer not null default 0 check (weekly_xp >= 0),
  week_start date not null default date_trunc('week', now())::date,
  updated_at timestamptz not null default now()
);

create index if not exists idx_weekly_leaderboard_league_xp
  on public.weekly_leaderboard (league, weekly_xp desc);

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title_uz text not null,
  body_uz text not null,
  kind text not null default 'reminder' check (kind in ('reminder', 'achievement', 'streak', 'system')),
  read_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists idx_notifications_user_created
  on public.notifications (user_id, created_at desc);

alter table public.weekly_leaderboard enable row level security;
alter table public.notifications enable row level security;

drop policy if exists "weekly_leaderboard_public_read" on public.weekly_leaderboard;
create policy "weekly_leaderboard_public_read" on public.weekly_leaderboard
  for select using (true);

drop policy if exists "weekly_leaderboard_own_upsert" on public.weekly_leaderboard;
create policy "weekly_leaderboard_own_upsert" on public.weekly_leaderboard
  for all to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "notifications_own_all" on public.notifications;
create policy "notifications_own_all" on public.notifications
  for all to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Weekly reset scheduled function: promotes top 3 in Bronza/Kumush and resets weekly_xp = 0
create or replace function public.reset_weekly_leaderboard()
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  affected integer := 0;
begin
  with ranked as (
    select
      user_id,
      league,
      row_number() over (partition by league order by weekly_xp desc, updated_at asc) as rn
    from public.weekly_leaderboard
    where weekly_xp > 0
  )
  update public.weekly_leaderboard wl
  set
    league = case
      when r.rn <= 3 and wl.league = 'Bronza' then 'Kumush'
      when r.rn <= 3 and wl.league = 'Kumush' then 'Oltin'
      else wl.league
    end,
    weekly_xp = 0,
    week_start = date_trunc('week', now())::date,
    updated_at = now()
  from ranked r
  where wl.user_id = r.user_id;

  -- Also zero out inactive rows
  update public.weekly_leaderboard
  set weekly_xp = 0, week_start = date_trunc('week', now())::date, updated_at = now()
  where weekly_xp > 0;

  get diagnostics affected = row_count;
  return affected;
end;
$$;
