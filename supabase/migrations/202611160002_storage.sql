-- Private by default: internal_only content must not become a public bucket.
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('vocabulary-audio','vocabulary-audio',false,1048576,array['audio/mpeg','audio/ogg','audio/wav']) on conflict(id) do nothing;
create policy audio_read on storage.objects for select to anon,authenticated using(bucket_id='vocabulary-audio' and (public.current_app_role() in ('editor','reviewer','admin') or exists(select 1 from public.words w where w.status='published' and (w.audio_word_url=name or w.audio_example_url=name))));
create policy audio_manage on storage.objects for all to authenticated using(bucket_id='vocabulary-audio' and public.current_app_role() in ('editor','admin')) with check(bucket_id='vocabulary-audio' and public.current_app_role() in ('editor','admin'));
