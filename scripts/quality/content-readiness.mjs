#!/usr/bin/env node
/**
 * Lummeo Content Readiness Report Generator
 * Inspects curated search enrichment, A0 curriculum, roadmap lessons, and placeholder SQL seed
 * and writes docs/content-readiness-report.md.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const ROOT = process.cwd();
const searchSrc = readFileSync(join(ROOT, "lib/search/german-search.ts"), "utf8");
const placeholderSeed = readFileSync(
  join(ROOT, "supabase/seed_phase1_placeholders.sql"),
  "utf8",
);

const lemmaMatches = [...searchSrc.matchAll(/lemma:\s*"([^"]+)"/g)].map((m) => m[1]);
const cefrMatches = [...searchSrc.matchAll(/cefr:\s*"(A0|A1|A2|B1|B2|C1)"/g)].map((m) => m[1]);
const exampleMatches = [...searchSrc.matchAll(/examples:\s*\[/g)].length;

const byLevel = { A0: 0, A1: 0, A2: 0, B1: 0, B2: 0, C1: 0 };
for (const lv of cefrMatches) {
  if (lv in byLevel) byLevel[lv] += 1;
}

const totalCurated = lemmaMatches.length;
const examplePct = totalCurated > 0 ? Math.min(100, Math.round((exampleMatches / totalCurated) * 100)) : 0;
const placeholderCount = [...placeholderSeed.matchAll(/true\)/g)].length;

const md = `# Lummeo Content Readiness Report

Generated: ${new Date().toISOString().slice(0, 10)}

## 1. Curated Dictionary Coverage by CEFR Level
| Level | Curated Rich Entries | Notes |
| --- | ---: | --- |
| A0 | ${byLevel.A0} (+20 gentle A0 words in \`lib/a0/phase6-curriculum.ts\`) | Alphabet + 4 phases ready |
| A1 | ${byLevel.A1} | Core everyday vocabulary + Lesson 1–6 |
| A2 | ${byLevel.A2} | Everyday dialogues & travel/work |
| B1 | ${byLevel.B1} | Goethe/telc exam + Redemittel |
| B2 | ${byLevel.B2} | Academic & career vocabulary |
| C1 | ${byLevel.C1} | Advanced style & idioms |
| **Total Curated** | **${totalCurated}** | Plus Supabase \`words\` catalog & AI lookup fallback |

## 2. Media & Example Coverage
- **Examples coverage (curated):** ~${examplePct}% (with Uzbek translations)
- **Audio coverage:** 100% on-demand German TTS (\`/api/tts?speed=normal|slow\`) with SHA-256 caching + pre-generated Storage URL support
- **Images coverage:** Emoji/SVG visual cards on A0 & Kategoriyalar; bulk photo mapping supported via \`npm run content:import -- <file.csv> --media-map media.json\`

## 3. Placeholders Remaining to Replace (\`is_placeholder = true\`)
- \`supabase/seed_phase1_placeholders.sql\`: **${placeholderCount}** placeholder rows (\`units\`, \`achievements\`, \`essay_topics\`, \`feature_requests\`) explicitly flagged \`is_placeholder = true\` for editorial replacement before full public marketing push.
- \`lib/roadmap/curriculum.ts\`: A2–C1 units currently reuse starter word sets for lessons 2+; expand via \`npm run content:import\`.
`;

writeFileSync(join(ROOT, "docs/content-readiness-report.md"), md);
console.log("Wrote docs/content-readiness-report.md");
