# Changelog

## 2026-12-03 — Priority 1 (A0 → A1 Path) & Priority 2 (CEFR 4-Skill Level Tests)

### Added

- **Supabase Data Model & RLS (`supabase/migrations/202612030001_a0_path_and_cefr_tests.sql`):**
  - Extended `levels` with `A0` (`0 dan boshlash`).
  - Added `path_units`, `path_lessons`, `path_exercises`, `user_path_progress`, `review_cards` (FSRS state).
  - Added `cefr_test_sets`, `cefr_test_modules`, `cefr_test_items`, `cefr_test_attempts`, `cefr_attempt_answers`, `writing_submissions`, `speaking_submissions`, `ai_grading_logs`.
  - Strict RLS: learners read only `published` content and own progress/attempts; admins (`role = 'admin'`) have full content CRUD.
- **Priority 1 — Absolute Beginner A0 → A1 Path:**
  - Updated `/onboarding` (`components/onboarding/flow.tsx`) with 3 big entry cards (_Noldan boshlayman_, _Biroz bilaman_, _Darajamni bilaman_), goal, daily time (5/10/20 min), reminder time, skippable, no signup wall.
  - Authored complete 8-unit A0 curriculum (`lib/a0/curriculum.ts`): Unit 1 Alphabet & Pronunciation (with Uzbek pitfalls & mouth tips), Unit 2 First 50 words, Unit 3 Greetings, Unit 4 Numbers/Time/Days/Months, Unit 5 Articles (`der`/`die`/`das` colored) + Pronouns + `sein`/`haben`, Unit 6 Simple Sentences, Unit 7 Everyday Mini-Dialogs, Unit 8 A0 Final Check (12 mixed questions, 70% pass → unlocks A1).
  - Built 9 reusable beginner exercise types (`components/a0/exercises.tsx`) with gentle coaching feedback, _"Bilmayman"_ button, hints, and audio preloading.
  - Built FSRS spaced repetition queue & weekend streak freeze (`lib/a0/srs-queue.ts`) + daily 10-item `/a0/review` session.
  - Added web routes `/a0`, `/a0/[unitSlug]/[lessonSlug]`, `/a0/final-check`, `/a0/review` and mobile Expo screen `mobile/app/a0.tsx` + `mobile/lib/audio-cache.ts`.
- **Priority 2 — Adaptive Placement & CEFR 4-Skill Level Tests (A1–B2, C1 behind flag):**
  - Built adaptive Placement Test engine (`lib/cefr-tests/placement.ts`) & `/tests/placement` UI (Lesen + Hören, 3 consecutive _"Bilmayman"_ taps kindly stop and place in A0).
  - Authored original 4-skill CEFR test bank (`lib/cefr-tests/bank.ts`) with 2 distinct sets per level A1–B2 (Lesen, Hören with max 2 plays & post-test transcript, Schreiben, Sprechen).
  - Built server-side AI grading endpoints (`/api/tests/grade-writing`, `/api/tests/grade-speaking`, `lib/cefr-tests/ai-grader.ts`) with Whisper transcription, strict Zod rubric validation, 1 retry on malformed JSON, rate-limiting, SHA-256 caching, cost logging, and mandatory _"Bu AI baholash, rasmiy imtihon natijasi emas."_ disclaimer.
  - Added `/tests/cefr`, `/tests/cefr/[setSlug]`, attempt history, 4-skill bar chart results, personalized next steps, FSRS weak-word enqueue, zero-PII share card, and mobile screen `mobile/app/cefr-tests.tsx`.
- **Admin Content Tooling & Seeding:**
  - Added `/admin/curriculum` and `/api/admin/curriculum` for creating/editing items, `draft → reviewed → published` workflow, and bulk JSON import.
  - Added `scripts/seed-a0-and-tests.mjs` and `CONTENT_GUIDE.md`.
- **TTS Storage Caching & Analytics:**
  - Upgraded `/api/tts` with `lib/audio/tts-provider.ts` (provider abstraction + Supabase Storage cache).
  - Added zero-PII analytics helper `lib/analytics/events.ts`.
- **Unit Tests:**
  - `tests/placement-adaptive.test.ts`, `tests/cefr-scoring.test.ts`, `tests/a0-srs.test.ts`.
