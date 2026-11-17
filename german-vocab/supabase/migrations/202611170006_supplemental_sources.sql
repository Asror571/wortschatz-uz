-- Supplemental entries are not assigned a fabricated PDF lesson number.
alter table public.words alter column lektion drop not null;
alter table public.words add column source_url text;
alter table public.words add column source_revision text;
alter table public.words add column source_license text;
alter table public.words add constraint words_source_url_https check (source_url is null or source_url ~ '^https://');
comment on column public.words.lektion is 'PDF lesson 1-12; NULL for independently sourced supplemental vocabulary.';
comment on column public.words.source_license is 'Original source license, independent of internal_only publication scope.';
