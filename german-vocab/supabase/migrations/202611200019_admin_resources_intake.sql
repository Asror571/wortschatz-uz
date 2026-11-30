-- Staff-authenticated metadata workflows. No existing vocabulary or learner progress is rewritten.
alter table public.categories add column manage_version integer not null default 0;
alter table public.article_rules add column manage_version integer not null default 0;
create function public.bump_resource_version() returns trigger language plpgsql set search_path='' as $$begin new.manage_version:=old.manage_version+1;return new;end$$;
create trigger zz_resource_version before update on public.categories for each row execute function public.bump_resource_version();
create trigger zz_resource_version before update on public.article_rules for each row execute function public.bump_resource_version();
revoke execute on function public.bump_resource_version() from public,anon,authenticated;
create trigger audit_category_membership after insert or update or delete on public.word_categories for each row execute function public.audit_content();

create table public.content_import_batches(
 id uuid primary key default gen_random_uuid(),filename text not null check(length(filename) between 1 and 160),
 raw_csv text not null check(octet_length(raw_csv) between 1 and 1048576),sha256 text not null unique check(sha256 ~ '^[a-f0-9]{64}$'),
 row_count integer not null check(row_count between 1 and 1000),created_by uuid not null references public.users,
 status text not null default 'needs_review' check(status='needs_review'),license_status text not null default 'internal_only' check(license_status='internal_only'),created_at timestamptz not null default now()
);
alter table public.content_import_batches enable row level security;
grant select,insert on public.content_import_batches to authenticated;
grant all on public.content_import_batches to service_role;
create policy intake_read on public.content_import_batches for select to authenticated using((select public.current_app_role()) in ('editor','reviewer','admin'));
create policy intake_insert on public.content_import_batches for insert to authenticated with check(created_by=(select auth.uid()) and (select public.current_app_role()) in ('editor','admin'));
create function public.guard_intake() returns trigger language plpgsql set search_path='' as $$begin
 new.sha256:=encode(sha256(convert_to(new.raw_csv,'UTF8')),'hex');return new;end$$;
create trigger guard_intake before insert on public.content_import_batches for each row execute function public.guard_intake();
create function public.audit_intake() returns trigger language plpgsql security definer set search_path='' as $$begin
 insert into public.audit_log(actor_id,table_name,row_id,operation,new_data,reason)values(auth.uid(),'content_import_batches',new.id::text,'INSERT',jsonb_build_object('filename',new.filename,'sha256',new.sha256,'row_count',new.row_count,'status',new.status,'license_status',new.license_status),nullif(current_setting('app.review_reason',true),''));return new;end$$;
create trigger audit_intake after insert on public.content_import_batches for each row execute function public.audit_intake();
revoke execute on function public.guard_intake(),public.audit_intake() from public,anon,authenticated;
create function public.stage_content_csv(p_filename text,p_csv text,p_sha256 text,p_count integer,p_reason text) returns jsonb language plpgsql security invoker set search_path='' as $$
declare digest text;batch_id uuid;begin
 if auth.uid() is null or coalesce(public.current_app_role()::text,'') not in ('editor','admin') then raise insufficient_privilege using message='Editor required';end if;
 if p_reason is null or length(trim(p_reason))<3 or length(p_reason)>1000 then raise exception 'Reason required';end if;
 digest:=encode(sha256(convert_to(p_csv,'UTF8')),'hex');if digest is distinct from p_sha256 then raise exception 'Preview mismatch';end if;
 perform set_config('app.review_reason',p_reason,true);
 select id into batch_id from public.content_import_batches where sha256=digest;
 if found then return jsonb_build_object('status','duplicate','id',batch_id);end if;
 insert into public.content_import_batches(filename,raw_csv,sha256,row_count,created_by)values(p_filename,p_csv,digest,p_count,auth.uid()) on conflict(sha256) do nothing returning id into batch_id;
 if batch_id is null then select id into batch_id from public.content_import_batches where sha256=digest;return jsonb_build_object('status','duplicate','id',batch_id);end if;
 return jsonb_build_object('status','saved','id',batch_id);end$$;
revoke all on function public.stage_content_csv(text,text,text,integer,text) from public,anon;
grant execute on function public.stage_content_csv(text,text,text,integer,text) to authenticated;

