> Historical A1 report. This slice was subsequently promoted with learner email registration disabled by owner decision. Current evidence: `auth-supported-release.md`.

# A1 — Web email auth and server cookie boundary

## Built

- Accessible email login/register form in the existing login frame, show/hide password, password-manager autocomplete, pending/error/confirmation states, Uzbek catalog keys.
- POST /auth/email: exact Origin, bounded streaming JSON, strict Zod inputs, IP and hashed-account rate limits, existing-account replacement rejection. Supabase retains password hashing/identity ownership. Tokens/provider details are never returned to the UI.
- Explicit HttpOnly/Secure-on-HTTPS/SameSite=Lax web cookies in SSR and refresh proxy. Admin login/logout now use server routes; no active UI imports the browser Supabase client.
- No schema changes in this slice. Existing Google/Telegram and native authentication identifiers are preserved. Audio and license gates are unchanged.

## Validation — 2026-11-25

Canonical check: 319 tests in 34 files passed, lint and strict typecheck passed. New tests cover hostile origins, input/body bounds, fixed callback, rate-limiting, account substitution, cookie configuration, credential errors and no token serialization. Real local Supabase integration created a disposable confirmed test account and verified wrong-password rejection, correct login, HttpOnly/SameSite cookies, authenticated catalog UUID and logout. The fixture was removed afterward; no cloud users were created/deleted. Browser showed the localized credential error. At 360px there was no horizontal overflow; measured controls were at least44px high. Screenshot: docs/screenshots/email-auth-360.png.

## Run

From the web root: npm install; configure local .env.local using README; start local Supabase; then `APP_URL=http://localhost:3015 LOCAL_PILOT_ENABLED=false npm run dev -- --port 3015`. Open http://localhost:3015/login and expand Email va parol bilan kirish. npm run check validates the slice. Keep APP_URL exactly the actual origin. HTTPS deployment sets Secure cookies; loopback HTTP does not.

## Boundaries

This is A1, not the completed production upgrade. Registration delegates to Supabase and returns a neutral confirmation instruction. Production SMTP, email-template/cross-device confirmation, password recovery and mobile parity are A2. They must be tested before claiming production email delivery. No Apple/SMS provider was simulated or enabled. Google/Telegram live runtime evidence in telegram-bot-code.md predates this cookie change; re-test before promoting this slice to production. Current production is unchanged while this slice is reviewed.
