-- Vercel's own vercel.json crons have not been invoking the app's daily/
-- weekly cron routes in production: runtime logs show zero vercel-cron-
-- originated requests across the scheduled windows, and the Telegram
-- re-engagement job has never sent a single notification despite having
-- eligible recipients. pg_cron (already enabled on this project) now
-- triggers the same routes directly via pg_net, as a second, independent
-- trigger. Each route is already idempotent against running twice in a
-- day (hasPostedWithinHours / notification_log / a pure reset RPC), so it
-- is safe for this to run alongside Vercel's cron if that ever starts
-- working again.
--
-- Auth: a token generated here, never typed or copied by anyone. Only the
-- service-role key (used server-side by the routes themselves) can read
-- it, since RLS is enabled with no policies.
create table if not exists public.cron_trigger_tokens (
  id text primary key,
  token uuid not null default gen_random_uuid(),
  created_at timestamptz not null default now()
);

insert into public.cron_trigger_tokens (id)
values ('pg_cron')
on conflict (id) do nothing;

alter table public.cron_trigger_tokens enable row level security;

select cron.schedule(
  'telegram-channel-post-daily',
  '30 6 * * *',
  $$
  select net.http_post(
    url := 'https://lummeo.vercel.app/api/cron/telegram-channel-post',
    headers := jsonb_build_object(
      'Authorization',
      'Bearer ' || (select token::text from public.cron_trigger_tokens where id = 'pg_cron'),
      'Content-Type', 'application/json'
    ),
    body := '{}'::jsonb,
    timeout_milliseconds := 25000
  );
  $$
);

select cron.schedule(
  'telegram-reengagement-daily',
  '0 5 * * *',
  $$
  select net.http_post(
    url := 'https://lummeo.vercel.app/api/cron/telegram-reengagement',
    headers := jsonb_build_object(
      'Authorization',
      'Bearer ' || (select token::text from public.cron_trigger_tokens where id = 'pg_cron'),
      'Content-Type', 'application/json'
    ),
    body := '{}'::jsonb,
    timeout_milliseconds := 25000
  );
  $$
);

select cron.schedule(
  'cleanup-media-daily',
  '0 3 * * *',
  $$
  select net.http_post(
    url := 'https://lummeo.vercel.app/api/cron/cleanup-media',
    headers := jsonb_build_object(
      'Authorization',
      'Bearer ' || (select token::text from public.cron_trigger_tokens where id = 'pg_cron'),
      'Content-Type', 'application/json'
    ),
    body := '{}'::jsonb,
    timeout_milliseconds := 25000
  );
  $$
);

select cron.schedule(
  'reset-leaderboard-weekly',
  '5 0 * * 1',
  $$
  select net.http_post(
    url := 'https://lummeo.vercel.app/api/cron/reset-leaderboard',
    headers := jsonb_build_object(
      'Authorization',
      'Bearer ' || (select token::text from public.cron_trigger_tokens where id = 'pg_cron'),
      'Content-Type', 'application/json'
    ),
    body := '{}'::jsonb,
    timeout_milliseconds := 25000
  );
  $$
);
