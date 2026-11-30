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

Canonical lint/typecheck and all 223 unit/DB tests passed. Native lint/typecheck passed, Expo Doctor passed 20/20, Android/iOS JS/Hermes exports completed with the cloud config, server-key scan of native export found 0 matches. An exported JS bundle is not an APK. Actual signed binary and emulator results are recorded below.

The native bundled 710-word snapshot supports local guest study; it is not a live catalog/revocation feed. Ordinary cloud accounts cannot read internal-only words; account sync cannot claim to accept those word answers until the owner grants appropriate trusted internal-test access. Pending/held answers remain in their existing account journal. No public RLS bypass, auto-pilot account grant, user-role promotion or copied local user identity was added. Full native content refresh/revocation and physical-device sync/restart checks remain release work. iOS signing/TestFlight, store accounts, public licensing, reviewed enrichment and audio are not part of this APK stage.

Real cloud integration: a disposable confirmed email account authenticated using the publishable key, the production `/api/mobile/sync` accepted its bearer token and persisted only its own profile and daily goal (HTTP 200). Ordinary-account internal word visibility remained zero. The test account and its own data were removed afterward. This does not verify native UI sign-in, SMTP email delivery, assessment sync or offline replay on a physical phone.

Standalone package is `uz.wortschatz.internal`, version 0.1.0 (Android versionCode 1). Installing the APK does not erase Expo Go data; Expo Go guest storage is a separate sandbox and is not automatically migrated to the standalone app. Do not uninstall or clear an existing installation to resolve signing differences without owner review.


## UI and signed binaries — 2026-11-20

Home now has a source-backed picture recall card. The answer is hidden until revealed; revealing does not award XP or mutate SRS. Study has a dedicated pictured-word collection with 15 distinct existing illustrations, normal preview/assessment and source-preserving word details. The offline catalog remains 710 words. The saved-session label now avoids a misleading remaining-word count while feedback is pending. No lexical content was changed.

Android baseline build 4dc1efaa-092c-4eef-90d3-bda38d7444d3 finished (0.1.0 / versionCode 1). Polished build 2ceffa92-89c4-4c75-8efb-6b1eab391d4e finished (0.1.1 / versionCode 2). Both signatures verified with the same signing certificate; the polished APK contains all 15 picture assets and no server key. On the API 36 emulator, installing with adb install -r preserved an unfinished assessment and restored its feedback after the upgrade. These are emulator results, not physical-device testing.

The native iOS simulator build 29cd8bd0-5a7b-42be-9bb2-9e173af03fa6 also finished. The extracted .app is a universal arm64/x86_64 Mach-O targeting iPhoneSimulator. It cannot be installed on a physical iPhone. The owner explicitly has no Apple Developer membership; signed physical IPA/TestFlight distribution remains blocked. No membership or purchase was initiated. Expo Go LAN preview is available at exp://192.168.1.15:8082 while Metro is running and the phone is on the same Wi-Fi; docs/screenshots/iphone-expo-go-qr.png contains its QR. This preview has not been tested on the owner's iPhone.

Final source checks: canonical lint/typecheck and 223 tests passed; native lint/typecheck passed; all 10 mobile browser flows passed, including picture reveal without assessment writes, pictured collection selection, and saved feedback/resume. The web empty-catalog regression passed. Browser rendering is separate from the actual Android emulator checks and does not establish iOS native runtime behavior.

An additional internal JS-only repack was requested to put the accurate saved-session label into both binaries. First simulator repack failed at build configuration because the archive lacked Git metadata and the worker attempted an interactive git init. The workflow now sets EAS_NO_VCS=1, supported by the installed EAS CLI. Source archives remain private. Repack run: 01a1f97d-59d2-7e4f-99c9-3b16f616b1bd. Both repack jobs subsequently finished successfully; final artifact checks are recorded below.

The corrected iOS simulator repack 51b55d5c-71c1-4d8d-9f7f-da4703d7dbd7 finished successfully after the worker fix. The final local artifact is artifacts/mobile/Wortschatz-iOS-Simulator-0.1.1-final.app; bundle ID/version/platform were checked again. This still targets iPhoneSimulator only.

Final Android repack 91cec47e-fa16-4b0e-993f-982a95a1f16c finished. Artifact: artifacts/mobile/Wortschatz-Sinov-0.1.1-final.apk, SHA-256 c8d305a876f3d2bbe4dbd6ea5299abdf2b15822cc530595839d9d00f6e6e34a7. apksigner verified the same certificate as baseline; 15/15 exact picture hashes were present; comparison against the actual server-secret value found zero matches in the packaged JS bundle. The iOS bundle also matched zero actual server-secret values (the SDK's literal sb_secret_ prefix check is not a credential). adb install -r succeeded; installed package reports 0.1.1/versionCode 2, target SDK 36. No app data was cleared.

Final actual-APK GUI check: Home displayed the new “Saqlangan mashg‘ulotdan davom eting” label. Continue restored the existing 2/5 typing step (“rahmat.”) after the JS-only replacement without clearing storage. Home proof: docs/screenshots/android-apk-final-home.png. The native pictured collection proof is docs/screenshots/android-apk-pictured-collection.png (the preceding signed 0.1.1 binary, before the copy-only replacement). No physical iPhone execution was observed.


## Social auth release — 2026-11-21

Superseding Android artifact: artifacts/mobile/Wortschatz-Sinov-0.1.2.apk (same certificate, versionCode4, installed with -r). iOS simulator: artifacts/mobile/Wortschatz-iOS-Simulator-0.1.2.app (build3). Google was configured in Supabase and verified through real production web login; Telegram has no bot/credentials and remains disabled. Native Google button/browser launch and cancellation passed emulator checks; real native sign-in and matching UUID across devices require owner/device authentication. Full configuration, public deployment SHA, scans and limits are documented in shared-auth.md. Previous APKs are retained as historical builds.
