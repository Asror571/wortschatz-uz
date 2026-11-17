# Phase 2 audit — baseline 2026-11-17

Branch: `phase2/polish`. Baseline commit: `25a819b`. Existing parent Remotion edits are outside scope. This audit precedes product changes; test tooling was installed for measurements. Review combines a complete file/route/schema inventory, source inspection of feature/security/state paths, existing unit/e2e execution, real local data queries and Chromium/axe sampling. It does not claim a physical-phone or human screen-reader certification.

## Baseline

- ESLint and strict TypeScript pass; 145 unit tests, 54 Chromium e2e tests pass.
- Existing e2e covers onboarding, category sessions, lesson browsing, articles, review saving/merging, typing, search, guest conversion and responsive widths. Settings change has no baseline because there is no settings screen; add its test when implemented.
- Production baseline served separately on port 3012. Lighthouse mobile report is saved separately; do not equate lab TBT with field INP or empty public shell with authenticated learning performance.
- axe WCAG A/AA scan at 390px: home, hub, profile, categories, article hub, progress and onboarding have no automated violations; dictionary has four contrast failures. Automated scanning is not full accessibility certification.
- Local DB: 710 published/internal-only rows, 346 needs-review rows. All 710 published rows lack audio and examples; 19 singular-capable nouns have no plural. No translations were guessed. Fifteen original illustrations map to 29 dictionary entries. No `/reference` directory exists in this checkout; use DESIGN_NOTES.md, docs/reference-ui-review.md and existing screenshots, and log private-screen assumptions.
- Runtime dependency audit: 0 advisories. Initial latest Lighthouse test tool introduced transitive dev-only advisories; pinned compatible tooling is being assessed separately. No automatic force-upgrade.

## Findings and fix plan

| ID | Severity | Reproduce / evidence | Plan |
|---|---|---|---|
| SEC-01 | major | `persistReview` reads a published word with service role before checking caller visibility. Ordinary learner can POST a known internal-only published ID; RLS on catalog alone does not protect the answer endpoint. Article guest merge has the same privileged-word pattern. | Gate privileged grading with authenticated words RLS; regression hidden-word requests and no transaction call. |
| AUDIO-01 | major | `/api/learn/audio` validates `lektion` as non-null although owner topic rows intentionally have null. Attaching real audio to such a noun returns 503. | Nullable source lesson schema plus authenticated regression; keep guest lesson restriction. |
| NET-01 | major | After any catalog fetch failure (including tab foreground offline), provider sets unavailable even when a validated catalog and active session already exist. A transient request removes a learner's current screen. | Retain last valid in-memory catalog, expose offline/stale feedback and explicit retry; never pretend an account review saved. |
| SESSION-01 | minor | Home Continue builds a setup URL rather than immediately starting a planned returning-learner session. | Start directly; retain onboarding/resume paths. |
| SCALE-01 | major at >1000 entries | Catalog and progress queries use `limit(1000)` with no pagination; >1000 visible words/states vanish silently. Category words are repeatedly joined with nested scans. | Add stable paged source reads and bounded rendering; keep API shape compatible. |
| UX-01 | major | Profile preferences link reopens onboarding; there is no settings route for effects/theme/typing/audio defaults. `dark_mode` exists in schema but is not applied. | Implement real grouped settings, persisted validation and immediate confirmation; apply theme/motion centrally. |
| I18N-01 | major against expanded brief | Only Uzbek messages/request locale exist. Russian/English switching is absent. | Do not label untranslated UI as translated. Add locale packs as a separate verified translation task. |
| A11Y-01 | minor | `/words` dictionary row subtitle/action colors fail contrast in axe baseline. | Raise low-contrast text colors; rescan light/dark and 200% text. |
| A11Y-02 | minor | Dense metadata uses 10–14px and progress legends truncate at high text zoom. | Audit body vs metadata; increase meaningful descriptions and validate scaling. |
| CONTENT-01 | major release gap | No real examples/audio in 710 published pilot rows; no teacher validation and only internal license status. | Preserve QA flags, add admin diagnostics, keep public publication gates; audio generation stays paused per owner. |
| PERF-01 | minor/current, major scale | Lists eagerly mount all detail words; catalog consumed in global provider, Framer Motion included globally. | Pagination/render window, avoid repeat O(n*m) scans, measure production JS before optimizations. |
| PWA-01 | major acceptance gap | No manifest, service worker, offline batch or background sync. | Separate privacy-aware cache/queue work with replay/account-isolation tests. Never cache private API blindly. |
| ADMIN-01 | major acceptance gap | Schema/RLS content roles exist, admin routes/QA UI do not. | Protected read-only QA first, then reviewed CRUD/import/order workflows. |
| RET-01 | feature gap | Real Leitner, XP and streak exist; freezes/quests/leagues/referrals/notifications/consent analytics do not. | Add migrations and pure logic tests; no invented badges or CEFR coverage claims. |
| VIS-01 | minor | Source screenshots absent at expected path; pervasive hard-coded white/slate surfaces have no dark parity. | Introduce semantic dark tokens without changing established blue/white visual language. |

