import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import {
  extractWiktionaryEntry,
  findTatoebaExamples,
  parseFrequencyTsv,
  verifyAgainstWiktionary,
} from "../scripts/import/wiktionary-verify.mjs";
import reviewQueueRaw from "@/data/review_queue.json";

describe("Step 1: Open-License Import Pipeline & Wiktionary Cross-Checker", () => {
  it("extracts article, plural, IPA, and Commons audio from kaikki.org JSONL", () => {
    const entry = extractWiktionaryEntry({
      word: "Brötchen",
      pos: "noun",
      tags: ["neuter"],
      forms: [{ form: "Brötchen", tags: ["plural"] }],
      sounds: [
        { ipa: "/ˈbʁøːtçən/" },
        { ogg_url: "https://upload.wikimedia.org/wikipedia/commons/de-Broetchen.ogg" },
      ],
      senses: [{ glosses: ["bread roll"] }],
    });

    expect(entry).toMatchObject({
      lemma: "Brötchen",
      pos: "noun",
      article: "das",
      plural: "Brötchen",
      ipa: "/ˈbʁøːtçən/",
      englishGloss: "bread roll",
      source: "kaikki/wiktionary",
      license: "CC BY-SA 4.0",
    });
    expect(entry?.commonsAudio).toContain("wikimedia.org");
  });

  it("parses Leipzig Corpora frequency TSV and matches short Tatoeba sentences", () => {
    const freq = parseFrequencyTsv("1\tHallo\t95000\n2\tBäckerei\t412\n");
    expect(freq.get("hallo")).toBe(1);
    expect(freq.get("bäckerei")).toBe(2);

    const matches = findTatoebaExamples("Bäckerei", [
      { id: "1", de: "Die Bäckerei öffnet um sechs Uhr." },
      { id: "2", de: "Das ist ein sehr langer Satz über etwas ganz anderes ohne das Wort." },
    ]);
    expect(matches).toHaveLength(1);
    expect(matches[0].id).toBe("1");
  });

  it("flags article and plural mismatches against Wiktionary for review_queue", () => {
    const truth = { article: "das", plural: "Brötchen" };
    const mismatch = verifyAgainstWiktionary(
      { pos: "noun", article: "der", plural: "Brötchens" },
      truth,
    );
    expect(mismatch).toContain("Artikl mos emas");
    expect(mismatch).toContain("Ko‘plik mos emas");

    const clean = verifyAgainstWiktionary(
      { pos: "noun", article: "das", plural: "Brötchen" },
      truth,
    );
    expect(clean).toBeNull();
  });

  it("seeds valid review_queue.json with provenance and applies SQL migration cleanly", async () => {
    expect(reviewQueueRaw.items.length).toBeGreaterThanOrEqual(3);
    for (const item of reviewQueueRaw.items) {
      expect(["draft", "verified", "rejected"]).toContain(item.status);
      expect(item.source.length).toBeGreaterThan(2);
      expect(item.license.length).toBeGreaterThan(2);
    }

    const db = new PGlite();
    await db.exec("CREATE TABLE IF NOT EXISTS public.users (id uuid primary key);");
    const sql = fs.readFileSync(
      path.resolve("supabase/migrations/202612060001_content_pipeline_and_review_queue.sql"),
      "utf8",
    );
    await db.exec(sql);
    await db.exec(`
      INSERT INTO public.review_queue (lemma, article, translation_uz, status, source, license)
      VALUES ('Bäckerei', 'die', 'nonvoyxona', 'draft', 'kaikki/wiktionary', 'CC BY-SA 4.0');
    `);
    const res = await db.query<{ lemma: string; status: string }>(
      "SELECT lemma, status FROM public.review_queue;",
    );
    expect(res.rows[0]).toEqual({ lemma: "Bäckerei", status: "draft" });
    await db.close();
  });
});
