-- A rule cannot remain approved/published when its linked source word is withdrawn.
create function public.withdraw_source_rules() returns trigger language plpgsql set search_path='' as $$begin
 if tg_op='DELETE' then
  update public.article_rules r set status='needs_review',reviewed_by=null,reviewed_at=null where r.status in ('approved','published') and exists(select 1 from public.word_article_rules l where l.rule_id=r.id and l.word_id=old.id);
  return old;
 elsif new.status<>'published' or new.license_status='internal_only' then
  update public.article_rules r set status='needs_review',reviewed_by=null,reviewed_at=null where r.status in ('approved','published') and (new.status<>'published' or not r.internal_pilot_only) and exists(select 1 from public.word_article_rules l where l.rule_id=r.id and l.word_id=new.id);
 end if;return new;end$$;
create trigger withdraw_rules_on_edit after update of status,license_status on public.words for each row execute function public.withdraw_source_rules();
create trigger withdraw_rules_on_delete before delete on public.words for each row execute function public.withdraw_source_rules();
revoke execute on function public.withdraw_source_rules() from public,anon,authenticated;
