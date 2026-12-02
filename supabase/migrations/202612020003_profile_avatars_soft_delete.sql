-- Profile enhancements: username, avatar_url, level, soft delete, updated_at, and avatars storage bucket

alter table public.users
  add column if not exists username text,
  add column if not exists avatar_url text,
  add column if not exists level text default 'A1',
  add column if not exists deleted_at timestamptz,
  add column if not exists updated_at timestamptz not null default now();

create unique index if not exists idx_users_username_lower
  on public.users (lower(username))
  where username is not null;

-- Storage bucket for user avatars (public read, owner-scoped write)
insert into storage.buckets (id, name, public)
values ('avatars', 'avatars', true)
on conflict (id) do nothing;

drop policy if exists "avatars_public_read" on storage.objects;
create policy "avatars_public_read" on storage.objects
  for select using (bucket_id = 'avatars');

drop policy if exists "avatars_owner_insert" on storage.objects;
create policy "avatars_owner_insert" on storage.objects
  for insert with check (
    bucket_id = 'avatars'
    and auth.uid() is not null
    and split_part(name, '/', 1) = auth.uid()::text
  );

drop policy if exists "avatars_owner_update" on storage.objects;
create policy "avatars_owner_update" on storage.objects
  for update using (
    bucket_id = 'avatars'
    and auth.uid() is not null
    and split_part(name, '/', 1) = auth.uid()::text
  );

drop policy if exists "avatars_owner_delete" on storage.objects;
create policy "avatars_owner_delete" on storage.objects
  for delete using (
    bucket_id = 'avatars'
    and auth.uid() is not null
    and split_part(name, '/', 1) = auth.uid()::text
  );
