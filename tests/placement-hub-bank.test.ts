import { describe, expect, it } from "vitest";
import { PLACEMENT_BANK } from "@/components/tests/level-tests-hub";

describe("LevelTestsHub placement bank — avoids repeating questions mid-test", () => {
  // Regression guard for a real self-study bug: the "Daraja testi" entry
  // point on /tests runs its own inline adaptive placement flow (separate
  // from lib/cefr-tests/placement.ts, which a different route uses), and
  // selects questions via `placementList[answeredCount % placementList.length]`.
  // With only 2 questions per level, any test session that spends more than
  // 2 questions at one difficulty (very likely across a ~20-question test,
  // since createPlacementSession's staircase algorithm converges and stays
  // near one level) showed the exact same question again verbatim.
  it("gives every level at least 6 unique questions", () => {
    for (const [level, items] of Object.entries(PLACEMENT_BANK)) {
      expect(
        items.length,
        `${level} has too few placement items`,
      ).toBeGreaterThanOrEqual(6);
      const prompts = new Set(items.map((i) => i.promptDe));
      expect(prompts.size, `${level} has duplicate prompts`).toBe(items.length);
    }
  });

  it("has a valid correct-index and 4 options for every item", () => {
    for (const items of Object.values(PLACEMENT_BANK)) {
      for (const item of items) {
        expect(item.options).toHaveLength(4);
        expect(item.correct).toBeGreaterThanOrEqual(0);
        expect(item.correct).toBeLessThan(item.options.length);
      }
    }
  });
});
