begin;
-- Provider schemas are installed by migration 030. No credential is embedded here.
create function public.speak_cleanup_tick() returns bigint
language plpgsql security definer set search_path=public,pg_temp as $$
declare cleanup_secret text; request_id bigint;
begin
 select decrypted_secret into cleanup_secret from vault.decrypted_secrets
 where name='wortschatz_speak_cleanup' limit 1;
 if cleanup_secret is null or length(cleanup_secret)<32 then return null; end if;
 -- Enforce leases in Postgres; avoid waking an HTTP function when no room needs closing.
 if not exists(select 1 from public.speak_expired()) then return null; end if;
 select net.http_get(
  url:='https://wortschatz-uz-asror571s-projects.vercel.app/api/speak/cleanup',
  headers:=jsonb_build_object('Authorization','Bearer '||cleanup_secret),
  timeout_milliseconds:=10000
 ) into request_id;
 return request_id;
end;$$;
revoke all on function public.speak_cleanup_tick() from public,anon,authenticated;
grant execute on function public.speak_cleanup_tick() to service_role;
commit;
