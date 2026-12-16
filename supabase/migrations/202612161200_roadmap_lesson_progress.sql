-- Roadmap lesson progress sync for logged-in users.
-- Roadmap lessons (app/roadmap) use string ids like "a0-u1-l1", not rows in
-- public.lessons (uuid), so they cannot live in public.lesson_progress
-- (lesson_id uuid references public.lessons(id)). This mirrors that table's
-- shape with a text lesson_id instead, so progress survives device/browser
-- switches for logged-in users instead of staying localStorage-only.
-- ROLLBACK NOTES:
--   drop table if exists public.roadmap_lesson_progress cascade;

create table if not exists public.roadmap_lesson_progress (
  user_id uuid not null references auth.users(id) on delete cascade,
  lesson_id text not null,
  best_score integer not null default 0 check (best_score between 0 and 100),
  stars smallint not null default 0 check (stars between 0 and 3),
  attempts integer not null default 0 check (attempts >= 0),
  completed_at timestamptz,
  updated_at timestamptz not null default now(),
  primary key (user_id, lesson_id)
);

alter table public.roadmap_lesson_progress enable row level security;

drop policy if exists "roadmap_lesson_progress_own_all" on public.roadmap_lesson_progress;
create policy "roadmap_lesson_progress_own_all" on public.roadmap_lesson_progress
  for all to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
