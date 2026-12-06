import { describe, expect, it } from "vitest";
import {
  FEATURE_FLAGS,
  isFeatureEnabled,
  isPremium,
  type LummeoFeatureFlag,
} from "@/lib/config/feature-flags";
import { sanitizeAnalyticsProps } from "@/lib/analytics/lummeo-analytics";

describe("Step 5: Free-All-Access Feature Flags & Zero-PII Product Analytics", () => {
  it("keeps every feature flag enabled (true) for free_full learners", () => {
    const allFlags = Object.keys(FEATURE_FLAGS) as LummeoFeatureFlag[];
    expect(allFlags.length).toBeGreaterThanOrEqual(8);
    for (const flag of allFlags) {
      expect(isFeatureEnabled(flag, "free_full")).toBe(true);
    }
    expect(isPremium("free_full")).toBe(false);
    expect(isPremium("premium")).toBe(true);
  });

  it("strips all PII keys from analytics payloads", () => {
    const clean = sanitizeAnalyticsProps({
      lesson_id: "a1-u1-l1",
      score: 95,
      email: "user@example.com",
      phone: "+998901234567",
      name: "Asrorbek",
      token: "secret",
      text: "private essay",
    });
    expect(clean).toEqual({ lesson_id: "a1-u1-l1", score: 95 });
  });
});
