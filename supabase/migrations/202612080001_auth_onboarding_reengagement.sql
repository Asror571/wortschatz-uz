-- Migration: Auth, Persistent Onboarding Resume, Deep-Link Binding & Telegram Bot Re-engagement
-- Additive and backward-compatible with existing data.

-- 1. Extend public.users with bot contact, acquisition source, onboarding tracking, activity & notification state
alter table public.users
  add column if not exists telegram_chat_id bigint,
  add column if not exists source text not null default 'web',
  add column if not exists onboarding_step integer not null default 0,
  add column if not exists onboarding_completed_at timestamptz,
  add column if not exists last_active_at timestamptz not null default now(),
  add column if not exists notifications_enabled boolean not null default true,
  add column if not exists bot_blocked boolean not null default false,
  add column if not exists phone text;

create index if not exists users_telegram_chat_id_idx
  on public.users (telegram_chat_id)
  where telegram_chat_id is not null;

create index if not exists users_reengagement_idx
  on public.users (notifications_enabled, bot_blocked, last_active_at)
  where telegram_chat_id is not null;

create index if not exists users_onboarding_pending_idx
  on public.users (onboarding_completed_at, created_at)
  where onboarding_completed_at is null;

-- Backfill telegram_chat_id from telegram_id for private chats
update public.users
set telegram_chat_id = telegram_id
where telegram_id is not null
  and telegram_chat_id is null;

-- Backfill source from auth_provider where obvious
update public.users
set source = case
  when auth_provider = 'telegram' then 'telegram_mini_app'
  when auth_provider in ('google', 'phone', 'email', 'local_pilot') then auth_provider
  else source
end
where source = 'web' and auth_provider <> 'guest';

-- 2. Extend public.profiles for intermediate onboarding step resume & notifications preference
do $$
begin
  if exists (
    select 1 from information_schema.tables
    where table_schema = 'public' and table_name = 'profiles'
  ) then
    alter table public.profiles
      add column if not exists onboarding_step integer not null default 0,
      add column if not exists onboarding_completed_at timestamptz,
      add column if not exists notifications_enabled boolean not null default true;

    update public.users u
    set
      onboarding_completed_at = coalesce(u.onboarding_completed_at, p.updated_at, now()),
      onboarding_step = greatest(u.onboarding_step, 4)
    from public.profiles p
    where p.id = u.id
      and p.onboarding_completed = true
      and u.onboarding_completed_at is null;
  end if;
end $$;

-- 3. One-time hashed tokens for Bot -> Account deep-link binding & auto-login buttons
create table if not exists public.telegram_link_tokens (
  token_hash text primary key,
  purpose text not null check (purpose in ('link_telegram', 'magic_login')),
  user_id uuid not null references public.users(id) on delete cascade,
  target_path text not null default '/',
  notification_id uuid,
  expires_at timestamptz not null,
  used_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists telegram_link_tokens_user_idx
  on public.telegram_link_tokens (user_id, expires_at desc);

alter table public.telegram_link_tokens enable row level security;
revoke all on public.telegram_link_tokens from public, anon, authenticated;
grant all on public.telegram_link_tokens to service_role;

-- 4. Re-engagement notification log (delivery, clicks, conversion tracking, idempotency)
create table if not exists public.notification_log (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  type text not null check (
    type in (
      'welcome',
      'onboarding_1h',
      'onboarding_24h',
      'onboarding_3d',
      'inactive_2d',
      'inactive_5d',
      'inactive_14d',
      'daily_streak',
      'admin_dm'
    )
  ),
  variant smallint not null default 0,
  idempotency_key text unique,
  sent_at timestamptz not null default now(),
  status text not null default 'sent' check (
    status in ('sent', 'delivered', 'clicked', 'failed', 'blocked', 'skipped')
  ),
  error_code text,
  clicked_at timestamptz,
  returned_at timestamptz
);

create index if not exists notification_log_user_sent_idx
  on public.notification_log (user_id, sent_at desc);

create index if not exists notification_log_type_status_idx
  on public.notification_log (type, status, sent_at desc);

alter table public.notification_log enable row level security;
revoke all on public.notification_log from public, anon, authenticated;
grant all on public.notification_log to service_role;

-- 5. Keep auth.users trigger synced cleanly with source & optional telegram/phone fields
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path='' as $$
declare
  v_provider text;
  v_tg_id bigint;
begin
  v_provider := coalesce(new.raw_app_meta_data->>'provider', new.raw_user_meta_data->>'auth_provider', 'guest');
  begin
    v_tg_id := nullif(new.raw_user_meta_data->>'telegram_id', '')::bigint;
  exception when others then
    v_tg_id := null;
  end;

  insert into public.users (
    id, auth_provider, source, email, phone, display_name, avatar_url,
    google_id, telegram_id, telegram_chat_id, username, last_active_at
  )
  values (
    new.id,
    v_provider,
    coalesce(nullif(new.raw_user_meta_data->>'source', ''), case when v_provider = 'telegram' then 'telegram_mini_app' else v_provider end),
    new.email,
    coalesce(nullif(to_jsonb(new)->>'phone', ''), new.raw_user_meta_data->>'phone'),
    coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name'),
    coalesce(new.raw_user_meta_data->>'avatar_url', new.raw_user_meta_data->>'picture'),
    case when coalesce(new.raw_app_meta_data->>'provider', '') = 'google' then new.raw_user_meta_data->>'sub' else null end,
    v_tg_id,
    v_tg_id,
    new.raw_user_meta_data->>'username',
    now()
  )
  on conflict (id) do update set
    email = coalesce(excluded.email, public.users.email),
    phone = coalesce(excluded.phone, public.users.phone),
    display_name = coalesce(excluded.display_name, public.users.display_name),
    avatar_url = coalesce(excluded.avatar_url, public.users.avatar_url),
    telegram_id = coalesce(public.users.telegram_id, excluded.telegram_id),
    telegram_chat_id = coalesce(public.users.telegram_chat_id, excluded.telegram_chat_id);
  return new;
end
$$;
