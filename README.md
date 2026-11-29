# Nemischa — P0 + P1 + P2 + P3

Mobile-first German vocabulary app for Uzbek speakers. This app is isolated from the existing Remotion project in the parent directory. **P0–P3 and the P4 audio pipeline are implemented; P4 voice generation/selection is pending a Google Cloud TTS key.** The owner requested working internal content: the local Supabase now contains 739 PDF candidates, with 393 structurally clean entries available only to local pilot sessions and 346 held for review. Teacher review and public release remain pending. No remote project was changed.

## Run

Requires Node 22.13+ and npm. From this directory:

```sh
npm ci
cp .env.example .env.local
npm run db:start
```

Copy the local **anon** key from `npx supabase status` into `.env.local`; never put the service-role key in a `NEXT_PUBLIC_*` variable. Then:

```sh
npm run db:reset
npm run dev
```

Open http://localhost:3000. `db:reset` is destructive **to the local database**; use it only for this project's development data. The metadata seed runs automatically on reset. To rerun only that seed against a local DB:

```sh
DATABASE_URL=postgresql://postgres:postgres@127.0.0.1:54322/postgres npm run db:seed
```

The landing shell runs without a live DB; valid public configuration is still mandatory. Missing/malformed public configuration fails at Next startup/build. Server-only optional integration keys are validated in instrumentation. Guest browsing does not require Google or Telegram credentials. Account login/review saving requires the server-side settings below. Production build: `npm run build && npm start`.

## Verification

```sh
npm run check
npm run build
```

Vitest runs application migrations unchanged in PGlite (real embedded PostgreSQL), with minimal Supabase Auth/Storage schema stand-ins. Tests cover RLS allow/deny, cross-user reads/writes, role escalation, publication constraints, storage visibility, review transitions, audit immutability, metadata seed idempotency, environment validation and the Tashkent date default. These tests do not substitute for full Supabase Auth/Storage integration testing. Against a running local Supabase: `npm run db:test`. Playwright covers the core learner/article flows at 360px; P7 adds the complete acceptance suite.

## Structure

- `app/`: App Router, Tailwind v4, Uzbek landing shell; no fake learning controls.
- `components/ui/`: shadcn/ui-compatible Button; `components.json` configures future generated components.
- `messages/uz.json`, `i18n/request.ts`: user-facing copy through next-intl keys.
- `lib/env/`: explicit public allowlist and isolated server configuration.
- `lib/supabase/`: session-aware SSR and browser clients using only the anon key.
- `lib/srs/`: pure, tested Leitner transitions, queueing and Tashkent calendar dates.
- `lib/typing/`: pure strict/lenient German answer normalization and grading.
- `lib/learning/`: exercise builders, schema validation, guest replay and trusted review orchestration.
- `lib/articles/`, `components/articles/`: separate article SRS, four games and reviewed database-driven rule cards.
- `supabase/migrations/`: all application schema, policies, triggers and private audio bucket.
- `supabase/seed.sql`: 12 lessons and 14 topics from TZ; **zero vocabulary**.
- `tests/`: executable environment/database security tests.
- Parent repository `.github/workflows/german-vocab.yml`: CI lint/typecheck/tests/build scoped to this app.

## Content and security contract

All section 7 tables exist, with additional `word_proposals` and `audit_log`. LLM suggestions have `*_proposal` columns in a staff-only table and force the word to `needs_review`. Original PDF text/page/row, QC flags and duplicate links are retained on words. Only `published` words are readable by learners. Publication requires a review timestamp, nonempty Uzbek translation without Cyrillic, an article for nouns, and a word-audio reference. Reviewer identity is retained while their account exists. No content is silently corrected.

Vocabulary defaults to `license_status=internal_only`; future vocabulary seed/import scripts must explicitly preserve this. Public-use permission is unresolved. Do not publish the supplied corpus publicly until permission is established. A private audio bucket prevents unreviewed files from becoming publicly enumerable. Audio fields hold storage object paths; P4 will resolve authorized playback URLs. The private bucket has a 1 MiB hard limit; P4 targets approximately 30 KB per generated file.

Roles:

| Role     | Permissions                                                                                                           |
| -------- | --------------------------------------------------------------------------------------------------------------------- |
| learner  | Published content, own profile name/settings, read own SRS/logs, submit answers through validated routes, own reports |
| editor   | Review all content, draft/edit words and proposals, handle reports, upload audio                                      |
| reviewer | Review content, approve words, handle reports, read audit                                                             |
| admin    | Publish, manage metadata/rules/content, read profiles and audit                                                       |

Content edits invalidate previous approval. Reviewers cannot publish; editors cannot approve. Only trusted SQL/service operations can assign roles, provider IDs, XP/statistics and badges. The learner client cannot grant itself XP/badges. P2 implements server-validated review submission and atomic derived daily totals; P5 extends progress and awards. Raw client correctness flags are not accepted. Neither staff nor learners can mutate the audit log. Deleting an Auth account cascades private learning data. Initial admin promotion is a trusted database operation after a real account is created:

```sql
update public.users set role='admin' where id='<verified-auth-user-uuid>';
```

No service key is used by the P0 UI. SQL functions use fixed search paths; privileged trigger functions are not callable as RPCs. Migration changes must be added in new timestamped files. Keep server secrets outside client code and git.

All due timestamps use `timestamptz`; daily stats default to the `Asia/Tashkent` date. P2 SRS and P5 streak logic must use the same boundary. Article colors use a symbol as well as color: blue square, red triangle, green circle. No heavy animation or external fonts.

## Assumptions and phase gates

