import { readFileSync, writeFileSync, mkdirSync, copyFileSync } from "node:fs";
import { dirname } from "node:path";
import { createHash } from "node:crypto";
const files = [
  "games/records.ts",
  "i18n/locales.ts",
  "observability/privacy.ts",
  "speak/schema.ts",
  "speak/media.ts",
  "speak/controller.ts",
  "speak/audio-web.ts",
  "speak/audio-lazy.ts",
  "design/tokens.ts",
  "design/tokens.json",
  "auth/social.ts",
  "srs/index.ts",
  "mobile/schema.ts",
  "srs/sm2.ts",
  "typing/check.ts",
  "learning/schema.ts",
  "learning/exercises.ts",
  "learning/session.ts",
  "learning/insights.ts",
  "learning/visuals.ts",
  "learning/progress.ts",
  "preferences/schema.ts",
  "onboarding/schema.ts",
  "search/german-search.ts",
  "billing/payments.ts",
  "billing/entitlements.ts",
];
const hashes = {};
for (const file of files) {
  const from = new URL("../../lib/" + file, import.meta.url),
    to = new URL("../src/shared/" + file, import.meta.url);
  mkdirSync(dirname(to.pathname), { recursive: true });
  copyFileSync(from, to);
  hashes[file] = createHash("sha256").update(readFileSync(from)).digest("hex");
}
writeFileSync(
  new URL("../src/shared/source-hashes.json", import.meta.url),
  JSON.stringify(hashes, null, 2) + "\n",
);
