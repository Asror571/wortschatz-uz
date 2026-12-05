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
