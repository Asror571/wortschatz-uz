begin;
create table public.speak_consents (
 user_id uuid primary key references auth.users(id) on delete cascade,
 accepted_at timestamptz not null default now(), version integer not null default 1 check(version=1)
);
create table public.speak_sessions (
 id uuid primary key default gen_random_uuid(),
 user_a uuid not null references auth.users(id) on delete cascade,
 user_b uuid not null references auth.users(id) on delete cascade,
 alias_a uuid not null default gen_random_uuid(), alias_b uuid not null default gen_random_uuid(),
 level text not null check(level in ('A1','A2','B1','B2','C1','C2')),
 started_at timestamptz not null default now(), ends_at timestamptz not null default now()+interval '5 minutes',
 heartbeat_a timestamptz not null default now(), heartbeat_b timestamptz not null default now(),
 ended_at timestamptz, closed_at timestamptz, check(user_a<>user_b)
);
create table public.speak_queue (
 user_id uuid primary key references auth.users(id) on delete cascade,
 level text not null check(level in ('A1','A2','B1','B2','C1','C2')),
 language text not null default 'de' check(language='de'),
 queued_at timestamptz not null default now(), heartbeat_at timestamptz not null default now()
);
create index speak_queue_match on public.speak_queue(level, queued_at);
create table public.speak_blocks (
 user_id uuid not null references auth.users(id) on delete cascade,
 blocked_id uuid not null references auth.users(id) on delete cascade,
 created_at timestamptz not null default now(),primary key(user_id,blocked_id),check(user_id<>blocked_id)
);
create table public.speak_reports (
 id uuid primary key default gen_random_uuid(), session_id uuid not null references public.speak_sessions(id) on delete cascade,
 user_id uuid not null references auth.users(id) on delete cascade,
 reason text not null check(reason in ('abuse','unsafe','other')), created_at timestamptz not null default now(),
 unique(session_id,user_id)
);
create table public.speak_feedback (
 session_id uuid not null references public.speak_sessions(id) on delete cascade,
 user_id uuid not null references auth.users(id) on delete cascade,
 rating integer not null check(rating between 1 and 5),primary key(session_id,user_id)
);
create table public.ai_waitlist (
 user_id uuid primary key references auth.users(id) on delete cascade,
 consent_version integer not null default 1 check(consent_version=1),created_at timestamptz not null default now()
);
-- Membership, queue, block targets and moderation records are server-only. No peer auth IDs reach clients.
alter table public.speak_consents enable row level security;
alter table public.speak_sessions enable row level security;
alter table public.speak_queue enable row level security;
alter table public.speak_blocks enable row level security;
alter table public.speak_reports enable row level security;
alter table public.speak_feedback enable row level security;
alter table public.ai_waitlist enable row level security;
revoke all on public.speak_consents,public.speak_sessions,public.speak_queue,public.speak_blocks,public.speak_reports,public.speak_feedback,public.ai_waitlist from anon,authenticated;
grant all on public.speak_consents,public.speak_sessions,public.speak_queue,public.speak_blocks,public.speak_reports,public.speak_feedback,public.ai_waitlist to service_role;

