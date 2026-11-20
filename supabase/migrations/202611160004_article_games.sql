alter table public.daily_stats add column article_new_words integer not null default 0 check(article_new_words>=0),add column article_reviews integer not null default 0 check(article_reviews>=0),add column article_correct integer not null default 0 check(article_correct>=0);
alter table public.daily_stats add check(article_correct<=article_reviews);
create table public.word_article_rules(word_id uuid references public.words on delete cascade,rule_id uuid references public.article_rules on delete cascade,primary key(word_id,rule_id));
alter table public.word_article_rules enable row level security;
grant select on public.word_article_rules to anon,authenticated;
grant insert,update,delete on public.word_article_rules to authenticated;
grant all on public.word_article_rules to service_role;
create policy word_rules_read on public.word_article_rules for select to anon,authenticated using(exists(select 1 from public.words w where w.id=word_id) and exists(select 1 from public.article_rules r where r.id=rule_id));
create policy word_rules_manage on public.word_article_rules for all to authenticated using((select public.current_app_role())='admin') with check((select public.current_app_role())='admin');
create trigger audit_word_rules after insert or update or delete on public.word_article_rules for each row execute function public.audit_content();

-- Rule content, including examples/exceptions, still needs teacher review. No content rows are seeded.
alter table public.article_rules add check(jsonb_typeof(examples)='array' and jsonb_typeof(exceptions)='array');
drop policy article_rules_manage on public.article_rules;
create policy rules_insert on public.article_rules for insert to authenticated with check((select public.current_app_role()) in ('editor','admin') and status in ('draft','needs_review'));
create policy rules_update on public.article_rules for update to authenticated using((select public.current_app_role()) in ('editor','reviewer','admin')) with check((select public.current_app_role()) in ('editor','reviewer','admin'));
create policy rules_delete on public.article_rules for delete to authenticated using((select public.current_app_role())='admin');
create function public.guard_article_rule() returns trigger language plpgsql set search_path='' as $$declare r public.app_role:=public.current_app_role();begin
 if current_user in ('anon','authenticated') then
  if r='editor' and new.status not in ('draft','needs_review') then raise exception 'Editors cannot approve or publish';end if;
  if r='reviewer' and new.status='published' then raise exception 'Only admins publish';end if;
  if tg_op='UPDATE' and (to_jsonb(new)-array['status','reviewed_by','reviewed_at']) is distinct from (to_jsonb(old)-array['status','reviewed_by','reviewed_at']) then
   new.status:='needs_review';new.reviewed_by:=null;new.reviewed_at:=null;
  elsif new.status in ('approved','published') then
   if r not in ('reviewer','admin') then raise exception 'Reviewer required';end if;
   new.reviewed_by:=auth.uid();new.reviewed_at:=now();
  else new.reviewed_by:=null;new.reviewed_at:=null;end if;
 end if;return new;
end$$;
create trigger guard_rule before insert or update on public.article_rules for each row execute function public.guard_article_rule();
revoke all on function public.guard_article_rule() from public,anon,authenticated;

create table public.article_game_sessions(
 id uuid primary key default gen_random_uuid(),user_id uuid not null references public.users on delete cascade,
 mode text not null check(mode in ('article_sprint','article_suffix','article_baskets','article_memory')),
 word_ids uuid[] not null check(cardinality(word_ids)>0),current_index integer not null default 0 check(current_index>=0),
 started_at timestamptz not null default now(),ends_at timestamptz,reveal_until timestamptz,finished_at timestamptz,
 correct_streak integer not null default 0,correct_count integer not null default 0,answer_count integer not null default 0,xp integer not null default 0,revision integer not null default 0,
 check(mode<>'article_baskets' or cardinality(word_ids)=10),check(mode<>'article_sprint' or (ends_at is not null and ends_at=started_at+interval '60 seconds')),
 check(mode<>'article_memory' or reveal_until is not null)
);
create index article_sessions_user on public.article_game_sessions(user_id,started_at);
alter table public.article_game_sessions enable row level security;
grant select on public.article_game_sessions to authenticated;
grant all on public.article_game_sessions to service_role;
create policy article_sessions_read on public.article_game_sessions for select to authenticated using(user_id=(select auth.uid()));
alter table public.review_log add column article_session_id uuid references public.article_game_sessions on delete cascade;
drop policy user_article_state_insert on public.user_article_state;
drop policy user_article_state_update on public.user_article_state;
drop policy user_article_state_delete on public.user_article_state;
revoke insert,update,delete on public.user_article_state from authenticated;

