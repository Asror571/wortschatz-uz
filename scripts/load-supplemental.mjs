import { readFileSync } from "node:fs";
import { createClient } from "@supabase/supabase-js";
if (!process.argv.includes("--owner-approved-internal"))
  throw new Error("Owner-approved internal scope is required.");
const url = process.env.NEXT_PUBLIC_SUPABASE_URL,
  key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (
  !url ||
  !key ||
  !["localhost", "127.0.0.1", "[::1]"].includes(new URL(url).hostname)
)
  throw new Error("Local Supabase only.");
const payload = JSON.parse(
  readFileSync("content/supplemental/wiktionary-de-uz.json", "utf8"),
);
const admin = createClient(url, key, {
  auth: { persistSession: false, autoRefreshToken: false },
});
async function checked(query) {
  const r = await query;
  if (r.error) throw new Error(r.error.message);
  return r.data;
}
const original = await checked(admin.from("words").select("lemma,id,source"));
const at = new Date().toISOString();
const rows = payload.words
  .filter((w) => !original.some((x) => x.lemma === w.lemma && x.id !== w.id))
  .map((w) => {
    if (
      w.source_license !== "CC-BY-SA-4.0" ||
      new URL(w.source_url).hostname !== "de.wiktionary.org" ||
      !w.evidence.translation.includes(w.translation_uz.split(", ")[0]) ||
      !w.evidence.plural.includes(w.plural) ||
      w.lektion !== null
    )
      throw new Error("Invalid source evidence.");
    return {
      id: w.id,
      lemma: w.lemma,
      article: w.article,
      pos: w.pos,
      plural: w.plural,
      translation_uz: w.translation_uz,
      lektion: null,
      level: w.level,
      source: w.source,
      source_url: w.source_url,
      source_revision: w.source_revision,
      source_license: w.source_license,
      license_status: "internal_only",
      status: "published",
      publication_basis: "owner_requested_internal_pilot",
      reviewed_at: at,
      raw_de: `${w.article} ${w.lemma}; Plural: ${w.plural}`,
      raw_uz: w.translation_uz,
      qc_flags: [],
    };
  });
await checked(
  admin
    .from("words")
    .upsert(rows, { onConflict: "id", ignoreDuplicates: true }),
);
const category = {
  id: "d7b5e665-8fcf-447a-a578-b9c536b81351",
  slug: "supplemental-basics",
  title_uz: "Yangi so‘zlar · tabiat va kundalik hayot",
  type: "topic",
  sort_order: 30,
  icon: "book",
};
await checked(
  admin
    .from("categories")
    .upsert(category, { onConflict: "id", ignoreDuplicates: true }),
);
await checked(
  admin.from("word_categories").upsert(
    rows.map((w) => ({ word_id: w.id, category_id: category.id })),
    { onConflict: "word_id,category_id", ignoreDuplicates: true },
  ),
);
console.log(
  JSON.stringify({
    new_source_pairs: rows.length,
    source: "Wiktionary contributors",
    license: "CC-BY-SA-4.0",
    scope: "internal_only",
    teacher_reviewed: false,
    source_text_changed: false,
  }),
);
