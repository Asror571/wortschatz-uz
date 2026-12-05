# Changelog

## 2026-12-05 — Phase 8: Hardening & Launch Readiness

### Added

- **Security, Feature Flags & Uptime (`lib/feature-flags.ts`, `app/api/health/route.ts`, `scripts/security/rls-audit.mjs`):**
  - Centralized feature flags (`BILLING_ENABLED=false`, `AI_ESSAY_ENABLED`, `AI_IMAGE_OCR_ENABLED`, `SPEAKING_AI_ENABLED`, `LEADERBOARD_ENABLED`), `/api/health` readiness endpoint, expanded `Permissions-Policy` in `next.config.ts`, and automated RLS + secrets scanner (`npm run security:audit`).
- **Load Testing, Visual QA & Critical E2E (`tests/load/k6-search-and-lesson.js`, `tests/e2e/visual-qa.spec.ts`, `tests/e2e/critical-flows.spec.ts`):**
  - k6 500-VU load test targeting `/api/search` (`p95 < 300ms`) & `/api/lesson/progress`.
  - Playwright Visual QA matrix (`390 / 834 / 1440` × `light / dark`) and critical user flow E2E specs wired into `.github/workflows/ci.yml`.
- **Analytics, Content Readiness & Operations Docs:**
  - Zero-PII privacy-friendly analytics dispatcher (`lib/analytics/lummeo-analytics.ts`) + `docs/analytics-events.md`.
  - Automated content readiness generator (`scripts/quality/content-readiness.mjs` → `docs/content-readiness-report.md`).
  - Scheduled Vercel crons (`vercel.json`), `docs/ARCHITECTURE.md`, `docs/RUNBOOK.md`, and PGLite `EXPLAIN` index tests (`tests/phase8-hardening.test.ts`).

## 2026-12-05 — Phase 7: Engagement, Stats, Achievements, Weekly Leagues, Full Settings, PWA & SEO Landing

### Added

- **Achievements & Weekly Leaderboard (`packages/gamification/engagement.ts`, `app/api/leaderboard/`, `app/api/cron/reset-leaderboard/`):**
  - Code-driven achievements (`first_lesson`, `streak_7`, `words_100`, `article_master`, `first_essay`, `perfect_100`), weekly leagues (`Bronza / Kumush / Oltin`), Top 20 with current user pinned, anti-cheat `MAX_SUSPICIOUS_XP_PER_MINUTE = 60` cap, and Postgres `reset_weekly_leaderboard()` function.
