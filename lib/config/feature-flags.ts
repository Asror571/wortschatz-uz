/**
 * Backend/code-level Feature Flag registry (Step 5).
 *
 * Lummeo is currently 100% FREE:
 * - Every feature flag defaults to `true` (all lessons, tests, AI tutor, pronunciation, offline open to everyone).
 * - Zero paywall, zero lock icons, zero Premium UI anywhere in the app.
 */

export type LummeoFeatureFlag =
  | "a0Path"
  | "a1Roadmap"
  | "a2B1Roadmap"
  | "mockTests"
  | "aiTutor"
  | "pronunciationCheck"
  | "offlineLessons"
  | "unlimitedLessons";

export type UserPlanCode = "free_full" | "premium";

export const FEATURE_FLAGS: Record<LummeoFeatureFlag, boolean> = {
  a0Path: true,
  a1Roadmap: true,
  a2B1Roadmap: true,
  mockTests: true,
  aiTutor: true,
  pronunciationCheck: true,
  offlineLessons: true,
  unlimitedLessons: true,
};

export function isPremium(plan?: string | null): boolean {
  return plan === "premium";
}

/**
 * Evaluates whether a capability is enabled for the user.
 * Currently all flags default to `true` so every learner gets full free access.
 */
export function isFeatureEnabled(
  flag: LummeoFeatureFlag,
  _plan: UserPlanCode = "free_full",
): boolean {
  void _plan;
  return FEATURE_FLAGS[flag] === true;
}
