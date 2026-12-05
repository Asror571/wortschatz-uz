# Lummeo Architecture

## 1. Monorepo & Shared Packages
- **Web App (`app/`, `components/`, `lib/`):** Next.js 16 (App Router, TypeScript strict), Tailwind CSS v4, Framer Motion, Sentry (`@sentry/nextjs`), next-intl (`uz` default, `ru`, `en`).
- **Mobile App (`mobile/`):** Expo / React Native sharing tokens & logic via `packages/`.
- **Shared Packages (`packages/`):**
  - `packages/ui-tokens` — Figma Soft 3D tokens (`tokens.json`, CSS variables, Tailwind preset, RN theme; dual-coded `der ■ / die ▲ / das ●`).
  - `packages/api-client` — Provider-agnostic JSON-schema LLM client (Zod validation, 1x retry, timeout, SHA-256 cache, per-user rate limit) + sub-300ms 10k-word fuzzy search engine.
  - `packages/gamification` — Pure XP, daily farming cap, timezone-aware streak (`Asia/Tashkent`), idempotent `clientEventId` ledger, typing evaluator, article hints, distractors, achievements, and weekly leagues.
  - `packages/srs` — Leitner box SRS engine (`O‘rganilyapti` 0–1, `O‘rganildi` 2, `Unutilmaydi` 3), timezone-aware daily queue, 7-day calendar, and reminder triggers.
  - `packages/cefr` — Adaptive placement staircase engine (`<= 30` items) and transparent CEFR scoring + anti-cheat duration check.

## 2. Backend & Database (Supabase Postgres)
- All new Phase 1–7 tables enforce strict Row Level Security (RLS): public read on catalog/content tables, `auth.uid() = user_id` on all user-owned tables.
- Key performance indexes (verified by `tests/phase8-hardening.test.ts` via Postgres `EXPLAIN`):
  - `idx_user_word_state_user_due` on `user_word_state (user_id, due_at)` — eliminates sequential scans on daily SRS queue lookups.
  - `idx_words_lemma_lower` on `words (lower(lemma))` + `idx_words_lemma_trgm` (GIN `pg_trgm`) — sub-50ms dictionary lookup.
  - `idx_xp_events_client_event_id` unique index — guarantees idempotent offline XP replays.
  - `idx_weekly_leaderboard_league_xp` on `weekly_leaderboard (league, weekly_xp desc)` — instant Top 20 league queries.
  - `idx_essays_expires_at` on `essays (expires_at)` — fast 30-day PII retention cleanup.

## 3. Offline-First & PWA
- `public/sw.js` caches app shell routes and `/api/tts` German audio (cache-first).
- Lesson progress autosaves every step to `localStorage`; completed offline lessons queue idempotent `clientEventId` events flushed automatically on `window.online` or Service Worker Background Sync (`lummeo-sync-events`).
