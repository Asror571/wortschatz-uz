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
