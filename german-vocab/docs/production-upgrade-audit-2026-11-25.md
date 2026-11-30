# Production upgrade audit — 2026-11-25

Scope: existing Next.js application, Expo application, shared schemas/SRS, auth routes, REST endpoints, migrations/RLS, environment validation, deployment and runtime evidence. This is a repository/flow audit, not a penetration-test certification. Latest baseline: 307 tests / 32 files, web lint/typecheck and mobile lint/typecheck passed. Web Google + bot-code and Android bot-code were tested with the original account; one account retained. Native Google reaches the official login; final credentials were not entered. Physical iPhone is unverified.

## Architecture and preservation decisions

Next.js 16.4.6 App Router, strict TypeScript, React19, Tailwind4, next-intl4, Supabase Auth/Postgres/Storage/RLS, Vitest/Playwright; Expo58/ReactNative0.88/ExpoRouter for mobile. Web uses REST endpoints and Zustand/local guest queues; mobile uses AsyncStorage for progress and chunked SecureStore for auth. Shared source is copied through the existing sync script. Keep this stack and the existing user UUIDs/provider identifiers. Do not move folders merely to match a monorepo example; shared packaging can be improved without rewriting working auth.

## Verified strengths

- Google and Telegram bot code reuse Supabase identities; deliberate account linking and guest merge are present.
- Bot bridge validates private sender/chat, bound browser, nonce, S256, one-use grant, attempt/cooldown/expiry limits. Service-only tables/RPCs are RLS protected.
- Routes independently verify users/roles; mutations generally check Origin, Zod and PostgreSQL rate limits. Admin workflows and content-license gates exist.
- Pure Leitner and versioned SM-2 preserve legacy schedules, use Tashkent day boundaries, and have unit tests. Offline native event queues and authenticated sync exist.
- Learner content remains published-only and license gated. Do not clear licensing or fabricate examples/translations/images to fill missing content.
- Native sessions use SecureStore, refresh follows AppState, and logout works. Native bot return and same UUID were observed.

## Gaps / risks, ordered

| Priority | Finding / evidence | Planned action |
|---|---|---|
| P0 | Web has only social/guest UI; native has basic email login/register. No recovery/update-password routes. | Add validated, bounded, rate-limited server email flow and accessible UX, then shared mobile recovery. |
| P0 | Web SSR cookie options rely on defaults; admin workbench still directly uses browser Supabase auth. Current contract does not guarantee HttpOnly sessions. | Move remaining admin auth to server endpoints; explicit HttpOnly/Secure/SameSite cookies and regression tests. |
| P0 | Cloud ordinary learner has no public-cleared corpus; internal-only data is correctly hidden. | Preserve gate; content review/licensing is a separate release prerequisite. |
| P1 | No Apple/SMS auth, SMS provider adapter, device session UI, account-deletion flow, suspicious-attempt challenge or custom security audit UI. | Implement incrementally with real provider configuration; never show fake success for missing providers. Deletion must require explicit user confirmation and recent authentication. |
| P1 | next.config has no explicit security headers; native PKCE logs a plain fallback because Hermes lacks WebCrypto. | Add compatible headers; native crypto/flow binding hardening before next signed build. |
| P1 | Only messages/uz.json and fixed uz request config exist. | Add complete ru/en catalogs and locale persistence; do not claim translated content where only UI is translated. |
| P1 | No notification/biometric/SQLite modules or push device registration currently present. | Add SDK58 modules after auth foundation; user-controlled opt-in, real delivery tests and local DB migration. |
| P1 | No Apple signing membership/runtime; native Google final authentication unverified. | Preserve simulator artifact; physical signing/testing remains an external release dependency. |
| P2 | Auth is visually inconsistent between modern web and older native form. Native password cannot be revealed and errors are generic. | Shared UX/copy, real-time validation, autofill, clear loading, recovery and consistent provider order. |
| P2 | PWA manifest/service worker, production SEO, Sentry/PostHog and store legal/release surfaces need implementation/verification. | Add after core flows; define telemetry data minimization, legal owner content, offline cache rules. Never cache auth/API sessions. |
| P2 | Lighthouse90+ and full browser/device matrix are not established by unit tests. | Capture reproducible performance/a11y reports after UI work; no invented scores. |

## Provider / production dependencies

Supabase manages bcrypt password hashing and refresh-token rotation; do not introduce a second password database. Verify configured cloud policies rather than claim a particular cost/token lifetime from source defaults. Email delivery requires a configured production SMTP sender and confirmation templates. Apple requires the owner's identifiers/signing setup. Paid SMS delivery requires a real approved provider account/key/sender; no provider spending is authorized merely by this audit. Audio remains paused under the earlier user instruction until explicitly resumed. Secret exposure in old chat is not permission to publish credentials.

## Execution plan

1. A1: web email/password server boundary, validation/rate limits/HttpOnly cookie contract, compatible admin flow, UX and regression tests. Keep Google/Telegram working. Recovery and confirmation are a following independently testable slice.
2. A2: confirmation/recovery, mobile parity, auth activity/session controls and safe account deletion. Implement Apple/SMS behind real configured providers; list external dependencies precisely.
3. B: design tokens/components, study navigation and 360px/a11y UX; complete uz/ru/en catalogs and onboarding/retention parity.
4. C: native offline SQLite, optional biometrics/haptics/reminders, notification registration, universal links; signed Android and simulator builds.
5. D: PWA/SEO/monitoring/store policies and assets; complete E2E, Lighthouse and deployment/release guide.

At each slice: report changed behavior, run instructions, tests and unresolved dependencies. Do not call the whole application production-ready until content clearance, provider delivery and real-device acceptance are complete.

References: https://supabase.com/docs/guides/auth/password-security ; https://supabase.com/docs/guides/auth/server-side/advanced-guide ; https://docs.expo.dev/versions/v58.0.0/ .
