import { execFileSync } from "node:child_process";
import { writeFileSync, mkdirSync } from "node:fs";
import { createHash } from "node:crypto";
// Read-only local export: never exports tokens, user rows or unpublished vocabulary.
const sql = `select json_build_object('words',(select json_agg(w order by w.lektion nulls last,w.id) from (select image_url,visual_note_uz,id,lemma,source,level,article,pos,plural,plural_notation,translation_uz,example_de,example_uz,audio_word_url,audio_example_url,lektion,separable,sg_only,pl_only,verb_forms,source_url,source_revision,source_license,status,license_status,publication_basis from public.words where status='published' and license_status='internal_only')w),'categories',(select json_agg(c order by sort_order,id) from public.categories c),'links',(select json_agg(c order by category_id,sort_order,word_id) from public.word_categories c join public.words w on w.id=c.word_id where w.status='published' and w.license_status='internal_only'));`;
const raw = execFileSync(
  "docker",
  [
    "exec",
    "supabase_db_german-vocab",
    "psql",
    "-U",
    "postgres",
    "-d",
    "postgres",
    "-Atc",
    sql,
  ],
  { encoding: "utf8" },
).trim();
const data = JSON.parse(raw);
if (
  !data.words?.length ||
  data.words.some(
    (w) => w.status !== "published" || w.license_status !== "internal_only",
  )
)
  throw new Error("No approved internal published words");
const pack = { scope: "internal_only", teacher_reviewed: false, ...data };
mkdirSync(new URL("../src/data/", import.meta.url), { recursive: true });
writeFileSync(
  new URL("../src/data/pilot.json", import.meta.url),
  JSON.stringify(pack, null, 2) + "\n",
);
writeFileSync(
  new URL("../src/data/pilot-report.json", import.meta.url),
  JSON.stringify(
    {
      scope: pack.scope,
      published_words: pack.words.length,
      categories: pack.categories.length,
      sha256: createHash("sha256").update(JSON.stringify(pack)).digest("hex"),
      source_text_changed: false,
      teacher_reviewed: false,
    },
    null,
    2,
  ) + "\n",
);
console.log(
  `${pack.words.length} published internal source rows exported; no users or secrets.`,
);
