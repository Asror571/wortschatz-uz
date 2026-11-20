/** RFC 4180 reader: quoted commas/newlines and doubled quotes are preserved verbatim. */
export function parseCSV(text: string): string[][] {
  if (text.length > 1048576) throw Error("fileTooLarge");
  const records: string[][] = [];
  let record: string[] = [],
    cell = "",
    quoted = false,
    closed = false;
  const push = () => {
    record.push(cell);
    cell = "";
    closed = false;
  };
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"') {
        if (text[i + 1] === '"') {
          cell += '"';
          i++;
        } else {
          quoted = false;
          closed = true;
        }
      } else cell += c;
      continue;
    }
    if (c === '"') {
      if (cell || closed) throw Error("malformedCSV");
      quoted = true;
    } else if (c === ",") push();
    else if (c === "\n" || c === "\r") {
      push();
      records.push(record);
      record = [];
      if (c === "\r" && text[i + 1] === "\n") i++;
      if (records.length > 1001) throw Error("tooManyRows");
    } else {
      if (closed) throw Error("malformedCSV");
      cell += c;
    }
  }
  if (quoted) throw Error("malformedCSV");
  if (cell || record.length || closed) {
    push();
    records.push(record);
  }
  return records;
}
export const csvFields = [
  "source_id",
  "record_type",
  "duplicate_of_source_id",
  "lemma",
  "article",
  "pos",
  "plural",
  "sg_only",
  "pl_only",
  "verb_forms",
  "separable",
  "translation_uz",
  "translation_ru",
  "note_uz",
  "example_de",
  "example_uz",
  "pron_tip_uz",
  "ipa",
  "audio_word_url",
  "audio_example_url",
  "level",
  "lektion",
  "source",
  "source_sha256",
  "license_status",
  "status",
  "source_page",
  "source_row",
  "raw_de",
  "raw_uz",
  "qc_flags",
  "translation_uz_proposal",
  "example_de_proposal",
  "example_uz_proposal",
  "topic_slugs_proposal",
  "pron_tip_uz_proposal",
] as const;
export type CSVField = (typeof csvFields)[number];
export type IntakeRow = {
  line: number;
  values: Record<CSVField, string>;
  issues: string[];
};
export function inspectCSV(text: string) {
  const records = parseCSV(text.replace(/^\ufeff/, "")),
    header = records.shift();
  if (!header) throw Error("missingHeader");
  header[0] = header[0].replace(/^\ufeff/, "");
  if (
    header.length !== csvFields.length ||
    new Set(header).size !== header.length ||
    csvFields.some((key) => !header.includes(key))
  )
    throw Error("invalidHeader");
  const seen = new Set<string>();
  const rows: IntakeRow[] = records.map((cells, index) => {
    if (cells.length !== header.length) throw Error("columnCount");
    const values = Object.fromEntries(
        header.map((key, i) => [key, cells[i]]),
      ) as Record<CSVField, string>,
      issues: string[] = [];
    if (!values.source_id.trim() || seen.has(values.source_id))
      issues.push("sourceId");
    seen.add(values.source_id);
    if (values.duplicate_of_source_id) issues.push("duplicateReference");
    if (
      [
        "translation_uz_proposal",
        "example_de_proposal",
        "example_uz_proposal",
        "topic_slugs_proposal",
        "pron_tip_uz_proposal",
      ].some((key) => values[key as CSVField])
    )
      issues.push("proposalPending");
    if (!values.lemma.trim()) issues.push("lemma");
    if (!values.translation_uz.trim()) issues.push("translation");
    if (/[\u0400-\u04ff]/u.test(values.translation_uz)) issues.push("cyrillic");
    if (!values.source.trim() || !/^[a-f0-9]{64}$/i.test(values.source_sha256))
      issues.push("source");
    if (values.record_type !== "vocabulary") issues.push("recordType");
    if (!["noun", "verb", "adj", "adv", "phrase", "other"].includes(values.pos))
      issues.push("pos");
    if (values.article && !["der", "die", "das"].includes(values.article))
      issues.push("article");
    if (values.article && values.pos !== "noun") issues.push("article");
    if (values.pos === "noun" && !values.article) issues.push("article");
    if (
      ["sg_only", "pl_only", "separable"].some(
        (key) => !["true", "false"].includes(values[key as CSVField]),
      )
    )
      issues.push("boolean");
    if (values.sg_only === "true" && values.pl_only === "true")
      issues.push("number");
    if (
      values.pos === "noun" &&
      !values.plural &&
      values.sg_only !== "true" &&
      values.pl_only !== "true"
    )
      issues.push("plural");
    if (!/^(?:[1-9]|1[0-2])$/.test(values.lektion)) issues.push("lesson");
    if (
      values.license_status !== "internal_only" ||
      values.status !== "needs_review"
    )
      issues.push("scope");
    if (Object.values(values).some((value) => value.length > 10000))
      issues.push("longCell");
    try {
      const flags: unknown = JSON.parse(values.qc_flags);
      if (!Array.isArray(flags) || flags.some((f) => typeof f !== "string"))
        issues.push("flagsFormat");
      else if (flags.length) issues.push("sourceFlags");
    } catch {
      issues.push("flagsFormat");
    }
    return { line: index + 2, values, issues: [...new Set(issues)] };
  });
  if (!rows.length) throw Error("emptyFile");
  return {
    rows,
    total: rows.length,
    flagged: rows.filter((r) => r.issues.length).length,
    issues: Object.fromEntries(
      [...new Set(rows.flatMap((r) => r.issues))].map((key) => [
        key,
        rows.filter((r) => r.issues.includes(key)).length,
      ]),
    ),
  };
}
