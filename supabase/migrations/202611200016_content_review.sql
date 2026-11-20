-- Existing internal pilot rows and learning history are preserved.
alter table public.words add column image_url text;
alter table public.words add column visual_note_uz text;
alter table public.words add column review_version integer not null default 0;
alter table public.words add constraint words_image_path check(image_url is null or image_url ~ '^/vocabulary/[a-zA-Z0-9/_-]+\.(png|webp|jpg)$');
alter table public.audit_log add column reason text;
create or replace function public.audit_content() returns trigger language plpgsql security definer set search_path='' as $$begin
 insert into public.audit_log(actor_id,table_name,row_id,operation,old_data,new_data,reason) values(auth.uid(),tg_table_name,coalesce(to_jsonb(new)->>'id',to_jsonb(old)->>'id',to_jsonb(new)->>'word_id',to_jsonb(old)->>'word_id'),tg_op,case when tg_op<>'INSERT' then to_jsonb(old) end,case when tg_op<>'DELETE' then to_jsonb(new) end,nullif(current_setting('app.review_reason',true),''));return coalesce(new,old);end$$;
create trigger audit_reports after update on public.reports for each row execute function public.audit_content();
create function public.content_blockers(w public.words,public_release boolean default false) returns text[] language plpgsql immutable set search_path='' as $$
declare issues text[]:='{}';begin
 if nullif(trim(w.lemma),'') is null then issues:=array_append(issues,'emptyLemma');end if;
 if nullif(trim(w.translation_uz),'') is null then issues:=array_append(issues,'emptyTranslation');end if;
 if w.translation_uz ~ '[Ѐ-ӿ]' then issues:=array_append(issues,'cyrillic');end if;
 if w.pos='noun' and w.article is null then issues:=array_append(issues,'article');end if;
 if w.pos='noun' and nullif(trim(w.plural),'') is null and not w.sg_only and not w.pl_only then issues:=array_append(issues,'plural');end if;
 if w.sg_only and w.pl_only then issues:=array_append(issues,'conflictingNumber');end if;
 if cardinality(w.qc_flags)>0 then issues:=array_append(issues,'flags');end if;
 if w.duplicate_of is not null then issues:=array_append(issues,'duplicate');end if;
 if nullif(trim(w.source),'') is null then issues:=array_append(issues,'source');end if;
 if public_release then
  if nullif(trim(w.example_de),'') is null or nullif(trim(w.example_uz),'') is null then issues:=array_append(issues,'example');end if;
  if w.example_uz ~ '[Ѐ-ӿ]' then issues:=array_append(issues,'exampleCyrillic');end if;
  if nullif(trim(w.audio_word_url),'') is null then issues:=array_append(issues,'audio');end if;
  if nullif(trim(w.image_url),'') is null and nullif(trim(w.visual_note_uz),'') is null then issues:=array_append(issues,'visual');end if;
  if w.license_status='internal_only' or (w.license_status='cleared' and nullif(trim(w.source_license),'') is null) then issues:=array_append(issues,'license');end if;
 end if;return issues;end$$;
revoke all on function public.content_blockers(public.words,boolean) from public,anon;
grant execute on function public.content_blockers(public.words,boolean) to authenticated,service_role;
create function public.guard_content_release() returns trigger language plpgsql set search_path='' as $$
declare issues text[];r public.app_role:=public.current_app_role();begin
 if tg_op='UPDATE' and current_user='authenticated' then
  if (new.source,new.source_page,new.source_row,new.raw_de,new.raw_uz,new.source_url,new.source_revision) is distinct from (old.source,old.source_page,old.source_row,old.raw_de,old.raw_uz,old.source_url,old.source_revision) then raise exception 'Source evidence is immutable';end if;
  if (new.license_status,new.source_license) is distinct from (old.license_status,old.source_license) and r<>'admin' then raise insufficient_privilege using message='Only admins change license evidence';end if;
 end if;
 if new.status='approved' or (new.status='published' and new.license_status<>'internal_only') then
  issues:=public.content_blockers(new,new.status='published');
  if cardinality(issues)>0 then raise exception 'Content blocked: %',array_to_string(issues,',');end if;
  if exists(select 1 from public.word_proposals p where p.word_id=new.id) then raise exception 'Resolve proposal first';end if;
  if new.status='published' and not exists(select 1 from storage.objects o where o.bucket_id='vocabulary-audio' and o.name=new.audio_word_url) then raise exception 'Reviewed storage audio required';end if;
 end if;
 if tg_op='UPDATE' then new.review_version:=old.review_version+1;end if;
 return new;end$$;
