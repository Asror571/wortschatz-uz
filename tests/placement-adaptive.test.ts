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

  it("has enough B2 items to cover a full session without exhausting the ceiling level", () => {
    // B2 is the ceiling level (PLACEMENT_LEVEL_ORDER excludes C1), so a
    // strong learner who climbs straight to B2 can be asked every
    // remaining question at that level. Too few items here means the
    // engine falls back to repeating adjacent-level questions instead of
    // discriminating within B2 (the bug this test guards against).
    const b2Items = PLACEMENT_POOL.filter((q) => q.level === "B2");
    expect(b2Items.length).toBeGreaterThanOrEqual(8);
    expect(
      b2Items.filter((q) => q.skill === "lesen").length,
    ).toBeGreaterThanOrEqual(3);
    expect(
      b2Items.filter((q) => q.skill === "hoeren").length,
    ).toBeGreaterThanOrEqual(3);
  });
});
