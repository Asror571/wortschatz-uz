# Telegram bot-code login

The reference site uses a Telegram bot and six-digit code. Wortschatz implements its own UI and protocol; no reference-site accounts, code, testimonials or private APIs are copied. Google sign-in remains available.

## Account preservation

The existing `custom:telegram` identity identifier is retained. Telegram's official OIDC `sub` is opaque and Supabase does not retain its numeric Telegram ID. Never infer a binding from a username or name. Existing users first enroll through `/login` while signed into their verified account: open **Bot orqali kodli kirishni ulash**, open the private bot from that browser, then enter the bot code. The database binds the proved bot identity to the existing OIDC subject only after both proofs succeed. `telegram_bridge_ready` blocks the provider switch until every old Telegram identity is mapped. Google identities, user UUIDs, learner roles and vocabulary are unchanged.

New users receive a stable numeric Telegram subject. The same Supabase provider ID supports existing Android binaries without adding a second authentication system or storing app sessions in the bot.

## Security

- HTTP-only, Secure, SameSite=Lax browser binding; exact Supabase callback allowlist; S256 PKCE; OIDC state and nonce preserved.
- 256-bit browser/transaction/authorization secrets. Two-minute six-digit code, five attempts, 30-second resend cooldown, four-minute OAuth window (ten minutes for initial enrollment) and 60-second authorization code.
- PostgreSQL row locks make approval and redemption single use. OTP plaintext is never stored or logged. Telegram retries re-send a deterministic HMAC-derived code for the same update.
- Webhook secret validation precedes parsing. Only private, non-bot messages whose sender equals the chat ID are accepted. Group messages and foreign senders are ignored.
- Tables/RPCs are inaccessible to anon/authenticated roles. Server-only service role accesses state. No fake email addresses or password reset links are used.
- ID tokens use RS256, server-only signing keys, configured issuer/audience, five-minute lifetime and original nonce. Only public keys are served by JWKS.
- Login errors return to the login screen rather than silently showing the dashboard.

## Run and activate

1. Run `npm run check` and `npx supabase migration up --local`. All schema changes are in `202611240026_telegram_bot_login.sql`.
2. Generate ignored server-only keys with `node scripts/deploy/generate-bot-code-keys.mjs`. Supply the bot token and **existing** Telegram OIDC client secret through approved server-side credential entry. Never commit or send them through chat.
3. Apply the same migration to cloud, provision server-only environment values on Vercel, and deploy the protected endpoints/UI. Keep the existing official Telegram provider unchanged during enrollment.
4. Configure the bot webhook using `node --env-file=.env.production.local --env-file=.env.telegram-code.local scripts/deploy/configure-bot-code.mjs --webhook`. It refuses an unexpected project, bot or pre-existing foreign webhook, and does not drop pending updates.
5. Enroll existing users using their own signed-in browser and private bot. Read-only preflight: the same command without flags.
6. After enrollment succeeds, use `--enable` to change only the provider endpoints. Existing OIDC credentials are retained, enabling `--rollback` to official Telegram without credential replacement.
7. Verify real web login and Android browser → bot → code → native callback → the original user UUID. An iOS simulator artifact exists; physical iPhone/TestFlight requires the owner's Apple signing setup and remains a separate runtime check.

## Current verification boundary

The migration is applied locally and in cloud with a recorded migration version. The owner enrolled through a real private-bot code. The provider was switched without changing its client credentials. Real web bot-code login reached /auth/complete; the authorization grant was redeemed, the original Google/Telegram user UUID was retained, and account count remained one. Google web login was re-tested successfully on 2026-11-25. Android 0.1.2/versionCode4 real return-to-app verification passed on 2026-11-25: the private bot supplied a real code, Chrome returned through the native callback, and the app showed the original account with Google and Telegram linked. Server verification found one account, the original UUID, and an approved/redeemed transaction. Reopening the app retained the session; signing out returned to the local-progress profile. An intentionally incorrect code was rejected. Evidence: `docs/screenshots/android-bot-login-confirmed.png` and `android-bot-wrong-code.png`. Native Google reached the official accounts.google.com sign-in page for this Supabase project; cancellation returned cleanly to the usable native login. No Google account is signed into the emulator, so final native Google sign-in remains unverified. Physical iPhone remains unverified.

Observed upstream Supabase state expiration rejects a delayed old flow. New OAuth transactions now expire locally after four minutes and the UI shows remaining time, before the upstream state expires. Expired/cooldown/locked bot requests receive a safe explanatory message rather than silence.


Latest checks (2026-11-25): canonical `npm run check` passed lint, strict TypeScript and 307 tests in 32 files. Mobile `npm run lint` and `npm run typecheck` passed. Production remains the already verified deployment of c9739143c8d0208b03c232d8e407c6657e96c1b6; this runtime-verification update does not change code or require a redeploy.
