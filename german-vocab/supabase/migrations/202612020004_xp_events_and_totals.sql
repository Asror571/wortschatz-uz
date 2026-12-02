-- Server-authoritative XP system: xp_events + users.total_xp/xp_level sync

alter table public.users
  add column if not exists total_xp integer not null default 0,
  add column if not exists xp_level integer not null default 1;

create table if not exists public.xp_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  type text not null check (type in ('new_word', 'review_correct', 'test_answer', 'test_complete', 'test_perfect', 'daily_goal', 'streak_7', 'backfill')),
  source_type text not null,
  source_id text not null,
  amount integer not null check (amount >= 0),
  created_at timestamptz not null default now()
);

create unique index if not exists idx_xp_events_idempotent
  on public.xp_events (user_id, source_type, source_id);

create index if not exists idx_xp_events_user_created
  on public.xp_events (user_id, created_at desc);

create or replace function public.xp_level_for_total(p_xp integer)
returns integer
language plpgsql
immutable
as $$
declare
  v_level integer := 1;
begin
  while (50 * v_level * (v_level + 1)) <= coalesce(p_xp, 0) loop
    v_level := v_level + 1;
  end loop;
  return v_level;
end;
$$;

create or replace function public.sync_user_xp_totals()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := coalesce(new.user_id, old.user_id);
  v_total integer;
begin
  select coalesce(sum(amount), 0)::integer
    into v_total
    from public.xp_events
    where user_id = v_user_id;

  update public.users
     set total_xp = v_total,
         xp_level = public.xp_level_for_total(v_total)
   where id = v_user_id;

  return coalesce(new, old);
end;
$$;

drop trigger if exists trg_xp_events_sync_user on public.xp_events;
create trigger trg_xp_events_sync_user
  after insert or update or delete on public.xp_events
  for each row execute function public.sync_user_xp_totals();

alter table public.xp_events enable row level security;

drop policy if exists "xp_events_own_read" on public.xp_events;
create policy "xp_events_own_read" on public.xp_events
  for select to authenticated
  using (auth.uid() = user_id);
