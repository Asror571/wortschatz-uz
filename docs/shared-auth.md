# Shared web and mobile account

Supabase project `lwikngnabxriabjrcnlv` is the single identity authority. Web uses Supabase SSR cookies; the app uses Supabase sessions in SecureStore. Both use the same `auth.users.id` and existing user-owned RLS/data. Separate sessions on separate devices are expected; session tokens are never copied between devices.

## Implemented

- Web: `POST /auth/social/google` and `/auth/social/telegram`, same-origin enforcement, strict `intent: login | link`, rate limiting, Supabase PKCE callback. Link requires a verified existing session; callback must retain that user ID.
- Native: system auth browser, PKCE exchange, exact `wortschatz://auth/callback`, persistent 10-minute pending flow, cancellation handling and deduplicated warm/cold callbacks. Token-bearing URLs and unexpected callback parameters are rejected. Expo Go is explicitly unsupported for OAuth callback; use a rebuilt standalone/development app.
- Google identity: `google`. Telegram identity: `custom:telegram` with Supabase OIDC. Same provider identity on either client resolves to the same user. To use both methods, sign into the existing account and select **Google hisobini ulash** or **Telegram hisobini ulash**, then authenticate with the second provider. Telegram does not supply email; name/username/phone are never used to guess an account match. Already-separate accounts are not silently merged or deleted.
- Old widget start/callback routes return 410. A read-only cloud check found zero legacy `auth_provider=telegram` profiles, so no legacy accounts were migrated or stranded in this cloud project. Do not use this as a migration procedure for another deployment with old Telegram users.
- Provider status endpoint contains only two booleans, no credentials. Buttons remain unavailable until server configuration enables them. A network failure has a separate message.

## Required provider settings (not yet applied)

Supabase allowlist must contain exactly:

- `https://wortschatz-uz-asror571s-projects.vercel.app/auth/callback`
- `wortschatz://auth/callback`

Enable **manual identity linking**. Local `supabase/config.toml` has the corresponding local web/native entries; local auth must reload configuration before OAuth testing. No application schema changes are needed, so there is no new SQL migration.

Google: create a dedicated web OAuth client for Wortschatz in the owner's Full-stuck project. Authorized redirect URI: `https://lwikngnabxriabjrcnlv.supabase.co/auth/v1/callback`. Put client ID/secret in Supabase's Google provider settings. Only basic sign-in scopes (`openid`, email, profile) are needed. No Gmail/Drive scopes. Existing Google consent branding, publishing/test-user restrictions must be checked before declaring it available to all users. Set Vercel `AUTH_GOOGLE_ENABLED=true` only after successful setup.

Telegram: owner needs a bot in BotFather. Register the same Supabase callback in Telegram's OpenID Connect Login settings and obtain the OIDC client ID/secret (a bot token is not an OIDC client secret). In Supabase, create OIDC provider `custom:telegram`, issuer `https://oauth.telegram.org`, scopes `openid profile`, PKCE enabled, `email_optional=true`, nonce checks enabled. Do not request phone or bot messaging permission. `scripts/deploy/configure-telegram.mjs` provides a target-guarded read-only plan and explicit `--apply` creation; it refuses to replace an existing provider. Supply `TELEGRAM_OIDC_CLIENT_ID` and `TELEGRAM_OIDC_CLIENT_SECRET` only via an ignored server environment. Set `AUTH_TELEGRAM_ENABLED=true` after configuration.

Client secrets belong only in Supabase Auth/provider settings or ignored server setup inputs. Never put them in `NEXT_PUBLIC_*`, `EXPO_PUBLIC_*`, EAS app config, source control, logs or chat.

## Delivery and verification status

Current source has both clients' flows and tests. Production site and the previously delivered APK are **not** claimed to contain these changes until a new release is built/deployed. New native dependency `expo-web-browser` requires a fresh native build; JS-only repacking the previous APK is insufficient.

Real Google/Telegram OAuth is blocked on provider credentials and the missing Telegram bot. Tests with mocked providers establish routing/security behavior, not successful authentication with an actual Google/Telegram account. Verify same `auth.users.id` on web and native after real provider login, link the second provider from that account, restart the native app, and confirm both methods return to the same account. Do not mark this step complete from mock tests alone.

Account identity does not change content licensing. Internal-only word visibility/sync gates remain in force. Existing guest import remains explicit in the app; cloud profile and learning data continue to use the existing sync routes.

References: [Supabase identity linking](https://supabase.com/docs/guides/auth/auth-identity-linking), [custom OIDC providers](https://supabase.com/docs/guides/auth/custom-oauth-providers), [Telegram Login](https://core.telegram.org/bots/telegram-login), [Expo SDK 58 WebBrowser](https://docs.expo.dev/versions/v58.0.0/sdk/webbrowser/).


Verification on 2026-11-21: canonical 255 unit/DB/runtime tests passed (including 9 native auth controller cases), mobile browser flows 12/12, native lint/typecheck passed. Isolated web lint/typecheck, 224 tests plus 1 explicit local-artifact skip, and production build passed. Both Android/iOS Hermes exports succeeded; these are JS exports, not rebuilt native binaries. One additional startup-validation test was added afterward and checked separately. Provider provisioning dry-run confirmed Telegram is absent and credentials are missing; no provider was created.
