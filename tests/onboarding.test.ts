import { describe, it, expect } from "vitest";
import {
  onboardingInputSchema,
  defaults,
  learningProfileSchema,
} from "../lib/onboarding/schema";
describe("onboarding input", () => {
  it("accepts a quick start without forcing account or topic selection", () => {
    expect(onboardingInputSchema.parse(defaults)).toEqual(defaults);
  });
  it("rejects unsupported goals, invented levels and duplicate topics", () => {
    expect(
      onboardingInputSchema.safeParse({ ...defaults, daily_goal: 999 }).success,
    ).toBe(false);
    expect(
      onboardingInputSchema.safeParse({ ...defaults, level: "C2" }).success,
    ).toBe(false);
    const id = "40000000-0000-4000-8000-000000000001";
    expect(
      onboardingInputSchema.safeParse({ ...defaults, topic_ids: [id, id] })
        .success,
    ).toBe(false);
    expect(
      onboardingInputSchema.safeParse({
        ...defaults,
        topic_ids: Array.from(
          { length: 4 },
          (_, i) => `40000000-0000-4000-8000-00000000000${i + 1}`,
        ),
      }).success,
    ).toBe(false);
  });
  it("requires a real persisted timestamp for an account profile", () => {
    expect(learningProfileSchema.safeParse(defaults).success).toBe(false);
    expect(
      learningProfileSchema.parse({
        ...defaults,
        completed_at: "2026-11-17T10:00:00Z",
      }).daily_goal,
    ).toBe(10);
  });
});
