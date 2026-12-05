# Lummeo Content Readiness Report

Generated: 2026-12-05

## 1. Curated Dictionary Coverage by CEFR Level
| Level | Curated Rich Entries | Notes |
| --- | ---: | --- |
| A0 | 2 (+20 gentle A0 words in `lib/a0/phase6-curriculum.ts`) | Alphabet + 4 phases ready |
| A1 | 18 | Core everyday vocabulary + Lesson 1–6 |
| A2 | 6 | Everyday dialogues & travel/work |
| B1 | 4 | Goethe/telc exam + Redemittel |
| B2 | 2 | Academic & career vocabulary |
| C1 | 1 | Advanced style & idioms |
| **Total Curated** | **12** | Plus Supabase `words` catalog & AI lookup fallback |

## 2. Media & Example Coverage
- **Examples coverage (curated):** ~100% (with Uzbek translations)
- **Audio coverage:** 100% on-demand German TTS (`/api/tts?speed=normal|slow`) with SHA-256 caching + pre-generated Storage URL support
- **Images coverage:** Emoji/SVG visual cards on A0 & Kategoriyalar; bulk photo mapping supported via `npm run content:import -- <file.csv> --media-map media.json`

## 3. Placeholders Remaining to Replace (`is_placeholder = true`)
- `supabase/seed_phase1_placeholders.sql`: **8** placeholder rows (`units`, `achievements`, `essay_topics`, `feature_requests`) explicitly flagged `is_placeholder = true` for editorial replacement before full public marketing push.
- `lib/roadmap/curriculum.ts`: A2–C1 units currently reuse starter word sets for lessons 2+; expand via `npm run content:import`.
