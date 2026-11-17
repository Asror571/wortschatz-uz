-- Reject direct RPC type confusion as well as malformed HTTP requests.
create or replace function public.save_preferences(p_settings jsonb) returns jsonb
language plpgsql security definer set search_path='' as $$
declare uid uuid := auth.uid(); result jsonb;
begin
 if uid is null then raise exception 'Authentication required'; end if;
 if jsonb_typeof(p_settings) is distinct from 'object' then raise exception 'Invalid preferences'; end if;
 if not coalesce(p_settings->>'daily_goal' in ('5','10','20') and jsonb_typeof(p_settings->'daily_goal')='number'
 and p_settings->>'typing_mode' in ('lenient','strict') and p_settings->>'theme' in ('light','dark','system')
 and p_settings->>'session_length' in ('5','10','20') and jsonb_typeof(p_settings->'session_length')='number'
 and p_settings->>'audio_speed' in ('0.75','1') and jsonb_typeof(p_settings->'audio_speed')='number'
 and jsonb_typeof(p_settings->'autoplay')='boolean' and jsonb_typeof(p_settings->'effects')='boolean'
 and (not (p_settings ? 'dark_mode') or jsonb_typeof(p_settings->'dark_mode')='boolean'),false) then raise exception 'Invalid preferences'; end if;
 if exists(select 1 from jsonb_object_keys(p_settings) k where k not in ('daily_goal','typing_mode','theme','session_length','audio_speed','autoplay','effects','dark_mode')) then raise exception 'Unknown preference'; end if;
 update public.users set settings=settings||p_settings where id=uid returning settings into result;
 if result is null then raise exception 'Profile missing'; end if;
 update public.learning_profiles set daily_goal=(p_settings->>'daily_goal')::integer where user_id=uid;
 return result;
end$$;
