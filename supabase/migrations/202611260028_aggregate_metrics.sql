begin;
create table public.analytics_daily (
 day date not null default ((now() at time zone 'Asia/Tashkent')::date),
 event text not null check(event in ('page_view','study_start','study_complete','answer_submitted','speak_connected','waitlist_joined')),
 platform text not null check(platform in('web','native')),
 locale text not null check(locale in('uz','ru','en')),
 count bigint not null default 1 check(count>0),primary key(day,event,platform,locale)
);
alter table public.analytics_daily enable row level security;
revoke all on public.analytics_daily from anon,authenticated;
grant all on public.analytics_daily to service_role;
create function public.record_metric(p_event text,p_platform text,p_locale text) returns void language sql security definer set search_path=public,pg_temp as $$
 insert into public.analytics_daily(event,platform,locale) values(p_event,p_platform,p_locale)
 on conflict(day,event,platform,locale) do update set count=analytics_daily.count+1;
$$;
revoke all on function public.record_metric(text,text,text) from public,anon,authenticated;
grant execute on function public.record_metric(text,text,text) to service_role;
commit;