create function public.check_rule_content(w public.article_rules) returns void language plpgsql set search_path='' as $$
declare label text;sample public.words;ending text;begin
 if nullif(trim(w.pattern),'') is null or nullif(trim(w.explanation_uz),'') is null or w.explanation_uz ~ '[Ѐ-ӿ]' or jsonb_array_length(w.examples)=0 then raise exception 'Rule needs reviewed explanation and examples';end if;
 ending:=ltrim(w.pattern,'-');
 if exists(select 1 from public.word_article_rules l join public.words s on s.id=l.word_id where l.rule_id=w.id and (s.pos<>'noun' or s.status<>'published' or (w.kind='suffix' and right(s.lemma,length(ending))<>ending) or (w.status='published' and not w.internal_pilot_only and s.license_status='internal_only'))) then raise exception 'Invalid linked source noun';end if;
 for label in select jsonb_array_elements_text(w.examples) loop
  select * into sample from public.words where lemma=label and pos='noun' and article=w.article and status='published' order by id limit 1;
  if not found then raise exception 'Example must reference a published source noun';end if;
  if w.kind='suffix' and right(sample.lemma,length(ending))<>ending then raise exception 'Example does not match suffix';end if;
  if w.status='published' and not w.internal_pilot_only and sample.license_status='internal_only' then raise exception 'Internal source cannot be publicly released';end if;
 end loop;
 for label in select jsonb_array_elements_text(w.exceptions) loop
  select * into sample from public.words where lemma=label and pos='noun' and article<>w.article and status='published' order by id limit 1;
  if not found then raise exception 'Exception must reference another source article';end if;
  if w.kind='suffix' and right(sample.lemma,length(ending))<>ending then raise exception 'Exception does not match suffix';end if;
  if w.status='published' and not w.internal_pilot_only and sample.license_status='internal_only' then raise exception 'Internal source cannot be publicly released';end if;
 end loop;
end$$;
revoke all on function public.check_rule_content(public.article_rules) from public,anon;
grant execute on function public.check_rule_content(public.article_rules) to authenticated,service_role;
create function public.guard_rule_release() returns trigger language plpgsql set search_path='' as $$begin
 if new.status in ('approved','published') and (tg_op='INSERT' or new.status is distinct from old.status or (new.kind,new.pattern,new.article,new.explanation_uz,new.examples,new.exceptions,new.internal_pilot_only) is distinct from (old.kind,old.pattern,old.article,old.explanation_uz,old.examples,old.exceptions,old.internal_pilot_only)) then
  if new.status='published' and (tg_op='INSERT' or old.status not in ('approved','published')) then raise exception 'Rule approval required';end if;
  perform public.check_rule_content(new);
 end if;return new;end$$;
create trigger zz_rules_release before insert or update on public.article_rules for each row execute function public.guard_rule_release();
revoke execute on function public.guard_rule_release() from public,anon,authenticated;

