-- Existing owner-approved internal loader remains runnable after a local reset.
create or replace function public.guard_rule_release() returns trigger language plpgsql set search_path='' as $$begin
 -- Preserve the previously authorized service-only bootstrap; never a public or client bypass.
 if current_user in ('postgres','service_role') and new.internal_pilot_only and new.publication_basis='owner_requested_internal_pilot' then return new;end if;
 if new.status in ('approved','published') and (tg_op='INSERT' or new.status is distinct from old.status or (new.kind,new.pattern,new.article,new.explanation_uz,new.examples,new.exceptions,new.internal_pilot_only) is distinct from (old.kind,old.pattern,old.article,old.explanation_uz,old.examples,old.exceptions,old.internal_pilot_only)) then
  if new.status='published' and (tg_op='INSERT' or old.status not in ('approved','published')) then raise exception 'Rule approval required';end if;
  perform public.check_rule_content(new);
 end if;return new;end$$;