create trigger zz_content_release before insert or update on public.words for each row execute function public.guard_content_release();
revoke execute on function public.guard_content_release() from public,anon,authenticated;
create function public.review_content_word(p_word_id uuid,p_revision integer,p_action text,p_data jsonb,p_reason text) returns text language plpgsql security invoker set search_path='' as $$
declare w public.words; edited public.words; proposal public.word_proposals;r public.app_role:=public.current_app_role();key text;begin
 if auth.uid() is null or r is null or r not in ('editor','reviewer','admin') then raise insufficient_privilege using message='Staff required';end if;
 if p_reason is null or length(trim(p_reason))<3 or length(p_reason)>1000 then raise exception 'Reason required';end if;
 perform set_config('app.review_reason',p_reason,true);
 select * into w from public.words where id=p_word_id for update;
 if not found then return 'missing';end if;
 if w.review_version<>p_revision then return 'conflict';end if;
 if p_action='edit' then
  for key in select jsonb_object_keys(p_data) loop
   if not key=any(ARRAY['plural_notation','lemma','article','pos','plural','sg_only','pl_only','verb_forms','separable','translation_uz','translation_ru','note_uz','example_de','example_uz','pron_tip_uz','ipa','level','lektion','audio_word_url','audio_example_url','image_url','visual_note_uz','qc_flags','duplicate_of','license_status','source_license']) then raise exception 'Unsupported field';end if;
  end loop;
  edited:=jsonb_populate_record(w,p_data);
  update public.words set plural_notation=edited.plural_notation,lemma=edited.lemma,article=edited.article,pos=edited.pos,plural=edited.plural,sg_only=edited.sg_only,pl_only=edited.pl_only,verb_forms=edited.verb_forms,separable=edited.separable,translation_uz=edited.translation_uz,translation_ru=edited.translation_ru,note_uz=edited.note_uz,example_de=edited.example_de,example_uz=edited.example_uz,pron_tip_uz=edited.pron_tip_uz,ipa=edited.ipa,level=edited.level,lektion=edited.lektion,audio_word_url=edited.audio_word_url,audio_example_url=edited.audio_example_url,image_url=edited.image_url,visual_note_uz=edited.visual_note_uz,qc_flags=edited.qc_flags,duplicate_of=edited.duplicate_of,license_status=edited.license_status,source_license=edited.source_license where id=p_word_id;
 elsif p_action='report' then
  if (p_data->>'status') not in ('fixed','rejected') then raise exception 'Invalid report state';end if;
  update public.reports set status=p_data->>'status' where id=(p_data->>'report_id')::uuid and word_id=p_word_id and status='open';
  if not found then return 'conflict';end if;
 elsif p_action='proposal' then
  if not exists(select 1 from jsonb_each_text(p_data) v where nullif(trim(v.value),'') is not null) then raise exception 'Empty proposal';end if;
  if exists(select 1 from jsonb_object_keys(p_data) k where k not in ('translation_uz_proposal','example_de_proposal','example_uz_proposal','pron_tip_uz_proposal')) then raise exception 'Unsupported proposal';end if;
  insert into public.word_proposals(word_id,translation_uz_proposal,example_de_proposal,example_uz_proposal,pron_tip_uz_proposal,created_by)
  values(p_word_id,p_data->>'translation_uz_proposal',p_data->>'example_de_proposal',p_data->>'example_uz_proposal',p_data->>'pron_tip_uz_proposal',auth.uid())
  on conflict(word_id) do update set translation_uz_proposal=excluded.translation_uz_proposal,example_de_proposal=excluded.example_de_proposal,example_uz_proposal=excluded.example_uz_proposal,pron_tip_uz_proposal=excluded.pron_tip_uz_proposal,created_by=auth.uid();
 elsif p_action in ('apply','reject') then
  if r not in ('reviewer','admin') then raise insufficient_privilege using message='Reviewer required';end if;
  select * into proposal from public.word_proposals where word_id=p_word_id;
  if not found then return 'missing';end if;
  if p_action='apply' and cardinality(proposal.topic_slugs_proposal)>0 then raise exception 'Topic proposals require separate category review';end if;
  delete from public.word_proposals where word_id=p_word_id;
  if p_action='apply' then
   update public.words set translation_uz=coalesce(proposal.translation_uz_proposal,w.translation_uz),example_de=coalesce(proposal.example_de_proposal,w.example_de),example_uz=coalesce(proposal.example_uz_proposal,w.example_uz),pron_tip_uz=coalesce(proposal.pron_tip_uz_proposal,w.pron_tip_uz),status='needs_review' where id=p_word_id;
  else update public.words set status='needs_review' where id=p_word_id;end if;
 elsif p_action='approve' then
  if r not in ('reviewer','admin') then raise insufficient_privilege using message='Reviewer required';end if;
  if w.status not in ('draft','needs_review') then raise exception 'Invalid transition';end if;
  update public.words set status='approved' where id=p_word_id;
 elsif p_action='publish' then
  if r<>'admin' then raise insufficient_privilege using message='Admin required';end if;
  if w.status<>'approved' then raise exception 'Approval required';end if;
  if cardinality(public.content_blockers(w,false))>0 then raise exception 'Unresolved content';end if;
  if w.license_status='internal_only' and w.publication_basis is distinct from 'owner_requested_internal_pilot' then raise exception 'Internal pilot authorization required';end if;
  update public.words set status='published' where id=p_word_id;
 elsif p_action='return' then
  update public.words set status='needs_review' where id=p_word_id;
 else raise exception 'Invalid action';end if;
 return 'saved';end$$;
revoke all on function public.review_content_word(uuid,integer,text,jsonb,text) from public,anon;
grant execute on function public.review_content_word(uuid,integer,text,jsonb,text) to authenticated;
