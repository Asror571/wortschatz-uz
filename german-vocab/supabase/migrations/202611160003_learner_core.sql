-- Only trusted routes can change learning state. SRS itself stays in lib/srs.
alter table public.user_word_state add column revision integer not null default 0;
alter table public.user_article_state add column revision integer not null default 0;
alter table public.review_log add column client_event_id uuid;
alter table public.review_log add column origin text not null default 'account' check(origin in ('account','guest'));
create unique index review_log_event on public.review_log(user_id,client_event_id);
create index review_log_user_word_date on public.review_log(user_id,word_id,created_at);
drop policy user_word_state_insert on public.user_word_state;
drop policy user_word_state_update on public.user_word_state;
drop policy user_word_state_delete on public.user_word_state;
drop policy review_log_insert on public.review_log;
revoke insert,update,delete on public.user_word_state,public.review_log from authenticated;
create table public.auth_rate_limits(key text primary key,window_at timestamptz not null,hits integer not null);
alter table public.auth_rate_limits enable row level security;
revoke all on public.auth_rate_limits from anon,authenticated;
grant usage on schema public to service_role;
grant select,insert,update,delete on all tables in schema public to service_role;
grant usage,select on all sequences in schema public to service_role;

create function public.consume_rate_limit(p_key text,p_limit integer,p_seconds integer)
returns boolean language plpgsql security definer set search_path='' as $$declare n integer;begin
 insert into public.auth_rate_limits(key,window_at,hits) values(p_key,clock_timestamp(),1)
 on conflict(key) do update set hits=case when public.auth_rate_limits.window_at<clock_timestamp()-make_interval(secs=>p_seconds) then 1 else public.auth_rate_limits.hits+1 end,
 window_at=case when public.auth_rate_limits.window_at<clock_timestamp()-make_interval(secs=>p_seconds) then clock_timestamp() else public.auth_rate_limits.window_at end
 returning hits into n;
 -- Opportunistic bounded-window cleanup keeps IP and one-time nonce hashes short-lived.
 delete from public.auth_rate_limits where window_at<clock_timestamp()-interval '2 days';
 return n<=p_limit;
end$$;
revoke all on function public.consume_rate_limit(text,integer,integer) from public,anon,authenticated;
grant execute on function public.consume_rate_limit(text,integer,integer) to service_role;

create function public.commit_word_review(p_user_id uuid,p_word_id uuid,p_event_id uuid,p_mode text,p_correct boolean,p_response_ms integer,p_at timestamptz,p_expected_revision integer,p_state jsonb,p_origin text)
returns text language plpgsql security definer set search_path='' as $$
declare current_revision integer; day_value date; day_new integer; day_reviews integer; goal integer; is_new boolean;
begin
 perform pg_advisory_xact_lock(hashtextextended(p_user_id::text,0));
 if exists(select 1 from public.review_log where user_id=p_user_id and client_event_id=p_event_id) then return 'duplicate';end if;
 if not exists(select 1 from public.words where id=p_word_id and status='published') then raise exception 'Unpublished word';end if;
 select revision into current_revision from public.user_word_state where user_id=p_user_id and word_id=p_word_id;
 is_new:=current_revision is null;
 if coalesce(current_revision,-1)<>p_expected_revision then return 'conflict';end if;
 day_value:=(p_at at time zone 'Asia/Tashkent')::date;
 select new_words,reviews into day_new,day_reviews from public.daily_stats where user_id=p_user_id and date=day_value;
 select case when settings->>'daily_goal' in ('5','10','20') then (settings->>'daily_goal')::integer else 10 end into goal from public.users where id=p_user_id;
 if (not is_new and coalesce(day_reviews,0)-coalesce(day_new,0)>=100) or (is_new and coalesce(day_new,0)>=coalesce(goal,10)) then return 'daily_limit';end if;
 insert into public.user_word_state(user_id,word_id,box,due_at,correct_streak,lapses,first_seen_at,last_reviewed_at,mastered,revision)
 values(p_user_id,p_word_id,(p_state->>'box')::smallint,(p_state->>'due_at')::timestamptz,(p_state->>'correct_streak')::integer,(p_state->>'lapses')::integer,(p_state->>'first_seen_at')::timestamptz,p_at,(p_state->>'mastered')::boolean,coalesce(current_revision,-1)+1)
 on conflict(user_id,word_id) do update set box=excluded.box,due_at=excluded.due_at,correct_streak=excluded.correct_streak,lapses=excluded.lapses,last_reviewed_at=excluded.last_reviewed_at,mastered=excluded.mastered,revision=excluded.revision;
 insert into public.review_log(user_id,word_id,mode,correct,response_ms,created_at,client_event_id,origin) values(p_user_id,p_word_id,p_mode,p_correct,p_response_ms,p_at,p_event_id,p_origin);
 insert into public.daily_stats(user_id,date,xp,new_words,reviews,correct,minutes) values(p_user_id,day_value,case when p_correct then 10 else 0 end,case when is_new then 1 else 0 end,1,case when p_correct then 1 else 0 end,p_response_ms/60000.0)
 on conflict(user_id,date) do update set xp=public.daily_stats.xp+excluded.xp,new_words=public.daily_stats.new_words+excluded.new_words,reviews=public.daily_stats.reviews+1,correct=public.daily_stats.correct+excluded.correct,minutes=public.daily_stats.minutes+excluded.minutes;
 return 'saved';
end$$;
revoke all on function public.commit_word_review(uuid,uuid,uuid,text,boolean,integer,timestamptz,integer,jsonb,text) from public,anon,authenticated;
grant execute on function public.commit_word_review(uuid,uuid,uuid,text,boolean,integer,timestamptz,integer,jsonb,text) to service_role;
-- Guest is the unauthenticated browser; enforce the lesson-1 boundary in RLS too.
drop policy words_read on public.words;
create policy words_read on public.words for select to anon,authenticated using((status='published' and (auth.uid() is not null or lektion=1)) or (select public.current_app_role()) in ('editor','reviewer','admin'));
