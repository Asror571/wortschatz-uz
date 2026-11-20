-- Atomic own-account preferences; keeps onboarding's goal in agreement.
create function public.save_preferences(p_settings jsonb) returns jsonb
language plpgsql security definer set search_path='' as $$
declare uid uuid := auth.uid(); result jsonb;
begin
 if uid is null then raise exception 'Authentication required'; end if;
 if jsonb_typeof(p_settings)<>'object' or p_settings->>'daily_goal' not in ('5','10','20') or p_settings->>'typing_mode' not in ('lenient','strict') or p_settings->>'theme' not in ('light','dark','system') or p_settings->>'session_length' not in ('5','10','20') or p_settings->>'audio_speed' not in ('0.75','1') or jsonb_typeof(p_settings->'autoplay')<>'boolean' or jsonb_typeof(p_settings->'effects')<>'boolean' then raise exception 'Invalid preferences'; end if;
 if not (p_settings ?& array['daily_goal','typing_mode','theme','session_length','audio_speed','autoplay','effects']) then raise exception 'Missing preferences'; end if;
 if exists(select 1 from jsonb_object_keys(p_settings) k where k not in ('daily_goal','typing_mode','theme','session_length','audio_speed','autoplay','effects','dark_mode')) then raise exception 'Unknown preference'; end if;
 update public.users set settings=settings||p_settings where id=uid returning settings into result;
 if result is null then raise exception 'Profile missing'; end if;
 update public.learning_profiles set daily_goal=(p_settings->>'daily_goal')::integer where user_id=uid;
 return result;
end$$;
revoke all on function public.save_preferences(jsonb) from public,anon;
grant execute on function public.save_preferences(jsonb) to authenticated;
