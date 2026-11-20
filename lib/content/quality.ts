export type ContentWord = {
  lemma: string;
  article: string | null;
  pos: string;
  plural: string | null;
  sg_only: boolean;
  pl_only: boolean;
  translation_uz: string;
  example_de: string | null;
  example_uz: string | null;
  audio_word_url: string | null;
  source: string;
  source_license: string | null;
  license_status: string;
  qc_flags: string[];
  duplicate_of: string | null;
  image_url: string | null;
  visual_note_uz: string | null;
};
export const issueKeys = [
  "emptyLemma",
  "emptyTranslation",
  "cyrillic",
  "article",
  "plural",
  "conflictingNumber",
  "flags",
  "duplicate",
  "source",
  "example",
  "exampleCyrillic",
  "audio",
  "visual",
  "license",
] as const;
export type Issue = (typeof issueKeys)[number];
const filled = (value: string | null) => !!value?.trim();
/** Structural checks only. Never infers a translation, plural, example or teaching approval. */
export function contentIssues(w: ContentWord, publicRelease = false): Issue[] {
  const issues: Issue[] = [];
  if (!filled(w.lemma)) issues.push("emptyLemma");
  if (!filled(w.translation_uz)) issues.push("emptyTranslation");
  if (/[\u0400-\u04ff]/u.test(w.translation_uz)) issues.push("cyrillic");
  if (w.pos === "noun" && !w.article) issues.push("article");
  if (w.pos === "noun" && !filled(w.plural) && !w.sg_only && !w.pl_only)
    issues.push("plural");
  if (w.sg_only && w.pl_only) issues.push("conflictingNumber");
  if (w.qc_flags.length) issues.push("flags");
  if (w.duplicate_of) issues.push("duplicate");
  if (!filled(w.source)) issues.push("source");
  if (publicRelease) {
    if (!filled(w.example_de) || !filled(w.example_uz)) issues.push("example");
    if (/[\u0400-\u04ff]/u.test(w.example_uz ?? ""))
      issues.push("exampleCyrillic");
    if (!filled(w.audio_word_url)) issues.push("audio");
    if (!filled(w.image_url) && !filled(w.visual_note_uz))
      issues.push("visual");
    if (
      w.license_status === "internal_only" ||
      (w.license_status === "cleared" && !filled(w.source_license))
    )
      issues.push("license");
  }
  return issues;
}
