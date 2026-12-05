import { describe, expect, it } from "vitest";
import {
  parseCsvText,
  validateAndDedupeContentRows,
} from "@/scripts/content-import.mjs";

describe("Phase 4 Content Import CLI validator & deduper", () => {
  it("parses CSV, validates required fields, dedupes by lemma+POS, and maps media", () => {
    const csv = [
      "lemma,pos,article,translation_uz,cefr",
      "Apfel,noun,der,olma,A1",
      "apfel,noun,der,olma duplicate,A1",
      "lernen,verb,,o‘rganmoq,A1",
      "Haus,noun,,uy missing article,A1",
      ",verb,,missing lemma,A1",
    ].join("\n");

    const rows = parseCsvText(csv);
    const report = validateAndDedupeContentRows(rows, {
      apfel: {
        audio_url: "https://cdn.lummeo.uz/audio/apfel.mp3",
        image_url: "https://cdn.lummeo.uz/img/apfel.webp",
      },
    });

    expect(report.valid).toHaveLength(2);
    expect(report.duplicatesSkipped).toBe(1);
    expect(report.errors).toHaveLength(2);
    expect(report.valid[0].audio_word_url).toBe(
      "https://cdn.lummeo.uz/audio/apfel.mp3",
    );
    expect(report.valid[0].image_url).toBe(
      "https://cdn.lummeo.uz/img/apfel.webp",
    );
  });
});
