# Changelog

## 2026-11-18 — Phase 2 audit and reliability polish

- Preserved baseline on phase2/polish; added route/component/schema audit, prioritized plan and measured performance/accessibility reports.
- Closed privileged-grading visibility leak; fixed nullable-lesson audio retrieval and transient-catalog screen loss.
- Added real account/guest settings, validated atomic SQL preferences, acknowledged guest preference merge, dark semantic surfaces and central effects controls.
- Fixed duplicate word-dialog dismissal and context breadcrumbs; preserved category/new/mistake cards at the top of Library.
- Paged source/state queries beyond 1000 rows, bounded long-list rendering and direct returning-learner Home start.
- Added renamed OFL-compliant font subset, axe/theme/motion/viewport tests, visual baselines and scoped CI workflow.
- Broader content/admin/PWA/retention/localization and upstream dependency advisory remain open; this is not a full public-release claim.

## 2026-11-17 — Study hierarchy and compact library

- Added five-tab navigation, Study Hub, category/lesson/article drilldowns, due review, personal saved/difficult collections and full word deep links.
- Added collection selection and deduplicated combined sessions; source-order lists, actual progress, filters, safe parent URLs and scroll restoration.
- Added five-word immediate starts, account/day-scoped unfinished-session drafts, refresh/Continue restoration and exit confirmation. Restored feedback retains the original graded attempt.
- Collapsed the oversized library filters; URL search/filter state survives word sheets and return navigation. Native dialogs support Escape, focus containment and mobile bottom sheets.
- Added private saved-word migration/API and guest favorites/account merge. No source vocabulary was rewritten.
- Broader learning/content/media/PWA milestones remain pending as recorded in the implementation plan.

## 2026-11-17 — Wisdom reference and visual foundation

- Inspected the public Wisdom home, search, word detail and registration screens on desktop/mobile; recorded measured tokens, screen inventory and private-screen assumptions in DESIGN_NOTES.md.
- Applied a blue/white shared theme, official locally hosted Mona Sans (OFL), pill actions, translucent desktop navigation and five mobile destinations.
- Added working DE/UZ home search linked to the source dictionary, with direction controls on results.
- Added an accessible real daily-goal ring and aligned source word cards with the word-first, image, meaning-panel hierarchy.
- Preserved vocabulary provenance, internal review restrictions, learner progress, exercise grading and SRS behavior.

## 2026-11-17 — Ten-word mixed learning

- Default and recommendations plan ten words, respecting daily limits; five/twenty remain selectable.
- New-word practice cycles through both translation directions and typing; mature cards/repairs keep productive recall.
- Flashcard touch/pen swipes reveal first, then submit known/unknown; vertical gestures and buttons remain safe.
- Added unit/browser coverage for mixed mode selection, ten unique persisted attempts, ungraded preview, swipe reveal and vertical-scroll behavior.

## 2026-11-17 — Onboarding and owner content intake

- Added welcome and three-question setup, optional topic interests, two-tap quick start and automatic five-word introductory session without a signup wall.
- Added validated Zustand preference persistence, React Query catalog request coalescing and short reduced-motion-aware transitions; mobile onboarding actions sit at the bottom.
- Added own-user profile RLS and an atomic profile/actual-goal RPC, guest preference transfer during account merge, and honest A1 content availability copy.
- Seeded thirty topic metadata records. Parsed 300 owner bullets into 301 review candidates; no vocabulary was published. Added CSV/JSON/QC artifacts and CONTENT_GUIDE.md.
- Added schema, database, real-user flow and responsive regressions. Skeleton loading replaces the generic loading icon panel.

## 2026-11-17 — Owner topic publication and memorization

- Added all 301 owner-approved source entries to the local internal pilot, linked in source order to 30 topics; retained prior content and progress.
- Added an idempotent atomic loader, source-hash verification, explicit plural-notation metadata and topic ordering migration. Unresolved QA flags and internal-only licensing remain.
- Topics now open first when available, with A1/A2 and Uzbek/German search, direct memorization, previews and per-topic progress. Dictionary has source/topic filters.
- Daily-cap fallback offers clearly labeled ungraded topic practice with no SRS/XP writes.
- Fixed duplicate picture answers across multiple sources; options deduplicate both words and illustrations.

## Remaining functional milestones

- Sentence building from verified source examples.
- SM-2/FSRS choice and explicit migration of existing Leitner history; a dedicated review route.
- Email sign-in, Russian/English UI, settings, protected admin/import/audio management.
- Source-backed IPA, structured verb forms and A1–B2/exam content as verified datasets become available.
- Generated audio/provider comparison (credentials required), browser German speech fallback, PWA batch/audio caching and measured performance pass.

## v2 exclusions

The latest brief places Telegram reminders, an optional weekly league and referrals in the v1 plan; they remain unimplemented. Mock exams, grammar lessons, speaking practice and an AI conversation partner remain v2. Payments remain outside the requested scope. See docs/implementation-plan.md for current milestone status.

## 2026-11-17 — Library learning cards correction

- Placed three large learning cards at the start of `/words`: category learning, unseen words and mistakes. Cards navigate to dedicated learning collections; search/filter controls follow below.
- Added `/study/new` and unseen-only session queues, retaining assessed words in the session restoration pool so refresh never loses feedback or duplicates an answer.

## 2026-11-19 — Learning-first comfort pass

- Prioritized the real learning/resume CTA on Home; retained dictionary search and collection shortcuts as secondary actions.
- Added clear session-stage markers and delayed mistake repair rather than always appending at the end.
- Added one-tap typed repair of the exact missed session set, with ungraded draft restoration and no duplicated SRS/XP.
- Kept vocabulary, source content, audio pause and existing review schedule intact.

## 2026-11-19 — Answer-specific typing letters

- Replaced fixed special-character shortcuts under typing prompts with shuffled characters from that exact German source answer, including article, repeated letters, case, spaces and punctuation.
- Letter buttons insert at the caret or replace selected text, then return focus to the answer. Listening/cloze keep their special-character shortcuts.
- Added browser regressions for the exact letter inventory, answer submission and caret insertion.
