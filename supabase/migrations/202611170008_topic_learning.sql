-- Preserve the owner's source notation without presenting it as an expanded plural.
alter table public.words add column plural_notation boolean not null default false;
comment on column public.words.plural_notation is 'True when plural is source shorthand such as -e or ¨er, not a full spelling.';
alter table public.word_categories add column sort_order integer not null default 0 check(sort_order>=0);
comment on column public.word_categories.sort_order is 'Stable source order within a topic; zero preserves legacy ordering.';
