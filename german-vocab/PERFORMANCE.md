# Performance — phase 2 reliability batch, 2026-11-18

Two comparable single-run Lighthouse mobile lab measurements used an optimized production server on localhost:3012, bundled Chrome and simulated mobile throttling. The public corpus is intentionally empty because the available source content is internal-only. These results measure the public home shell, not an authenticated 710-word session. No claim is made about physical mid-range hardware, field INP, 60fps or complete product readiness.

| Metric | Baseline | After | Target / status |
|---|---:|---:|---|
| Performance | 88 | 90 | >=90 in this lab run |
| Accessibility | 100 | 100 | >=95, automated only |
| Best Practices | 100 | 100 | >=95 |
| LCP | 3.784s | 3.474s | <2.5s: not met |
| CLS | 0.07285 | 0.07285 | <0.1: met |
| TBT | 64ms | 59ms | Not a substitute for INP |
| JavaScript transfer | 254028 B | 227189 B | 200KB budget: not met (227KB after); see JSON |

Changes: Latin/German/Uzbek variable-font subset shrinks the font from 136KB on disk to 92KB while keeping weight axis and glyphs. The modified family is renamed WortSans to respect the original Reserved Font Name; original font/OFL are retained. Catalog, states, category links and article reads are paged in stable source order rather than silently truncated at 1000 rows. Long new/personal/detail lists render 40 words per page with an accessible load-more control. This is bounded pagination, not full windowed virtualization. Motion uses transform/opacity and can be disabled centrally.

Raw reports: `artifacts/quality/lighthouse-before.json`, `artifacts/quality/lighthouse-after.json`; compact committed result: `docs/phase2-performance.json`. Lighthouse was used temporarily and removed from project dependencies after measuring; do not introduce its vulnerable transitive tools into runtime. To reproduce with a separately audited Lighthouse CLI, serve `npm run build && npm start -- --port 3012`, run mobile Lighthouse with performance/accessibility/best-practices categories, and record version, throttling and machine. Avoid simultaneous build/benchmark workloads. The report uses [Lighthouse mobile throttling](https://github.com/GoogleChrome/lighthouse/blob/main/docs/throttling.md); a field INP budget requires actual interaction/field measurements.

Next: eliminate remaining global bundle overhead, measure authenticated content and full-session interactions, validate production CDN/TTFB and repeat multiple runs before claiming robust performance budgets. PWA installability remains pending.

2026-11-19 note: the learning-first Home layout was subsequently changed in the learner comfort milestone. The lab figures above refer to the earlier measured build; no new speed or learning-effectiveness claim is made for the reordered layout.
