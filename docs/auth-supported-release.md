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