create function public.manage_content_resource(p_kind text,p_id uuid,p_revision integer,p_action text,p_data jsonb,p_reason text) returns jsonb language plpgsql security invoker set search_path='' as $$
declare r public.app_role:=public.current_app_role();c public.categories;a public.article_rules;target uuid;ids uuid[];ex_ids uuid[];exception_ids uuid[];ex jsonb;exceptions jsonb;begin
 if auth.uid() is null or coalesce(r::text,'') not in ('editor','reviewer','admin') then raise insufficient_privilege using message='Staff required';end if;
 if p_reason is null or length(trim(p_reason))<3 or length(p_reason)>1000 then raise exception 'Reason required';end if;
 if p_revision is null or p_revision<0 then raise exception 'Revision required';end if;
 if p_action='save' and (p_data is null or jsonb_typeof(p_data)<>'object') then raise exception 'Data required';end if;
 perform set_config('app.review_reason',p_reason,true);
 if p_kind='category' then
  if r<>'admin' then raise insufficient_privilege using message='Admin required';end if;
  if p_id is not null then select * into c from public.categories where id=p_id for update;if not found then return jsonb_build_object('status','missing');end if;if c.manage_version<>p_revision then return jsonb_build_object('status','conflict');end if;end if;
  if p_action='delete' then
   if p_id is null then raise exception 'ID required';end if;
   if exists(select 1 from public.word_categories where category_id=p_id) then return jsonb_build_object('status','in_use');end if;
   delete from public.categories where id=p_id;return jsonb_build_object('status','saved');
  end if;
  if p_action<>'save' then raise exception 'Invalid category action';end if;
  if exists(select 1 from jsonb_object_keys(p_data) k where k not in ('slug','title_uz','type','sort_order','icon','word_ids')) or nullif(trim(p_data->>'title_uz'),'') is null or (p_data->>'title_uz') ~ '[Ѐ-ӿ]' or (p_data->>'slug') !~ '^[a-z0-9]+(-[a-z0-9]+)*$' then raise exception 'Invalid category';end if;
  if not(p_data ?& array['slug','title_uz','type','sort_order','icon','word_ids']) or jsonb_typeof(p_data->'word_ids')<>'array' then raise exception 'Required category data';end if;
  ids:=array(select jsonb_array_elements_text(p_data->'word_ids')::uuid);
  if cardinality(ids)>1000 or (select count(*) from public.words where id=any(ids))<>cardinality(ids) then raise exception 'Invalid source membership';end if;
  if p_id is null then
   insert into public.categories(slug,title_uz,type,sort_order,icon)values(p_data->>'slug',p_data->>'title_uz',p_data->>'type',(p_data->>'sort_order')::integer,p_data->>'icon') returning id into target;
  else target:=p_id;update public.categories set slug=p_data->>'slug',title_uz=p_data->>'title_uz',type=p_data->>'type',sort_order=(p_data->>'sort_order')::integer,icon=p_data->>'icon' where id=target;end if;
  delete from public.word_categories where category_id=target;
  insert into public.word_categories(word_id,category_id,sort_order)select item,target,(n-1)::integer from unnest(ids) with ordinality as picked(item,n);
  return jsonb_build_object('status','saved','id',target);
 elsif p_kind='rule' then
  if p_id is not null then select * into a from public.article_rules where id=p_id for update;if not found then return jsonb_build_object('status','missing');end if;if a.manage_version<>p_revision then return jsonb_build_object('status','conflict');end if;end if;
  if p_action='save' then
   if p_id is null and r='reviewer' then raise insufficient_privilege using message='Editor required to create';end if;
   if exists(select 1 from jsonb_object_keys(p_data) k where k not in ('kind','pattern','article','explanation_uz','word_ids','example_ids','exception_ids','internal_pilot_only')) then raise exception 'Invalid fields';end if;
   if not(p_data ?& array['kind','pattern','article','explanation_uz','word_ids','example_ids','exception_ids','internal_pilot_only']) or jsonb_typeof(p_data->'example_ids')<>'array' or jsonb_typeof(p_data->'exception_ids')<>'array' then raise exception 'Required rule data';end if;
   ids:=array(select jsonb_array_elements_text(p_data->'word_ids')::uuid);
   if cardinality(ids)>1000 or (select count(*) from public.words where id=any(ids) and pos='noun' and status='published')<>cardinality(ids) then raise exception 'Invalid rule membership';end if;
   ex_ids:=array(select jsonb_array_elements_text(p_data->'example_ids')::uuid);exception_ids:=array(select jsonb_array_elements_text(p_data->'exception_ids')::uuid);
   if not(ex_ids<@ids) or not(exception_ids<@ids) or cardinality(ex_ids)>50 or cardinality(exception_ids)>50 or (select count(*) from public.words where id=any(ex_ids) and pos='noun' and status='published' and article=(p_data->>'article')::public.article)<>cardinality(ex_ids) or (select count(*) from public.words where id=any(exception_ids) and pos='noun' and status='published' and article<>(p_data->>'article')::public.article)<>cardinality(exception_ids) then raise exception 'Invalid source examples';end if;
   select coalesce(jsonb_agg(w.lemma order by p.n),'[]') into ex from unnest(ex_ids) with ordinality p(id,n) join public.words w on w.id=p.id;
   select coalesce(jsonb_agg(w.lemma order by p.n),'[]') into exceptions from unnest(exception_ids) with ordinality p(id,n) join public.words w on w.id=p.id;
   if p_id is null then
    insert into public.article_rules(kind,pattern,article,explanation_uz,examples,exceptions,status,internal_pilot_only,publication_basis)values(p_data->>'kind',p_data->>'pattern',(p_data->>'article')::public.article,p_data->>'explanation_uz',ex,exceptions,'needs_review',(p_data->>'internal_pilot_only')::boolean,'staff_authored_review_queue') returning id into target;
   else target:=p_id;update public.article_rules set kind=p_data->>'kind',pattern=p_data->>'pattern',article=(p_data->>'article')::public.article,explanation_uz=p_data->>'explanation_uz',examples=ex,exceptions=exceptions,status='needs_review',internal_pilot_only=(p_data->>'internal_pilot_only')::boolean where id=target;end if;
   delete from public.word_article_rules where rule_id=target;
   insert into public.word_article_rules(word_id,rule_id)select distinct item,target from unnest(ids) as p(item);
   return jsonb_build_object('status','saved','id',target);
  end if;
  if p_id is null then raise exception 'ID required';end if;
  if p_action='approve' then
   if r not in ('reviewer','admin') then raise insufficient_privilege using message='Reviewer required';end if;
   if a.status not in ('draft','needs_review') then raise exception 'Invalid transition';end if;
   update public.article_rules set status='approved' where id=p_id;
  elsif p_action='publish' then
   if r<>'admin' then raise insufficient_privilege using message='Admin required';end if;
   if a.status<>'approved' then raise exception 'Approval required';end if;
   update public.article_rules set status='published' where id=p_id;
  elsif p_action='return' then update public.article_rules set status='needs_review' where id=p_id;
  elsif p_action='delete' then
   if r<>'admin' then raise insufficient_privilege using message='Admin required';end if;
   if a.status='published' or exists(select 1 from public.word_article_rules where rule_id=p_id) then return jsonb_build_object('status','in_use');end if;
   delete from public.article_rules where id=p_id;
  else raise exception 'Invalid rule action';end if;
  return jsonb_build_object('status','saved','id',p_id);
 end if;raise exception 'Invalid resource';end$$;
