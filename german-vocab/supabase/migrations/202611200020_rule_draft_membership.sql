-- Editors/reviewers can maintain source-backed membership only while a rule is in review.
drop policy word_rules_manage on public.word_article_rules;
create policy word_rules_review on public.word_article_rules for all to authenticated
 using((select public.current_app_role()) in ('editor','reviewer','admin') and exists(select 1 from public.article_rules r where r.id=rule_id and r.status in ('draft','needs_review')))
 with check((select public.current_app_role()) in ('editor','reviewer','admin') and exists(select 1 from public.article_rules r where r.id=rule_id and r.status in ('draft','needs_review')) and exists(select 1 from public.words w where w.id=word_id and w.pos='noun' and w.status='published'));
