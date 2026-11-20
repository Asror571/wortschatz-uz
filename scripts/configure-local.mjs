import { spawnSync } from "node:child_process";
import {
  readFileSync,
  writeFileSync,
  renameSync,
  chmodSync,
  existsSync,
} from "node:fs";
const status = spawnSync("npx", ["supabase", "status", "--output", "json"], {
  encoding: "utf8",
});
if (status.status !== 0)
  throw new Error("Local Supabase is not ready; run npm run db:start first.");
const raw = status.stdout;
const data = JSON.parse(raw.slice(raw.indexOf("{"), raw.lastIndexOf("}") + 1));
const url = data.API_URL ?? data.api_url;
const anon = data.ANON_KEY ?? data.anon_key;
const service = data.SERVICE_ROLE_KEY ?? data.service_role_key;
if (
  !url ||
  !anon ||
  !service ||
  !["127.0.0.1", "localhost", "[::1]"].includes(new URL(url).hostname)
)
  throw new Error("Expected local Supabase credentials.");
const file = ".env.local";
let content = existsSync(file) ? readFileSync(file, "utf8") : "";
const values = {
  NEXT_PUBLIC_SUPABASE_URL: url,
  NEXT_PUBLIC_SUPABASE_ANON_KEY: anon,
  SUPABASE_SERVICE_ROLE_KEY: service,
  APP_URL: process.env.LOCAL_APP_URL ?? "http://localhost:3001",
  LOCAL_PILOT_ENABLED: "true",
};
for (const [key, value] of Object.entries(values)) {
  const line = `${key}=${value}`;
  const expression = new RegExp(`^${key}=.*$`, "m");
  content = expression.test(content)
    ? content.replace(expression, line)
    : `${content.trimEnd()}\n${line}\n`;
}
writeFileSync(`${file}.tmp`, content, { mode: 0o600 });
renameSync(`${file}.tmp`, file);
chmodSync(file, 0o600);
console.log(
  "Local Supabase keys configured securely; internal pilot enabled. Existing unrelated environment values were preserved.",
);
