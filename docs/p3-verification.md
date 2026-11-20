# P3 verification record

Story: a learner opens `/articles`, selects a game, recalls the source noun's article, and saves a separate Leitner state; teachers' published rules support feedback without adding generated vocabulary.

## Boundaries

| Boundary | Evidence | Limit |
| --- | --- | --- |
| UI → guest state | Mobile Playwright Sprint expiration/bonus, wrong-word list and separate article history | Browser catalog is replaced with short PDF excerpts |
| Memory UI | Preview article visible, answer buttons disabled, article removed before input opens | Browser timing; exact boundary also checked in pure and SQL tests |
| Baskets/suffix UI | Ten distinct nouns, one answer each; suffix hint and published rule in wrong-answer feedback | Authenticated API response is mocked |
| Answer → server grading | Server-function tests use the published article, game streak, suffix eligibility and prior account state | Supabase transport is mocked |
| Server → PostgreSQL | All four migrations run unchanged in PGlite; owner isolation, service-only grants, exact 60-second expiry, early memory rejection, duplicate events, transactional rollback and word/article SRS separation tested | Embedded PostgreSQL with minimal Auth/Storage schemas |
| Rule workflow | Editor/reviewer/admin permissions, approval invalidation and published-only reads tested in SQL | No teacher has approved live rule content |
| Guest → account | Successful and deferred article merges through the same auth completion UI; raw histories retained until acknowledgement | Merge transport is mocked; no live provider login |
| Existing learner flow | Full P2 suite rerun; reload confirms the daily goal count is restored from validated history | Short source fixture; no production corpus loaded |

## Decisions and safeguards

- Sprint lasts 60 seconds unless its daily budget is exhausted or published content becomes unavailable. The server's deadline is authoritative; backgrounding a tab cannot extend it. The initial eligible deck can cycle during the round. Each correct answer follows the literal shared SRS transition.
- The unspecified five-answer bonus is +10 XP, on each consecutive block of five. Incorrect answers reset that bonus streak.
- Memory reveals for three seconds in the UI. Server sessions reject answers earlier than the stored reveal window. Slow feedback/network paths do not shorten the next client preview.
- Baskets requires ten distinct eligible nouns; suffix/memory use up to ten. Insufficient content disables the corresponding start button.
- Article practice has separate new/review counters and its own SRS table. It never updates vocabulary boxes. XP/minutes aggregate into daily totals; activity includes either practice stream.
- Semantics are explicit admin-reviewed word/rule links. Suffixes require both the suffix and the actual article to match, with exceptions excluded. No pattern is executed as regex.
- Rules are read only when published. No word/rule data was seeded in P3; the corpus QC and teacher review gates remain in force. Examples/exceptions retain source strings.
- Guest article history is separate from vocabulary history. Merge acknowledges events independently, preserves existing account-owned state, transfers the base correct-answer XP, and does not recreate historical guest sprint bonuses.
- Unacknowledged answers never silently advance the UI or earn XP. Once an unacknowledged sprint answer is past the server deadline, it is not claimed as saved. Full offline queueing belongs to P7.

No real Supabase project was modified, and no source vocabulary, rules, TTS audio or public deployment was created. Live OAuth/Storage integration and the complete PWA/Lighthouse acceptance criteria remain unverified. The P1 782-versus-741 discrepancy is still unresolved.

Recorded validation: 101 Vitest tests and 21 mobile Playwright tests passed, together with ESLint, strict TypeScript and the production Next build. Timer tests use accelerated browser clocks for the 60-second Sprint; memory also runs a real three-second UI wait. These are automated behavior checks, not a claim of live-provider or human pilot acceptance.
