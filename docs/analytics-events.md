# Lummeo Analytics Event Dictionary (Privacy-Friendly)

Dispatcher: `lib/analytics/lummeo-analytics.ts` (supports Plausible cookieless or PostHog; automatically strips PII keys `email`, `phone`, `name`, `display_name`, `token`, `password`, `text`, `essay`).

| Event Name | Trigger | Properties | Business Metric |
| --- | --- | --- | --- |
| `onboarding_step_viewed` | User views step 1–6 | `{ step: 1..6 }` | Onboarding drop-off funnel |
| `onboarding_completed` | User finishes step 6 | `{ level, goal, daily_minutes }` | Onboarding completion rate |
| `lesson_started` | Learner taps Boshlash | `{ lesson_id, level }` | Activation |
| `lesson_completed` | Lesson runner reaches results | `{ lesson_id, score, stars, offline }` | Lesson completion & offline usage |
| `search_executed` | Debounced search returns results | `{ direction, result_count, took_ms }` | Search latency & engagement |
| `search_no_result` | Search returns 0 local matches | `{ direction, length }` | Search no-result rate / dictionary gaps |
| `essay_checked` | `/api/essay/check` succeeds | `{ level, score, word_count }` | AI Insho adoption & quality |
| `test_completed` | Placement or 4-skill test ends | `{ kind, estimated_level, score }` | Test completion & level distribution |
| `retention_ping` | Active session on D1 / D7 / D30 | `{ cohort_day: "D1"\|"D7"\|"D30" }` | D1 / D7 / D30 retention |
