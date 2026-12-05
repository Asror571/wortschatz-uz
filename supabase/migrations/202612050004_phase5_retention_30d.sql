-- Phase 5 Migration: 30-day audio & essay PII retention policy + cleanup function
-- ROLLBACK NOTES:
--   drop function if exists public.cleanup_expired_ai_media();

alter table public.essays
  add column if not exists expires_at timestamptz not null default (now() + interval '30 days');

create index if not exists idx_essays_expires_at on public.essays (expires_at);

create or replace function public.cleanup_expired_ai_media()
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  deleted_essays integer := 0;
begin
  delete from public.essays
  where expires_at < now() or created_at < (now() - interval '30 days');
  get diagnostics deleted_essays = row_count;
  return deleted_essays;
end;
$$;
