create table public.saved_words(user_id uuid not null references public.users(id) on delete cascade,word_id uuid not null references public.words(id) on delete cascade,created_at timestamptz not null default now(),primary key(user_id,word_id));
alter table public.saved_words enable row level security;
revoke all on public.saved_words from anon,authenticated;
grant select,insert,delete on public.saved_words to authenticated;
create policy saved_words_read on public.saved_words for select to authenticated using(user_id=(select auth.uid()));
create policy saved_words_insert on public.saved_words for insert to authenticated with check(user_id=(select auth.uid()) and exists(select 1 from public.words w where w.id=word_id and w.status='published'));
create policy saved_words_delete on public.saved_words for delete to authenticated using(user_id=(select auth.uid()));
