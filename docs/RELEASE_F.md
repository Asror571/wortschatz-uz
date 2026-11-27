# F release — 2026-11-27

Web is READY at https://wortschatz-uz-asror571s-projects.vercel.app. Initial source67d8b4a was followed by the verified drawer hotfix65b23a4, now deployed, merged through PR #1 into main (c3f9f7e). Both private GitHub repositories have passing CI: web run45922712378 and mobile run45922394551. Source and results are recorded in release-f-verification.json.

## Cloud and web verification

Migrations027/028 were applied transactionally to the existing lwikngnabxriabjrcnlv project and recorded in migration history. Eight new tables have RLS; direct anonymous metrics execution and authenticated Speak RPC execution are denied. No words, publication gates, user identities or learner progress were migrated or edited.

Live checks passed for home, study, dictionary, games, profile and login. Both providers are enabled. Google OAuth start targets the expected Supabase project and sets Secure/HttpOnly cookies; forged-origin authentication is rejected. Diagnostics rejects missing consent and accepts a consented aggregate event. This is not a fresh completed Google/Telegram login on 0.1.4. Anonymous vocabulary remains zero under the existing internal-only content license gate. Recent deployment error/fatal log query returned no matching groups; this is a sampled observation, not continuous monitoring.

The first build failed because the prior lockfile omitted optional platform bindings. The lockfile was repaired using the CI npm version and Node was pinned to24.x; subsequent CI and Vercel builds succeeded. Guest copy no longer promises an unavailable lesson.

## Mobile artifacts

Android0.1.4/versionCode6: https://expo.dev/accounts/asror_nazar/projects/wortschatz-internal/builds/1817b96f-c7af-4202-83bf-c2cb50aa9c98
APK signature verified; package uz.wortschatz.internal. Microphone permission is present; camera and overlay permissions are absent. SHA256:0ca9e1239315416148841ed070d3650b08f4cfef5845a8bc4211f96cd186663b.

iOS0.1.4/build1 simulator: https://expo.dev/accounts/asror_nazar/projects/wortschatz-internal/builds/c0237eb3-0b5c-4ab0-a7d8-e71f090fcd04
Info.plist confirms iphonesimulator and microphone-only description. This is not a physical iPhone or TestFlight build. Selected packaged JS/JSON files matched none of the configured server secret values checked. Fresh installed0.1.4 UI/auth/audio was not tested on a physical device.

Local owner artifacts: /home/asrorbek/.codex/artifacts/wortschatz-0.1.4/ (APK and simulator archive). Artifacts are not committed to source. Expo internal-build access remains authenticated.

## Remaining external release requirements

Speak remains disabled pending production WSS and a persistent cleanup worker. No new LiveKit account/payment was created. Sentry integration is prepared but no DSN/external delivery is configured. Physical iPhone/TestFlight needs Apple Developer signing; membership was previously reported unavailable. These acceptance criteria are not claimed complete. Existing0.1.3 auth evidence is historical and is not relabelled0.1.4 evidence.

## Post-release drawer regression

A main-branch rerun exposed an intermittent Escape dismissal failure after saving a word. The dialog now handles Escape directly in React, and dictionary dismissal removes the word URL parameter without an asynchronous history-back race. Search filters stay intact. The final fix passed10 repeated local cases and all15 navigation/locale tests; its GitHub CI passed. On production, two cases passed, one navigation was interrupted by ERR_NETWORK_CHANGED, and the isolated rerun passed. No retry allowance or weaker assertion was introduced. The current deployment is dpl_APrkj6NrEgok5NtxUoAnPXXTHtYG (65b23a4).
