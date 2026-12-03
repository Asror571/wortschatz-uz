import { describe, expect, it } from "vitest";
import {
  advancePlacement,
  computePlacementResult,
  createInitialPlacementState,
  selectNextPlacementQuestion,
} from "@/lib/cefr-tests/placement";
import { PLACEMENT_POOL } from "@/lib/cefr-tests/bank";

describe("Adaptive placement engine", () => {
  it("stops kindly and places in A0 after 3 consecutive 'Bilmayman' taps", () => {
    let state = createInitialPlacementState();
    for (let i = 0; i < 3; i++) {
      const q = selectNextPlacementQuestion(PLACEMENT_POOL, state)!;
      state = advancePlacement(state, {
        questionId: q.id,
        level: q.level,
        skill: q.skill,
        correct: false,
        isUnknown: true,
      });
    }
    expect(state.finished).toBe(true);
    expect(state.earlyStoppedToA0).toBe(true);
    const result = computePlacementResult(state);
    expect(result.estimatedLevel).toBe("A0");
    expect(result.headlineUz).toContain("Siz noldan boshlashingiz mumkin");
    expect(result.recommendedHref).toBe("/a0");
  });

  it("steps up difficulty on correct answers and estimates B2 for strong learners", () => {
    let state = createInitialPlacementState();
    while (!state.finished) {
      const q = selectNextPlacementQuestion(PLACEMENT_POOL, state);
      if (!q) break;
      state = advancePlacement(state, {
        questionId: q.id,
        level: q.level,
        skill: q.skill,
        correct: true,
        isUnknown: false,
      });
    }
    const result = computePlacementResult(state);
    expect(result.estimatedLevel).toBe("B2");
    expect(result.lesenPct).toBe(100);
    expect(result.hoerenPct).toBe(100);
  });

  it("alternates Lesen and Hören questions when available", () => {
    let state = createInitialPlacementState();
    const first = selectNextPlacementQuestion(PLACEMENT_POOL, state)!;
    state = advancePlacement(state, {
      questionId: first.id,
      level: first.level,
      skill: first.skill,
      correct: true,
      isUnknown: false,
    });
    const second = selectNextPlacementQuestion(PLACEMENT_POOL, state)!;
    expect(first.skill).toBe("lesen");
    expect(second.skill).toBe("hoeren");
  });
});
