begin;
create extension if not exists pg_cron with schema pg_catalog;
create extension if not exists pg_net with schema extensions;
create extension if not exists supabase_vault with schema vault;
-- Provision disabled; activation follows Vault configuration and deployed endpoint verification.
select cron.alter_job(
 job_id:=cron.schedule('wortschatz-speak-cleanup','15 seconds','select public.speak_cleanup_tick();'),
 active:=false
);
-- Retain seven days of only these new jobs' operational history, never learner data.
select cron.schedule('wortschatz-speak-log-retention','30 0 * * *',
 $job$delete from cron.job_run_details where jobid in
 (select jobid from cron.job where jobname in ('wortschatz-speak-cleanup','wortschatz-speak-log-retention'))
 and end_time<now()-interval '7 days';$job$);
commit;