No blocker was reproduced in the existing supported online learning flows. The expanded acceptance criteria are not yet met: offline/PWA, translations, full admin, content completeness, physical-device performance and retention remain separate tracked work.

## Screen UX review

Home: dominant search precedes learning CTA; returning learner should start immediately, resume count must describe the draft. Study hub: routes work; empty review/favorites are honest; last mode is highlighted. Collection browser/detail: source order, URL filters and back work; long detail list should be bounded and retain search/sort. Article workshop: four games and rules work; loading text needs skeleton parity. Session: first attempts idempotent, repairs ungraded; pending-save exit wording is honest; keep this invariant during offline work. Library: owner-requested three learning cards remain first; contrast and typo tolerance need improvement. Profile: requires real settings rather than onboarding as a substitute. Progress: actual mastery/streak display; no valid CEFR denominator, so do not fabricate coverage. Auth: providers depend on configuration, guest merge retains deferred events. Audio comparison: intentionally local and credential-dependent, not a public provider selector.

## Security/privacy review

Server env validation and server-only service credentials exist; RLS on application tables, role guards, same-origin write checks, parameterized SDK calls, idempotent transactional grading and auth rate limits are present. Source visibility must also gate privileged grading (SEC-01). No evidence of client-exposed service-role secrets in source; `.env.local` remains ignored and was not printed or committed. No analytics requests or background notification jobs exist. Account deletion/export and offline cross-account cache isolation need explicit implementations before claims of readiness.

## Inventory

Routes below are derived from every page/route module. Component and library tables enumerate the feature implementation; migrations enumerate DB history. No recurring jobs are registered. Scripts are manual import/seed/audio jobs, not running schedulers.

### Routes

| Module | Purpose / exports |
|---|---|
| `app/api/articles/answer/route.ts` | POST |
| `app/api/articles/catalog/route.ts` | dynamic, GET |
| `app/api/articles/merge/route.ts` | POST |
| `app/api/articles/start/route.ts` | POST |
| `app/api/audio-comparison/file/route.ts` | GET |
| `app/api/audio-comparison/route.ts` | dynamic, GET |
| `app/api/learn/audio/route.ts` | GET |
| `app/api/learn/catalog/route.ts` | dynamic, GET |
| `app/api/learn/merge/route.ts` | POST |
| `app/api/learn/profile/route.ts` | POST |
| `app/api/learn/review/route.ts` | POST |
| `app/api/learn/saved/route.ts` | POST |
| `app/api/pilot/session/route.ts` | POST |
| `app/articles/page.tsx` | screen entry |
| `app/audio-compare/page.tsx` | screen entry |
| `app/auth/callback/route.ts` | GET |
| `app/auth/complete/page.tsx` | screen entry |
| `app/auth/google/route.ts` | POST |
| `app/auth/logout/route.ts` | POST |
| `app/auth/telegram/callback/route.ts` | GET |
| `app/auth/telegram/start/route.ts` | POST |
| `app/categories/page.tsx` | screen entry |
| `app/games/page.tsx` | screen entry |
| `app/layout.tsx` | generateMetadata |
| `app/lessons/[id]/page.tsx` | screen entry |
| `app/login/page.tsx` | screen entry |
| `app/onboarding/page.tsx` | screen entry |
| `app/page.tsx` | screen entry |
| `app/profile/page.tsx` | screen entry |
| `app/progress/page.tsx` | screen entry |
| `app/study/articles/[article]/page.tsx` | dynamic |
| `app/study/articles/page.tsx` | dynamic |
| `app/study/categories/[slug]/page.tsx` | dynamic |
| `app/study/categories/page.tsx` | dynamic |
| `app/study/lessons/[id]/page.tsx` | dynamic |
| `app/study/lessons/page.tsx` | dynamic |
| `app/study/my-words/page.tsx` | dynamic |
| `app/study/new/page.tsx` | dynamic |
| `app/study/page.tsx` | dynamic |
| `app/study/review/page.tsx` | dynamic |
| `app/study/session/page.tsx` | dynamic |
| `app/words/[id]/page.tsx` | dynamic |
| `app/words/page.tsx` | dynamic |

