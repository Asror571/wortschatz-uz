create type public.app_role as enum ('learner','editor','reviewer','admin');
create type public.word_status as enum ('draft','needs_review','approved','published');
create type public.license_status as enum ('internal_only','cleared','own');
create type public.article as enum ('der','die','das');
create table public.users (
 id uuid primary key references auth.users on delete cascade,
 auth_provider text not null default 'guest', telegram_id bigint unique, email text,
 display_name text, role public.app_role not null default 'learner',
 settings jsonb not null default '{"daily_goal":10,"typing_mode":"lenient","autoplay":true,"dark_mode":false}',
 created_at timestamptz not null default now(), check(jsonb_typeof(settings)='object')
);
create function public.current_app_role() returns public.app_role language sql stable security definer set search_path='' as $$select role from public.users where id=(select auth.uid())$$;
revoke all on function public.current_app_role() from public;
grant execute on function public.current_app_role() to anon,authenticated;
create function public.handle_new_user() returns trigger language plpgsql security definer set search_path='' as $$begin
 insert into public.users(id,auth_provider,email,display_name) values(new.id,coalesce(new.raw_app_meta_data->>'provider','guest'),new.email,new.raw_user_meta_data->>'name'); return new;end$$;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();
create table public.words (
 id uuid primary key default gen_random_uuid(), lemma text not null check(length(trim(lemma))>0),
 article public.article, pos text not null check(pos in ('noun','verb','adj','adv','phrase','other')),
 plural text, sg_only boolean not null default false, pl_only boolean not null default false,
 verb_forms text, separable boolean not null default false,
 translation_uz text not null, translation_ru text, note_uz text, example_de text, example_uz text, pron_tip_uz text, ipa text,
 audio_word_url text, audio_example_url text,
 level text not null default 'A1.1', lektion integer not null check(lektion between 1 and 12),
 source text not null, license_status public.license_status not null default 'internal_only',
 status public.word_status not null default 'draft', reviewed_by uuid references public.users on delete set null, reviewed_at timestamptz,
 source_page integer check(source_page>0), source_row integer check(source_row>0), raw_de text, raw_uz text,
 qc_flags text[] not null default '{}', duplicate_of uuid references public.words on delete set null,
 created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
 check(not(sg_only and pl_only)), check(article is null or pos='noun'),
 check(status<>'published' or (length(trim(translation_uz))>0 and translation_uz !~ '[Ѐ-ӿ]' and (pos<>'noun' or article is not null) and nullif(trim(audio_word_url),'') is not null and reviewed_at is not null))
);
create table public.word_proposals (
 word_id uuid primary key references public.words on delete cascade,
 translation_uz_proposal text, example_de_proposal text, example_uz_proposal text,
 topic_slugs_proposal text[], pron_tip_uz_proposal text,
 status public.word_status not null default 'needs_review' check(status='needs_review'),
 created_by uuid references public.users on delete set null, created_at timestamptz not null default now()
);
create table public.categories(id uuid primary key default gen_random_uuid(),slug text unique not null,title_uz text not null,type text not null check(type in ('lesson','topic')),sort_order integer not null default 0,icon text);
create table public.word_categories(word_id uuid references public.words on delete cascade,category_id uuid references public.categories on delete cascade,primary key(word_id,category_id));
create table public.user_word_state(
 user_id uuid references public.users on delete cascade,word_id uuid references public.words on delete cascade,
 box smallint not null default 1 check(box between 1 and 5),due_at timestamptz not null default now(),
 correct_streak integer not null default 0 check(correct_streak>=0),lapses integer not null default 0 check(lapses>=0),
 first_seen_at timestamptz not null default now(),last_reviewed_at timestamptz,mastered boolean not null default false,
 primary key(user_id,word_id),check(not mastered or (box=5 and correct_streak>=2))
);
create table public.user_article_state (like public.user_word_state including defaults including constraints including indexes);
alter table public.user_article_state add foreign key(user_id) references public.users on delete cascade,add foreign key(word_id) references public.words on delete cascade;
create table public.review_log(id uuid primary key default gen_random_uuid(),user_id uuid not null references public.users on delete cascade,word_id uuid not null references public.words on delete cascade,mode text not null check(mode in ('flashcard','multiple_choice_de_uz','multiple_choice_uz_de','typing','listening','matching','scramble','cloze','article_sprint','article_suffix','article_baskets','article_memory')),correct boolean not null,response_ms integer check(response_ms>=0),created_at timestamptz not null default now());
create table public.daily_stats(user_id uuid references public.users on delete cascade,date date not null default (now() at time zone 'Asia/Tashkent')::date,xp integer not null default 0,new_words integer not null default 0,reviews integer not null default 0,correct integer not null default 0,minutes numeric not null default 0,primary key(user_id,date),check(least(xp,new_words,reviews,correct,minutes)>=0),check(correct<=reviews));
create table public.badges(id uuid primary key default gen_random_uuid(),slug text unique not null,title_uz text not null,description_uz text not null,criterion jsonb not null);
create table public.user_badges(user_id uuid references public.users on delete cascade,badge_id uuid references public.badges on delete cascade,awarded_at timestamptz not null default now(),primary key(user_id,badge_id));
create table public.reports(id uuid primary key default gen_random_uuid(),user_id uuid not null references public.users on delete cascade,word_id uuid not null references public.words on delete cascade,reason text not null check(reason in ('translation','article','pronunciation','other')),comment text check(length(comment)<=2000),status text not null default 'open' check(status in ('open','fixed','rejected')),created_at timestamptz not null default now());
create table public.article_rules(id uuid primary key default gen_random_uuid(),kind text not null check(kind in ('suffix','semantic')),pattern text not null,article public.article not null,explanation_uz text not null,examples jsonb not null default '[]',exceptions jsonb not null default '[]',status public.word_status not null default 'needs_review',reviewed_by uuid references public.users on delete set null,reviewed_at timestamptz,check(status<>'published' or (reviewed_at is not null)));
create table public.audit_log(id bigint generated always as identity primary key,actor_id uuid references public.users on delete set null,table_name text not null,row_id text not null,operation text not null,old_data jsonb,new_data jsonb,created_at timestamptz not null default now());
create index words_lesson_status on public.words(lektion,status);
create index words_qc_flags on public.words using gin(qc_flags);
create index words_lemma on public.words(lemma);
create index user_word_due on public.user_word_state(user_id,due_at);
create index user_article_due on public.user_article_state(user_id,due_at);
create index review_log_user_date on public.review_log(user_id,created_at);
create index reports_status on public.reports(status,created_at);
create index word_categories_category on public.word_categories(category_id);
create function public.guard_word() returns trigger language plpgsql set search_path='' as $$declare r public.app_role:=public.current_app_role();begin
 new.updated_at:=now();
 if current_user in ('anon','authenticated') then
  if r='editor' and new.status not in ('draft','needs_review') then raise exception 'Editors cannot approve or publish'; end if;
  if r='reviewer' and new.status='published' then raise exception 'Only admins publish'; end if;
  if tg_op='UPDATE' and (to_jsonb(new)-array['status','reviewed_by','reviewed_at','updated_at']) is distinct from (to_jsonb(old)-array['status','reviewed_by','reviewed_at','updated_at']) then
   new.status:='needs_review';new.reviewed_by:=null;new.reviewed_at:=null;
  elsif new.status in ('approved','published') then
   if r not in ('reviewer','admin') then raise exception 'Reviewer required';end if;
   new.reviewed_by:=auth.uid();new.reviewed_at:=now();
  else new.reviewed_by:=null;new.reviewed_at:=null;end if;
 end if; return new;end$$;
