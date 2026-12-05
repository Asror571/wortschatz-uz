# Lummeo Operations Runbook & Launch Checklist

## 1. Environments & Feature Flags
- **Staging / Preview:** Every GitHub PR triggers Vercel Preview Deploy + GitHub Actions CI (`.github/workflows/ci.yml`).
- **Production:** Deployed from `main` to Vercel (`https://wortschatz-uz.vercel.app`) with `vercel.json` scheduled crons:
  - Daily `03:00 UTC`: `POST /api/cron/cleanup-media` (30-day essay/audio PII purge)
  - Monday `00:05 UTC`: `POST /api/cron/reset-leaderboard` (weekly league promotions & XP reset)
- **Feature Flags (`lib/feature-flags.ts`):**
  - `BILLING_ENABLED=false` (100% free launch)
  - `AI_ESSAY_ENABLED=true`, `AI_IMAGE_OCR_ENABLED=true`, `SPEAKING_AI_ENABLED=true`, `LEADERBOARD_ENABLED=true`
  - Any risky module can be disabled instantly via Vercel env var without a code deploy.

## 2. Observability, Uptime & Error Budget (SLO)
- **Health Check:** `GET /api/health` (returns HTTP 200, commit SHA, active feature flags). Monitor every 1 minute via UptimeRobot / BetterStack.
- **Sentry:** Enabled via `next.config.ts` (`withSentryConfig`); upload source maps in CI by setting `SENTRY_AUTH_TOKEN`, `SENTRY_ORG`, `SENTRY_PROJECT`.
- **SLO & Error Budget:**
  - Availability SLO: **99.9%** monthly (Error budget: **43.2 minutes / month**).
  - Latency SLO: `/api/search` p95 **< 300 ms**; `/api/lesson/progress` p95 **< 400 ms**.
  - Burn-rate alert: if > 5% of monthly error budget is consumed in 1 hour, freeze feature releases and prioritize stability.

## 3. Rollback Plan
1. **Application Rollback (< 1 minute):** In Vercel Dashboard → Deployments → promote previous green production deployment.
2. **Feature Kill-Switch (< 30 seconds):** Toggle `AI_ESSAY_ENABLED=false` or `AI_IMAGE_OCR_ENABLED=false` in Vercel Environment Variables and redeploy.
3. **Database Rollback:** Every migration in `supabase/migrations/20261205000*.sql` is additive and includes explicit `ROLLBACK NOTES` SQL at the top of the file. Never drop user data tables during a hot rollback; disable the feature flag first.

## 4. Production Deploy Checklist
- [x] `npm run check` green (design tokens, i18n parity 3,452 checks, ESLint 0 errors, TypeScript strict 0 errors, Vitest all green)
- [x] `npm run security:audit` green (0 hardcoded secrets, RLS verified)
- [x] `npm run build` green (all routes compiled cleanly)
- [x] `BILLING_ENABLED=false` confirmed in `/api/health`
- [ ] Apply pending Supabase migrations (`supabase db push`) in production
- [ ] Configure `CRON_SECRET`, `OPENAI_API_KEY`, `SENTRY_AUTH_TOKEN` in Vercel Production env
- [ ] Run `k6 run -e BASE_URL=https://wortschatz-uz.vercel.app tests/load/k6-search-and-lesson.js` against staging