- Temporary brand: Nemischa. Deployment belongs to P7.
- Keep the existing parent Remotion project intact; the new app lives here.
- P0 seeds metadata only; no article rules until teacher review in P3 and no vocabulary before P1 QC approval.
- P1 uses **pdfplumber word coordinates** for column separation, retains raw content, and outputs CSV and QC report. It does not load the DB before approval.
- TZ section 6 names only 8 example test words, rather than a complete 25-word list. In P4, select the remaining comparison candidates only from the provided PDF and state the selection before generation; provider choice waits for the user's audio comparison.
- TZ section 15 is a quoted coder prompt, not a separate source of instructions; the user's phased request governs execution.

**Current gate:** the owner’s later request to make the words/games work authorizes internal use of the unchanged PDF. It does not constitute teacher verification, public licensing clearance, or voice selection. P4 has started; Google TTS credentials and a listened voice choice are still required. Source files remain at their supplied local paths and are not committed or bundled. Whole-product acceptance criteria (782-entry reconciliation, learner flows, audio, admin and Lighthouse) remain pending subsequent phases.

## P0 verification limits

The supplied PDF contains the `der Tisch (die Tische) — stol` pair used only in disposable database test fixtures. Tests never import vocabulary into a persistent/local Supabase or remote DB. P1 output stays in local staging files; it is never loaded into a database by this pipeline.

Local Supabase was not started during P0 validation, so the pgTAP integration suite is supplied but not yet executed against the full Auth/Storage services. PGlite executes both migrations, grants, triggers and RLS policies. No browser/Lighthouse pass is claimed in P0.

`npm audit --omit=dev` reports no production vulnerabilities. The development dependency tree currently reports seven moderate advisories through the ESLint parser/minimatch chain; `npm audit fix` did not clear them. Recheck upstream patches before CI accepts untrusted input.

## P1: coordinate-based PDF import (offline staging only)

Requires Python 3.10+; tested here on Python 3.10. The pinned dependencies are isolated from the app runtime:

```sh
python3 -m venv .venv
. .venv/bin/activate
python -m pip install -r requirements-import.txt
npm run test:import
npm run import:vocab -- --pdf "/home/asrorbek/Downloads/Telegram Desktop/Blitz_A1.1_Wortschatz_DE-UZ.pdf"
```

To run the private-source conservation and determinism regression as well:

```sh
VOCAB_SOURCE_PDF="/home/asrorbek/Downloads/Telegram Desktop/Blitz_A1.1_Wortschatz_DE-UZ.pdf" npm run test:import
```

CI runs the 14 parser/QC tests without the private PDF and skips only the private-source integration case. Locally all 15 Python tests passed, including the actual PDF integration test. The existing 15 Vitest tests remain separate (`npm run check`).

Outputs under `artifacts/import/` (overridable with `--output`):

| File                | Purpose                                                                                              |
| ------------------- | ---------------------------------------------------------------------------------------------------- |
| `words_import.csv`  | 739 vocabulary candidates, including five duplicates linked to the first structural lemma occurrence |
| `excluded_rows.csv` | Two grammatical article-list rows, not imported as vocabulary                                        |
| `qc_report.md`      | Counts, per-page/per-lesson reconciliation, and the first 50 examples for every QC flag              |
| `source_rows.json`  | All 741 source rows with raw cells and every word's PDF coordinates                                  |
| `summary.json`      | Machine-readable counts and `database_loaded: false`                                                 |

The source PDF claims 782 entries but has **741 physical content rows**, verified against horizontal table geometry: 753 row bands minus 12 lesson headings. Thus the 782-entry acceptance criterion remains unresolved; no missing content is invented. There are 739 vocabulary candidates, 734 first lemma occurrences, and two excluded grammatical rows. The five duplicates are retained for review, never silently merged or discarded. Deduplication is exact after structural metadata removal; case, spelling, article choice and sense are not normalized.

Columns are split using each word's x0 coordinate relative to the Uzbek header x0 (308 pt), not regex on extracted plain text. Horizontal PDF table rules establish physical rows, including empty cells. The importer fails closed if the expected table/header/lesson structure is unavailable; it does not fall back to plain text. File SHA-256 and per-word coordinates permit source tracing. Structural candidates never replace raw cells. POS and missing-article checks are heuristics, including false positives for proper nouns; every row still requires review.

All candidate rows are `needs_review` and `internal_only`; all `*_proposal` fields are empty. No LLM generation or translation is used. P1 intentionally supplies **no database writer**, uses no Supabase credentials, and changes no schema. The review CSV is not a `COPY words` file: future approved loading must map source IDs to UUIDs, route proposal columns to `word_proposals`, and resolve duplicate/sense relationships explicitly.

The staging directory is gitignored to avoid accidentally publishing the licensed corpus. The supplied source PDF is never copied into the repository. Parser tests contain only short source excerpts needed for regression. No public deployment is performed.

## P2: learner core

Routes: `/` (dashboard), `/categories` (lesson/topic tabs), `/study` (adaptive or selected exercise mode), `/login`, `/auth/complete` (guest merge). Study sessions support flashcards, both multiple-choice directions, typing, listening, matching six pairs, letter ordering, and exact-source cloze. Modes require enough distinct choices/pairs and the corresponding published audio/example; no missing content is fabricated. With no approved/published vocabulary the app shows an empty state. If the local Supabase is unavailable, it shows a retry state.

P2 adds migration `202611160003_learner_core.sql`. For a running local stack, apply new migrations with `npx supabase migration up` (CLI v3 defaults to the local database; do not pass `--remote`); use `npm run db:reset` only when you intentionally want to wipe this project's local DB. Neither command loads vocabulary: the seed still contains metadata only. No migration was pushed to a remote database during this work.

### Configure authentication

