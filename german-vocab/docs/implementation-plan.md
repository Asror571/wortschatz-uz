> Active brief update (2026-11-19): follow [the product audit and staged upgrade plan](product-upgrade-2026-11-19.md). The remaining sections below are historical implementation tracking, not proof that the new brief is complete.

# Active implementation plan — latest owner brief

The 2026-11-17 expanded brief and supplied 30-topic list supersede earlier scope exclusions for Telegram reminders, optional league, referrals and retention features. Work remains staged; completed items are not claims that all v1 deliverables are finished.

| Milestone      | State                    | Next required work                                                                                                                                                                                                                                  |
| -------------- | ------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Design/layout  | Foundation implemented   | Dark theme, continued 16px body-copy audit, visual refinement. Private Wisdom screens use documented assumptions.                                                                                                                                   |
| Navigation     | Implemented for current sources | Five-tab hub, categories/lessons/articles, drilldowns, multi-select, due/saved/difficult sets and same-browser resume. Article sub-rule decks and authored lesson path content remain. |
| Onboarding     | Implemented              | Welcome, three questions, optional 1–3 interests, two-tap quick start, auto-start five-word lesson, account-save suggestion. Goal/profile persistence and guest preference merge are covered by tests.                                              |
| Learn loop     | Working foundation       | Default ten-item session; five-word introductory batch; preview, mixed recognition/typing, retry without duplicate rewards. Source-verified multi-example, mnemonic/collocation content and staged recognition→recall→listening→production remain.  |
| Exercises      | Existing games working   | Add verified-source sentence builder, plural/verb trainers, skip/suppress/hint policies and additional progression tests.                                                                                                                           |
| SRS            | Existing Leitner running | Choose simplest SM-2 migration and preserve history. Dedicated due/quick-review route and Tashkent day regressions now exist.                                                                                                                           |
| Retention      | Partial                  | Existing real streak/XP feedback. Persist levels/achievements/sessions; add freezes, quests, recovery, optional league/referrals and notification policy. No fake earned rewards.                                                                   |
| Topics/library | Partial                  | Thirty topics now contain 301 owner-approved internal source entries with preserved QA flags and source order. Topic study, preview, A1/A2 search/filter and ungraded practice work. Private favorites are implemented. Add public review/publish tooling and custom decks. |
| Content/media  | Partial                  | Source import/QC and 15 original illustrations exist. Need at least 1,500 reviewed entries, two approved examples per word, IPA/verb forms, image/storage pipeline and provider audio. Never claim null placeholders are complete assets.           |
| Admin          | Pending                  | Protected CRUD, import preview/report, review queue, media status and analytics.                                                                                                                                                                    |
| Analytics/PWA  | Pending                  | Consent, install/offline batch+due reviews, service worker audio cache, max-one daily reminder, web push after value, Telegram bot and measured performance.                                                                                        |

## Current assumptions

- The provided content has 300 bullets but 301 entries because one bullet contains two antonyms. Preserve both; no vocabulary is silently dropped or fixed.
- Intake records remain `needs_review`; the owner subsequently approved source-exact internal publication of all 301 entries. The loader retains unresolved QA flags and internal-only license restrictions. Existing source content/progress remain intact.
- First lesson uses available A1 source words even when the user selects a higher self-assessed level or a topic whose content is pending. The UI explains that distinction. Level preference is not placement certification.
- Interests are optional for quick start. The third question combines daily goal and topic selection to retain the three-question cap.
- Selecting a goal persists locally for guests and atomically with the account profile through an authenticated RPC. It affects the actual daily cap, not just a UI label.
- Reminders/permissions are not requested during onboarding. No notification/provider billing calls are made in this milestone.

## Validation gate

After each milestone: lint, strict type checking, relevant unit/browser tests, actual database/RLS flow and responsive comparison at 360/390/768/1280px. Production build must pass before completion. Keep audio/retention/performance claims tied to real artifacts and measurements.


## Navigation milestone delivered (2026-11-17)

Five-tab shell and `/study` hub now lead to categories, source lessons, singular noun article sets, due reviews and saved/difficult source words. Collection details, multi-select union sessions, five-word starts, URL filters, word dialogs/deep links, safe parent return, scroll restoration and same-day browser draft resume are implemented. Saved-word RLS/API/guest transfer are included. Article sub-rule decks, authored lesson goals/dialogs/stars, custom decks and cross-device unfinished-session synchronization are subsequent work. Existing Leitner remains the scheduler until an explicit tested migration.

## Content review milestone (E1, 2026-11-20)

Source QA and the audited staff review workbench are implemented. See [E1 verification](content-phase-e1-verification.md). The full P6 admin scope remains open for CSV intake, taxonomy/rule CRUD, bulk review and account statistics. No source vocabulary was automatically corrected or publicly licensed/published.

## E2 administrative milestone (2026-11-20)

Private CSV intake (preview + explicit staging), versioned source-backed category/rule management, atomic lesson approval and actual admin aggregates are implemented. [Verification](admin-phase-e2-verification.md). Canonical promotion is not automatic; full public-content and release acceptance remains open.
