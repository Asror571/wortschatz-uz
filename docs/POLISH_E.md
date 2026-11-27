# E — cleanup, localization and verification

## Delivered

- Persisted Uzbek, Russian and English UI selection on web and native. Uzbek remains the default; vocabulary, translations, examples, review status and license gates are unchanged.
- Catalog parity checks validate keys, placeholders and nonempty labels. The build-only translation helper reads UI catalogs only; automatic drafts received targeted manual corrections, not a full professional linguistic review.
- Optional diagnostics defaults off. Analytics stores only day (Asia/Tashkent), allowed event, platform, locale and count. Migration 028 is applied locally only, with service-only writes and RLS.
- Sentry integrations are prepared. No DSN or external monitoring account is configured, so delivery to Sentry is not verified. Payload reconstruction drops messages, identifiers, requests, answers and breadcrumbs. Native integration captures JavaScript errors only; native crash collection is disabled.
- Node 24, lockfiles, formatting hooks and least-privilege web/native CI workflows are configured. GitHub CI has not run because this phase does not push.
- Fixed legacy auth cross-origin rejection, game purpose filtering, dark result contrast and duplicate daily goal ring. Reviewed and updated eight visual baselines.

## Run

Use Node 24 and `npm ci`. Web: `npm run check`, `npm run build`, `npm run dev`. Native: `npm run lint`, `npm run typecheck`, `npx expo export --platform all`.
For browser tests use `PLAYWRIGHT_CHROMIUM_EXECUTABLE=/usr/bin/google-chrome PLAYWRIGHT_BASE_URL=http://127.0.0.1:3015 npm run test:e2e` with the local server running on that port. Optional native preview tests require NATIVE_CATALOG_PATH.
Web formatting is incremental: `npm run format:check`; hooks run lint-staged. Never bulk-stage the mixed parent workspace.

## Release boundary

No push, production migration, deploy or signed Android/iOS build in E. F requires approval. Live Speak still needs production WSS and a persistent cleanup worker before enabling its flag. Apple signing/TestFlight requires the developer membership previously reported unavailable. A JavaScript export is not proof of physical-device auth/audio or a signed app.

Final local test results are recorded in polish-e-verification.json.
