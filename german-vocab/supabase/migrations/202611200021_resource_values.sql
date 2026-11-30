-- Keep local exception JSON distinct from the table column name.
create or replace function public.manage_content_resource(p_kind text,p_id uuid,p_revision integer,p_action text,p_data jsonb,p_reason text) returns jsonb language plpgsql security invoker set search_path='' as $$
declare r public.app_role:=public.current_app_role();c public.categories;a public.article_rules;target uuid;ids uuid[];ex_ids uuid[];exception_ids uuid[];ex jsonb;exception_values jsonb;begin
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
   select coalesce(jsonb_agg(w.lemma order by p.n),'[]') into exception_values from unnest(exception_ids) with ordinality p(id,n) join public.words w on w.id=p.id;
   if p_id is null then
    insert into public.article_rules(kind,pattern,article,explanation_uz,examples,exceptions,status,internal_pilot_only,publication_basis)values(p_data->>'kind',p_data->>'pattern',(p_data->>'article')::public.article,p_data->>'explanation_uz',ex,exception_values,'needs_review',(p_data->>'internal_pilot_only')::boolean,'staff_authored_review_queue') returning id into target;
   else target:=p_id;update public.article_rules set kind=p_data->>'kind',pattern=p_data->>'pattern',article=(p_data->>'article')::public.article,explanation_uz=p_data->>'explanation_uz',examples=ex,exceptions=exception_values,status='needs_review',internal_pilot_only=(p_data->>'internal_pilot_only')::boolean where id=target;end if;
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

