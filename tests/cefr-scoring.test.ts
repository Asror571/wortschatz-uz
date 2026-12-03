import { describe, expect, it } from "vitest";
import {
  AI_DISCLAIMER_UZ,
  computeSpeakingScorePct,
  computeWritingScorePct,
  evaluateOverallTest,
  scoreObjectiveModule,
  speakingRubricSchema,
  writingRubricSchema,
} from "@/lib/cefr-tests/scoring";
import { getAllCefrTestSets } from "@/lib/cefr-tests/bank";

describe("CEFR 4-skill scoring and test bank", () => {
  it("scores objective modules with ß/ss tolerance and configurable pass threshold", () => {
    const res = scoreObjectiveModule(
      [
        { userAnswer: "Strasse", correctAnswer: "Straße" },
        { userAnswer: "24", correctAnswer: "24" },
        { userAnswer: "Falsch", correctAnswer: "Richtig" },
      ],
      60,
    );
    expect(res.correct).toBe(2);
    expect(res.total).toBe(3);
    expect(res.scorePct).toBe(67);
    expect(res.passed).toBe(true);
  });

  it("validates Schreiben and Sprechen rubrics with zod and computes exact percentages", () => {
    const w = writingRubricSchema.parse({
      criteria: {
        aufgabenerfuellung: 4,
        kohaerenz: 4,
        wortschatz: 3,
        strukturen: 3,
      },
      scorePct: 70,
      corrections: [
        { original: "ich gehen", fixed: "ich gehe", noteUz: "ich + -e" },
      ],
      strengthsUz: ["Tuzilma aniq"],
      nextStepsUz: ["Fe’l tuslanishini mashq qiling"],
      summaryUz: "Yaxshi natija",
      disclaimerUz: AI_DISCLAIMER_UZ,
    });
    expect(computeWritingScorePct(w.criteria)).toBe(70);

    const s = speakingRubricSchema.parse({
      criteria: {
        aufgabenerfuellung: 4,
        fluessigkeit: 3,
        wortschatz: 4,
        strukturen: 3,
        aussprache: 4,
      },
      scorePct: 72,
      transcript: "Hallo, ich heiße Ali.",
      corrections: [
        {
          original: "ich bin 20 Jahr",
          fixed: "ich bin 20 Jahre alt",
          noteUz: "Ko‘plik",
        },
      ],
      strengthsUz: ["Aniq talaffuz"],
      nextStepsUz: ["Ko‘proq bog‘lovchi ishlating"],
      summaryUz: "Barakalla",
      disclaimerUz: AI_DISCLAIMER_UZ,
    });
    expect(computeSpeakingScorePct(s.criteria)).toBe(72);
  });

  it("uses encouraging non-shaming copy when failed and highlights weakest skill", () => {
    const verdict = evaluateOverallTest(
      "A2",
      { lesen: 75, hoeren: 40, schreiben: 60, sprechen: 55 },
      60,
    );
    expect(verdict.passed).toBe(false);
    expect(verdict.headlineUz).toBe("Hali tayyor emas, mana reja");
    expect(verdict.weakestSkill).toBe("hoeren");
    expect(verdict.recommendations.length).toBeGreaterThan(0);
  });

  it("provides 2 distinct sets per level A1 to B2 with all 4 skills populated", () => {
    const sets = getAllCefrTestSets(false);
    expect(sets.length).toBe(8);
    for (const set of sets) {
      expect(set.lesen.length).toBe(15);
      expect(set.hoeren.length).toBe(10);
      expect(set.schreiben.length).toBeGreaterThanOrEqual(1);
      expect(set.sprechen.length).toBeGreaterThanOrEqual(2);
    }
  });
});
