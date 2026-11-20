# P2 verification record

Story: a learner opens the Uzbek dashboard, picks published content, starts a session, answers exercises, stores Leitner progress, and can merge lesson-1 guest history after a verified account login.

## Evidence boundaries

| Boundary | Evidence | Limit |
| --- | --- | --- |
| UI renders at 360 px | Playwright mobile Chromium | Test corpus supplied by browser route mocks; not production data |
| Session → guest history | Ten-word flashcard session, article warning/retry, six-pair matching, persistence after reload | Browser localStorage is local/untrusted by design |
| Session → account API contract | Failed-save retry retains one event UUID; no advancement before acknowledgement | Successful account response is mocked in this browser test |
| API → storage transaction | Both base migrations plus P2 migration executed in PGlite; RLS, service-only grants, rate limiting, revision conflict, duplicate event, rollback and daily caps checked | Embedded PostgreSQL; not a running Supabase Auth/Storage stack |
| Guest merge → UI | Successful acknowledgement clears only accepted IDs; deferred merge retains local history | Browser merge response is mocked |
| Server regrading/merge | Server-function tests verify article grading, strictness, eligibility, existing account protection, duplicate handling and optimistic retry | Supabase SDK transport is mocked |
| OAuth/Telegram | Google PKCE handlers and SSR cookies; HMAC/freshness/tamper tests; state nonce plus single-use DB rate bucket; CSRF rejection through real route handlers | No live Google/Telegram login performed: provider credentials are not configured |
| Build | Next production build, strict typecheck and lint | No Lighthouse or PWA pass claimed in P2 |

All vocabulary used in test fixtures is a short excerpt from the supplied PDF. Test fixtures are not imported by production code or written to a persistent Supabase database. No corpus load, review approval or publication was performed. The original 782-versus-741 discrepancy remains unresolved.

## Decisions

- Guest mode is localStorage-based and restricted to lesson 1; unauthenticated RLS also restricts word reads to lesson 1.
- Guest history is merged at the server's current Tashkent day, under the same daily caps. Historical guest timestamps only establish replay order; they do not create past streak/XP claims. Deferred entries remain local for a later retry.
- Existing account-owned word progress wins over stale guest history. Guest-only histories can replay all acknowledged events; UUID deduplication makes retries safe.
- Wrong answers repeat at most twice more in a session; still-wrong words remain due. Leeches in automatic mode receive typing plus one extra successful reinforcement pass (subject to the review budget). Box-5 mastery uses the literal TZ conjunction (box 5 plus at least two consecutive correct answers overall).
- Noun capitalization/missing article feedback can award half credit in the checker, but only full correctness advances SRS or earns the initial +10 XP award.
- Due dates are midnight of the destination Asia/Tashkent calendar day. New-word goal and 100 review attempts are separate budgets; repeated attempts after first encounter count toward the review budget.
- Distractors and matching pairs come from the selected category, or the current lesson in a mixed dashboard session. Missing/ambiguous choices, audio or cloze examples remove the corresponding mode from automatic selection. Explicit modes fall back to typing when unavailable for a particular word.
- Matching introduces each unseen word before the six-pair game. Correct pairs are graded individually and the group advances after all six match.

## Remaining external checks

Configure a local Supabase stack and the provider settings described in README before testing live sign-in, real signed audio URLs, or full authenticated browser→GoTrue→PostgREST→Postgres flow. P3 adds article games/rules; P4 generates audio only after provider comparison. P5 extends stats/settings/badges; P7 adds the full PWA, Lighthouse and deployment acceptance suite.

Final recorded checks: 79 Vitest tests, 12 Playwright mobile Chromium tests, ESLint, strict TypeScript and a Next production build. Browser mocks and live-provider limitations are identified in the table above.