- **Profile, Stats, Settings & Notification Center (`components/engagement/`):**
  - [profile-hub.tsx](file:///home/asrorbek/my-video/lummeo/components/engagement/profile-hub.tsx) (`/profile`): Guest `"Hisob yaratish"` prompt, Edit Profile, Badges carousel + unlocked confetti popup, Daily Goal & Streak freeze/restore controls, Weekly Leaderboard, and Share Progress card.
  - [stats-hub.tsx](file:///home/asrorbek/my-video/lummeo/components/engagement/stats-hub.tsx) (`/stats`): XP chart (`Hafta/Oy/Yil`), Learned Words curve, Accuracy by Skill, Time Spent, 28-day Streak Heatmap, Weak Words, and Level Milestones.
  - [settings-hub.tsx](file:///home/asrorbek/my-video/lummeo/components/engagement/settings-hub.tsx) (`/settings`): Theme (`light/dark/system`), UI & translation languages, daily goal, reminders, sound/haptics/speech speed/autoplay, Offline Downloads manager, JSON Data Export (`/api/account/export`), privacy, feedback, `"Roadmap va So‘rov"` link, logout, and hard-delete account (`/api/account/delete`).
  - [notification-center.tsx](file:///home/asrorbek/my-video/lummeo/components/engagement/notification-center.tsx) (`/notifications`): Inbox + live Push Notification Preview.
- **PWA & SEO Landing Page:**
  - Updated `public/sw.js` with shell/media caching and `lummeo-sync-events` Background Sync.
  - Upgraded `app/welcome/page.tsx` with OpenGraph metadata, JSON-LD `WebApplication` structured data, and `"Bepul boshlash"` CTA.
- **Database & Tests:**
  - Migration `supabase/migrations/202612050006_phase7_leaderboard_and_account_delete.sql` & `tests/engagement-phase7.test.ts` (including PGLite `reset_weekly_leaderboard()` verification).

## 2026-12-05 — Phase 6: A0 Path & CEFR 4-Skill Level Tests + Shareable PNG Certificate

### Added

- **A0 Absolute Beginner Path (`lib/a0/phase6-curriculum.ts`, `components/a0/a0-phase6-hub.tsx`, `app/a0/page.tsx`):**
  - Landing + 4 phases (`Alifbo va talaffuz`, `Eng kerakli 100 so‘z`, `Salomlashish va tanishuv`, `Artikllar asoslari`).
  - Interactive Alphabet screen with audio, highlighted `ä ö ü ß`, Uzbek sound approximations, mouth-position illustration, and `"Tovushni top"` audio mini-quiz.
  - Gentle 5-word max lessons (including Numbers/Time/Colors) with large visuals, always-visible Uzbek hints, no timers, forgiving retries, Lumi encouragement, and shared roadmap completion unlocking A1.
- **CEFR 4-Skill Level Tests & Adaptive Placement (`packages/cefr/`, `components/tests/level-tests-hub.tsx`, `app/tests/page.tsx`):**
  - Adaptive placement engine (`packages/cefr/placement-engine.ts`) starting at A2 and converging in `<= 30` items (verified across 1,000 synthetic users).
  - Tests home (`A1–B2` level chips, 4 skill cards Hören/Lesen/Schreiben/Sprechen, `"To‘liq test"`, `"Daraja aniqlash testi"`), unified runner (timer, flag-for-review, navigator grid, max-2-play listening, split-view desktop reading, Phase 5 writing/speaking grading, autosave, duration anti-cheat).
  - Server-rendered shareable PNG certificate (`app/api/tests/certificate/route.tsx`) and public verification page (`app/tests/verify/[code]/page.tsx`) explicitly labeled `"taxminiy daraja"`.
- **Database & Tests:**
  - Migration `supabase/migrations/202612050005_phase6_cefr_mappings_and_certs.sql` (`cefr_score_mappings` editable DB table + `test_certificates` with RLS) and `tests/phase6-business-priorities.test.ts`.

## 2026-12-05 — Phase 5: AI Writing (AI Insho) & Speaking (Sprechen)

### Added

- **AI Insho (`lib/essay/`, `app/api/essay/check/route.ts`, `components/ai-studio/essay-studio.tsx`, `app/ai-essay/page.tsx`):**
  - Topic list by CEFR level (`A1`–`B1`) & Task (`Task 1 | Task 2`) with word/char counter (`min 20 chars`, A1 `30–50 words`), clickable hint words, sample answer, and history.
  - `/api/essay/check` returning strict Zod-validated JSON (`overall_score`, `estimated_cefr`, 4-part `rubric`, verified `corrections[]` with exact character offsets, `corrected_text`, `new_words[]`, `grammar_tips_uz[]`), level-calibrated evaluation, 5 free checks/day/user limit with friendly screen, SHA-256 text cache, abuse/profanity guard, and `<USER_ESSAY_DATA>` prompt-injection isolation.
  - Inline highlights (red error / amber style / green clean) with tap explanation bubbles, `"Tuzatilgan variant"` tab, Save new words to `So‘zlarim`, and `"Qayta yozish"`.
- **Sprechen (`lib/speaking/evaluator.ts`, `app/api/speaking/check/route.ts`, `components/ai-studio/speaking-studio.tsx`, `app/speaking/page.tsx`):**
  - `Vorstellen / Bitten / Planen` task cards, `MediaRecorder` audio recorder with waveform, timer, playback, graceful mic permission denial UI, Web Speech `de-DE` STT, and per-word pronunciation confidence (`green / amber / red`) + Uzbek tips.
- **30-Day Media/PII Retention & Tests:**
  - Migration `supabase/migrations/202612050004_phase5_retention_30d.sql` (`cleanup_expired_ai_media()`), cron endpoint `app/api/cron/cleanup-media/route.ts`, and `tests/essay-speaking-phase5.test.ts` (20 A1–B1 essays schema + offset verification, 5/day limit, safety guards, speaking evaluator, and PGLite 30-day cleanup test).

## 2026-12-05 — Phase 4: Retention Engine (SRS), So‘zlarim, Lug‘at Libraries & Content Import CLI

### Added

- **Spaced Repetition Engine (`packages/srs/`):**
  - Leitner box system mapped to Figma (`O‘rganilyapti` box 0–1, `O‘rganildi` box 2, `Unutilmaydi` box 3; intervals `0d / 1d / 3–4d / 7–14d`; 3 consecutive correct at box 3 → `mastered`; wrong → box 1).
  - Timezone-aware daily review queue (due words first, then new words up to daily goal), 7-day review calendar, stage summaries, and Web Push / Expo reminder trigger helpers.
- **So‘zlarim Tab (`components/my-words/`, `lib/my-words/`, `app/words/page.tsx`):**
  - Three connected Leitner pipeline cards with counts + `"Mashq qilish"`, 7-day review calendar, reminder toggle, `"Xatolar ustida ishlash"` difficult-words banner, custom groups CRUD (create/rename/delete/color/multi-select/bulk paste import with preview), and 3D Flip **Flashcard Mode** (swipe right = Bilaman, swipe left = Yana, Undo).
- **Lug‘at Libraries (`components/vocabulary/lugat-hub.tsx`, `lib/vocabulary/redemittel.ts`, `app/vocabulary/page.tsx`):**
  - Unified tabs for Mavzular (numbered expandable/lockable subtopics), Kategoriyalar (illustrated grid), Top 3000 (frequency ranges + progress), Artikllar (`der/die/das` tabs + rule cards + search), and Imtihon so‘zlari (Goethe/ÖSD/telc Redemittel with theory, collapsible Uzbek translation, and example audio).
- **Content Import CLI & Tests:**
  - `scripts/content-import.mjs` (`npm run content:import`) with CSV/JSON validation, `lemma+POS` deduplication, and bulk media mapping.
  - Added 28 SRS unit tests including timezone edge cases & 30-day simulation (`tests/srs-phase4.test.ts`), PGLite group CRUD RLS tests (`tests/groups-rls-phase4.test.ts`), and content import tests (`tests/content-import.test.ts`).

## 2026-12-05 — Phase 3: Learning Path (Roadmap), Lesson Engine & Gamification Core

### Added

- **Gamification Core (`packages/gamification/`):**
  - Pure, unit-tested XP (`+2/correct`, `+10 complete`, `+5 perfect`, `+20 daily goal`, daily farming cap), star thresholds (`90/75/60%`), unlock rule (`>= 60%`), timezone-aware streak (`Asia/Tashkent` default + freeze consumption + `streak_lost`), idempotent `clientEventId` ledger, German typing evaluator (umlaut warnings, noun cap hints, article-less `0.75` partial credit), article suffix hints, and smart same-POS/level/topic distractor generator.
- **Hexagon Roadmap (`components/roadmap/`, `app/roadmap/page.tsx`):**
  - Winding Hexagon path with `completed (1–3 stars)`, `current` (with Lumi), `available`, and `locked` states, unit banners, chest nodes every 5 lessons, checkpoint test nodes per unit, `A0–C1` level dropdown with `% complete`, `"Bugungi dars"` jump button, scroll restoration, and offline lesson downloads.
  - `LessonStartSheet` with header (Dars N, word count, level), step cards (`O‘ynash` required, `AI Insho` optional), `Lesen / Hören` direction multi-select, and locked/completed variants.
- **Data-Driven Lesson Engine (`components/lesson-engine/`, `app/lesson/[id]/page.tsx`):**
  - Supports all 11 activity types (`intro_cards`, `matching` with double-tap reveal & wrong shake, `quiz_de_uz/uz_de/listening/gap_fill` with 2x wrong re-queue, `quiz_typing`, `article_game` with combo/3 hearts/timer/rule hints, `reading` with tap-a-word popup & numbered chips, `listening` with scrubber/0.75x/1x/play limit/transcript reveal, and `essay`).
  - Autosave on every step + resume interrupted lesson, exit confirmation modal, rich results screen with `"Xatolarni takrorlash"` mini-session, and offline-first idempotent sync to `/api/lesson/progress`.
- **Database & Tests:**
  - Migration `supabase/migrations/202612050003_phase3_idempotent_events.sql` (`xp_events.client_event_id` unique index + `lesson_progress.stars`) and `tests/gamification-phase3.test.ts`.

## 2026-12-05 — Phase 2: "Qidirish" Tab, Word Detail & AI Translators

### Added

- **Provider-Agnostic LLM & Search Engine (`packages/api-client/`):**
  - `packages/api-client/llm-client.ts`: Provider-agnostic JSON-schema LLM caller (OpenAI / OpenRouter / custom) with Zod validation, 1x automatic retry on malformed JSON, timeout, SHA-256 response cache, and per-user rate limiting.
  - `packages/api-client/search-engine.ts`: Auto-detect DE/UZ direction, umlaut/ß/typo tolerance, deterministic ranking (`exact > prefix > frequency_rank > fuzzy`), benchmarked `< 300ms` p95 on 10,000 words.
- **Live Search, Word Detail & Translators UI (`components/search/`, `app/search/page.tsx`):**
  - `SearchHub`: 150ms debounced live search with all 5 Figma states (empty with tools + recent + popular, typing, no-result `"So‘z topilmadi, AI so‘rang"`, loading skeletons, error state), DE/UZ/Avto switch, sticky German keyboard helper bar (`ä ö ü ß` — web + Expo RN `mobile/src/components/GermanKeyboardBar.tsx`), and Web Speech voice input (`de-DE` + `uz-UZ` with fallback).
  - `WordDetailContent` & `WordDetailMobileSheet`: BottomSheet on mobile / Right panel on desktop with `So‘z | Grammatika (N/A/D/G declension + Präsens/Perfekt/Präteritum) | Kollokatsiyalar` tabs, normal + slow audio (`/api/tts?speed=normal|slow`), examples with audio, `UZ/RU/EN` translation tabs, synonyms/antonyms chips, memory tip, and Save (Box 0) / Add to group / Mastered / Report actions.
  - `TranslatorsModal`: AI Gaplarni tarjima (with `"AI tushuntirish"` grammar breakdown), Rasmdan tarjima (vision OCR + photo highlight overlays + tap-to-open + `"Barchasini saqlash"`), and Ovozli tarjima (STT → translate → TTS).
  - Wired saved words into `So‘zlarim` (`/words`) via `SavedWordsSection`.
- **Database & APIs:**
  - Migration `supabase/migrations/202612050002_phase2_search_and_box0.sql` allowing `box = 0` for newly saved words in `user_word_state` + `recent_searches` table with RLS.
  - Added `/api/search`, `/api/search/recent`, `/api/translate/image`, `/api/translate/voice`, `/api/words/state`, and upgraded `/api/translate` & `/api/tts`.
- **Tests:**
  - `tests/search-phase2.test.ts` (10k-word p95 latency < 300ms, ranking, umlaut/ß/typo tolerance, LLM retry/cache/rate-limit) and `tests/e2e/search-hallo.spec.ts`.

## 2026-12-05 — Phase 1: Foundation (Design System, App Shell, Auth + 6-Step Onboarding, Data Model & RLS)

### Added

- **Design System in Code (`packages/ui-tokens/`, `components/lummeo/`):**
  - Extracted Figma Soft 3D tokens into `packages/ui-tokens/tokens.json`, `css-vars.css` (light/dark/system auto), `tailwind.preset.ts`, and `rn-theme.ts` for Expo/React Native.
  - Updated `app/layout.tsx` to load `Rubik`, `Plus Jakarta Sans`, and `Geist Mono` fonts with `light | dark | system` theme support.
  - Built 22 Figma Soft 3D components (`LummeoButton`, `LummeoCard`, `Chip`, `ArticleChip` with `der ■`/`die ▲`/`das ●` + SR labels, `Badge`, `Input`, `SearchField`, `Textarea` with counter, `SegmentedControl`, `ProgressBar`, `AnswerOption`, `BottomSheet`, `Modal`, `Toast`, `Skeleton`, `EmptyState`, `ErrorState`, `OfflineBanner`, `LockedItem`, `TopBar`, `StreakChip`, `XpChip`, `WordCard`, `HexNode`) + `LumiMascot` (`wave`, `cheer`, `trophy`, `think`, `sleep`) + `CommandPalette` (`Cmd/Ctrl+K`) + `PageTransition` (250ms slide respecting `prefers-reduced-motion`).
  - Added Ladle config (`.ladle/`) and `stories/lummeo.stories.tsx` + live `/dev/components` showcase.
- **App Shell & Route Map:**
  - Upgraded `components/learning/shell.tsx` with floating mobile bottom tab bar (`Asosiy`, `So‘zlarim`, `Qidirish`, `Yo‘l xaritasi`, `Profil`), `256px` desktop sidebar (+ `O‘yinlar`, `Daraja testlari`, `Statistika`, `Sozlamalar`), top bar with `Cmd/Ctrl+K` command palette, and 250ms page transitions.
  - Added routes `/search`, `/lesson/[id]`, `/listening`, `/vocabulary`, `/vocabulary/[slug]`, `/stats`, `/settings`, `/roadmap-vote`, `app/not-found.tsx`, and `app/loading.tsx`.
- **Auth + 6-Step Onboarding:**
  - Added Phone OTP SMS API (`/api/auth/phone`), Apple & Phone OTP UI (`components/learning/phone-otp-auth.tsx`), and deterministic guest progress merge (`lib/auth/guest-merge.ts` — max XP, union of learned words, latest streak).
  - Upgraded `/onboarding` (`components/onboarding/flow.tsx`) to the exact 6-step Figma flow (`splash → welcome → goal → level → daily goal + reminder → account/guest`) persisting to `profiles` via `/api/profile/onboarding`.
- **Data Model Migration, Placeholder Seed & Tests:**
  - Added additive migration `supabase/migrations/202612050001_phase1_foundation_schema.sql` with rollback notes, PGLite-safe `pg_trgm`/`unaccent` indexes, and strict RLS across all 23 Phase 1 tables (`profiles`, `word_translations`, `word_examples`, `word_grammar`, `topics`, `topic_words`, `category_words`, `units`, `lessons`, `lesson_words`, `lesson_activities`, `reading_texts`, `listening_items`, `essay_topics`, `word_groups`, `group_words`, `lesson_progress`, `streaks`, `achievements`, `user_achievements`, `essays`, `feature_requests`, `feature_votes`).
  - Added placeholder seed `supabase/seed_phase1_placeholders.sql` (`is_placeholder = true`), guest-merge tests (`tests/guest-merge.test.ts`), and PGLite RLS tests (`tests/phase1-rls.test.ts`).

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
