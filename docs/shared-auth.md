# Shared web and mobile account

Supabase project `lwikngnabxriabjrcnlv` is the single identity authority. Web uses Supabase SSR cookies; the app uses Supabase sessions in SecureStore. Both use the same `auth.users.id` and existing user-owned RLS/data. Separate sessions on separate devices are expected; session tokens are never copied between devices.

## Implemented

- Web: `POST /auth/social/google` and `/auth/social/telegram`, same-origin enforcement, strict `intent: login | link`, rate limiting, Supabase PKCE callback. Link requires a verified existing session; callback must retain that user ID.
- Native: system auth browser, PKCE exchange, exact `wortschatz://auth/callback`, persistent 10-minute pending flow, cancellation handling and deduplicated warm/cold callbacks. Token-bearing URLs and unexpected callback parameters are rejected. Expo Go is explicitly unsupported for OAuth callback; use a rebuilt standalone/development app.
- Google identity: `google`. Telegram identity: `custom:telegram` with Supabase OIDC. Same provider identity on either client resolves to the same user. To use both methods, sign into the existing account and select **Google hisobini ulash** or **Telegram hisobini ulash**, then authenticate with the second provider. Telegram does not supply email; name/username/phone are never used to guess an account match. Already-separate accounts are not silently merged or deleted.
- Old widget start/callback routes return 410. A read-only cloud check found zero legacy `auth_provider=telegram` profiles, so no legacy accounts were migrated or stranded in this cloud project. Do not use this as a migration procedure for another deployment with old Telegram users.
- Provider status endpoint contains only two booleans, no credentials. Buttons remain unavailable until server configuration enables them. A network failure has a separate message.

## Provider settings

Supabase allowlist must contain exactly:

- `https://wortschatz-uz-asror571s-projects.vercel.app/auth/callback`
- `wortschatz://auth/callback`

Enable **manual identity linking**. Local `supabase/config.toml` has the corresponding local web/native entries; local auth must reload configuration before OAuth testing. No application schema changes are needed, so there is no new SQL migration.

Google: create a dedicated web OAuth client for Wortschatz in the owner's Full-stuck project. Authorized redirect URI: `https://lwikngnabxriabjrcnlv.supabase.co/auth/v1/callback`. Put client ID/secret in Supabase's Google provider settings. Only basic sign-in scopes (`openid`, email, profile) are needed. No Gmail/Drive scopes. Existing Google consent branding, publishing/test-user restrictions must be checked before declaring it available to all users. Set Vercel `AUTH_GOOGLE_ENABLED=true` only after successful setup.

Telegram: owner needs a bot in BotFather. Register the same Supabase callback in Telegram's OpenID Connect Login settings and obtain the OIDC client ID/secret (a bot token is not an OIDC client secret). In Supabase, create OIDC provider `custom:telegram`, issuer `https://oauth.telegram.org`, scopes `openid profile`, PKCE enabled, `email_optional=true`, nonce checks enabled. Do not request phone or bot messaging permission. `scripts/deploy/configure-telegram.mjs` provides a target-guarded read-only plan and explicit `--apply` creation; it refuses to replace an existing provider. Supply `TELEGRAM_OIDC_CLIENT_ID` and `TELEGRAM_OIDC_CLIENT_SECRET` only via an ignored server environment. Set `AUTH_TELEGRAM_ENABLED=true` after configuration.

Client secrets belong only in Supabase Auth/provider settings or ignored server setup inputs. Never put them in `NEXT_PUBLIC_*`, `EXPO_PUBLIC_*`, EAS app config, source control, logs or chat.

## Delivery and verification status

Production web now contains the shared auth flows. The previous 0.1.1 APK does not. New native dependency `expo-web-browser` requires a fresh native build; Android 0.1.2 and iOS simulator builds are in progress. JS-only repacking the previous APK is insufficient.

Real Google web OAuth completed successfully after separate owner approvals for client creation/secret storage and Google profile consent. Supabase has exactly one matching learner account with one Google identity. Telegram remains blocked on a missing BotFather bot/OIDC credentials. Native OAuth login is not yet verified with a real Google account. Tests with mocked providers establish routing/security behavior, not successful native or Telegram authentication. Verify same `auth.users.id` on web and native after real provider login, link the second provider from that account, restart the native app, and confirm both methods return to the same account. Do not mark this step complete from mock tests alone.

Account identity does not change content licensing. Internal-only word visibility/sync gates remain in force. Existing guest import remains explicit in the app; cloud profile and learning data continue to use the existing sync routes.

