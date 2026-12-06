export type LummeoAnalyticsEvent =
  | { name: "onboarding_step_viewed"; props: { step: number } }
  | { name: "onboarding_completed"; props: { level: string; goal: string; daily_minutes: number } }
  | { name: "lesson_started"; props: { lesson_id: string; level: string } }
  | { name: "lesson_completed"; props: { lesson_id: string; score: number; stars: number; offline: boolean } }
  | { name: "exercise_answered"; props: { lesson_id: string; activity_type: string; correct: number; total: number } }
  | { name: "streak_continued"; props: { streak_days: number; freeze_used: boolean } }
  | { name: "d1_return"; props: { days_since_first: number } }
  | { name: "d7_return"; props: { days_since_first: number } }
  | { name: "d30_return"; props: { days_since_first: number } }
  | { name: "referral_sent"; props: { channel: "telegram" | "copy" } }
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

const FIRST_SEEN_KEY = "lummeo_first_seen_iso";
const RETURN_SENT_KEY = "lummeo_return_milestones_sent";

/**
 * Silently tracks D1 / D7 / D30 retention returns once per milestone (no PII).
 */
export function trackRetentionReturnIfDue(now: Date = new Date()): void {
  if (typeof window === "undefined") return;
  try {
    const existing = window.localStorage.getItem(FIRST_SEEN_KEY);
    if (!existing) {
      window.localStorage.setItem(FIRST_SEEN_KEY, now.toISOString());
      return;
    }
    const diffDays = Math.floor(
      (now.getTime() - Date.parse(existing)) / 86_400_000,
    );
    if (!Number.isFinite(diffDays) || diffDays < 1) return;

    const sentRaw = window.localStorage.getItem(RETURN_SENT_KEY);
    const sent: string[] = sentRaw ? (JSON.parse(sentRaw) as string[]) : [];

    const checkMilestone = (day: 1 | 7 | 30, name: "d1_return" | "d7_return" | "d30_return") => {
      if (diffDays >= day && !sent.includes(name)) {
        trackLummeoEvent({ name, props: { days_since_first: diffDays } });
        sent.push(name);
      }
    };

    checkMilestone(1, "d1_return");
    checkMilestone(7, "d7_return");
    checkMilestone(30, "d30_return");
    window.localStorage.setItem(RETURN_SENT_KEY, JSON.stringify(sent));
  } catch {
    // ignore storage errors
  }
}
