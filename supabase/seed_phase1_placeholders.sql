-- Phase 1 Placeholder Seed Data (explicitly flagged with is_placeholder = true)
-- Safe to run multiple times (idempotent ON CONFLICT DO NOTHING).

insert into public.units (slug, cefr_level, title_uz, title_de, description_uz, sort_order, is_placeholder)
values
  ('a0-alifbo-va-talaffuz', 'A0', 'Alifbo va talaffuz', 'Alphabet & Aussprache', 'Nemis harflari, umlautlar va ilk salomlashish.', 1, true),
  ('a1-kundalik-hayot', 'A1', 'Kundalik hayot', 'Alltag', 'Oila, ovqatlanish, transport va xarid.', 2, true)
on conflict (slug) do nothing;

insert into public.achievements (slug, title_uz, description_uz, icon, xp_reward, criterion, is_placeholder)
values
  ('first-lesson', 'Birinchi qadam', 'Ilk darsingizni muvaffaqiyatli yakunladingiz.', '🌱', 50, '{"lessons_completed": 1}'::jsonb, true),
  ('streak-7', '7 kunlik seriya', 'Ketma-ket 7 kun nemis tili bilan shug‘ullandingiz.', '🔥', 120, '{"streak_days": 7}'::jsonb, true),
  ('article-master', 'Artikl ustasi', '50 ta otning der/die/das artiklini to‘g‘ri topdingiz.', '🔷', 150, '{"articles_correct": 50}'::jsonb, true)
on conflict (slug) do nothing;

insert into public.essay_topics (slug, cefr_level, title_uz, prompt_de, prompt_uz, min_words, max_words, is_placeholder)
values
  ('mein-tag-a1', 'A1', 'Mening kunim', 'Beschreiben Sie Ihren normalen Tag auf Deutsch.', 'Odatdagi kuningizni nemis tilida qisqacha tasvirlab bering.', 40, 120, true),
  ('traumberuf-b1', 'B1', 'Orzuimdagi kasb', 'Schreiben Sie über Ihren Traumberuf und warum er Ihnen gefällt.', 'Orzuingizdagi kasb va nima uchun uni tanlaganingiz haqida yozing.', 80, 200, true)
on conflict (slug) do nothing;

insert into public.feature_requests (title_uz, description_uz, status, votes_count, is_placeholder)
select 'Oflayn audio paketlar (A1–B1)', 'Internetsiz tinglash va takrorlash uchun dars audiolarini yuklab olish.', 'planned', 24, true
where not exists (select 1 from public.feature_requests where title_uz = 'Oflayn audio paketlar (A1–B1)');
