# Phase 2 reliability/polish verification — 2026-11-18

Branch: phase2/polish. Product changes commit: 94fd6b7; visibility/security fix: 8aeb731. Baseline preserved in 25a819b; audit plan in 0cc39fa. Separate parent project changes were not staged; the added root CI workflow is scoped only to Wortschatz paths.

- `npm run check`: clean ESLint (no warnings), strict TypeScript, 153 unit tests / 19 files passed.
- Full Playwright e2e: 65 passed using two Chromium workers against localhost:3013. Includes 54 baseline tests, transient catalog retry, preference persistence/merge, light/dark axe checks, viewport/motion matrix and visual comparisons.
- Light/dark axe sampling: 16 scans; responsive matrix: 96 screen visits; settings 200% text at four widths. Eight screenshot references were generated, representative views inspected and then normal comparisons passed.
- `npm run test:live`: three actual local Supabase flows passed. Includes ordinary-account denial of internal-only review content, own-account settings save/read, published vocabulary/review/article operations, onboarding and all 301 owner source entries. Ephemeral accounts cleaned up.
- `npm run db:test`: 14 pgTAP assertions passed; new preferences migrations/policies/RPC validation additionally exercised unchanged by unit tests. Migrations 010/011 applied locally.
- `npm run test:topics`: both source/parser tests passed. No vocabulary source rows were rewritten or invented.
- `npm run build`: optimized compilation + TypeScript passed after final changes.
- `npm ls --depth=0`: successful; no broken dependency tree. Temporary Lighthouse tool removed from project after measurement.
- App restarted with `APP_URL=http://localhost:3013 npm run dev -- --port 3013`. Port 3001 is owned by another local project and was left alone.

Limits: this is the first existing-feature quality batch. Not a full public-release certification. PERF target LCP/route JS, unpatched upstream picomatch dependency advisory, complete RU/EN packs, human content review/media, full admin, offline/PWA/background replay, advanced retention and physical-device/manual accessibility work remain tracked in UPGRADE_PLAN.md. Audio generation remains paused. No remote deployment, provider billing or messages were sent.
