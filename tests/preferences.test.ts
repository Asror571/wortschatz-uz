import { it, expect } from "vitest";
import {
  preferenceInputSchema,
  experienceSchema,
} from "../lib/preferences/schema";
it("validates finite preference choices and rejects unknown settings", () => {
  const p = {
    ...experienceSchema.parse({}),
    daily_goal: 10,
    typing_mode: "lenient",
    autoplay: false,
    dark_mode: false,
  };
  expect(preferenceInputSchema.safeParse(p).success).toBe(true);
  for (const patch of [
    { theme: "invalid" },
    { daily_goal: 100 },
    { session_length: 1000 },
    { audio_speed: 0 },
    { effects: "off" },
    { role: "admin" },
  ])
    expect(preferenceInputSchema.safeParse({ ...p, ...patch }).success).toBe(
      false,
    );
});
