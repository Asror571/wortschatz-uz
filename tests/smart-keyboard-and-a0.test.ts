import { describe, expect, it } from "vitest";
import { extractSpecialGermanChars } from "@/components/search/german-keyboard-bar";
import a0Curriculum from "@/data/a0_curriculum.json";

describe("Smart German Keyboard Bar (extractSpecialGermanChars)", () => {
  it("returns empty array when expected answer has no special German letters", () => {
    expect(extractSpecialGermanChars("Hallo")).toEqual([]);
    expect(extractSpecialGermanChars("der Apfel")).toEqual([]);
    expect(extractSpecialGermanChars("Ich komme aus Usbekistan")).toEqual([]);
  });

  it("extracts only unique special characters present in the expected answer", () => {
    expect(extractSpecialGermanChars("die Straße")).toEqual(["\u00DF"]);
    expect(extractSpecialGermanChars("das Mädchen")).toEqual(["ä"]);
    expect(extractSpecialGermanChars("schön, grüßen")).toEqual(["ö", "ü", "\u00DF"]);
    expect(extractSpecialGermanChars("Äpfel und Öl")).toEqual(["Ä", "Ö"]);
  });

  it("optionally mixes 1–2 distractors when includeDistractors is true", () => {
    const withDistractors = extractSpecialGermanChars("die Straße", {
      includeDistractors: true,
    });
    expect(withDistractors).toContain("\u00DF");
    expect(withDistractors.length).toBeGreaterThan(1);
    expect(withDistractors.length).toBeLessThanOrEqual(3);
  });
});

describe("A0 JSON Curriculum (data/a0_curriculum.json)", () => {
  it("contains 15 sections, 75 lessons, and 375 complete German-Uzbek words", () => {
    expect(a0Curriculum.sections.length).toBe(15);
    let lessonCount = 0;
    let wordCount = 0;
    const validArticles = new Set(["der", "die", "das", null]);

    for (const sec of a0Curriculum.sections) {
      expect(sec.titleUz.length).toBeGreaterThan(2);
      expect(sec.lessons.length).toBe(5);
      for (const ls of sec.lessons) {
        lessonCount += 1;
        expect(ls.words.length).toBe(5);
        for (const w of ls.words) {
          wordCount += 1;
          expect(w.lemma.trim().length).toBeGreaterThan(0);
          expect(w.translationUz.trim().length).toBeGreaterThan(0);
          expect(w.pronunciationUz.trim().length).toBeGreaterThan(0);
          expect(w.exampleDe.trim().length).toBeGreaterThan(0);
          expect(w.exampleUz.trim().length).toBeGreaterThan(0);
          expect(validArticles.has(w.article as string | null)).toBe(true);
        }
      }
    }

    expect(lessonCount).toBe(75);
    expect(wordCount).toBe(375);
  });
});
