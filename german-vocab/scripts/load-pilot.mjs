import { readFileSync, writeFileSync } from "node:fs";
import { createClient } from "@supabase/supabase-js";
if (!process.argv.includes("--owner-approved-internal"))
  throw new Error("Explicit owner-approved internal use is required.");
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (
  !url ||
  !key ||
  !["localhost", "127.0.0.1", "[::1]"].includes(new URL(url).hostname)
)
  throw new Error("This importer is local-only.");
const payload = JSON.parse(
  readFileSync("artifacts/import/internal_pilot.json", "utf8"),
);
if (
  payload.source_sha256 !==
  "53b94d5e9b2a55034d4ab1f3a0ca9507bbc60bc77a85eb8f5f77c05a089166a5"
)
  throw new Error("Unexpected source");
const admin = createClient(url, key, {
  auth: { persistSession: false, autoRefreshToken: false },
});
async function checked(query) {
  const result = await query;
  if (result.error) throw new Error(result.error.message);
  return result.data;
}
for (let start = 0; start < payload.words.length; start += 100) {
  // Duplicate links refer forward/back within the file, so establish every row first.
  const chunk = payload.words.slice(start, start + 100).map((word) => {
    const copy = { ...word };
    delete copy.duplicate_of;
    return copy;
  });
  await checked(
    admin
      .from("words")
      .upsert(chunk, { onConflict: "id", ignoreDuplicates: true }),
  );
}
for (const word of payload.words.filter((w) => w.duplicate_of))
  await checked(
    admin
      .from("words")
      .update({ duplicate_of: word.duplicate_of })
      .eq("id", word.id)
      .eq("status", "needs_review")
      .is("publication_basis", null),
  );
const categories = await checked(admin.from("categories").select("id,slug"));
const links = payload.words.map((w) => ({
  word_id: w.id,
  category_id: categories.find((c) => c.slug === `lektion-${w.lektion}`).id,
}));
for (let start = 0; start < links.length; start += 200)
  await checked(
    admin.from("word_categories").upsert(links.slice(start, start + 200), {
      onConflict: "word_id,category_id",
      ignoreDuplicates: true,
    }),
  );
const at = new Date().toISOString();
for (let start = 0; start < payload.publish_ids.length; start += 100)
  await checked(
    admin
      .from("words")
      .update({
        status: "published",
        publication_basis: "owner_requested_internal_pilot",
        reviewed_at: at,
      })
      .in("id", payload.publish_ids.slice(start, start + 100))
      .eq("status", "needs_review")
      .is("publication_basis", null),
  );
await checked(
  admin.from("article_rules").upsert(
    payload.rules.map((rule) => ({ ...rule, reviewed_at: at })),
    { onConflict: "id", ignoreDuplicates: true },
  ),
);
const counts = await checked(
  admin.from("words").select("status,pos,article").limit(1000),
);
const report = {
  source_rows: counts.length,
  published_internal: counts.filter((w) => w.status === "published").length,
  published_nouns: counts.filter(
    (w) => w.status === "published" && w.pos === "noun" && w.article,
  ).length,
  needs_review: counts.filter((w) => w.status === "needs_review").length,
  rules: payload.rules.length,
  publication_scope: "local internal pilot only",
  teacher_reviewed: false,
  source_text_changed: false,
};
writeFileSync(
  "artifacts/import/internal_pilot_report.json",
  JSON.stringify(report, null, 2) + "\n",
);
console.log(JSON.stringify(report, null, 2));
