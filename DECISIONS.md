# Phase 2 decisions

- Preserve the complete existing app baseline in a dedicated commit; only german-vocab files are staged. Parent Remotion changes remain untouched.
- Follow the requested branch name `phase2/polish` even though the usual branch prefix is codex/.
- Existing blue/white Wisdom-derived tokens remain the design source. `/reference` is absent; use documented measurements and available artifacts. No claim of pixel equivalence to private screens.
- No vocabulary corrections, translations, plurals or examples are invented. Existing internal-only restrictions remain. Missing content is a QA gap, not a license to fill it silently.
- Audio generation remains paused by the owner's earlier instruction. Controls may be improved using fixtures, without provider or billing calls.
- Keep Leitner history and transactional idempotency. Introducing offline replay, freezes or a replacement scheduler requires dedicated migrations/tests.
- Baseline performance uses the production public shell, whose corpus is empty by design because content is internal-only. Report its context, not authenticated-learning performance.
- Do not enable email/Telegram reminders, analytics or referral messages without implementing consent and delivery controls.

- Long word lists use accessible 40-item pagination, rather than a new virtualization dependency. Search/sort operates over the full visible source pool; more-items state is in the URL.
- Effects use a central token module/CSS timing and respect both OS reduced-motion and a user off switch. No surprise sounds or notifications are enabled.
- Full Russian/English UI packs, custom decks, data export/delete and offline/PWA are still open. Settings must not expose non-working controls or pretend translation coverage.
- No private API response is persisted in service-worker caches. Transient failures retain only the current validated in-memory catalog; account answers still require an acknowledged server save.
- Port 3001 became occupied by the separate instagram-ai-agent project while work was paused. Do not stop it. Current Wortschatz dev URL is localhost:3013, started with APP_URL=http://localhost:3013; 3003 was occupied too.
- Production font subsetting respects upstream OFL Reserved Font Name: the modified family is WortSans; source Mona Sans and its license stay intact.
