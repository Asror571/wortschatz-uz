# Android internal cloud build — 2026-11-20

The owner authorized a first Android APK, followed later by iPhone. Audio generation remains paused. This is internal development distribution, not a public/store release.

## Cloud data and configuration

`scripts/deploy/migrate-internal.mjs` is an explicit append-only migration to the exact Wortschatz cloud project. Default mode is read-only; `--apply` inserts only missing source IDs. It exports only content/metadata, refuses mismatched remote words/rules, never overwrites lexical values and never exports accounts/progress. Existing category UUIDs are resolved by slug; word IDs stay unchanged so the native snapshot and server grading use the same words. A failed partial insertion can be resumed; remote source mismatches block rather than being silently overwritten.

Applied to Supabase lwikngnabxriabjrcnlv: 1056 words (710 published internal, 346 needs_review), 57 categories, 10 internal article rules and source memberships. All words retain internal_only. Lexical conservation and a second read-only preflight passed. Source snapshot SHA-256: 8c482173ef507988bc4a9011e861aa0e896aad16b8536e0b1f80b894e07c81ef. Anonymous word visibility remains zero. No source text was invented/fixed and no public publication or licensing clearance was performed. Canonical local data remains in place.

Native config now uses the production Vercel HTTPS origin and cloud Supabase publishable key; server keys are absent. The previous emulator environment is preserved in private `/home/asrorbek/.codex/backups/wortschatz-mobile-before-cloud.env` outside the app source tree. Metro 8082 was restarted for the new config; web 3013 and viewer 8094 were preserved. Both old and new environment files are mode 0600; neither is included in the build upload.

## Internal native build

Expo owner asror_nazar; project wortschatz-internal, ID c14a1af9-b9b3-45d5-9971-6f788978d4e6. Source build checkout is isolated at /home/asrorbek/.codex/deployments/wortschatz-mobile so other projects and server environments are not uploaded. Generated shared pure modules are included. Private source vocabulary is included only for this owner-authorized internal APK. The isolated package omits the parent-dependent prestart hook; canonical sync-shared remains the source workflow.

EAS internal profile uses an APK, preview environment and public HTTPS config. Signing keystore is managed remotely by Expo. Unauthenticated internal build page access was explicitly turned off in Expo settings and the private state observed before building. Build request: 4dc1efaa-092c-4eef-90d3-bda38d7444d3. Track at https://expo.dev/accounts/asror_nazar/projects/wortschatz-internal/builds/4dc1efaa-092c-4eef-90d3-bda38d7444d3.

## Verification and limits

Canonical lint/typecheck and all 223 unit/DB tests passed. Native lint/typecheck passed, Expo Doctor passed 20/20, Android/iOS JS/Hermes exports completed with the cloud config, server-key scan of native export found 0 matches. An exported JS bundle is not an APK. This report will be updated with actual binary/build/device results when the queued build completes.

The native bundled 710-word snapshot supports local guest study; it is not a live catalog/revocation feed. Ordinary cloud accounts cannot read internal-only words; account sync cannot claim to accept those word answers until the owner grants appropriate trusted internal-test access. Pending/held answers remain in their existing account journal. No public RLS bypass, auto-pilot account grant, user-role promotion or copied local user identity was added. Full native content refresh/revocation and physical-device sync/restart checks remain release work. iOS signing/TestFlight, store accounts, public licensing, reviewed enrichment and audio are not part of this APK stage.

Real cloud integration: a disposable confirmed email account authenticated using the publishable key, the production `/api/mobile/sync` accepted its bearer token and persisted only its own profile and daily goal (HTTP 200). Ordinary-account internal word visibility remained zero. The test account and its own data were removed afterward. This does not verify native UI sign-in, SMTP email delivery, assessment sync or offline replay on a physical phone.

Standalone package is `uz.wortschatz.internal`, version 0.1.0 (Android versionCode 1). Installing the APK does not erase Expo Go data; Expo Go guest storage is a separate sandbox and is not automatically migrated to the standalone app. Do not uninstall or clear an existing installation to resolve signing differences without owner review.