### Components

| Module | Purpose / exports |
|---|---|
| `components/articles/games.tsx` | ArticleGames |
| `components/articles/rules.tsx` | ARTICLE_STYLE, ArticleBadge, RuleCard, RuleCards |
| `components/articles/use-articles.ts` | useArticles |
| `components/audio/comparison.tsx` | AudioComparison |
| `components/audio/player.tsx` | AudioPlayer |
| `components/design/icon.tsx` | IconName, Icon |
| `components/games/practice.tsx` | PracticeHub |
| `components/learning/auth.tsx` | Login, AuthComplete |
| `components/learning/categories.tsx` | CategoryGrid |
| `components/learning/dashboard.tsx` | Dashboard |
| `components/learning/dictionary.tsx` | Dictionary |
| `components/learning/exercise.tsx` | Exercise, Matching |
| `components/learning/home-search.tsx` | HomeSearch |
| `components/learning/lesson-detail.tsx` | LessonDetail |
| `components/learning/progress-overview.tsx` | ProgressOverview |
| `components/learning/progress-ring.tsx` | ProgressRing |
| `components/learning/provider.tsx` | LearningProvider, useLearning |
| `components/learning/query-provider.tsx` | ClientStateProvider |
| `components/learning/shell.tsx` | Shell, LoadingOrEmpty |
| `components/learning/study.tsx` | Study |
| `components/learning/word-card.tsx` | GermanWord, AudioButton, WordCard |
| `components/learning/word-picture.tsx` | WordPicture |
| `components/onboarding/flow.tsx` | OnboardingFlow |
| `components/study/articles.tsx` | ArticleCollections |
| `components/study/browser.tsx` | CollectionBrowser |
| `components/study/detail.tsx` | CollectionDetail |
| `components/study/hub.tsx` | StudyHub |
| `components/study/personal.tsx` | PersonalWords |
| `components/study/profile.tsx` | ProfileHome |
| `components/study/shared.tsx` | useFilterURL, useScrollRestore, CollectionHeader, HubCard, useSaved, StarButton, WordRow, WordDrawer, ExitPrompt |
| `components/study/word-detail.tsx` | WordDetail |
| `components/ui/button.tsx` | helper / CLI |

### Libraries

