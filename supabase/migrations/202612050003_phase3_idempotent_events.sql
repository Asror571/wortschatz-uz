-- Phase 3 Migration: Idempotent client_event_id on xp_events + stars on lesson_progress
-- ROLLBACK NOTES:
--   alter table public.xp_events drop column if exists client_event_id;
--   alter table public.lesson_progress drop column if exists stars;

alter table public.xp_events
  add column if not exists client_event_id text;

create unique index if not exists idx_xp_events_client_event_id
  on public.xp_events (client_event_id)
  where client_event_id is not null;

alter table public.lesson_progress
  add column if not exists stars smallint not null default 0 check (stars between 0 and 3);
