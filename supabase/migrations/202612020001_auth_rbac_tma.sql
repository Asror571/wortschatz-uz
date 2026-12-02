-- Migration: Auth (Google + Telegram Widget/Mini App), RBAC roles & User Management
alter type public.app_role add value if not exists 'super_admin';

alter table public.users
  add column if not exists google_id text unique,
  add column if not exists username text,
  add column if not exists avatar_url text,
  add column if not exists is_blocked boolean not null default false;

create index if not exists users_role_idx on public.users (role);
create index if not exists users_provider_idx on public.users (auth_provider);
create index if not exists users_created_at_idx on public.users (created_at desc);

create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path='' as $$
begin
  insert into public.users (id, auth_provider, email, display_name, avatar_url, google_id, username)
  values (
    new.id,
    coalesce(new.raw_app_meta_data->>'provider', new.raw_user_meta_data->>'auth_provider', 'guest'),
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name'),
    coalesce(new.raw_user_meta_data->>'avatar_url', new.raw_user_meta_data->>'picture'),
    case when coalesce(new.raw_app_meta_data->>'provider', '') = 'google' then new.raw_user_meta_data->>'sub' else null end,
    new.raw_user_meta_data->>'username'
  )
  on conflict (id) do update set
    email = coalesce(excluded.email, public.users.email),
    display_name = coalesce(excluded.display_name, public.users.display_name),
    avatar_url = coalesce(excluded.avatar_url, public.users.avatar_url);
  return new;
end
$$;
