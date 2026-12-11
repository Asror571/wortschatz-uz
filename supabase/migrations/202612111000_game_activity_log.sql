-- Lightweight, XP-free activity log for games so admin can see usage.
-- Games stay "practice only" (no XP, no SRS) per existing product decision — this
-- table is insert-only telemetry, never read by the client, never joined into XP.
-- ROLLBACK NOTES:
--   drop table if exists public.game_activity_log cascade;

create table if not exists public.game_activity_log (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  mode text not null,
  correct integer not null check (correct >= 0),
  total integer not null check (total > 0 and correct <= total),
  played_at timestamptz not null default now()
);

create index if not exists idx_game_activity_log_user_played
  on public.game_activity_log (user_id, played_at desc);

alter table public.game_activity_log enable row level security;

drop policy if exists "game_activity_log_own_insert" on public.game_activity_log;
create policy "game_activity_log_own_insert" on public.game_activity_log
  for insert to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "game_activity_log_own_read" on public.game_activity_log;
create policy "game_activity_log_own_read" on public.game_activity_log
  for select to authenticated
  using (auth.uid() = user_id);
