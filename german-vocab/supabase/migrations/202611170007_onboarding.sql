create table public.learning_profiles (
 user_id uuid primary key references public.users(id) on delete cascade,
 purpose text not null check(purpose in ('work','exam','travel','family','hobby')),
 level text not null check(level in ('A1','A2','B1+')),
 daily_goal smallint not null check(daily_goal in (5,10,20)),
 topic_ids uuid[] not null default '{}' check(cardinality(topic_ids)<=3),
 completed_at timestamptz not null default now()
);
alter table public.learning_profiles enable row level security;
revoke all on public.learning_profiles from anon,authenticated;
grant select,insert,update on public.learning_profiles to authenticated;
create policy learning_profile_read on public.learning_profiles for select to authenticated using(user_id=(select auth.uid()));
create policy learning_profile_insert on public.learning_profiles for insert to authenticated with check(user_id=(select auth.uid()));
create policy learning_profile_update on public.learning_profiles for update to authenticated using(user_id=(select auth.uid())) with check(user_id=(select auth.uid()));
create function public.save_learning_profile(p_purpose text,p_level text,p_daily_goal integer,p_topic_ids uuid[])
returns jsonb language plpgsql security invoker set search_path='' as $$
declare who uuid:=auth.uid(); saved public.learning_profiles;
begin
 if who is null then raise exception 'Authentication required' using errcode='28000';end if;
 if p_topic_ids is null or cardinality(p_topic_ids)>3 or cardinality(p_topic_ids)<>(select count(distinct id) from unnest(p_topic_ids) id) then raise exception 'Invalid topics' using errcode='22023';end if;
 if exists(select 1 from unnest(p_topic_ids) as chosen(id) where not exists(select 1 from public.categories c where c.id=chosen.id)) then raise exception 'Unknown topic' using errcode='22023';end if;
 insert into public.learning_profiles(user_id,purpose,level,daily_goal,topic_ids) values(who,p_purpose,p_level,p_daily_goal,p_topic_ids)
 on conflict(user_id) do update set purpose=excluded.purpose,level=excluded.level,daily_goal=excluded.daily_goal,topic_ids=excluded.topic_ids
 returning * into saved;
 update public.users set settings=jsonb_set(settings,'{daily_goal}',to_jsonb(p_daily_goal),true) where id=who;
 return to_jsonb(saved);
end$$;
revoke all on function public.save_learning_profile(text,text,integer,uuid[]) from public;
grant execute on function public.save_learning_profile(text,text,integer,uuid[]) to authenticated;
