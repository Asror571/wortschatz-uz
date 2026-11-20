-- Retain the team's vocabulary intake without blocking future deletion of a staff account.
alter table public.content_import_batches alter column created_by drop not null;
alter table public.content_import_batches drop constraint content_import_batches_created_by_fkey;
alter table public.content_import_batches add constraint content_import_batches_created_by_fkey foreign key(created_by) references public.users on delete set null;
