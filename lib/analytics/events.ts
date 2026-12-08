"use client";

import { trackAnalyticsEventName } from "./lummeo-analytics";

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

/**
 * Emits a privacy-safe analytics event (no personal data) through the unified PostHog bridge.
 * Fails silently when offline or unconfigured.
 */
export function trackEvent(
  event: AnalyticsEventName,
  properties?: AnalyticsProperties,
  options?: { idempotencyKey?: string },
): void {
  if (typeof window === "undefined") return;
  trackAnalyticsEventName(
    event,
    (properties ?? {}) as Record<string, unknown>,
    options,
  );
}
