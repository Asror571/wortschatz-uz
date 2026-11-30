-- Public publication cannot skip human approval through direct table writes.
create or replace function public.guard_content_release() returns trigger language plpgsql set search_path='' as $$
declare issues text[];r public.app_role:=public.current_app_role();begin
 if tg_op='UPDATE' and current_user='authenticated' then
  if (new.source,new.source_page,new.source_row,new.raw_de,new.raw_uz,new.source_url,new.source_revision) is distinct from (old.source,old.source_page,old.source_row,old.raw_de,old.raw_uz,old.source_url,old.source_revision) then raise exception 'Source evidence is immutable';end if;
  if (new.license_status,new.source_license) is distinct from (old.license_status,old.source_license) and r<>'admin' then raise insufficient_privilege using message='Only admins change license evidence';end if;
 end if;
 if new.status='published' and new.license_status<>'internal_only' and (tg_op='INSERT' or old.status not in ('approved','published')) then raise exception 'Approval required before public release';end if;
 if new.status='approved' or (new.status='published' and new.license_status<>'internal_only') then
  issues:=public.content_blockers(new,new.status='published');
  if cardinality(issues)>0 then raise exception 'Content blocked: %',array_to_string(issues,',');end if;
  if exists(select 1 from public.word_proposals p where p.word_id=new.id) then raise exception 'Resolve proposal first';end if;
  if new.status='published' and not exists(select 1 from storage.objects o where o.bucket_id='vocabulary-audio' and o.name=new.audio_word_url) then raise exception 'Reviewed storage audio required';end if;
 end if;
 if tg_op='UPDATE' then new.review_version:=old.review_version+1;end if;
 return new;end$$;
