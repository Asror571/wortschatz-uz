-- Track every Telegram bot visitor (not only ones who finish site signup),
-- with first-touch acquisition source and a one-tap learning-goal segment,
-- so distribution and intent can be measured before signup.
begin;
create table public.bot_users (
  telegram_id bigint primary key,
  username text,
  first_name text,
  source text,
  goal text check (goal in ('ausbildung', 'viza', 'imtihon', 'boshqa')),
  first_command text,
  last_command text,
  start_count integer not null default 0,
  first_seen_at timestamptz not null default now(),
  last_seen_at timestamptz not null default now()
);
alter table public.bot_users enable row level security;
revoke all on public.bot_users from public, anon, authenticated;
grant all on public.bot_users to service_role;

create function public.track_bot_start(
  p_telegram_id bigint, p_username text, p_first_name text, p_source text, p_command text
) returns public.bot_users language plpgsql security definer set search_path = '' as $$
declare r public.bot_users;
begin
  insert into public.bot_users (
    telegram_id, username, first_name, source, first_command, last_command, start_count
  ) values (p_telegram_id, p_username, p_first_name, p_source, p_command, p_command, 1)
  on conflict (telegram_id) do update set
    username = coalesce(excluded.username, public.bot_users.username),
    first_name = coalesce(excluded.first_name, public.bot_users.first_name),
    source = coalesce(public.bot_users.source, excluded.source),
    last_command = excluded.last_command,
    start_count = public.bot_users.start_count + 1,
    last_seen_at = now()
  returning * into r;
  return r;
end $$;

create function public.set_bot_user_goal(p_telegram_id bigint, p_goal text)
returns void language plpgsql security definer set search_path = '' as $$
begin
  update public.bot_users set goal = p_goal where telegram_id = p_telegram_id;
end $$;

revoke all on function public.track_bot_start(bigint,text,text,text,text) from public, anon, authenticated;
grant execute on function public.track_bot_start(bigint,text,text,text,text) to service_role;
revoke all on function public.set_bot_user_goal(bigint,text) from public, anon, authenticated;
grant execute on function public.set_bot_user_goal(bigint,text) to service_role;
commit;