1. Set `APP_URL` to the exact browser origin, for example `http://localhost:3000`. The scheme, host and port must match, including localhost versus 127.0.0.1. Production must use HTTPS.
2. Add the local/hosted `SUPABASE_SERVICE_ROLE_KEY` to `.env.local` **without** a `NEXT_PUBLIC_` prefix. Only server modules can import the privileged client. It is needed for transactional review commits, rate limits and Telegram account bootstrap.
3. For Google, enable Google in Supabase Auth and configure its client ID/secret there. Configure Google’s authorized redirect URI as the Supabase project's `/auth/v1/callback`, and add `<APP_URL>/auth/callback` to Supabase Auth's redirect allowlist. Then set `AUTH_GOOGLE_ENABLED=true`.
4. Telegram uses Supabase custom OIDC provider `custom:telegram` (issuer `https://oauth.telegram.org`, scopes `openid profile`, PKCE, email optional). Create a bot and OIDC credentials in BotFather, register the Supabase callback, and enable manual identity linking. Add `wortschatz://auth/callback` to the exact redirect allowlist. Set `AUTH_TELEGRAM_ENABLED=true` only after provider configuration. Legacy widget endpoints return 410. See [shared account configuration](docs/shared-auth.md).
5. Restart Next after environment changes. Startup rejects partially enabled provider configuration. Leaving both providers unconfigured preserves guest mode and displays the provider-unavailable state.

Google uses Supabase PKCE code exchange. Telegram uses a server-created account with a non-routable synthetic email and immutable admin-set Telegram metadata, then an internally generated one-time magic-link token exchanged server-side. Existing synthetic email accounts are never adopted on a create conflict. No Telegram hash, bot token or service key is sent to client components. Only the public bot username and a one-time callback URL are returned for the official widget.

Auth endpoints are rate-limited in PostgreSQL and use same-origin validation on POST. The IP key is taken only from Vercel's forwarded header; other local/reverse-proxy environments share a fallback bucket plus a global limit. A production reverse proxy must strip untrusted forwarded headers. Configure access logging to redact Telegram callback query values. Canonical redirects are built from `APP_URL`; callbacks do not accept arbitrary redirect destinations. See [Supabase SSR docs](https://supabase.com/docs/guides/auth/server-side/creating-a-client) and [Telegram Login Widget verification](https://core.telegram.org/widgets/login#checking-authorization).

### Saving and merging progress

Guests can learn only lesson 1 and keep versioned, validated review events in localStorage. Clearing site data clears unmerged guest progress. Each authenticated answer is regraded on the server using the published word and the account's typing setting, then SRS state, review log, initial XP and daily totals are committed atomically. The SQL transaction locks by user, checks an optimistic revision, deduplicates the event UUID and enforces both daily budgets. Direct client writes to word state and review logs are revoked.

After login, `/auth/complete` replays eligible guest events with the same pure functions. Existing account-owned word state takes precedence; guest history never weakens it. New guest-only words can replay successive events. Entries are removed locally only after server acknowledgement; unpublished/deferred entries stay local. Daily caps apply at merge time, so a long history can require later retries. The banner links back to merge while any events remain. Historical guest timestamps order replay but do not mint historical streak/XP records.

The server defaults are 10 new words, lenient spelling, and +10 XP for a fully correct answer. Noun capitalization/missing-article half credit is feedback only; SRS treats it as incomplete. Correct answers move one box; errors return to box 1. New-word introductions precede exercises, including all six unseen words in a matching group. Up to two extra in-session retries are offered after an error. Full gamification, settings controls and detailed progress UI belong to P5.

### P2 tests

```sh
npm run check
npm run build
npx playwright install chromium
npm run test:e2e
```

Public Supabase environment values are still required for the Next build/server. Browser fixtures are only short PDF excerpts intercepted by Playwright; they never enter the persistent DB or production app bundle. To reuse an already-running server or a local browser:

```sh
PLAYWRIGHT_BASE_URL=http://localhost:3001 \
PLAYWRIGHT_CHROMIUM_EXECUTABLE=/opt/google/chrome/chrome npm run test:e2e
```

The Playwright suite covers empty content, a ten-word guest session/reload, missing article feedback and retry, six-pair matching, real cross-origin endpoint rejection, acknowledged save retries, and successful/deferred guest merges. The detailed evidence boundary and decisions are in [docs/p2-verification.md](docs/p2-verification.md). Live OAuth/Telegram and the complete Supabase service integration remain unverified until credentials/services are configured. No PWA/Lighthouse/deployment acceptance is claimed in P2.

## P3: article games and independent SRS

Open `/articles` or choose **Artikllar** in the main navigation. Apply the new local schema first:

```sh
npx supabase migration up
npm run dev
```

The installed Supabase CLI v3 defaults to the local database. These migrations contain **no vocabulary or article-rule content rows**. No remote migration, corpus load, public deployment or rule publication was performed in P3. Until content/QC and teacher review are approved, empty/disabled games and rule cards are expected.

### Games

- **Artikl Sprint:** 60 seconds, +10 XP per correct answer and an additional +10 on every fifth consecutive correct answer. Wrong answers reset the bonus streak and enter the independent article SRS. The timer continues during feedback. The initial due/new deck may cycle while time and daily budgets remain; each acknowledged answer uses the shared Leitner transition. Server timestamps enforce the deadline even if the browser timer is delayed.
- **Qo‘shimcha detektivi:** only nouns that match a published suffix rule, the actual stored article, and no listed exception. It uses up to ten eligible words; it does not guess semantic membership or execute patterns as regex.
- **Uchta savat:** exactly ten distinct eligible nouns, assigned by tapping der/die/das. Dragging is not needed. The game is disabled if the day's due/new plan has fewer than ten nouns, including when the remaining new-article goal is below ten.
- **Rang xotirasi:** the colored article is shown for three seconds, removed from the question DOM, and then the answer buttons become available. It uses up to ten eligible nouns. The server also rejects answers before its question reveal window ends.

