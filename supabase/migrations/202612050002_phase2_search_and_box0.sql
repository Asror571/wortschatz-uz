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
