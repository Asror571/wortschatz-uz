-- Records every video/caption the server has posted to our own Telegram
-- channel (@lummeoo) via the bot token, keyed by a caller-supplied item id,
-- so the same item is never posted twice even if the caller retries.
begin;
create table public.telegram_channel_posts (
  item_id text primary key check (item_id ~ '^[A-Za-z0-9_-]{1,80}$'),
  channel text not null,
  message_id bigint,
  posted_at timestamptz not null default now()
);
alter table public.telegram_channel_posts enable row level security;
revoke all on public.telegram_channel_posts from public, anon, authenticated;
grant all on public.telegram_channel_posts to service_role;
commit;
