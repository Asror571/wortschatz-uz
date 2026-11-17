# Phase 2 decisions

- Preserve the complete existing app baseline in a dedicated commit; only german-vocab files are staged. Parent Remotion changes remain untouched.
- Follow the requested branch name `phase2/polish` even though the usual branch prefix is codex/.
- Existing blue/white Wisdom-derived tokens remain the design source. `/reference` is absent; use documented measurements and available artifacts. No claim of pixel equivalence to private screens.
- No vocabulary corrections, translations, plurals or examples are invented. Existing internal-only restrictions remain. Missing content is a QA gap, not a license to fill it silently.
- Audio generation remains paused by the owner's earlier instruction. Controls may be improved using fixtures, without provider or billing calls.
- Keep Leitner history and transactional idempotency. Introducing offline replay, freezes or a replacement scheduler requires dedicated migrations/tests.
- Baseline performance uses the production public shell, whose corpus is empty by design because content is internal-only. Report its context, not authenticated-learning performance.
- Do not enable email/Telegram reminders, analytics or referral messages without implementing consent and delivery controls.