create function public.speak_action(p_user uuid,p_action text,p_level text default null,p_session uuid default null,p_reason text default null,p_rating integer default null)
returns jsonb language plpgsql security definer set search_path=public,pg_temp as $$
declare s public.speak_sessions; q public.speak_queue; peer uuid; out_status jsonb; at_time timestamptz:=now();
begin
 -- One serial admission lock keeps join/cancel/heartbeat atomic, including two tabs for one account.
 perform pg_advisory_xact_lock(2571125);
 if not exists(select 1 from auth.users where id=p_user) then raise exception 'unauthorized'; end if;
 delete from public.speak_queue where heartbeat_at<at_time-interval '45 seconds';
 update public.speak_sessions set ended_at=at_time where ended_at is null and (ends_at<=at_time or heartbeat_a<at_time-interval '45 seconds' or heartbeat_b<at_time-interval '45 seconds');
 if p_action='waitlist' then
  insert into public.ai_waitlist(user_id) values(p_user) on conflict do nothing;
 elsif p_action='unwaitlist' then delete from public.ai_waitlist where user_id=p_user;
 elsif p_action in ('report','block','feedback') then
  select * into s from public.speak_sessions where id=p_session and p_user in (user_a,user_b);
  if s.id is null then raise exception 'membership'; end if;
  if p_action='feedback' then
   if s.ended_at is null then raise exception 'not_ended'; end if;
   insert into public.speak_feedback(session_id,user_id,rating) values(s.id,p_user,p_rating) on conflict(session_id,user_id) do update set rating=excluded.rating;
  else
   if p_action='report' then
    insert into public.speak_reports(session_id,user_id,reason) values(s.id,p_user,p_reason) on conflict do nothing;
   end if;
   -- Reporting also blocks future pairing, without disclosing either identity.
   peer:=case when s.user_a=p_user then s.user_b else s.user_a end;
   insert into public.speak_blocks(user_id,blocked_id) values(p_user,peer) on conflict do nothing;
   update public.speak_sessions set ended_at=coalesce(ended_at,at_time) where id=s.id;
   delete from public.speak_queue where user_id=p_user;
  end if;
 elsif p_action='leave' then
  delete from public.speak_queue where user_id=p_user;
  update public.speak_sessions set ended_at=at_time where ended_at is null and p_user in (user_a,user_b);
 elsif p_action='join' then
  if p_level is null or p_level not in ('A1','A2','B1','B2','C1','C2') then raise exception 'level'; end if;
  insert into public.speak_consents(user_id) values(p_user) on conflict do nothing;
  select * into s from public.speak_sessions where ended_at is null and p_user in (user_a,user_b) limit 1;
  if s.id is null then
   select * into q from public.speak_queue other where other.user_id<>p_user and other.level=p_level
    and not exists(select 1 from public.speak_blocks b where (b.user_id=p_user and b.blocked_id=other.user_id) or (b.blocked_id=p_user and b.user_id=other.user_id))
    and not exists(select 1 from public.speak_sessions live where live.ended_at is null and other.user_id in(live.user_a,live.user_b))
    order by queued_at limit 1;
   if q.user_id is not null then
    insert into public.speak_sessions(user_a,user_b,level) values(q.user_id,p_user,p_level) returning * into s;
    delete from public.speak_queue where user_id in(p_user,q.user_id);
   else
    insert into public.speak_queue(user_id,level) values(p_user,p_level) on conflict(user_id) do update set level=excluded.level,heartbeat_at=at_time,queued_at=case when speak_queue.level=excluded.level then speak_queue.queued_at else at_time end;
   end if;
  end if;
 elsif p_action not in ('state','heartbeat','token') then raise exception 'action';
 end if;
 select * into s from public.speak_sessions where ended_at is null and p_user in(user_a,user_b) order by started_at desc limit 1;
 if s.id is not null then
  if p_action='heartbeat' then
   update public.speak_sessions set heartbeat_a=case when user_a=p_user then at_time else heartbeat_a end,heartbeat_b=case when user_b=p_user then at_time else heartbeat_b end where id=s.id;
  end if;
  out_status:=jsonb_build_object('state','matched','session_id',s.id,'identity',case when s.user_a=p_user then s.alias_a else s.alias_b end,'peer',case when s.user_a=p_user then s.alias_b else s.alias_a end,'ends_at',s.ends_at,'level',s.level);
 else
  if p_action='heartbeat' then update public.speak_queue set heartbeat_at=at_time where user_id=p_user;end if;
  select * into q from public.speak_queue where user_id=p_user;
  if q.user_id is not null then out_status:=jsonb_build_object('state','waiting','queued_at',q.queued_at,'level',q.level);
  else
   select * into s from public.speak_sessions where p_user in(user_a,user_b) order by started_at desc limit 1;
   out_status:=jsonb_build_object('state',case when s.id is null then 'idle' else 'ended' end,'session_id',s.id);
  end if;
 end if;
 return out_status || jsonb_build_object('waitlisted',exists(select 1 from public.ai_waitlist where user_id=p_user));
end;
$$;
revoke all on function public.speak_action(uuid,text,text,uuid,text,integer) from public,anon,authenticated;
grant execute on function public.speak_action(uuid,text,text,uuid,text,integer) to service_role;

create function public.speak_expired() returns table(id uuid) language plpgsql security definer set search_path=public,pg_temp as $$
begin
 perform pg_advisory_xact_lock(2571125);
 delete from public.speak_queue where heartbeat_at<now()-interval '45 seconds';
 update public.speak_sessions set ended_at=now() where ended_at is null and (ends_at<=now() or heartbeat_a<now()-interval '45 seconds' or heartbeat_b<now()-interval '45 seconds');
 return query select s.id from public.speak_sessions s where ended_at is not null and closed_at is null order by ended_at limit 50;
end;$$;
revoke all on function public.speak_expired() from public,anon,authenticated;
grant execute on function public.speak_expired() to service_role;
commit;