create trigger guard_word before insert or update on public.words for each row execute function public.guard_word();
create function public.mark_proposal_pending() returns trigger language plpgsql security definer set search_path='' as $$begin update public.words set status='needs_review',reviewed_by=null,reviewed_at=null where id=new.word_id;return new;end$$;
create trigger proposal_pending after insert or update on public.word_proposals for each row execute function public.mark_proposal_pending();
create function public.audit_content() returns trigger language plpgsql security definer set search_path='' as $$begin
 insert into public.audit_log(actor_id,table_name,row_id,operation,old_data,new_data) values(auth.uid(),tg_table_name,coalesce(to_jsonb(new)->>'id',to_jsonb(old)->>'id',to_jsonb(new)->>'word_id',to_jsonb(old)->>'word_id'),tg_op,case when tg_op<>'INSERT' then to_jsonb(old) end,case when tg_op<>'DELETE' then to_jsonb(new) end);return coalesce(new,old);end$$;
alter table public.users enable row level security;
alter table public.words enable row level security;
alter table public.word_proposals enable row level security;
alter table public.categories enable row level security;
alter table public.word_categories enable row level security;
alter table public.user_word_state enable row level security;
alter table public.user_article_state enable row level security;
alter table public.review_log enable row level security;
alter table public.daily_stats enable row level security;
alter table public.badges enable row level security;
alter table public.user_badges enable row level security;
alter table public.reports enable row level security;
alter table public.article_rules enable row level security;
alter table public.audit_log enable row level security;
grant usage on schema public to anon,authenticated;
grant select on public.words,public.categories,public.word_categories,public.badges,public.article_rules to anon;
grant select,insert,update,delete on all tables in schema public to authenticated;
revoke all on public.audit_log from authenticated;
grant select on public.audit_log to authenticated;
create policy profile_read on public.users for select to authenticated using(id=(select auth.uid()) or (select public.current_app_role())='admin');
revoke insert,update,delete on public.users from authenticated;
grant update(display_name,settings) on public.users to authenticated;
create policy profile_update on public.users for update to authenticated using(id=(select auth.uid())) with check(id=(select auth.uid()));
create policy words_read on public.words for select to anon,authenticated using(status='published' or (select public.current_app_role()) in ('editor','reviewer','admin'));
create policy words_insert on public.words for insert to authenticated with check((select public.current_app_role()) in ('editor','admin') and status in ('draft','needs_review'));
create policy words_update on public.words for update to authenticated using((select public.current_app_role()) in ('editor','reviewer','admin')) with check((select public.current_app_role()) in ('editor','reviewer','admin'));
create policy words_delete on public.words for delete to authenticated using((select public.current_app_role())='admin');
create policy proposals_staff on public.word_proposals for all to authenticated using((select public.current_app_role()) in ('editor','reviewer','admin')) with check((select public.current_app_role()) in ('editor','reviewer','admin'));
create policy categories_read on public.categories for select to anon,authenticated using(true);
create policy categories_manage on public.categories for all to authenticated using((select public.current_app_role())='admin') with check((select public.current_app_role())='admin');
create policy word_categories_read on public.word_categories for select to anon,authenticated using(exists(select 1 from public.words w where w.id=word_id));
create policy word_categories_manage on public.word_categories for all to authenticated using((select public.current_app_role())='admin') with check((select public.current_app_role())='admin');
create policy badges_read on public.badges for select to anon,authenticated using(true);
create policy badges_manage on public.badges for all to authenticated using((select public.current_app_role())='admin') with check((select public.current_app_role())='admin');
create policy article_rules_read on public.article_rules for select to anon,authenticated using(status='published' or (select public.current_app_role()) in ('editor','reviewer','admin'));
create policy article_rules_manage on public.article_rules for all to authenticated using((select public.current_app_role())='admin') with check((select public.current_app_role())='admin');
create policy user_word_state_read on public.user_word_state for select to authenticated using(user_id=(select auth.uid()));
create policy user_word_state_insert on public.user_word_state for insert to authenticated with check(user_id=(select auth.uid()) and exists(select 1 from public.words w where w.id=word_id and w.status='published'));
create policy user_word_state_update on public.user_word_state for update to authenticated using(user_id=(select auth.uid())) with check(user_id=(select auth.uid()) and exists(select 1 from public.words w where w.id=word_id and w.status='published'));
create policy user_word_state_delete on public.user_word_state for delete to authenticated using(user_id=(select auth.uid()));
create policy user_article_state_read on public.user_article_state for select to authenticated using(user_id=(select auth.uid()));
create policy user_article_state_insert on public.user_article_state for insert to authenticated with check(user_id=(select auth.uid()) and exists(select 1 from public.words w where w.id=word_id and w.status='published'));
create policy user_article_state_update on public.user_article_state for update to authenticated using(user_id=(select auth.uid())) with check(user_id=(select auth.uid()) and exists(select 1 from public.words w where w.id=word_id and w.status='published'));
create policy user_article_state_delete on public.user_article_state for delete to authenticated using(user_id=(select auth.uid()));
create policy review_log_read on public.review_log for select to authenticated using(user_id=(select auth.uid()));
create policy review_log_insert on public.review_log for insert to authenticated with check(user_id=(select auth.uid()) and exists(select 1 from public.words w where w.id=word_id and w.status='published'));
create policy daily_stats_read on public.daily_stats for select to authenticated using(user_id=(select auth.uid()));
create policy user_badges_read on public.user_badges for select to authenticated using(user_id=(select auth.uid()));
create policy reports_read on public.reports for select to authenticated using(user_id=(select auth.uid()) or (select public.current_app_role()) in ('editor','reviewer','admin'));
create policy reports_insert on public.reports for insert to authenticated with check(user_id=(select auth.uid()) and status='open' and exists(select 1 from public.words w where w.id=word_id and w.status='published'));
create policy reports_update on public.reports for update to authenticated using((select public.current_app_role()) in ('editor','reviewer','admin')) with check((select public.current_app_role()) in ('editor','reviewer','admin'));
create policy audit_read on public.audit_log for select to authenticated using((select public.current_app_role()) in ('reviewer','admin'));
create trigger audit_words after insert or update or delete on public.words for each row execute function public.audit_content();
create trigger audit_word_proposals after insert or update or delete on public.word_proposals for each row execute function public.audit_content();
create trigger audit_categories after insert or update or delete on public.categories for each row execute function public.audit_content();
create trigger audit_article_rules after insert or update or delete on public.article_rules for each row execute function public.audit_content();
-- Trigger functions are never exposed as RPCs.
revoke execute on function public.handle_new_user(),public.guard_word(),public.mark_proposal_pending(),public.audit_content() from public,anon,authenticated;