| Module | Purpose / exports |
|---|---|
| `lib/articles/core.ts` | nounPool, ruleMatches, ruleFor, gameWords, articleScore, gradeArticle, SPRINT_MS, MEMORY_MS, sprintExpired, memoryRevealing, articleGuestStates, articleDaily |
| `lib/articles/guest.ts` | ARTICLE_GUEST_KEY, articleHistorySchema, readArticleHistory, notifyArticleHistory, mergeArticleHistory |
| `lib/articles/schema.ts` | articleSchema, Article, gameModes, gameModeSchema, GameMode, ruleSchema, ArticleRule, ruleLinkSchema, RuleLink, articleEventSchema, ArticleEvent, gameSchema, ArticleGame, articleCatalogSchema, ArticleCatalog, articleAnswerSchema, ArticleAnswer |
| `lib/articles/server.ts` | GAME_COLUMNS, loadArticles, startArticleGame, persistArticle |
| `lib/audio/client-cache.ts` | AudioKind, audioSource, preloadNextAudio, clearAudioCache |
| `lib/audio/manifest.ts` | sampleSchema, comparisonManifestSchema, ComparisonManifest |
| `lib/audio/provider.ts` | createTtsProvider |
| `lib/audio/providers/google.ts` | GoogleTtsProvider |
| `lib/audio/tts.ts` | Voice, SpeechRequest, speechText, comparisonVoices |
| `lib/auth/http.ts` | appOrigin, sameOrigin, rateLimit, jsonError |
| `lib/auth/telegram.ts` | verifyTelegram, safeNext |
| `lib/env/public.ts` | publicEnv |
| `lib/env/schema.ts` | parsePublicEnv, parseServerEnv |
| `lib/env/server.ts` | serverEnv |
| `lib/games/core.ts` | practiceModes, PracticeMode, PairCard, practiceWords, pairDeck, isPair, pictureOptions |
| `lib/learning/clock.ts` | readEventClock |
| `lib/learning/exercises.ts` | german, cloze, options, availableModes, matchingSet, supportsMode, evaluate, shuffled |
| `lib/learning/guest.ts` | GUEST_KEY, guestSchema, readGuest, guestStates, guestDaily |
| `lib/learning/insights.ts` | categoryWords, learningInsights, recommendedCategory |
| `lib/learning/progress.ts` | currentStreak |
| `lib/learning/schema.ts` | wordSchema, Word, stateSchema, WordState, modes, ExerciseMode, eventSchema, ReviewEvent, categorySchema, settingsSchema, Settings, catalogSchema, Catalog |
| `lib/learning/server.ts` | WORD_COLUMNS, persistReview, currentUser |
| `lib/learning/session.ts` | guidedMode, firstAttempts |
| `lib/learning/topics.ts` | OWNER_TOPIC_SOURCE, topicInfo, collectionLevel |
| `lib/learning/visuals.ts` | visualFor |
| `lib/navigation/core.ts` | Selection, emptySelection, selectWords, readSelection, sessionHref, collectionHref, safeReturn, collectionProgress |
| `lib/navigation/store.ts` | draftSchema, SessionDraft, useJourney, resumable |
| `lib/onboarding/client.ts` | saveLearningProfile |
| `lib/onboarding/schema.ts` | purposes, levels, onboardingInputSchema, OnboardingInput, learningProfileSchema, defaults |
| `lib/onboarding/store.ts` | useOnboarding |
| `lib/pilot/config.ts` | localPilotEnabled |
| `lib/srs/index.ts` | Box, SrsState, TIME_ZONE, INTERVAL_DAYS, tashkentDay, dueAfterDays, initialState, review, isLeech, learningStatus, buildQueue |
| `lib/supabase/admin.ts` | createAdmin |
| `lib/supabase/client.ts` | createClient |
| `lib/supabase/server.ts` | createClient |
| `lib/typing/check.ts` | TypingMode, AnswerIssue, AnswerResult, normalizeAnswer, answerKey, checkTyping |
| `lib/utils.ts` | cn |

### Manual jobs

| Module | Purpose / exports |
|---|---|
| `scripts/audio/compare.ts` | helper / CLI |
| `scripts/audio/generate.ts` | helper / CLI |
| `scripts/audio/prepare-comparison.py` | helper / CLI |
| `scripts/audio/select.ts` | helper / CLI |
| `scripts/configure-local.mjs` | helper / CLI |
| `scripts/import_topics/prepare.py` | helper / CLI |
| `scripts/import_vocab/pipeline.py` | helper / CLI |
| `scripts/load-owner-topics.mjs` | helper / CLI |
| `scripts/load-pilot.mjs` | helper / CLI |
| `scripts/load-supplemental.mjs` | helper / CLI |
| `scripts/prepare-pilot.py` | helper / CLI |
| `scripts/seed.mjs` | helper / CLI |

