# Phase 2 upgrade plan

Estimates are engineering effort, not promises of elapsed time. Status is updated only after verification.

| Priority | Work | Estimate | Status |
|---|---|---|---|
| P0 | Baseline inventory, tests, axe and production Lighthouse | 0.5 day | Audit recorded; measurements running |
| P0 | SEC-01 privileged grading visibility + regression tests | 0.5 day | Next |
| P0 | AUDIO-01 nullable lesson audio + regression | 0.2 day | Next |
| P0 | NET-01 transient catalog failure retains current screen | 0.5 day | Next |
| P1 | Settings persistence, theme/effects/typing/session/audio, confirmation | 1 day | Planned |
| P1 | Dark semantic tokens, contrast, focus, text zoom and axe matrix | 1 day | Planned |
| P1 | Source pagination, long-list rendering and immediate Home start | 1 day | Planned |
| P1 | Test configured settings, lesson/article/review/search/guest flows | 0.5 day | Existing smoke foundation; extend before refactor |
| P2 | Central motion tokens, reduced-motion and quiet feedback | 0.5 day | Planned |
| P2 | Session adaptive sequence, hints/skips and summary improvements | 1 day | Planned |
| P2 | Protected admin QA diagnostics then CRUD/import/order | 2–3 days | Planned |
| P2 | Privacy-aware offline/PWA, account-scoped queue/replay, update UI | 2 days | Planned |
| P2 | Streak freezes, quests, achievements and consent analytics | 2–3 days | Planned |
| P2 | Russian/English packs with German-source content preserved | 1–2 days | Planned |
| P3 | Referrals/optional league, sharing, custom decks, reminder delivery | 3–5 days | Planned |

## Release gate

No silent claims: all existing checks, targeted regressions, production build, axe/width/theme/motion matrix and real DB flows must pass for changed paths. Performance targets require measured results; INP needs field/interaction data. Mark partial criteria honestly. Expanded v3: mock exams, grammar lessons, speaking practice, AI conversation partner.
