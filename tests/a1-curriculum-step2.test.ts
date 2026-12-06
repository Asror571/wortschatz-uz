import { describe, expect, it } from "vitest";
import a0Curriculum from "@/data/a0_curriculum.json";
import a1Curriculum from "@/data/a1_curriculum.json";
import { findRoadmapLessonById, ROADMAP_UNITS } from "@/lib/roadmap/curriculum";

describe("Step 2: A0 + A1 JSON Curriculum (~25 topics, ~120 lessons, ~800 words)", () => {
  it("delivers >= 25 combined A0+A1 topics, >= 120 lessons, and >= 800 words", () => {
    const a0Topics = a0Curriculum.sections.length;
    const a1Topics = a1Curriculum.units.length;
    expect(a0Topics + a1Topics).toBeGreaterThanOrEqual(25);

    const a0Lessons = a0Curriculum.sections.reduce((s, sec) => s + sec.lessons.length, 0);
    const a1Lessons = a1Curriculum.units.reduce((s, u) => s + u.lessons.length, 0);
    expect(a0Lessons + a1Lessons).toBeGreaterThanOrEqual(120);

    const a0Words = a0Curriculum.sections.reduce(
      (s, sec) => s + sec.lessons.reduce((ls, l) => ls + l.words.length, 0),
      0,
    );
    const a1Words = a1Curriculum.units.reduce(
      (s, u) => s + u.lessons.reduce((ls, l) => ls + l.words.length, 0),
      0,
    );
    expect(a0Words + a1Words).toBeGreaterThanOrEqual(800);
  });

  it("ensures every A1 word has valid article, Uzbek translation, example, and provenance", () => {
    const seenIds = new Set<string>();
    const validArticles = new Set(["der", "die", "das", null]);

    for (const unit of a1Curriculum.units) {
      expect(unit.lessons.length).toBe(5);
      for (const lesson of unit.lessons) {
        expect(lesson.words.length).toBe(9);
        for (const w of lesson.words) {
          expect(seenIds.has(w.id)).toBe(false);
          seenIds.add(w.id);
          expect(w.lemma.trim().length).toBeGreaterThan(0);
          expect(w.translationUz.trim().length).toBeGreaterThan(0);
          expect(w.exampleDe.trim().length).toBeGreaterThan(0);
          expect(w.exampleUz.trim().length).toBeGreaterThan(0);
          expect(validArticles.has(w.article as string | null)).toBe(true);
          expect(w.status).toBe("verified");
          expect(w.license).toContain("CC BY-SA");
        }
      }
    }
  });

  it("wires all 10 A1 units (50 lessons) into ROADMAP_UNITS cleanly", () => {
    const a1RoadmapUnits = ROADMAP_UNITS.filter((u) => u.level === "A1");
    expect(a1RoadmapUnits).toHaveLength(10);
    expect(findRoadmapLessonById("a1-u1-l1")?.titleUz).toContain("Dars 1");
    expect(findRoadmapLessonById("a1-u10-l5")?.level).toBe("A1");
  });
});