revoke all on function public.manage_content_resource(text,uuid,integer,text,jsonb,text) from public,anon;
grant execute on function public.manage_content_resource(text,uuid,integer,text,jsonb,text) to authenticated;

create function public.bulk_approve_content(p_items jsonb,p_lesson integer,p_reason text) returns text language plpgsql security invoker set search_path='' as $$
declare item jsonb;w public.words;result text;begin
 if auth.uid() is null or coalesce(public.current_app_role()::text,'') not in ('reviewer','admin') then raise insufficient_privilege using message='Reviewer required';end if;
 if p_items is null or jsonb_typeof(p_items)<>'array' or jsonb_array_length(p_items) not between 1 and 50 or p_lesson not between 1 and 12 or p_lesson is null then raise exception 'Invalid batch';end if;
 if (select count(distinct value->>'id') from jsonb_array_elements(p_items))<>jsonb_array_length(p_items) then raise exception 'Duplicate items';end if;
 for item in select value from jsonb_array_elements(p_items) order by value->>'id' loop
  if not(item ?& array['id','revision']) or jsonb_typeof(item->'revision')<>'number' then raise exception 'Item revision required';end if;
  select * into w from public.words where id=(item->>'id')::uuid for update;
  if not found or w.review_version<>(item->>'revision')::integer or w.lektion is distinct from p_lesson or w.status not in ('draft','needs_review') then return 'conflict';end if;
 end loop;
 for item in select value from jsonb_array_elements(p_items) order by value->>'id' loop
  result:=public.review_content_word((item->>'id')::uuid,(item->>'revision')::integer,'approve','{}',p_reason);
  if result<>'saved' then raise exception 'Batch interrupted';end if;
 end loop;return 'saved';end$$;
revoke all on function public.bulk_approve_content(jsonb,integer,text) from public,anon;
grant execute on function public.bulk_approve_content(jsonb,integer,text) to authenticated;

create function public.admin_content_stats() returns jsonb language plpgsql security definer set search_path='' as $$begin
 if auth.uid() is null or coalesce(public.current_app_role()::text,'')<>'admin' then raise insufficient_privilege using message='Admin required';end if;
 return jsonb_build_object(
 'registered',(select count(*) from public.users where auth_provider not in ('local_pilot','guest')),
 'pilot',(select count(*) from public.users where auth_provider='local_pilot'),
 'active_7d',(select count(distinct d.user_id) from public.daily_stats d join public.users u on u.id=d.user_id where d.date>=((now() at time zone 'Asia/Tashkent')::date-6) and d.date<=(now() at time zone 'Asia/Tashkent')::date and d.reviews+d.article_reviews>0 and u.auth_provider not in ('local_pilot','guest')),
 'open_reports',(select count(*) from public.reports where status='open'),
 'most_reported',(select coalesce(jsonb_agg(x),'[]') from (select r.word_id,w.lemma,count(*) as count from public.reports r join public.words w on w.id=r.word_id group by r.word_id,w.lemma order by count(*) desc,r.word_id limit 10)x));end$$;
revoke all on function public.admin_content_stats() from public,anon;
grant execute on function public.admin_content_stats() to authenticated;

create function public.guard_resource_delete() returns trigger language plpgsql set search_path='' as $$begin
 if tg_table_name='categories' then
  if exists(select 1 from public.word_categories where category_id=old.id) then raise exception 'Category still has source words';end if;
 else
  if old.status='published' or exists(select 1 from public.word_article_rules where rule_id=old.id) then raise exception 'Rule is still in use';end if;
 end if;return old;end$$;
create trigger guard_category_delete before delete on public.categories for each row execute function public.guard_resource_delete();
create trigger guard_rule_delete before delete on public.article_rules for each row execute function public.guard_resource_delete();
revoke execute on function public.guard_resource_delete() from public,anon,authenticated;