### Database tables

- `202611160001_initial.sql`: `users`, `words`, `word_proposals`, `categories`, `word_categories`, `user_word_state`, `user_article_state`, `review_log`, `daily_stats`, `badges`, `user_badges`, `reports`, `article_rules`, `audit_log`.
- `202611160002_storage.sql`: policies, guards or source metadata changes.
- `202611160003_learner_core.sql`: `auth_rate_limits`.
- `202611160004_article_games.sql`: `word_article_rules`, `article_game_sessions`.
- `202611160005_internal_pilot.sql`: policies, guards or source metadata changes.
- `202611170006_supplemental_sources.sql`: policies, guards or source metadata changes.
- `202611170007_onboarding.sql`: `learning_profiles`.
- `202611170008_topic_learning.sql`: policies, guards or source metadata changes.
- `202611170009_saved_words.sql`: `saved_words`.

SQL-owned tables: `users`, `words`, `word_proposals`, `categories`, `word_categories`, `user_word_state`, `user_article_state`, `review_log`, `daily_stats`, `badges`, `user_badges`, `reports`, `article_rules`, `audit_log`, `auth_rate_limits`, `word_article_rules`, `article_game_sessions`, `learning_profiles`, `saved_words`.


## Resolution update — 2026-11-18

SEC-01 fixed: both privileged vocabulary and article grading first query the caller's RLS-visible published words. Regression tests fail before the fix, and a real local Auth test verifies that an ordinary learner gets 404 without an answer payload for an internal-only ID. AUDIO-01 fixed with nullable lesson validation and two route tests. NET-01 fixed for transient failures: current validated memory survives with a connection/retry notice; no offline account-save success is invented. A new dialog finding (duplicate Escape/history-back) is fixed by a one-shot dismiss guard, with repeated browser checks. Profile/settings breadcrumb roots now match the actual section.

UX-01 implemented for daily goal, session size, typing mode, theme, effects, autoplay and audio speed. Guest settings merge into an account only after acknowledgement. SQL migrations validate direct RPC types and keep the onboarding goal in agreement. Account deletion/export, reminders, haptics and complete locale packs remain open; the UI does not expose fake controls.

SCALE-01 fixed in learner/article source+state reads through stable 500-row pages (100-page safety guard fails explicitly). Saved words and category links are paged too. Source rendering uses 40-item incremental pages, not a new virtualizer. A11Y-01 count contrast and sampled dark surfaces pass axe; settings text scaling and responsive theme/motion matrix are covered. Full human WCAG certification is still open.

Dependency recheck: after removing temporary Lighthouse tooling, npm audit reports 17 high dependency paths (2 in omit-dev). They trace to the newly reviewed picomatch repeated-extglob ReDoS advisory, including next-intl's build/file-watcher dependency. Latest registry release is 4.0.7; the [reviewed advisory](https://github.com/advisories/GHSA-fc5q-39xc-vjpf) lists no patched version. No route accepts user glob patterns. This is an unresolved supply-chain finding, not a clean-audit claim. `npm audit fix` hit an npm edgesOut error; force downgrades of Next/ESLint/Vitest were not applied. Re-evaluate when upstream ships a fix or after a separately tested replacement; don't expose untrusted globs to build/watch tools.

Open release gaps remain I18N-01, CONTENT-01, PWA-01, ADMIN-01, RET-01 and physical-device performance/coverage. See UPGRADE_PLAN.md; this batch is an existing-feature reliability/polish milestone, not completion of the expanded v1 roadmap.

Additional source QA inventory: 103 repeated `(lower(trim(lemma)), article, part-of-speech)` keys exist among published entries across the approved source packs. These are review candidates, not proof of erroneous duplicates: separate source meanings/translations and IDs must be compared before merging. No row was silently deleted. Published levels: A1=190, A1.1=409, A2=111; no published lesson-null word lacks a category mapping. Level alignment and duplicate resolution remain human content QA.
