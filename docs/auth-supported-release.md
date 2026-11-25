# Supported authentication release — 2026-11-25

Owner decision: no SMTP account; Google and Telegram are the primary learner login methods. Apple/SMS/email delivery are not advertised as configured. Existing Supabase UUIDs and explicit identity linking are retained. Admin email/password login remains available through the protected server endpoint; learner registration is disabled unless AUTH_EMAIL_ENABLED=true after delivery verification. Native EXPO_PUBLIC_AUTH_EMAIL_ENABLED is likewise opt-in.

## Changes

- Explicit HttpOnly/Secure-on-HTTPS/SameSite=Lax web session cookies, including OAuth and refresh. Admin no longer uses browser-readable Supabase auth tokens.
- Social POST entry rejects foreign origins, enforces rate limits before reading a bounded body, validates provider/intent and rejects silent account replacement. No token is returned to the UI.
- Native PKCE verifiers use Expo secure random values. A scoped adapter upgrades only the configured Supabase OAuth and link-identity endpoints to SHA-256 if the SDK falls back to plain in Hermes. It does not implement a fake global SubtleCrypto or weaken JWT checks. The stored verifier is unchanged; callback exchange receives the flow-specific verifier ID. RFC7636 vector tests pass.
- Telegram is the primary native CTA, Google remains available, and pending state is shown. Unconfigured learner email UI is hidden.
- Browser security headers prevent MIME sniffing, cross-site framing, referrer leakage and unneeded device permissions. CSP currently enforces frame/base/object restrictions; it is not a complete script nonce policy.

## Evidence and release gate

Canonical 324 tests/35files passed; mobile lint/strict typecheck passed. Web release 289 tests passed with one intentional local-artifact-only skip; release lint/typecheck passed. Earlier 0.1.2 real Android bot login, reopen and logout passed with the original UUID and one account. Fresh signed 0.1.3 Android and iOS simulator builds are being verified; do not confuse simulator completion with physical iPhone support. Physical iPhone needs Apple signing/runtime. No Google password was copied into the emulator and no native session was copied from a web browser.

Web rollback is the prior c973914 deployment. The bot provider and original credentials are unchanged. No vocabulary/license/role/schema edits are included.


## Production verification

Production deployment dpl_CdWuDhUP9uvvL2oJq95kedVatyMA (source4cfa939) is READY. A fresh Google sign-in completed after the HttpOnly migration. A fresh Telegram private-bot code sign-in completed after the logout-scope fix and the page reported guest progress merged. Admin inspection confirmed one user, original UUID, google and custom:telegram identities. HTTP checks in auth-live-security-checks.json all passed: forged origin, invalid intent, oversized body, anonymous link, fake webhook, disabled registration, actual Google start, fixed Supabase origin, HttpOnly/Secure/Lax PKCE cookies, discovery issuer/S256 and public-only JWKS. A single observed logout failure succeeded on retry; sanitized error diagnostics were added. Logout now explicitly revokes only the current session, leaving mobile sessions independent.

Canonical final check:327 tests/36files, lint and strict typecheck passed. Native lint/typecheck passed. New iOS simulator build132f680c-9d1a-49b1-8f74-41eb27a8cdbd finished and Info.plist confirms0.1.3, uz.wortschatz.internal, iPhoneSimulator. The JS bundle matched zero of four configured actual server-only secret values. This does not establish physical iPhone installation or runtime. Android build1f54a98f-8bcd-44cf-aa0a-b3cb8fbad655 finished. Installed0.1.3/versionCode5 with matching signing certificate using an in-place update; local study data remained. Fresh private-bot login returned to the native profile with the original shared account and both provider labels. Server transaction was approved/redeemed. A real process restart (PID changed) retained the session through SecureStore. Web logout did not remove that native session. APK SHA256:1ab03c3d558d8772e67e4345fac8cbf20b2c0fe96f5c66c6d0e66fb83bbba56d. The packaged JS matched zero of four configured actual server secret values. Owner explicitly chose Telegram for now; final native Google credentials/consent were not entered. Do not claim that end-to-end native Google or physical iPhone runtime was tested.


Final supported-scope result: production Google web and Telegram web/Android are verified. SMTP was declined; learner email registration remains disabled. Native Google reaches the provider but final authentication is unverified by owner choice. Artifacts and evidence are listed in auth-artifacts-013.json. Screenshots: auth-supported-google-production.png, auth-supported-telegram-production.png, android-013-auth-ready.png, android-013-telegram-confirmed.png, android-013-session-persisted.png.
