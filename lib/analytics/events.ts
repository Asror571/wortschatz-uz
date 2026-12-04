"use client";

export type AnalyticsEventName =
  | "onboarding_level_selected"
  | "a0_lesson_started"
  | "a0_lesson_completed"
  | "placement_started"
  | "placement_completed"
  | "test_module_started"
  | "test_module_completed"
  | "test_completed"
  | "writing_submitted"
  | "speaking_submitted"
  | "review_session_completed"
  | "feature_used"
  | "word_shorts_viewed"
  | "top_words_opened"
  | "referral_shared"
  | "survey_submitted"
  | "offline_pack_downloaded";

export type AnalyticsProperties = Record<
  string,
  string | number | boolean | null | undefined
>;

type PostHogLike = {
  capture?: (event: string, properties?: AnalyticsProperties) => void;
};

declare global {
  interface Window {
    posthog?: PostHogLike;
  }
}

const PII_KEYS = new Set([
  "email",
  "phone",
  "name",
  "full_name",
  "username",
  "telegram_id",
  "user_id",
  "ip",
]);

function stripPii(props?: AnalyticsProperties): AnalyticsProperties {
  if (!props) return {};
  const clean: AnalyticsProperties = {};
  for (const [k, v] of Object.entries(props)) {
    if (PII_KEYS.has(k.toLowerCase())) continue;
    if (v !== undefined) clean[k] = v;
  }
  return clean;
}

/**
 * Emits a privacy-safe analytics event (no personal data).
 * Uses PostHog if available on window, and fails silently offline.
 */
export function trackEvent(
  event: AnalyticsEventName,
  properties?: AnalyticsProperties,
): void {
  if (typeof window === "undefined") return;
  const payload = stripPii(properties);
  try {
    if (typeof window.posthog?.capture === "function") {
      window.posthog.capture(event, payload);
    }
  } catch {
    // Non-blocking analytics
  }
}
