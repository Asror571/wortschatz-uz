#!/usr/bin/env node
/**
 * Lummeo Security & RLS Audit Script
 * 1. Scans supabase/migrations/*.sql to verify every created public.* table enables RLS.
 * 2. Scans app/, components/, lib/, packages/ for accidental hardcoded secrets/API keys.
 */
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

const ROOT = process.cwd();
const MIGRATIONS_DIR = join(ROOT, "supabase", "migrations");

const createdTables = new Set();
const rlsEnabledTables = new Set();

for (const file of readdirSync(MIGRATIONS_DIR).filter((f) => f.endsWith(".sql")).sort()) {
  const sql = readFileSync(join(MIGRATIONS_DIR, file), "utf8");
  for (const m of sql.matchAll(/create\s+table\s+(?:if\s+not\s+exists\s+)?public\.([a-z0-9_]+)/gi)) {
    createdTables.add(m[1].toLowerCase());
  }
  for (const m of sql.matchAll(/alter\s+table\s+(?:only\s+)?public\.([a-z0-9_]+)\s+enable\s+row\s+level\s+security/gi)) {
    rlsEnabledTables.add(m[1].toLowerCase());
  }
}

const missingRls = [...createdTables].filter((t) => !rlsEnabledTables.has(t));

// Scan for accidental hardcoded secrets
const SECRET_PATTERNS = [
  { name: "OpenAI API Key", regex: /sk-[a-zA-Z0-9]{24,}/g },
  { name: "Supabase Service Key JWT", regex: /eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9\.[a-zA-Z0-9_-]{30,}\.[a-zA-Z0-9_-]{20,}/g },
  { name: "AWS Access Key", regex: /AKIA[0-9A-Z]{16}/g },
];

const secretFindings = [];
function walk(dir) {
  for (const name of readdirSync(dir)) {
    if (name === "node_modules" || name === ".next" || name === ".git") continue;
    const full = join(dir, name);
    const st = statSync(full);
    if (st.isDirectory()) {
      walk(full);
    } else if (/\.(ts|tsx|js|mjs|json)$/.test(name)) {
      const content = readFileSync(full, "utf8");
      for (const pat of SECRET_PATTERNS) {
        if (pat.regex.test(content)) {
          secretFindings.push({ file: full.replace(`${ROOT}/`, ""), pattern: pat.name });
        }
        pat.regex.lastIndex = 0;
      }
    }
  }
}

for (const folder of ["app", "components", "lib", "packages"]) {
  try {
    walk(join(ROOT, folder));
  } catch {
    // skip if missing
  }
}

const report = {
  totalPublicTables: createdTables.size,
  rlsEnabledCount: rlsEnabledTables.size,
  missingRls,
  secretFindings,
};

console.log(JSON.stringify(report, null, 2));

if (secretFindings.length > 0) {
  console.error("SECURITY FAIL: Hardcoded secret detected!");
  process.exit(1);
}
if (missingRls.length > 0) {
  console.warn(`RLS WARNING: ${missingRls.length} legacy table(s) missing explicit RLS: ${missingRls.join(", ")}`);
}
