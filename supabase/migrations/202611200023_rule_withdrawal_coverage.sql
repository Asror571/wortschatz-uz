-- BEFORE guards can change status even when the UPDATE target list only names content fields.
drop trigger withdraw_rules_on_edit on public.words;
create trigger withdraw_rules_on_edit after update on public.words for each row execute function public.withdraw_source_rules();
