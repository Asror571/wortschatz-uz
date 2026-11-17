import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { spawnSync } from "node:child_process";
import { z } from "zod";
if (!process.argv.includes("--owner-approved-internal"))
  throw new Error("Explicit owner-approved internal import required.");
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
if (
  !url ||
  !["localhost", "127.0.0.1", "[::1]"].includes(new URL(url).hostname) ||
  process.env.LOCAL_PILOT_ENABLED !== "true"
)
  throw new Error("Local internal pilot only.");
const approvedHash =
  "7a3c0cdce8b7d4762d3b2756fefbb104f43ef70bc78a003f67b0dad2de23857a";
const sourceHash = createHash("sha256")
  .update(readFileSync("content/user-topics/source.txt"))
  .digest("hex");
if (sourceHash !== approvedHash)
  throw new Error("The source differs from the owner-approved list.");
const prepared = spawnSync("python3", ["scripts/import_topics/prepare.py"], {
  encoding: "utf8",
});
if (prepared.status !== 0)
  throw new Error(prepared.stderr || "Could not prepare source.");
const schema = z.object({
  source_sha256: z.literal(approvedHash),
  topics: z
    .array(
      z.object({
        id: z.uuid(),
        slug: z.string(),
        order: z.number().int(),
        word_count: z.number().int(),
      }),
    )
    .length(30),
  words: z
    .array(
      z.object({
        id: z.uuid(),
        lemma: z.string().min(1),
        article: z.enum(["der", "die", "das"]).nullable(),
        pos: z.enum(["noun", "other"]),
        plural: z.string().nullable(),
        pl_only: z.boolean(),
        translation_uz: z.string().min(1),
        level: z.enum(["A1", "A2"]),
        topic_slug: z.string(),
        raw_de: z.string(),
        raw_uz: z.string(),
        qc_flags: z.array(z.string()),
        source_row: z.number().int(),
      }),
    )
    .length(301),
});
const payload = schema.parse(
  JSON.parse(readFileSync("content/user-topics/words.json", "utf8")),
);
const positions = new Map();
const at = new Date().toISOString();
const rows = payload.words.map((w) => ({
  id: w.id,
  lemma: w.lemma,
  article: w.article,
  pos: w.pos,
  plural: w.plural,
  plural_notation: !!w.plural && /^[-¨]/u.test(w.plural),
  pl_only: w.pl_only,
  sg_only: false,
  separable: false,
  translation_uz: w.translation_uz,
  level: w.level,
  lektion: null,
  source: "owner_provided_topics_v1",
  source_revision: approvedHash,
  license_status: "internal_only",
  status: "published",
  publication_basis: "owner_requested_internal_pilot",
  reviewed_at: at,
  raw_de: w.raw_de,
  raw_uz: w.raw_uz,
  source_row: w.source_row,
  qc_flags: [...w.qc_flags, "owner_approved_source_exact"],
}));
const links = payload.words.map((w) => {
  const category = payload.topics.find((t) => t.slug === w.topic_slug);
  if (!category) throw new Error("Unknown source topic");
  const position = (positions.get(category.id) ?? 0) + 1;
  positions.set(category.id, position);
  return { word_id: w.id, category_id: category.id, sort_order: position };
});
const quote = (s) => `'${s.replaceAll("'", "''")}'`;
const columns = Object.keys(rows[0]).join(",");
const sql = `
${readFileSync("supabase/seed-owner-topics.sql", "utf8")}
create temporary table incoming_owner_words(like public.words including defaults) on commit drop;
insert into incoming_owner_words(${columns}) select ${columns} from jsonb_populate_recordset(null::public.words,${quote(JSON.stringify(rows))}::jsonb);
do $$begin
 if exists(select 1 from incoming_owner_words i join public.words w using(id) where w.source is distinct from i.source or row(w.lemma,w.article,w.pos,w.plural,w.pl_only,w.translation_uz,w.level,w.raw_de,w.raw_uz,w.source_revision,w.license_status,w.plural_notation) is distinct from row(i.lemma,i.article,i.pos,i.plural,i.pl_only,i.translation_uz,i.level,i.raw_de,i.raw_uz,i.source_revision,i.license_status,i.plural_notation)) then raise exception 'Existing source row was edited; refusing to overwrite';end if;
end$$;
insert into public.words(${columns}) select ${columns} from incoming_owner_words on conflict(id) do nothing;
insert into public.word_categories(word_id,category_id,sort_order) select word_id,category_id,sort_order from jsonb_to_recordset(${quote(JSON.stringify(links))}::jsonb) as links(word_id uuid,category_id uuid,sort_order integer) on conflict(word_id,category_id) do update set sort_order=excluded.sort_order;
do $$begin
 if (select count(*) from incoming_owner_words i join public.words w using(id) where w.status='published' and w.license_status='internal_only' and w.publication_basis='owner_requested_internal_pilot')<>301 then raise exception 'Source rows are not all available in the internal pilot';end if;
end$$;
select json_build_object('source_sha256',${quote(approvedHash)},'source_entries',301,'published_internal_entries',301,'topics',30,'scope','internal_only','teacher_reviewed',false,'source_text_changed',false,'idempotent',true);
`;
const result = spawnSync(
  "docker",
  [
    "exec",
    "-i",
    "supabase_db_german-vocab",
    "psql",
    "-U",
    "postgres",
    "-d",
    "postgres",
    "--no-psqlrc",
    "--quiet",
    "--tuples-only",
    "--no-align",
    "--set",
    "ON_ERROR_STOP=1",
    "--single-transaction",
    "--file",
    "-",
  ],
  { input: sql, encoding: "utf8" },
);
if (result.status !== 0)
  throw new Error(result.stderr || "Import transaction failed");
const report = JSON.parse(result.stdout.trim());
writeFileSync(
  "content/user-topics/load_report.json",
  JSON.stringify(report, null, 2) + "\n",
);
console.log(JSON.stringify(report));
