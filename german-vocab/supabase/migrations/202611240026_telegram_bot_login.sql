-- Server-only, browser-bound Telegram OTP + standard OIDC code exchange.
begin;
create table public.telegram_login_principals (
  telegram_id text primary key check (telegram_id ~ '^[0-9]{1,20}$'),
  subject text unique not null,
  display_name text not null
);
-- Preserve the exact subject of already-linked official Telegram identities.
insert into public.telegram_login_principals(telegram_id, subject, display_name)
select identity_data->>'id', provider_id, coalesce(identity_data->>'name', 'Telegram')
from auth.identities where provider = 'custom:telegram'
and identity_data->>'id' ~ '^[0-9]{1,20}$'
on conflict do nothing;

create table public.telegram_login_transactions (
  id text primary key check (id ~ '^[A-Za-z0-9_-]{43}$'),
  browser_hash text not null,
  state text not null,
  nonce text,
  challenge text not null,
  enroll_user_id uuid references auth.users(id),
  enroll_subject text,
  expires_at timestamptz not null default now() + interval '10 minutes',
  telegram_id text references public.telegram_login_principals(telegram_id),
  code_hash text,
  code_expires_at timestamptz,
  last_update bigint,
  sent_at timestamptz,
  attempts integer not null default 0,
  authorization_hash text unique,
  authorization_expires_at timestamptz,
  approved_at timestamptz,
  redeemed_at timestamptz
);
alter table public.telegram_login_principals enable row level security;
alter table public.telegram_login_transactions enable row level security;
revoke all on public.telegram_login_principals, public.telegram_login_transactions from public, anon, authenticated;
grant all on public.telegram_login_principals, public.telegram_login_transactions to service_role;

create function public.issue_telegram_login_code(p_id text, p_telegram_id text, p_name text, p_update bigint, p_hash text)
returns boolean language plpgsql security definer set search_path = '' as $$
declare t public.telegram_login_transactions;
begin
  select * into t from public.telegram_login_transactions where id=p_id for update;
  if not found or t.expires_at <= now() or t.approved_at is not null or t.attempts >= 5 then return false; end if;
  if t.telegram_id is not null and t.telegram_id <> p_telegram_id then return false; end if;
  if t.last_update = p_update then return t.code_expires_at > now(); end if;
  if t.sent_at > now() - interval '30 seconds' then return false; end if;
  insert into public.telegram_login_principals values(p_telegram_id, p_telegram_id, p_name)
  on conflict (telegram_id) do update set display_name=excluded.display_name;
  update public.telegram_login_transactions set telegram_id=p_telegram_id, code_hash=p_hash,
    code_expires_at=least(now() + interval '2 minutes', expires_at), last_update=p_update,
    sent_at=now() where id=p_id;
  return true;
end $$;

create function public.approve_telegram_login(p_id text, p_browser_hash text, p_code_hash text, p_authorization_hash text)
returns text language plpgsql security definer set search_path = '' as $$
declare t public.telegram_login_transactions;
begin
  select * into t from public.telegram_login_transactions where id=p_id for update;
  if not found or t.browser_hash <> p_browser_hash or t.expires_at <= now()
    or t.approved_at is not null or t.attempts >= 5 then return null; end if;
  if t.code_hash is null or t.code_expires_at <= now() then return null; end if;
  update public.telegram_login_transactions set attempts=attempts+1 where id=p_id;
  if t.code_hash <> p_code_hash then return null; end if;
  if t.enroll_user_id is not null then
    if not exists(select 1 from auth.identities where user_id=t.enroll_user_id and provider='custom:telegram' and provider_id=t.enroll_subject) then return null; end if;
    -- Explicit enrollment proves both the existing app session and this bot identity.
    if exists(select 1 from auth.identities where provider='custom:telegram' and provider_id=t.telegram_id and user_id<>t.enroll_user_id) then return null; end if;
    if exists(select 1 from public.telegram_login_principals where subject=t.enroll_subject and telegram_id<>t.telegram_id) then return null; end if;
    update public.telegram_login_principals set subject=t.enroll_subject where telegram_id=t.telegram_id and subject in (t.telegram_id,t.enroll_subject);
    if not found then return null; end if;
    update public.telegram_login_transactions set approved_at=now(),code_hash=null,state='',nonce=null where id=p_id;
    return 'enrolled';
  end if;
  update public.telegram_login_transactions set approved_at=now(), code_hash=null,
    authorization_hash=p_authorization_hash, authorization_expires_at=now()+interval '60 seconds' where id=p_id;
  return t.state;
end $$;

create function public.telegram_bridge_ready() returns boolean language sql security definer set search_path = '' as $$
  select not exists(select 1 from auth.identities i where i.provider='custom:telegram'
    and not exists(select 1 from public.telegram_login_principals p where p.subject=i.provider_id))
$$;

create function public.redeem_telegram_login(p_authorization_hash text, p_challenge text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare t public.telegram_login_transactions; p public.telegram_login_principals;
begin
  select * into t from public.telegram_login_transactions where authorization_hash=p_authorization_hash for update;
  if not found or t.redeemed_at is not null or t.authorization_expires_at <= now()
    or t.approved_at is null or t.challenge <> p_challenge then return null; end if;
  select * into p from public.telegram_login_principals where telegram_id=t.telegram_id;
  if not found then return null; end if;
  update public.telegram_login_transactions set redeemed_at=now(), state='', nonce=null where id=t.id;
  return jsonb_build_object('sub',p.subject,'name',p.display_name,'id',p.telegram_id,'nonce',t.nonce);
end $$;

revoke all on function public.issue_telegram_login_code(text,text,text,bigint,text),
  public.approve_telegram_login(text,text,text,text), public.redeem_telegram_login(text,text) from public, anon, authenticated;
revoke all on function public.telegram_bridge_ready() from public, anon, authenticated;
grant execute on function public.issue_telegram_login_code(text,text,text,bigint,text),
  public.approve_telegram_login(text,text,text,text), public.redeem_telegram_login(text,text) to service_role;
grant execute on function public.telegram_bridge_ready() to service_role;
commit;
