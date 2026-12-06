import { describe, expect, it } from "vitest";
import {
  buildSentenceTokens,
  generateVariedLessonActivities,
  selectMiniDialogForTopic,
} from "@/lib/lesson-engine/exercise-generator";
import { findRoadmapLessonById } from "@/lib/roadmap/curriculum";

describe("Step 3: Template-Based Exercise Generator & New Exercise Types", () => {
  it("generates 6–10 varied exercises from a lesson word list without repeating identical sequences", () => {
    const l2 = findRoadmapLessonById("a1-u1-l2")!;
    const l3 = findRoadmapLessonById("a1-u1-l3")!;

    const seq2 = generateVariedLessonActivities(l2.id, l2.words).map((a) => a.type);
    const seq3 = generateVariedLessonActivities(l3.id, l3.words).map((a) => a.type);

    expect(seq2.length).toBeGreaterThanOrEqual(6);
    expect(seq2.length).toBeLessThanOrEqual(10);
    expect(seq2).toContain("sentence_builder");
    expect(seq2).toContain("quiz_gap_fill");
    expect(seq2).toContain("mini_dialog");
    expect(seq2).toContain("quiz_typing");
    expect(seq2.join(",")).not.toBe(seq3.join(","));
  });

  it("scrambles German sentences deterministically while preserving all tokens", () => {
    const { correctTokens, scrambledTokens } = buildSentenceTokens(
      "Ich möchte bitte ein frisches Brot.",
      5,
    );
    expect(correctTokens).toEqual([
      "Ich",
      "möchte",
      "bitte",
      "ein",
      "frisches",
      "Brot",
    ]);
    expect(scrambledTokens).toHaveLength(correctTokens.length);
    expect([...scrambledTokens].sort()).toEqual([...correctTokens].sort());
    expect(scrambledTokens.join(" ")).not.toBe(correctTokens.join(" "));
  });

  it("returns topic-appropriate mini-dialogs with valid reply options", () => {
    for (const topic of ["ovqat", "sogliq", "ish", "shahar", "sayohat", "kundalik"]) {
      const dlg = selectMiniDialogForTopic(topic);
      expect(dlg.turnsBefore.length).toBeGreaterThanOrEqual(1);
      expect(dlg.options.length).toBeGreaterThanOrEqual(3);
      expect(dlg.correctIndex).toBeGreaterThanOrEqual(0);
      expect(dlg.correctIndex).toBeLessThan(dlg.options.length);
    }
  });
});
