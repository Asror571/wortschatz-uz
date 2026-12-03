# Lummeo Content Guide — A0 Path, CEFR Level Tests & Audio

This guide explains how teachers and engineers add, review, and publish A0 exercises, CEFR level test items, and German audio assets.

---

## 1. Content Lifecycle (Draft → Reviewed → Published)

- **Never publish unreviewed AI-generated content directly.**
- All newly imported or AI-assisted items start with:
  - `status = 'draft'`
  - `needs_teacher_review = true`
- Row-Level Security (RLS) in `supabase/migrations/202612030001_a0_path_and_cefr_tests.sql` ensures learners **only** read rows with `status = 'published'`.
- Teachers/Admins use `/admin/curriculum` to inspect items, verify Uzbek translations and CEFR accuracy, and promote `draft → reviewed → published`.

---

## 2. Adding A0 Lessons & Exercises

1. **In code (canonical seed source):** Edit `lib/a0/curriculum.ts`.
   - Follow the 5-step micro-lesson structure:
     1. `hookUz` (1 short engaging sentence)
     2. `items` (max 7 new words per lesson, with `german`, `uzbek`, `article`, `emoji`, optional `mouthTipUz` & `pitfallUz`)
     3. `explanationUz` (2–3 short sentences max in Uzbek Latin)
     4. `exercises` (5–8 exercises using the 9 supported types: `listen_pick`, `picture_word`, `word_translation`, `build_sentence`, `type_hear`, `match_pairs`, `article_drag`, `speak_compare`, `flashcard_review`)
     5. `xpReward` & `estimatedMinutes` (3–7 min)
2. **In Admin UI:** Open `/admin/curriculum`, select **A0 Mashq**, fill in the Uzbek prompt, German text, correct answer, and optional audio URL, or paste a JSON array into **Ommaviy JSON import**.

---

## 3. Adding CEFR Test Sets & Items (A1–B2, C1 behind flag)

1. All items MUST be **100% original** (modelled on Goethe/ÖSD/telc task formats, never copied from official exams).
2. Edit `lib/cefr-tests/bank.ts` or import via `/admin/curriculum`.
3. Recommended item counts per set:
   - **Lesen:** 15–20 items (`multiple_choice`, `richtig_falsch`, `matching`, `gap_fill`)
   - **Hören:** 10–15 items (`multiple_choice`, `matching`, `number_input`), always include `transcriptDe` (revealed only post-test)
   - **Schreiben:** 1–2 prompts (A1 ~30 words, A2 40–60, B1 80–100, B2 ~150)
   - **Sprechen:** 2–3 prompts with clear bullet points and `maxSeconds`
4. To enable C1 tests in an environment, set `NEXT_PUBLIC_ENABLE_C1_TESTS=true`.

---

## 4. German Audio & TTS Storage Caching

- Audio synthesis is abstracted in `lib/audio/tts-provider.ts` (`TtsProvider` interface).
- Supported providers:
  - Default: `google-translate` (zero-config fallback)
  - Production natural voices: set `OPENAI_API_KEY` and `LUMMEO_TTS_PROVIDER=openai`
- **Storage caching:** When `NEXT_PUBLIC_SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` are configured, `/api/tts` checks the Supabase Storage bucket (`LUMMEO_AUDIO_BUCKET`, default `audio-cache`) first and uploads newly generated MP3s so audio is never regenerated on every request.
- Custom studio-recorded MP3s can be attached directly via the `audio_url` field in `/admin/curriculum`.

---

## 5. Seeding Supabase

```bash
# 1. Apply migration
supabase db push

# 2. Seed as draft (needs teacher review)
NEXT_PUBLIC_SUPABASE_URL=... SUPABASE_SERVICE_ROLE_KEY=... \
  node --import tsx scripts/seed-a0-and-tests.mjs

# 3. After teacher review, publish
NEXT_PUBLIC_SUPABASE_URL=... SUPABASE_SERVICE_ROLE_KEY=... \
  node --import tsx scripts/seed-a0-and-tests.mjs --publish-reviewed
```
