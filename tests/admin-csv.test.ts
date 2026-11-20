import { it, expect } from "vitest";
import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { parseCSV, inspectCSV, csvFields } from "../lib/admin/csv";
import { readAdminBody } from "../lib/admin/body";
import { bulkInput, resourceAction } from "../lib/admin/resources";
function csv(overrides: Record<string, string> = {}) {
  const row = Object.fromEntries(csvFields.map((k) => [k, ""]));
  Object.assign(
    row,
    {
      source_id: "fixture-1",
      record_type: "vocabulary",
      lemma: "FIXTURE",
      pos: "other",
      sg_only: "false",
      pl_only: "false",
      separable: "false",
      translation_uz: "Fixture value",
      lektion: "1",
      source: "TEST ONLY",
      source_sha256: "a".repeat(64),
      license_status: "internal_only",
      status: "needs_review",
      qc_flags: "[]",
    },
    overrides,
  );
  return (
    csvFields.join(",") +
    "\r\n" +
    csvFields.map((k) => '"' + row[k].replaceAll('"', '""') + '"').join(",") +
    "\r\n"
  );
}
it("CSV reader preserves quoted commas, literal quotes, CRLF and embedded newlines", () => {
  expect(parseCSV('a,b\r\n"x,y","line1\r\nline2 ""quote"""\r\n')).toEqual([
    ["a", "b"],
    ["x,y", 'line1\r\nline2 "quote"'],
  ]);
});
it("CSV rejects unmatched quotes, trailing junk, duplicate headers and inconsistent columns", () => {
  for (const value of ['a\n"unterminated', 'a\n"x"junk'])
    expect(() => parseCSV(value)).toThrow();
  expect(() =>
    inspectCSV(csv().replace("source_id,record_type", "source_id,source_id")),
  ).toThrow("invalidHeader");
  expect(() => inspectCSV(csv() + "broken\n")).toThrow("columnCount");
});
it("UTF-8 BOM and fully quoted headers work without changing source cells", () => {
  const input = csv({ translation_uz: 'Fixture, "quote"\nnext' });
  const result = inspectCSV(
    "\ufeff" +
      input.replace(
        csvFields.join(","),
        csvFields.map((k) => '"' + k + '"').join(","),
      ),
  );
  expect(result.total).toBe(1);
  expect(result.rows[0].values.translation_uz).toBe('Fixture, "quote"\nnext');
  expect(result.flagged).toBe(0);
});
it("QC only flags source errors; it never translates or silently changes requested publication scope", () => {
  const input = csv({
      translation_uz: "кирилл",
      pos: "noun",
      article: "",
      plural: "",
      status: "published",
      license_status: "own",
    }),
    result = inspectCSV(input);
  expect(result.rows[0].issues).toEqual(
    expect.arrayContaining(["cyrillic", "article", "plural", "scope"]),
  );
  expect(result.rows[0].values.translation_uz).toBe("кирилл");
  expect(result.rows[0].values.status).toBe("published");
});
it.skipIf(
  !existsSync(new URL("../artifacts/import/words_import.csv", import.meta.url)),
)(
  "original repository import CSV is readable with every source record preserved",
  async () => {
    const path = new URL(
      "../artifacts/import/words_import.csv",
      import.meta.url,
    );
    const input = await readFile(path, "utf8");
    const result = inspectCSV(input);
    expect(result.total).toBe(739);
    expect(result.rows[0].values.source_id).toBe("p01-r001");
  },
);
it("body bounds count UTF-8 bytes, reject oversized streams and reject invalid UTF-8", async () => {
  expect(
    await readAdminBody(
      new Request("http://local.test", { method: "POST", body: "ö" }),
      2,
    ),
  ).toBe("ö");
  expect(
    await readAdminBody(
      new Request("http://local.test", { method: "POST", body: "öö" }),
      3,
    ),
  ).toBeNull();
  await expect(
    readAdminBody(
      new Request("http://local.test", {
        method: "POST",
        body: new Uint8Array([0xff]),
      }),
      5,
    ),
  ).rejects.toThrow();
});
it("bulk and resource schemas require explicit confirmation, revisions and source-only membership", () => {
  const id = "e0000000-0000-4000-8000-000000000001";
  expect(
    bulkInput.safeParse({
      lektion: 1,
      items: [{ id, revision: 0 }],
      reason: "fixture",
    }).success,
  ).toBe(false);
  expect(
    resourceAction.safeParse({
      kind: "category",
      action: "save",
      id: null,
      revision: 0,
      reason: "fixture",
      data: {
        slug: "fixture",
        title_uz: "fixture",
        type: "topic",
        sort_order: 0,
        icon: null,
        word_ids: [id, id],
      },
    }).success,
  ).toBe(false);
});
it("declared duplicates and proposal columns remain flagged and separate from source translation", () => {
  const result = inspectCSV(
    csv({
      duplicate_of_source_id: "fixture-earlier",
      translation_uz: "Fixture current",
      translation_uz_proposal: "Fixture suggestion",
    }),
  );
  expect(result.rows[0].issues).toEqual(
    expect.arrayContaining(["duplicateReference", "proposalPending"]),
  );
  expect(result.rows[0].values.translation_uz).toBe("Fixture current");
  expect(result.rows[0].values.translation_uz_proposal).toBe(
    "Fixture suggestion",
  );
});
