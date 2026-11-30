# Learner web audit — 2026-11-27

Production learner navigation was inspected in the browser. Account content was inaccessible, so exercises were manually answered against the real local corpus using a separate internal trial learner. Production permissions and the owner's learning history were not changed.

## Fixed

- Empty category/lesson lists blamed filters. Empty catalogs now explain access before rendering search controls.
- Study and dictionary offered entry paths into unavailable content. They now show an actionable empty state with sign-in for guests and refresh for both account states.
- The first submitted answer was incorrectly labeled as reinforcement. The notice now requires a previous attempt.
- Correct free-practice feedback implied a future scheduled review. It now explicitly describes unchanged XP and review state.

## Verification

- 318 unit tests passed, one existing skip; lint, strict TypeScript and locale checks passed.
- 26 exercise/access browser tests passed at 360px: ten-word session and reload persistence, both multiple-choice directions, typing/article feedback, letter assistance, matching, cloze, game rehearsals and save retry/merge failures.
- 15 navigation/localization/screen tests passed.
- Manual source-answer typing and 360px feedback layout verified. Screenshot is in the local artifacts/learner-audit folder.

## Remaining content blocker

All 710 published cloud words are internal_only; ordinary learners and guests have no access. This audit does not relicense or publicly publish them. A production account without internal pilot authorization cannot complete a real content session. The 346 review rows remain unavailable.