Only published singular nouns with a known article participate; plural-only entries do not masquerade as singular grammatical genders. Guest mode still uses lesson 1 only. All modes use the same pure `/lib/srs` transitions and Tashkent day boundary, but store progress in `user_article_state`, leaving `user_word_state` untouched. New-article goal and the 100-repeat budget are independent from the vocabulary budgets. `daily_stats.article_new_words/article_reviews/article_correct` hold these counters; global XP/minutes include article activity. Streak activity includes word or article reviews. Wrong-answer results list the affected source nouns and their correct articles.

### Reviewed rules

All teaching text, examples, exceptions, suffix patterns and articles come from `article_rules`, with `status=published`. No generated rule explanations were inserted. The UI disclaimer, labels and game instructions are i18n keys; lexical/rule content is not embedded in components.

- `examples` and `exceptions` are JSON arrays of strings. Examples must be drawn from the supplied PDF and verified by a teacher.
- Suffix matching strips a leading hyphen from the configured pattern; it also requires the stored noun's article to agree with the rule and respects exceptions written as either a bare lemma or an article-prefixed source string.
- Semantic rules require an explicit `word_article_rules` link maintained by an admin. The app never infers a profession/month/season from spelling alone. Conditions such as “-er **professions**” must be modeled as semantic rules with curated links, not as an unconditional suffix rule; the suffix game intentionally uses only suffix-only rules.
- A reviewed semantic card with `pattern='plural'` is highlighted as the plural reminder. Its explanatory text and article still come from the teacher-reviewed database row. No unreviewed plural rule is manufactured or exposed when that card is absent.
- Editors can draft/edit rules, reviewers can approve, and admins publish. Content edits invalidate approval and publication. The existing audit log also records rule-word link changes. Learners cannot modify rules, sessions or article states directly.

### Saving, retries and guest merge

`article_game_sessions` holds server-owned round order, deadline, reveal time, streak, score and revision. Server handlers regrade the chosen article against the published noun. A service-only transaction stores article SRS, review log, game counters and daily totals atomically, with an optimistic revision and event-UUID deduplication. The shared review-log event key cannot be reused for a different game/mode/word. A failed save retains its event ID for retry; a late unacknowledged sprint answer is not silently scored after the deadline.

Guest article events use a separate, versioned `nemischa.guest.articles.v1` localStorage key. Account sign-in merges word and article histories independently through the existing `/auth/complete` flow; a deferred word merge does not suppress the article merge. Only acknowledged entries are removed. Published lesson-1 nouns are eligible, existing account-owned article state takes precedence, and deferred/unpublished entries remain local. Guest merge regrades answers at server time under the article daily budgets. It transfers the +10 correct-answer base award; unverified historical guest sprint bonuses are not minted again.

P3 also rounds word-exercise timing to integer milliseconds, matching the existing event validator. The reload test now confirms that the dashboard actually restores guest progress, rather than only checking that raw localStorage contains events.

### P3 verification limits

Run `npm run check`, `npm run build`, and `npm run test:e2e`. Detailed evidence is in [docs/p3-verification.md](docs/p3-verification.md). Tests execute the actual migrations in embedded PostgreSQL; browser fixtures substitute only a short source excerpt and reviewed-rule test data. They do not load production content or validate live Google/Telegram/Supabase services. Full authenticated service integration, PWA, Lighthouse and deployment remain later gates.

Next is **P4** only after `continue`: compare available TTS options on the test-word set before choosing a provider, then build offline audio generation/storage/playback. P3 has not selected a TTS provider or generated audio.

## Live local content repair

The original empty screen had a real integration cause: no Supabase stack, placeholder keys and no loaded corpus. The current setup fixes the actual running application, rather than relying on mocked UI tests.

- Local Supabase Auth, Postgres, PostgREST, Storage and gateway are running. Five migrations are applied; the configured app origin is `http://localhost:3001`.
- 739 supplied-PDF candidates are stored with `license_status=internal_only`. The source text is unchanged. Of these, 393 rows without structural QC flags/duplicates/known TZ translation issues are available in the internal pilot; 346 remain `needs_review`.
- Article games see 322 eligible singular nouns (325 published nouns minus plural-only entries). All four start buttons were verified against the real API and database. Ten internal rule cards are quoted from TZ, including the plural reminder; they are not represented as teacher-reviewed content.
- `LOCAL_PILOT_ENABLED=true` enables automatic, isolated local testing sessions. These are real Supabase sessions with server-provisioned `auth_provider=local_pilot`, not public Google accounts or forged frontend users. The bootstrap endpoint is disabled in production and refuses non-loopback app/database URLs. Equivalent localhost/127.0.0.1 origins are accepted only at the configured development port.
- RLS protects `internal_only` content from ordinary anonymous and registered users. Only the protected pilot profile flag or staff role can read it. Learners still receive only `published` rows. An internal pilot banner states that the source has not been teacher-reviewed.
- Published public/cleared content keeps the existing audio publication gate. Only the explicit `owner_requested_internal_pilot` publication basis permits internal text practice before P4 audio exists; no fake audio URLs are inserted.

For a fresh local setup (the running instance is already configured):

```sh
npm run db:start
npm run local:configure
npm run content:prepare
npm run content:load-internal
npm run dev
```

`local:configure` obtains local keys without printing them, preserves unrelated `.env.local` fields, and sets file permissions to 0600. It defaults `APP_URL` to localhost:3001; pass `LOCAL_APP_URL=http://localhost:PORT` if needed. Do not copy local pilot settings into production. The import script refuses remote DB URLs, requires its explicit internal approval flag, uses deterministic source IDs, retains all QC flags, and does not overwrite existing lexical rows. Lesson links are source-derived. Topic assignments still await review.

