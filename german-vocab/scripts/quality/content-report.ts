import { createClient } from "@supabase/supabase-js";
import { mkdir, writeFile } from "node:fs/promises";
import { adminWordSchema } from "../../lib/admin/schema";
import { contentIssues, issueKeys } from "../../lib/content/quality";
import { readPages } from "../../lib/learning/pagination";
const url = process.env.NEXT_PUBLIC_SUPABASE_URL,
  key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (
  !url ||
  !key ||
  !["127.0.0.1", "localhost", "[::1]"].includes(new URL(url).hostname)
)
  throw Error("Local read-only quality audit requires local Supabase");
const client = createClient(url, key, {
  auth: { persistSession: false, autoRefreshToken: false },
});
const result = await readPages((from, to) =>
  client.from("words").select("*").order("id").range(from, to),
);
if (result.error) throw Error("Source read failed");
const words = result.data.map((w) => adminWordSchema.parse(w));
const issues = Object.fromEntries(
  issueKeys.map((key) => [
    key,
    words
      .filter((w) => contentIssues(w, true).includes(key))
      .map((w) => ({
        id: w.id,
        lemma: w.lemma,
        source: w.source,
        page: w.source_page,
        row: w.source_row,
        status: w.status,
      })),
  ]),
);
const report = {
  generated_at: new Date().toISOString(),
  read_only: true,
  source_text_changed: false,
  total: words.length,
  by_status: Object.fromEntries(
    ["draft", "needs_review", "approved", "published"].map((status) => [
      status,
      words.filter((w) => w.status === status).length,
    ]),
  ),
  by_source: Object.fromEntries(
    [...new Set(words.map((w) => w.source))].map((source) => [
      source,
      words.filter((w) => w.source === source).length,
    ]),
  ),
  published_cyrillic: words.filter(
    (w) =>
      w.status === "published" && /[\u0400-\u04ff]/u.test(w.translation_uz),
  ).length,
  published_missing_article: words.filter(
    (w) => w.status === "published" && w.pos === "noun" && !w.article,
  ).length,
  internal_only: words.filter((w) => w.license_status === "internal_only")
    .length,
  public_content_candidates: words.filter((w) => !contentIssues(w, true).length)
    .length,
  issues,
};
await mkdir("content/review", { recursive: true });
await writeFile(
  "content/review/qc-report.json",
  JSON.stringify(report, null, 2) + "\n",
);
const lines = [
  "# Kontent QC — E bosqich",
  `\nSana: ${report.generated_at}. Faqat o‘qish; manba matni va status o‘zgartirilmadi.`,
  `\nJami: ${report.total}; holatlar: ${JSON.stringify(report.by_status)}; internal_only: ${report.internal_only}; ommaviy tuzilmaviy nomzod: ${report.public_content_candidates}.`,
  `\nNashr qilingan ichki pilotda kirill: ${report.published_cyrillic}; artiklsiz ot: ${report.published_missing_article}.`,
  "\nBu o‘qituvchi tekshiruvi emas. Audio yaratish to‘xtatilgan. Misol, rasm va tarjima o‘ylab topilmadi.",
];
for (const [key, rows] of Object.entries(issues)) {
  lines.push(
    `\n## ${key}: ${rows.length}`,
    "\nBirinchi 50 qator:",
    ...rows.slice(0, 50).map((row) => `- ${JSON.stringify(row)}`),
  );
}
await writeFile("content/review/qc_report.md", lines.join("\n") + "\n");
console.log(
  JSON.stringify({
    total: report.total,
    status: report.by_status,
    internal_only: report.internal_only,
    public_candidates: report.public_content_candidates,
    issues: Object.fromEntries(
      Object.entries(issues).map(([key, rows]) => [key, rows.length]),
    ),
  }),
);
