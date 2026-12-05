export type LummeoAnalyticsEvent =
  | { name: "onboarding_step_viewed"; props: { step: number } }
  | { name: "onboarding_completed"; props: { level: string; goal: string; daily_minutes: number } }
  | { name: "lesson_started"; props: { lesson_id: string; level: string } }
  | { name: "lesson_completed"; props: { lesson_id: string; score: number; stars: number; offline: boolean } }
  | { name: "search_executed"; props: { direction: "auto" | "de" | "uz"; result_count: number; took_ms: number } }
  | { name: "search_no_result"; props: { direction: "auto" | "de" | "uz"; length: number } }
  | { name: "essay_checked"; props: { level: string; score: number; word_count: number } }
  | { name: "test_completed"; props: { kind: "placement" | "skill" | "full"; estimated_level: string; score: number } }
  | { name: "retention_ping"; props: { cohort_day: "D1" | "D7" | "D30" } };

const PII_KEYS = new Set(["email", "phone", "name", "display_name", "token", "password", "text", "essay"]);

/**
 * Strips any accidental PII keys before dispatching to PostHog or Plausible.
 */
export function sanitizeAnalyticsProps(
  props: Record<string, unknown>,
): Record<string, string | number | boolean> {
  const clean: Record<string, string | number | boolean> = {};
  for (const [k, v] of Object.entries(props)) {
    if (PII_KEYS.has(k.toLowerCase())) continue;
    if (typeof v === "string" || typeof v === "number" || typeof v === "boolean") {
      clean[k] = v;
    }
  }
  return clean;
}

export function trackLummeoEvent(event: LummeoAnalyticsEvent): void {
  if (typeof window === "undefined") return;
  const safeProps = sanitizeAnalyticsProps(event.props as Record<string, unknown>);

  // Plausible support (cookieless, privacy-first)
  const w = window as unknown as {
    plausible?: (name: string, opts?: { props?: Record<string, unknown> }) => void;
    posthog?: { capture: (name: string, props?: Record<string, unknown>) => void };
  };

  try {
    if (typeof w.plausible === "function") {
      w.plausible(event.name, { props: safeProps });
    }
    if (w.posthog && typeof w.posthog.capture === "function") {
      w.posthog.capture(event.name, safeProps);
    }
  } catch {
    // Analytics must never break user flows
  }
}
