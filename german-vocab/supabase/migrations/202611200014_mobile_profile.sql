create table public.mobile_profiles(
 user_id uuid primary key references public.users(id) on delete cascade,
 purpose text not null check(purpose in ('work','study','exam','travel','hobby')),
 level text not null check(level in ('zero','A1','A2','B1+')),
 minutes_goal integer not null check(minutes_goal in (5,10,15,20)),
 completed_at timestamptz not null,updated_at timestamptz not null default now()
);
alter table public.mobile_profiles enable row level security;
grant select,insert,update on public.mobile_profiles to authenticated;
grant all on public.mobile_profiles to service_role;
create policy mobile_profile_read on public.mobile_profiles for select to authenticated using(user_id=(select auth.uid()));
create policy mobile_profile_insert on public.mobile_profiles for insert to authenticated with check(user_id=(select auth.uid()));
create policy mobile_profile_update on public.mobile_profiles for update to authenticated using(user_id=(select auth.uid())) with check(user_id=(select auth.uid()));
create function public.set_mobile_word_goal(p_goal integer) returns void language plpgsql security definer set search_path='' as $$begin
 if auth.uid() is null or p_goal not in (5,10,20) then raise exception 'Invalid goal';end if;
 update public.users set settings=jsonb_set(settings,'{daily_goal}',to_jsonb(p_goal),true) where id=auth.uid();
end$$;
revoke all on function public.set_mobile_word_goal(integer) from public,anon;
grant execute on function public.set_mobile_word_goal(integer) to authenticated;
insert into public.badges(slug,title_uz,description_uz,criterion) values
 ('mobile-first-answer','Birinchi qadam','Birinchi baholangan javob.', '{"reviews":1}'),
 ('mobile-ten-words','10 ta so‘z','10 ta alohida so‘z bilan mashq.', '{"words":10}'),
 ('mobile-hundred-words','100 ta so‘z','100 ta alohida so‘z bilan mashq.', '{"words":100}'),
 ('mobile-seven-days','Bir haftalik odat','7 kun ketma-ket mashq.', '{"streak":7}'),
 ('mobile-article-twenty','Artikl bilan 20 javob','20 ta to‘g‘ri artikl javobi.', '{"article_correct":20}')
 on conflict(slug) do nothing;
create function public.award_mobile_badges(p_user_id uuid) returns void language plpgsql security definer set search_path='' as $$
declare answers bigint; words bigint; articles bigint; longest bigint;
begin
 select count(*) into answers from public.review_log where user_id=p_user_id;
 select count(*) into words from public.user_word_state where user_id=p_user_id;
 select coalesce(sum(article_correct),0) into articles from public.daily_stats where user_id=p_user_id;
 select coalesce(max(n),0) into longest from (select count(*) n from (select date,date-(row_number() over(order by date))::int grp from public.daily_stats where user_id=p_user_id and reviews+article_reviews>0) d group by grp) s;
 insert into public.user_badges(user_id,badge_id)
 select p_user_id,id from public.badges where
 (slug='mobile-first-answer' and answers>=1) or (slug='mobile-ten-words' and words>=10) or
 (slug='mobile-hundred-words' and words>=100) or (slug='mobile-seven-days' and longest>=7) or
 (slug='mobile-article-twenty' and articles>=20)
 on conflict do nothing;
end$$;
revoke all on function public.award_mobile_badges(uuid) from public,anon,authenticated;
grant execute on function public.award_mobile_badges(uuid) to service_role;
