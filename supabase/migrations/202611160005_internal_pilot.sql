-- Internal pilot publication is explicit and isolated from ordinary learners.
-- Source text remains unverified by a teacher; public release keeps its audio gate.
alter table public.words add column publication_basis text;
alter table public.article_rules add column internal_pilot_only boolean not null default false;
alter table public.article_rules add column publication_basis text;
create function public.is_internal_pilot() returns boolean language sql stable security definer set search_path='' as $$select coalesce((select auth_provider='local_pilot' from public.users where id=(select auth.uid())),false)$$;
revoke all on function public.is_internal_pilot() from public;
grant execute on function public.is_internal_pilot() to anon,authenticated,service_role;
-- Discover the original generated CHECK name by its expression, not a guessed ordinal.
do $$declare c record;begin
 for c in select conname from pg_constraint where conrelid='public.words'::regclass and contype='c' and pg_get_constraintdef(oid) like '%audio_word_url%' loop
  execute format('alter table public.words drop constraint %I',c.conname);
 end loop;
end$$;
alter table public.words add constraint words_publication_ready check(status<>'published' or
 (length(trim(translation_uz))>0 and translation_uz !~ '[Ѐ-ӿ]' and (pos<>'noun' or article is not null) and reviewed_at is not null
 and (nullif(trim(audio_word_url),'') is not null or (license_status='internal_only' and publication_basis='owner_requested_internal_pilot'))));
drop policy words_read on public.words;
create policy words_read on public.words for select to anon,authenticated using(
 (status='published' and (license_status<>'internal_only' or (select public.is_internal_pilot())) and (auth.uid() is not null or lektion=1))
 or (select public.current_app_role()) in ('editor','reviewer','admin'));
drop policy article_rules_read on public.article_rules;
create policy article_rules_read on public.article_rules for select to anon,authenticated using(
 (status='published' and (not internal_pilot_only or (select public.is_internal_pilot())))
 or (select public.current_app_role()) in ('editor','reviewer','admin'));