References: [Supabase identity linking](https://supabase.com/docs/guides/auth/auth-identity-linking), [custom OIDC providers](https://supabase.com/docs/guides/auth/custom-oauth-providers), [Telegram Login](https://core.telegram.org/bots/telegram-login), [Expo SDK 58 WebBrowser](https://docs.expo.dev/versions/v58.0.0/sdk/webbrowser/).


Verification on 2026-11-21: canonical 255 unit/DB/runtime tests passed (including 9 native auth controller cases), mobile browser flows 12/12, native lint/typecheck passed. Isolated web lint/typecheck, 224 tests plus 1 explicit local-artifact skip, and production build passed. Both Android/iOS Hermes exports succeeded; these are JS exports, not rebuilt native binaries. One additional startup-validation test was added afterward and checked separately. Provider provisioning dry-run confirmed Telegram is absent and credentials are missing; no provider was created.


## Google production activation — 2026-11-21

The owner approved a dedicated Google web OAuth client in Full-stuck (full-stuck-474511) and transfer of its secret only to Supabase Google provider settings. Public client ID: 253749125201-90082n0flv93pue43og786uj4631h0u5.apps.googleusercontent.com. Secret was entered in Supabase's provider UI; it was not written to source, chat, client config or a local env file. Provider save was confirmed. Manual identity linking was enabled and the exact native callback was added alongside the existing web callback. Nonce checks and email requirements remain enabled; anonymous sign-in remains disabled.

Vercel production now has AUTH_GOOGLE_ENABLED=true and AUTH_TELEGRAM_ENABLED=false. Current ready deployment dpl_DE8bBm5PA6EFp2zuPw2aSW23E4Wh uses commit 4f010ca6cc43618734d750c823d2d0ad7eff9b00. Live /api/auth/providers returns google=true, telegram=false. Google start returned 200 with s256 PKCE, cross-origin start 403, unauthenticated link 401, admin API 403, anonymous catalog zero words. No role/content licensing bypass was introduced.

The owner approved the actual Google email/name/profile sharing prompt. Browser login returned to /auth/complete, and /login retained the signed-in account across full reloads. The connected provider is shown as a disabled “Google ulangan” button. Screenshot: docs/screenshots/google-auth-connected.png. Google project's Audience remains Testing; publishing for all accounts and branding were not changed. No claim is made that all Google accounts are eligible, or that native login already reached the same UUID.

Final source verification: 256 canonical tests passed; isolated web 225 passed plus 1 explicit local-artifact skip; web/native lint and typecheck passed; updated production builds passed; 12 mobile browser flows passed; Expo Doctor 20/20. EAS Android ecfea255-5483-408a-b092-216623d39064 (0.1.2/versionCode4) and iOS simulator 3724db0a-b060-48db-9d9e-7e6a304453fc (0.1.2/build3) were requested from isolated native commit b1b5866. Outcomes will be appended after download/install checks.


## Native artifacts — 2026-11-21

Both native builds finished. Android: artifacts/mobile/Wortschatz-Sinov-0.1.2.apk, SHA-256 0b3fae54442511b1234a1ca5280368c045a5b6883a2af22cf54e41320910fcd1. Its signing certificate matched the installed 0.1.1 binary, all 15 picture hashes were present, and scans found zero actual server-secret values or Google client-secret patterns in the packaged JS. adb install -r succeeded without data clearing; installed 0.1.2/versionCode4 was verified. The existing saved-session CTA was still visible. Native login showed an enabled Google button and disabled Telegram; Google launched the Chrome auth browser. Chrome first-run onboarding appeared, so no Chrome terms or device Google credentials were entered. Back cancelled cleanly to the app, with the Google button usable again and no error. A real native Google session and cross-client UUID comparison remain unverified and need the owner's Google sign-in on their device. Browser-launch/cancellation is not an end-to-end native login claim.

Screenshots: docs/screenshots/android-012-google-login.png and android-google-browser-first-run.png. iOS simulator artifact: artifacts/mobile/Wortschatz-iOS-Simulator-0.1.2.app. Info.plist verified version0.1.2, bundleuz.wortschatz.internal, iPhoneSimulator only. Its packaged JS matched zero actual server-secret values and zero Google client-secret patterns. This is not a physical-device IPA or TestFlight release; the owner has no Apple Developer membership. No iPhone runtime check was possible on Ubuntu.
