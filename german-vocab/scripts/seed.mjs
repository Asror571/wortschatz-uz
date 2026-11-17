import { spawnSync } from "node:child_process";
const url = process.env.DATABASE_URL;
if (!url) {
  console.error("Set DATABASE_URL to the local database.");
  process.exit(1);
}
const parsed = new URL(url);
if (!["localhost", "127.0.0.1", "[::1]"].includes(parsed.hostname)) {
  console.error(
    "Seed is local-only. Use reviewed migrations for remote databases.",
  );
  process.exit(1);
}
const result = spawnSync(
  "psql",
  [
    "--no-psqlrc",
    "--set",
    "ON_ERROR_STOP=1",
    "--single-transaction",
    "--file",
    "supabase/seed.sql",
    "--file",
    "supabase/seed-owner-topics.sql",
  ],
  { stdio: "inherit", env: { ...process.env, PGDATABASE: url } },
);
process.exit(result.status ?? 1);