Live evidence is recorded in `artifacts/import/live-verification.json` (gitignored). It confirms actual word/article state writes through the browser, real Auth cookies, all four enabled games, no page errors and no horizontal overflow at 360px. Only the verification browser's throwaway Auth account was removed after testing; the corpus and running services remain available. The real local pgTAP suite also passes.

## P4: audio comparison and build pipeline (paused by owner)

Audio work was paused at the owner’s request on 2026-11-17 in favor of learner UX and pedagogy. No TTS calls or audio uploads were made during the redesign. The Google Cloud TTS key is still required before audio comparison can be generated. Set it only in `.env.local`:

```dotenv
GOOGLE_CLOUD_TTS_API_KEY=your-private-cloud-tts-key
```

Enable Cloud Text-to-Speech in the key's Google Cloud project. Keep the key server-side; it is sent in an HTTP header to the Google API, never in a client bundle or request URL. The provider uses the installed configuration and [Google's authentication guidance](https://docs.cloud.google.com/text-to-speech/docs/authentication). No Azure/ElevenLabs audio is claimed: the owner selected Google for credential setup.

```sh
npm run audio:prepare
npm run audio:compare
```

The comparison selects exactly 25 words from the provided PDF: the eight TZ examples plus seventeen source words covering umlauts, ß, ch, -ig, sp/st, r and separable verbs. No absent word or sample sentence is invented. The separability delimiter `|` is removed only from `speech_text`; the source lemma remains unchanged. Nouns are spoken with their source article.

The script discovers current `de-DE` voices via the live API. It compares up to three available choices (Standard female, Standard male, Chirp3-HD female; Neural2 fallback), rather than hardcoding retired names. See [Google's voice catalog](https://docs.cloud.google.com/text-to-speech/docs/list-voices-and-types). Results, hashes, oversized-file checks and identical-output checks are written to `artifacts/audio/comparison/`. The dev-only, authenticated `/audio-compare` page lets the owner listen to all 25 words per voice. Without generated files it explicitly shows pending status; it does not fabricate audio.

**Stop at comparison.** After listening, the owner chooses a voice:

```sh
npm run audio:select -- --voice de-DE-CHOSEN-VOICE-ID
npm run audio:generate
```

Generation refuses to run before a completed comparison voice is selected. It uses the provider interface in `lib/audio/tts.ts`/`provider.ts`, allowing another provider adapter to replace Google without changing the player or job pipeline. Build-time generation reads only published words from the supplied source. Existing approved example sentences are voiced when present; missing examples are skipped. There is no learner-request-time TTS.

Generated files are mono 24 kHz MP3 at 32 kbps, identified by source text/voice hashes and cached across reruns. They are uploaded to the private `vocabulary-audio` bucket and object paths saved in the existing word/example URL columns. QC flags word files above the approximate 30 KB target rather than silently removing speech. The generation manifest is updated after each successful upload for resumability.

The player supports normal and 0.75× speed with pitch preservation, honors autoplay preference on new cards, and keeps manual controls when the browser blocks autoplay. The next five word files are fetched in advance, deduplicated and kept in a bounded 12-clip client cache. Word and example playback resolve short-lived signed Storage URLs; no service key or Google key is delivered to the browser. Authenticated audio only becomes available after the real job uploads it.

Current verification: 113 Vitest tests, 22 mobile Playwright tests and 8 pgTAP assertions pass, including normal/slow playback rates, five-file preloading, header-only secret transmission and absence of runtime TTS calls. Actual pronunciation quality and generated sample files remain pending the key and listened voice selection; **P4 is not declared complete**.

Permanent live regression check: `npm run test:live` reads the configured local credentials and runs the full browser→Auth→API→Postgres flow **without route mocks**. It verifies visible source content, all four games, actual word/article state writes, and the 25-word audio comparison manifest. It creates and removes only its own isolated pilot account; it does not delete corpus content or use a remote database.

## Learner UX and pedagogy redesign — 2026-11-17

Run `npm run dev -- --port 3001` and open `http://localhost:3001`. Existing local Supabase services and source corpus are used. No schema or vocabulary content changes are required.

- `/`: one primary study action, source-backed word preview, actual SRS/daily progress, seven Tashkent calendar days, lesson route and article workshop. Desktop sidebar and four-item mobile bottom navigation replace the previous narrow layout.
- `/words`: published-source dictionary with German/Uzbek search, article and lesson filters, progressive 30-row display and expandable original details. No translations or missing example sentences are generated.
- `/categories`: lesson cards with real mastery progress; empty topic assignments are explained rather than presented as usable content.
- `/study`: default five-word guided session, selectable 5/10/20-word sizes within existing daily limits, due words first. Guided mode previews the entire new-word group before retrieval. New cards start with recognition; box 2 uses reverse recognition; box 3+ and repairs use typing. The six-pair matching mode plans at least six words when available. Manual modes remain available.
- A session’s first answer per word is graded/persisted. Later repairs are local, ungraded retrieval: they cannot promote the SRS box, earn extra XP or erase the initial error in the summary. Failed words are moved behind the remaining queue, up to two repairs. Successful repair does not falsely claim long-term mastery. Cross-day SRS intervals and Asia/Tashkent boundaries remain unchanged.
- `/articles`: memory → suffix → baskets → sprint order. Memory has a visible countdown and removes the article before enabling answers. Suffix exercises highlight only the exact source suffix of a matching stored rule. Baskets visually accumulate choices, marking mistakes honestly. Sprint remains an optional speed test; feedback and server-owned timing are preserved. Rules are only existing published/internal rule records.

This design uses retrieval practice and distributed practice as its rationale ([Dunlosky et al., 2013](https://www.psychologicalscience.org/journals/pspi/1529100612453266/)). The five-word default and visual hierarchy are product choices, not a claim of measured learning gains. Learner usability and retention should still be assessed with real users.

Validation passed: `npm run check` (116 unit tests plus lint/typecheck), `npm run test:e2e` (25 mobile tests), `npm run test:live` (one real integration flow), and `npm run build`. The live check uses no API mocks: it searches the actual corpus, completes five guided words, checks their real persisted SRS states and records a real article mistake. It deletes only its own isolated test account. Browser screenshots and viewport checks cover 360px mobile and desktop. Regression tests cover full-group preview before retrieval and no duplicate persisted review on repair.

## Mobile visual learning and supplemental vocabulary — 2026-11-17

The owner explicitly expanded the vocabulary source scope beyond the original PDF. Sixteen additional German–Uzbek noun entries were extracted from Wiktionary revisions, with source genders/plurals and exact Uzbek translations. Entries without a source Uzbek translation were skipped. The dataset, evidence and permanent revision links are in `content/supplemental/wiktionary-de-uz.json`; attribution/license details are in its neighboring `LICENSE.md`.

Migration `202611170006_supplemental_sources.sql` adds source attribution columns and allows a null PDF lesson number for independent sources. Supplemental entries are linked to their own topic collection, rather than assigned a fictitious PDF lesson. The local prototype now has 409 visible internal entries (393 PDF + 16 supplemental); the previous 346 flagged PDF rows remain held. Ordinary users cannot read internal-only content; the pilot notice continues to disclose pending teacher review.

For a fresh local instance, apply migrations and load the original pilot, then run `npm run content:load-supplemental`. This importer is loopback-only, requires the explicit owner-approved internal flag, validates source evidence, retains `internal_only` scope, and does not overwrite existing lexical rows. No LLM translation or example is published.

- `/games`: five practice games with their purpose and instructions, plus the four existing article games. Picture recognition and productive picture recall, four-pair memory, letter ordering and targeted mistake retrieval each train a distinct skill. Games do not write SRS or XP. Hinted answers are distinguished from unaided answers. Completing practice links back to normal spaced retrieval.
- `/words`: All, Pictured and Supplemental collection filters; pictured entries form a visual gallery. Expanded supplemental cards show the source attribution/license and link to their own study collection.
- Fifteen exact noun associations use original generated educational illustrations. Assets are in `public/vocabulary/`, served through `next/image` for responsive size optimization and lazy loading. Source PNGs are retained; mobile clients receive optimized derivatives. All generation prompts, paths, tool choice and visual QC decisions are recorded in `content/visual-assets.json`. One ambiguous water/glass illustration is retained only as a review proposal and is not shown in learning or quizzes.
- Study and active games use a compact mobile header and hide the bottom navigation, while retaining an explicit exit. Buttons remain at least 44px. Picture answers wait until the image has loaded, and closed memory cards contain no hidden word/image content.

See `docs/learning-games.md` for the pedagogical game matrix, expected learning purpose, safeguards and research references. These are design intentions, not measured efficacy claims. Audio remains paused.

Visual-learning validation passed: 120 unit tests, 31 mobile Playwright tests, 8 live pgTAP/RLS assertions, and the real browser→Auth→API→Postgres flow. The live flow learns both PDF and supplemental words, verifies source attribution, and completes a picture game without SRS/XP writes. Responsive checks cover 31 route/viewport states from 320 to 1440px, with no horizontal overflow. Game regressions also assert a single current question image and no browser console errors.

## Structured learning journey — Testmakon reference review

The navigation and visual hierarchy were refined after reviewing [Testmakon](https://testmakon.uz/) on desktop and mobile. See `docs/reference-ui-review.md` for observations and design decisions.

- `/`: due-first recommendation, collection resume, five-word mission, real daily plan and contextual practice links.
- `/lessons/[id]`: source-word preview with hidden meanings, actual learning counts and a clear three-step study flow. Preview has no progress side effects.
- `/progress`: real seen/mastered counts, five-box distribution, today's accuracy, Tashkent review date and small computed milestones.
- Five mobile navigation destinations, with article practice reachable from games. Game filters group activities by learning purpose. Sessions end with a relevant next action.
- Manrope is served locally; its SIL Open Font License is included with the font.

Validation: 126 unit tests, 33 mobile browser tests, one real browser/Auth/API/database flow, lint, strict type checking and production build. Responsive review covers 31 states from 320px to 1440px. Audio is still paused; internal vocabulary review is still pending.

## Wisdom visual foundation

The owner supplied https://wisdomlugati.uz/ as the design source. Public home/search/word/registration screens were inspected on desktop and mobile. `DESIGN_NOTES.md` now records measured tokens, the screen inventory and adaptations for private screens that require login. This supersedes the earlier Testmakon visual direction.

The shared layout uses blue/white panels, locally hosted official Mona Sans with its OFL license, top desktop pill navigation and five mobile destinations. Header shades/active contrast are adjusted for accessibility. No proprietary Wisdom artwork, logo, vocabulary or examples were imported. The generated local noun illustrations and source-verified German corpus remain intact.

Home search submits to `/words?q=...&lang=de|uz`; the dictionary retains the query and exposes direction controls. The goal ring uses actual daily progress. Word cards show the source lemma/article first, then grammatical information, picture and meaning. Run with `npm run dev -- --port 3001` and visit http://localhost:3001.

This milestone changes design/navigation/search presentation. It does not claim completion of SM-2 migration, additional locales, admin or offline support; see `CHANGELOG.md` for remaining milestones. No audio was generated during this design milestone. LCP/offline performance and private Wisdom screen equivalence are not yet certified.

## Ten-word mixed learning milestone

The default session and home/lesson recommendation now plan up to ten words within the actual daily limits; learners may still choose five or twenty. After previewing the whole new group, guided practice alternates German→Uzbek recognition, Uzbek→German recognition and typing. Later SRS boxes retain harder recall, and repairs always use typing. Unsupported multiple-choice questions fall back to typing. The first attempt per word remains the only assessed/persisted attempt in that session.

Manual flashcards support horizontal touch/pen gestures: the first reveals the meaning; subsequent left/right swipes submit unknown/known. Vertical scrolling and the explicit flip/answer buttons remain available. A gesture does not award progress before the answer is revealed.

Mixed-learning validation: lint and strict type checking, 128 unit tests, 37 mobile browser scenarios, the real Auth/API/Postgres integration flow and production build passed. The new regressions cover a ten-item mixed session with exactly ten stored first attempts, preview without progress writes, and touch flashcards with reveal-before-grade behavior.

## Onboarding and supplied topic intake

Open http://localhost:3001/onboarding. A new learner can use Home → Continue → Quick start to open five words, or answer three questions and choose up to three future topic interests. There is no signup wall. Purpose/level are preferences; the UI explains that the current first lesson uses available A1 content. The post-lesson account suggestion preserves existing progress.

Migration `202611170007_onboarding.sql` adds own-user profile RLS and an authenticated atomic RPC that also changes the actual daily goal. Run `npx supabase migration up --local` before starting the updated app. Guest preferences use a validated versioned Zustand store, then transfer when guest history is saved to an account. React Query coalesces concurrent catalog requests; no private cache is shared between server requests. Framer Motion respects reduced motion.

`npm run content:prepare-topics` parses the immutable `content/user-topics/source.txt` and outputs `words.json`, `words_import.csv`, and `qc_report.md`. Its 300 bullets contain 301 entries: the last antonym bullet has two words. All new vocabulary remains `needs_review / internal_only`, with missing or abbreviated fields flagged. The preparation command does not load words into the database. The separate `supabase/seed-owner-topics.sql` seeds thirty metadata categories; it is included in the local seed configuration and `npm run db:seed`. Run `npm run test:topics` for parser invariants.

See CONTENT_GUIDE.md for entry templates, example/enrichment review policy and the publication checklist. See docs/implementation-plan.md for the expanded brief and remaining milestones. The 1,500-word target, multi-example content, dark theme, retention features, admin and PWA are not claimed complete.

Onboarding validation passed: lint, strict types, 134 unit tests, 41 mobile browser scenarios, 14 live pgTAP/RLS assertions, two source-parser tests and two real Auth/API/database flows. Sixteen onboarding step/viewport combinations at 360/390/768/1280px had no horizontal overflow or browser errors, with mobile primary actions inside the viewport. Production build passed. These checks validate this milestone, not the remaining v1 roadmap.

## Owner-approved topic vocabulary and category study

The owner approved adding the supplied list on 2026-11-17. After migration `202611170008_topic_learning.sql`, run `npm run content:load-topics` against the configured local internal pilot. The loader verifies the approved source hash, regenerates intake records, imports all 301 source entries and their ordered links to 30 topics in one transaction, and refuses to overwrite edited lexical content. Re-running it does not add duplicate source IDs. Existing vocabulary and learner progress are retained.

These are published **internal-only source entries**, with `publication_basis=owner_requested_internal_pilot`; they are not teacher-certified or cleared for public release. All unresolved QA flags remain. The intake JSON/CSV retain `needs_review` as their preparation status; `load_report.json` records the separate internal publication decision. No IPA, translation, example or expanded plural was invented. `plural_notation` distinguishes source shorthand from a complete plural answer.

Open http://localhost:3001/categories?view=topic. Source topics are shown first, with A1/A2 filters, Uzbek/German topic search, real learning progress, direct study and word-preview links. There are 19 A1 topics and 11 A2 topics; the antonym topic contains 11 entries. Study pools retain source order and never include another topic's words. The dictionary adds an owner-source collection and topic filter. Standard study records actual SRS progress within existing daily limits. When a category has no currently available assessed queue, it links to `practice=1`: a clearly labeled free practice session that performs no review, XP or SRS writes.

Adding a second source may provide the same pictured noun again. Picture-choice planning now deduplicates both canonical answers and image assets, so a question still has exactly one correct option. The regression suite covers this cross-source case.

Topic-learning validation: 137 unit tests, 46 mobile browser scenarios, 14 actual pgTAP/RLS assertions, two parser tests and three real browser/Auth/API/database flows passed, plus lint, strict types and production build. The real topic flow compares all 301 displayed source entries and category order to the intake file, learns ten words and checks exact persisted word IDs. Responsive checks across 360/390/768/1280px cover topic listing, source collection filtering and lesson detail without overflow or browser errors.

## Study navigation milestone (2026-11-17)

The current UI uses five destinations: Home, Yodlash, Mashq, Lug‘at and Profil. Start at `/study`, then choose `/study/categories`, `/study/lessons` or `/study/articles`. Each collection opens a source-word detail page and starts five new words in one tap. Select several categories/lessons to build one deduplicated session. `/study/review` contains due words; `/study/my-words` contains saved/difficult words. Legacy query-based study links redirect to `/study/session`.

Library filters are collapsed by default and stored in the URL together with search/direction/source selection. Word details open as a keyboard-accessible native dialog; `/words/[id]` also supports direct links. Parent links retain filters, and collection scroll positions are restored. Unfinished session drafts store remaining words, feedback and original event IDs in the browser, scoped to the account and Tashkent day. Hub/Home Continue and page refresh restore the draft without awarding a second review. Completed answers remain in the existing SRS store. Draft continuation is limited to the same browser and day; it is not cross-device session sync.

Migration `202611170009_saved_words.sql` adds private saved words with own-user RLS. Account favorites persist in Postgres; guest favorites stay local and join the existing account merge flow. On an existing local database, apply pending migrations with `npx supabase migration up --local`; do not reset a populated database merely to apply this change. Current development instance runs with `npm run dev -- --port 3001` at http://localhost:3001/study.

Assumption: use actual source lesson/category mappings and retain Leitner scheduling in this milestone. New lesson dialogs/goals, article sub-rule collections, custom decks, additional languages, SM-2/FSRS migration, media generation and retention systems remain listed in `docs/implementation-plan.md`; they are not implied by the new navigation. Audio generation remains paused by the owner.

## Phase 2 reliability and polish

Audit: AUDIT.md; prioritized remaining work: UPGRADE_PLAN.md; tradeoffs: DECISIONS.md. New settings at `/profile/settings` persist daily goal/session size/typing/theme/effects/autoplay/audio speed. Apply migrations 010–011 on an existing local DB with `npx supabase migration up --local`. Source data is unchanged. Offline handling retains the current in-memory screen and clearly requires retry for an unacknowledged account answer; it is not PWA/offline queue support.

Current port: 3001 belongs to another local project. Run `APP_URL=http://localhost:3013 npm run dev -- --port 3013` and open http://localhost:3013. Tests use `PLAYWRIGHT_BASE_URL=http://localhost:3013`. Do not kill other projects to reclaim a port. Build remains `npm run build`.

`npm run test:e2e` now includes axe accessibility and visual comparisons. To intentionally update reviewed visual references: `npm run test:e2e -- tests/e2e/polish-visual.spec.ts --update-snapshots`, inspect results, then rerun without that flag. Root workflow `.github/workflows/wortschatz-quality.yml` runs checks/build/e2e on project changes. Raw local benchmark reports are under artifacts/quality; committed summaries are PERFORMANCE.md, ACCESSIBILITY.md and docs/phase2-performance.json. Optional font regeneration: install fonttools + brotli separately and run scripts/quality/subset-font.py; preserve OFL notices.

Production readiness is not claimed: LCP target, full translations, content completeness, offline/PWA, admin, advanced retention and the unresolved picomatch advisory remain tracked. Audio generation stays paused.

## Native profile and account stage (D)

The Android/iOS prototype now includes a personal plan, minute goals, honest progress, missions/badges and SecureStore-backed native email authentication with explicit guest merge. See [verification and limits](docs/profile-phase-d-verification.md) and [native run instructions](mobile/README.md). Audio provider generation remains paused at the owner’s request.

## Content workbench (E1)

Open `/admin` for the source/review workbench. Local development provides a read-only vocabulary preview; editing needs an existing staff-role account. Proposals, approval and publication are separate audited actions. `npm run content:qc` produces a read-only [QC report](content/review/qc_report.md). See [E1 verification and remaining E2 work](docs/content-phase-e1-verification.md). No existing vocabulary was edited or publicly released; audio generation is paused.

## Admin tools (E2)

CSV preview/private intake: `/admin/import`; source-backed category/rule management: `/admin/resources`; admin-only aggregates: `/admin/stats`. Lesson batch approval is in `/admin` and never publishes. Intake is a separate needs_review/internal_only queue, not an automatic canonical vocabulary loader. [E2 verification and remaining work](docs/admin-phase-e2-verification.md).

### Current learner authentication (2026-11-25)

Google and @authasrorbot six-digit login share Supabase identities across web and native. Link an additional provider from the existing signed-in account; no automatic cross-account merge is performed. Web sessions use HttpOnly cookies; native sessions use SecureStore. Ordinary logout affects the current session. Guest progress merge remains available.

SMTP is not configured: learner email UI/registration is off by default (`AUTH_EMAIL_ENABLED=false`). Keep it off until SMTP, confirmation and recovery are verified. Admin password login still uses `/auth/email` with login intent and retains normal server role checks. No Apple/SMS provider is advertised. See `docs/auth-supported-release.md` for runtime evidence and remaining native test limits.

### D: Speak (local verified; production disabled)

See [Speak verification and run commands](docs/SPEAK_D.md). The new migration was tested locally. Enable only after configuring server-only LiveKit credentials, WSS and a persistent15s cleanup worker. `AI_ENABLED=false`; waitlist persists consent but does not send email/push. `npm run test:speak` needs local Supabase and LiveKit and uses Node24. New native modules require a fresh native binary at stage F.

## E verification

Node 24; Uzbek/Russian/English UI; optional aggregate diagnostics; CI and Sentry integration prepared. See [E details](docs/POLISH_E.md). External monitoring and signed mobile builds remain release work.

## F release

Web production and Android0.1.4 APK are available; iOS0.1.4 is simulator-only. See [release evidence and remaining requirements](docs/RELEASE_F.md).

### Next.js development timing compatibility

Next 16.4.6 bundles a React development timing bug that can pass a negative or nonfinite end timestamp to `Performance.measure` ([upstream issue](https://github.com/react/react/issues/37561)). `postinstall` and `npm run dev` run `scripts/compat/flight-timing.mjs`: it validates and guards only the two errored/aborted timing branches in each of the eight development Flight bundles. Valid timings and production bundles are unchanged. The patch is idempotent and rejects unexpected bundle shapes or a different Next version; review/remove it when upgrading Next to a release with the upstream fix. Regression coverage checks native invalid timing values and the study intro redirect/refresh flow.
