# Learner comfort milestone — 2026-11-19

Purpose: improve the existing learner journey before advancing infrastructure phases.

- Home starts with a short welcome and the real next learning/resume action. Search remains accessible through a header shortcut and a secondary DE/UZ search section; topic/article shortcuts remain available.
- Session shows Meet → Recall → Result markers, without a shortcut that bypasses assessment.
- A failed retrieval is scheduled after two other cards when available; short queues still retry. Existing two-repair limit and original-first-attempt grading are preserved.
- Session summary prioritizes productive repair of the exact missed set. This focused practice is explicitly ungraded, awards no additional XP, and does not promote SRS. Same-browser refresh restores its practice flag and current queue.
- Feedback uses plain Uzbek and explains the next retrieval. No source vocabulary, examples, mnemonic claims, provider audio or rewards were fabricated.

Tests cover pure requeue spacing, focused repair through refresh with one persisted original answer, learning-before-search order and the existing regression suite. Mobile Home was visually inspected. The full content/media/admin/PWA roadmap remains separate; this milestone is not a claim of complete v1 readiness or measured learning outcomes.

Verification: ESLint/strict TypeScript and 155 unit tests passed. The 67-test broader Chromium suite passed, including existing exercises, source topics, navigation, snapshots, light/dark accessibility and the viewport/motion matrix. Three focused comfort tests then passed against the final draft flags, including free-practice repair through refresh. These overlap two tests in the broader suite; they are not 70 distinct tests. No content or database schema migration was needed.