create function public.commit_article_answer(p_user_id uuid,p_session_id uuid,p_session_revision integer,p_word_id uuid,p_event_id uuid,p_mode text,p_correct boolean,p_response_ms integer,p_at timestamptz,p_expected_revision integer,p_state jsonb,p_xp integer,p_origin text)
returns text language plpgsql security definer set search_path='' as $$
declare game public.article_game_sessions;old_log public.review_log;current_revision integer;is_new boolean;day_value date;day_new integer;day_reviews integer;goal integer;next_index integer;
begin
 perform pg_advisory_xact_lock(hashtextextended(p_user_id::text,0));
 select * into old_log from public.review_log where user_id=p_user_id and client_event_id=p_event_id;
 if found then
  if old_log.word_id=p_word_id and old_log.mode=p_mode and old_log.article_session_id is not distinct from p_session_id then return 'duplicate';else return 'invalid';end if;
 end if;
 if not exists(select 1 from public.words where id=p_word_id and status='published' and pos='noun' and article is not null and not pl_only) then return 'unavailable';end if;
 if p_mode not in ('article_sprint','article_suffix','article_baskets','article_memory') then return 'invalid';end if;
 if p_session_id is not null then
  select * into game from public.article_game_sessions where id=p_session_id and user_id=p_user_id;
  if not found then return 'invalid';end if;
  if game.finished_at is not null or (game.ends_at is not null and p_at>=game.ends_at) then
   update public.article_game_sessions set finished_at=coalesce(finished_at,p_at) where id=p_session_id;return 'expired';
  end if;
  if game.revision<>p_session_revision then return 'conflict';end if;
  if game.mode<>p_mode or game.word_ids[1+(game.current_index%cardinality(game.word_ids))]<>p_word_id then return 'invalid';end if;
  if game.mode='article_memory' and p_at<game.reveal_until then return 'revealing';end if;
 elsif p_origin<>'guest' then return 'invalid';
 end if;
 if p_xp<0 or p_xp>20 or (not p_correct and p_xp<>0) then return 'invalid';end if;
 select revision into current_revision from public.user_article_state where user_id=p_user_id and word_id=p_word_id;
 is_new:=current_revision is null;
 if coalesce(current_revision,-1)<>p_expected_revision then return 'conflict';end if;
 day_value:=(p_at at time zone 'Asia/Tashkent')::date;
 select article_new_words,article_reviews into day_new,day_reviews from public.daily_stats where user_id=p_user_id and date=day_value;
 select case when settings->>'daily_goal' in ('5','10','20') then (settings->>'daily_goal')::integer else 10 end into goal from public.users where id=p_user_id;
 if (not is_new and coalesce(day_reviews,0)-coalesce(day_new,0)>=100) or (is_new and coalesce(day_new,0)>=coalesce(goal,10)) then return 'daily_limit';end if;
 insert into public.user_article_state(user_id,word_id,box,due_at,correct_streak,lapses,first_seen_at,last_reviewed_at,mastered,revision)
 values(p_user_id,p_word_id,(p_state->>'box')::smallint,(p_state->>'due_at')::timestamptz,(p_state->>'correct_streak')::integer,(p_state->>'lapses')::integer,(p_state->>'first_seen_at')::timestamptz,p_at,(p_state->>'mastered')::boolean,coalesce(current_revision,-1)+1)
 on conflict(user_id,word_id) do update set box=excluded.box,due_at=excluded.due_at,correct_streak=excluded.correct_streak,lapses=excluded.lapses,last_reviewed_at=excluded.last_reviewed_at,mastered=excluded.mastered,revision=excluded.revision;
 insert into public.review_log(user_id,word_id,mode,correct,response_ms,created_at,client_event_id,origin,article_session_id)
 values(p_user_id,p_word_id,p_mode,p_correct,p_response_ms,p_at,p_event_id,p_origin,p_session_id);
 insert into public.daily_stats(user_id,date,xp,article_new_words,article_reviews,article_correct,minutes)
 values(p_user_id,day_value,p_xp,case when is_new then 1 else 0 end,1,case when p_correct then 1 else 0 end,p_response_ms/60000.0)
 on conflict(user_id,date) do update set xp=public.daily_stats.xp+excluded.xp,article_new_words=public.daily_stats.article_new_words+excluded.article_new_words,article_reviews=public.daily_stats.article_reviews+1,article_correct=public.daily_stats.article_correct+excluded.article_correct,minutes=public.daily_stats.minutes+excluded.minutes;
 if p_session_id is not null then
  next_index:=game.current_index+1;
  update public.article_game_sessions set current_index=next_index,revision=revision+1,correct_count=correct_count+case when p_correct then 1 else 0 end,answer_count=answer_count+1,correct_streak=case when p_correct then correct_streak+1 else 0 end,xp=xp+p_xp,
   reveal_until=case when mode='article_memory' then p_at+interval '3 seconds' else null end,
   finished_at=case when mode<>'article_sprint' and next_index>=cardinality(word_ids) then p_at else null end where id=p_session_id;
 end if;
 return 'saved';
end$$;
revoke all on function public.commit_article_answer(uuid,uuid,integer,uuid,uuid,text,boolean,integer,timestamptz,integer,jsonb,integer,text) from public,anon,authenticated;
grant execute on function public.commit_article_answer(uuid,uuid,integer,uuid,uuid,text,boolean,integer,timestamptz,integer,jsonb,integer,text) to service_role;
