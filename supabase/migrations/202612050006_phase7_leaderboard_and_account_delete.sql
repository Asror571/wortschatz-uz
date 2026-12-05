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
