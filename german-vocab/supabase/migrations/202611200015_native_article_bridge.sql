-- Standalone native recall is server-graded without weakening timed web game guards.
alter table public.review_log add column native_article boolean not null default false;
create function public.commit_native_article_answer(p_user_id uuid,p_word_id uuid,p_event_id uuid,p_correct boolean,p_response_ms integer,p_at timestamptz,p_expected_revision integer,p_state jsonb)
returns text language plpgsql security definer set search_path='' as $$
declare result text;
begin
 -- Reuse the existing lock, duplicate, word eligibility, quota and revision transaction.
 result:=public.commit_article_answer(p_user_id,null,0,p_word_id,p_event_id,'article_baskets',p_correct,p_response_ms,p_at,p_expected_revision,p_state,case when p_correct then 10 else 0 end,'guest');
 if result='saved' then
  update public.review_log set origin='account',native_article=true where user_id=p_user_id and client_event_id=p_event_id;
 end if;
 return result;
end$$;
revoke all on function public.commit_native_article_answer(uuid,uuid,uuid,boolean,integer,timestamptz,integer,jsonb) from public,anon,authenticated;
grant execute on function public.commit_native_article_answer(uuid,uuid,uuid,boolean,integer,timestamptz,integer,jsonb) to service_role;
