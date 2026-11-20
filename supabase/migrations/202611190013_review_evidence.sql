-- Preserve historical assessments: unknown evidence remains NULL, not an invented grade.
alter table public.review_log add column scheduler_version text check(scheduler_version is null or scheduler_version='sm2-v1');
alter table public.review_log add column assisted boolean;
alter table public.review_log add column quality smallint check(quality is null or quality between 0 and 5);
create or replace function public.commit_word_review(p_user_id uuid,p_word_id uuid,p_event_id uuid,p_mode text,p_correct boolean,p_response_ms integer,p_at timestamptz,p_expected_revision integer,p_state jsonb,p_origin text)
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
 insert into public.user_word_state(user_id,word_id,box,due_at,correct_streak,lapses,first_seen_at,last_reviewed_at,mastered,revision,sm2)
 values(p_user_id,p_word_id,(p_state->>'box')::smallint,(p_state->>'due_at')::timestamptz,(p_state->>'correct_streak')::integer,(p_state->>'lapses')::integer,(p_state->>'first_seen_at')::timestamptz,p_at,(p_state->>'mastered')::boolean,coalesce(current_revision,-1)+1,nullif(p_state->'sm2','null'::jsonb))
 on conflict(user_id,word_id) do update set box=excluded.box,due_at=excluded.due_at,correct_streak=excluded.correct_streak,lapses=excluded.lapses,last_reviewed_at=excluded.last_reviewed_at,mastered=excluded.mastered,revision=excluded.revision,sm2=excluded.sm2;
 insert into public.review_log(user_id,word_id,mode,correct,response_ms,created_at,client_event_id,origin,scheduler_version,assisted,quality) values(p_user_id,p_word_id,p_mode,p_correct,p_response_ms,p_at,p_event_id,p_origin,p_state->'evidence'->>'scheduler_version',(p_state->'evidence'->>'assisted')::boolean,(p_state->'evidence'->>'quality')::smallint);
 insert into public.daily_stats(user_id,date,xp,new_words,reviews,correct,minutes) values(p_user_id,day_value,case when p_correct then 10 else 0 end,case when is_new then 1 else 0 end,1,case when p_correct then 1 else 0 end,p_response_ms/60000.0)
 on conflict(user_id,date) do update set xp=public.daily_stats.xp+excluded.xp,new_words=public.daily_stats.new_words+excluded.new_words,reviews=public.daily_stats.reviews+1,correct=public.daily_stats.correct+excluded.correct,minutes=public.daily_stats.minutes+excluded.minutes;
 return 'saved';
end$$;
revoke all on function public.commit_word_review(uuid,uuid,uuid,text,boolean,integer,timestamptz,integer,jsonb,text) from public,anon,authenticated;
grant execute on function public.commit_word_review(uuid,uuid,uuid,text,boolean,integer,timestamptz,integer,jsonb,text) to service_role;
