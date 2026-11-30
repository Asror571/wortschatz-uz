-- Explicitly return edited approved/published content to review before the legacy role guard.
create or replace function public.review_content_word(p_word_id uuid,p_revision integer,p_action text,p_data jsonb,p_reason text) returns text language plpgsql security invoker set search_path='' as $$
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
  update public.words set status='needs_review',plural_notation=edited.plural_notation,lemma=edited.lemma,article=edited.article,pos=edited.pos,plural=edited.plural,sg_only=edited.sg_only,pl_only=edited.pl_only,verb_forms=edited.verb_forms,separable=edited.separable,translation_uz=edited.translation_uz,translation_ru=edited.translation_ru,note_uz=edited.note_uz,example_de=edited.example_de,example_uz=edited.example_uz,pron_tip_uz=edited.pron_tip_uz,ipa=edited.ipa,level=edited.level,lektion=edited.lektion,audio_word_url=edited.audio_word_url,audio_example_url=edited.audio_example_url,image_url=edited.image_url,visual_note_uz=edited.visual_note_uz,qc_flags=edited.qc_flags,duplicate_of=edited.duplicate_of,license_status=edited.license_status,source_license=edited.source_license where id=p_word_id;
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
