import { z } from "zod";
import { learningProfileSchema, type OnboardingInput } from "./schema";
export async function saveLearningProfile(profile: OnboardingInput) {
  const response = await fetch("/api/learn/profile", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(profile),
  });
  if (!response.ok) throw new Error("profileSave");
  return z
    .object({ profile: learningProfileSchema })
    .parse(await response.json()).profile;
}
