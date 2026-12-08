import {
  detectAnalyticsPlatform,
  loadCampaignAttribution,
  type AnalyticsPlatform,
} from "./campaign";
import {
  detectIsTestTraffic,
  getPostHogClientConfig,
  type AnalyticsEnvironment,
} from "./posthog-config";

export type LummeoAnalyticsEvent =
  | {
      name: "lummeo_entry";
      props?: {
        path?: string;
        entry_mode?: "guest" | "authenticated";
        locale?: string;
      };
    }
  | { name: "onboarding_step_viewed"; props: { step: number } }
  | {
      name: "onboarding_completed";
      props: { level: string; goal: string; daily_minutes: number };
    }
  | {
      name: "lesson_started";
      props: {
        lesson_id: string;
        level: string;
        unit_id?: string;
        attempt_id?: string;
      };
    }
  | {
      name: "lesson_completed";
      props: {
        lesson_id: string;
        level?: string;
        unit_id?: string;
        attempt_id?: string;
        score: number;
        stars: number;
        offline: boolean;
      };
    }
  | {
      name: "vocabulary_practice_started";
      props: {
        lesson_id: string;
        level?: string;
        mode?: string;
        total: number;
        attempt_id?: string;
      };
    }
  | {
      name: "vocabulary_practice_completed";
      props: {
        lesson_id: string;
        level?: string;
        mode?: string;
        score: number;
        correct: number;
        total: number;
        attempt_id?: string;
      };
    }
  | {
      name: "mock_started";
      props: {
        kind: "mock" | "placement";
        test_id: string;
        level?: string;
        skill?: string;
        mode?: string;
        attempt_id?: string;
      };
    }
  | {
      name: "mock_completed";
      props: {
        kind: "mock" | "placement";
        test_id: string;
        level?: string;
        estimated_level?: string;
        skill?: string;
        mode?: string;
        score?: number;
        correct?: number;
        total?: number;
        passed?: boolean;
        attempt_id?: string;
      };
    }
  | {
      name: "learning_flow_failed";
      props: {
        flow:
          | "auth"
          | "catalog"
          | "lesson"
          | "vocabulary_practice"
          | "mock"
          | "placement";
        error_code: string;
        level?: string;
        lesson_id?: string;
        test_id?: string;
        kind?: string;
      };
    }
  | {
      name: "exercise_answered";
      props: {
        lesson_id: string;
        activity_type: string;
        correct: number;
        total: number;
      };
    }
  | {
      name: "streak_continued";
      props: { streak_days: number; freeze_used: boolean };
    }
  | { name: "d1_return"; props: { days_since_first: number } }
  | { name: "d7_return"; props: { days_since_first: number } }
  | { name: "d30_return"; props: { days_since_first: number } }
  | { name: "referral_sent"; props: { channel: "telegram" | "copy" } }
  | {
      name: "search_executed";
      props: {
        direction: "auto" | "de" | "uz";
        result_count: number;
        took_ms: number;
      };
    }
  | {
      name: "search_no_result";
      props: { direction: "auto" | "de" | "uz"; length: number };
    }
  | {
      name: "essay_checked";
      props: { level: string; score: number; word_count: number };
    }
  | {
      name: "test_completed";
      props: {
        kind: "placement" | "skill" | "full";
        estimated_level: string;
        score: number;
      };
    }
  | { name: "retention_ping"; props: { cohort_day: "D1" | "D7" | "D30" } };

/**
 * Strict allowlist of non-PII properties accepted by PostHog analytics.
 * Any unlisted key (including email, phone, name, initData, token, query, essay, audio, answer text)
 * is silently dropped before serialization or network transmission.
 */
export const ALLOWED_ANALYTICS_KEYS = new Set<string>([
  "platform",
  "environment",
  "is_test",
  "campaign_id",
  "source",
  "content_variant",
  "locale",
  "path",
  "entry_mode",
  "$insert_id",
  "level",
  "lesson_id",
  "unit_id",
  "section_id",
  "unit_slug",
  "lesson_slug",
  "test_id",
  "set_slug",
  "kind",
  "skill",
  "mode",
  "activity_type",
  "score",
  "score_pct",
  "stars",
  "correct",
  "total",
  "cards_reviewed",
  "good_count",
  "offline",
  "attempt_id",
  "estimated_level",
  "lesen_pct",
  "hoeren_pct",
  "early_stopped_a0",
  "passed",
  "retry",
  "flow",
  "error_code",
  "streak_days",
  "freeze_used",
  "cohort_day",
  "days_since_first",
  "direction",
  "result_count",
  "took_ms",
  "length",
  "word_count",
  "step",
  "goal",
  "daily_minutes",
  "channel",
  "xp_earned",
  "lemma",
  "count",
  "action",
]);

function isUnsafeStringValue(key: string, val: string): boolean {
  if (val.length > 128) return true;
  if (key === "path" && (val.includes("?") || val.includes("#"))) return true;
  const lower = val.toLowerCase();
  if (val.includes("@")) return true;
  if (
    lower.includes("initdata") ||
    lower.includes("query_id=") ||
    lower.includes("auth_date=") ||
    lower.includes("hash=") ||
    lower.includes("bearer ") ||
    val.startsWith("eyJ")
  ) {
    return true;
  }
  return false;
}

/**
 * Sanitizes analytics properties against a strict key allowlist and value safety rules.
 */
export function sanitizeAnalyticsProps(
  props: Record<string, unknown>,
): Record<string, string | number | boolean> {
  const clean: Record<string, string | number | boolean> = {};
  for (const [k, v] of Object.entries(props)) {
    if (!ALLOWED_ANALYTICS_KEYS.has(k)) continue;
    if (typeof v === "string") {
      if (!isUnsafeStringValue(k, v)) {
        clean[k] = v;
      }
    } else if (typeof v === "number") {
      if (Number.isFinite(v)) clean[k] = v;
    } else if (typeof v === "boolean") {
      clean[k] = v;
    }
  }
  return clean;
}

export interface AnalyticsRuntimeContext {
  platform: AnalyticsPlatform;
  environment: AnalyticsEnvironment;
  is_test: boolean;
  campaign_id?: string;
  source?: string;
  content_variant?: string;
  locale?: string;
}

export interface AnalyticsTransport {
  capture: (event: string, props: Record<string, string | number | boolean>) => void;
  identify?: (distinctId: string, props?: Record<string, string | number | boolean>) => void;
  reset?: () => void;
  register?: (props: Record<string, string | number | boolean>) => void;
}

const SENT_IDS_STORAGE_KEY = "lummeo_analytics_sent_v1";
const MAX_STORED_SENT_IDS = 200;

let activeTransport: AnalyticsTransport | null = null;
let overrideContext: Partial<AnalyticsRuntimeContext> = {};
let identifiedAccountId: string | null = null;
const sentIdempotencyCache = new Set<string>();

export function setAnalyticsTransport(transport: AnalyticsTransport | null): void {
  activeTransport = transport;
}

export function setAnalyticsContext(ctx: Partial<AnalyticsRuntimeContext>): void {
  overrideContext = { ...overrideContext, ...ctx };
  if (activeTransport?.register) {
    try {
      activeTransport.register(resolveBaseContextProps());
    } catch {
      // ignore non-critical analytics errors
    }
  }
}

export function resetAnalyticsDedupeCache(): void {
  sentIdempotencyCache.clear();
  identifiedAccountId = null;
  overrideContext = {};
  if (typeof window !== "undefined") {
    try {
      window.sessionStorage.removeItem(SENT_IDS_STORAGE_KEY);
    } catch {
      // ignore
    }
  }
}

function resolveBaseContextProps(): Record<string, string | number | boolean> {
  const cfg = getPostHogClientConfig();
  const isBrowser = typeof window !== "undefined";
  const platform =
    overrideContext.platform ??
    (isBrowser ? detectAnalyticsPlatform() : "web");
  const environment = overrideContext.environment ?? cfg.environment;
  const campaign = isBrowser ? loadCampaignAttribution() : null;

  let storedTestFlag: string | null = null;
  if (isBrowser) {
    try {
      storedTestFlag = window.localStorage.getItem("lummeo_is_test");
    } catch {
      storedTestFlag = null;
    }
  }

  const isTest =
    overrideContext.is_test ??
    detectIsTestTraffic({
      environment,
      hostname: isBrowser ? window.location.hostname : undefined,
      webdriver:
        isBrowser && typeof navigator !== "undefined"
          ? Boolean(navigator.webdriver)
          : false,
      searchParams: isBrowser
        ? new URLSearchParams(window.location.search)
        : undefined,
      storedTestFlag,
    });

  const campaignId = overrideContext.campaign_id ?? campaign?.campaign_id;
  const source = overrideContext.source ?? campaign?.source;
  const contentVariant =
    overrideContext.content_variant ?? campaign?.content_variant;
  const locale =
    overrideContext.locale ??
    (typeof document !== "undefined" ? document.documentElement.lang : undefined);

  return sanitizeAnalyticsProps({
    platform,
    environment,
    is_test: isTest,
    ...(campaignId ? { campaign_id: campaignId } : {}),
    ...(source ? { source } : {}),
    ...(contentVariant ? { content_variant: contentVariant } : {}),
    ...(locale ? { locale } : {}),
  });
}

function hasSentIdempotencyKey(key: string): boolean {
  if (sentIdempotencyCache.has(key)) return true;
  if (typeof window !== "undefined") {
    try {
      const raw = window.sessionStorage.getItem(SENT_IDS_STORAGE_KEY);
      if (raw) {
        const list = JSON.parse(raw) as string[];
        if (Array.isArray(list) && list.includes(key)) {
          sentIdempotencyCache.add(key);
          return true;
        }
      }
    } catch {
      // ignore
    }
  }
  return false;
}

function markSentIdempotencyKey(key: string): void {
  sentIdempotencyCache.add(key);
  if (typeof window !== "undefined") {
    try {
      const raw = window.sessionStorage.getItem(SENT_IDS_STORAGE_KEY);
      const list = raw ? (JSON.parse(raw) as string[]) : [];
      const next = Array.isArray(list)
        ? [...list.filter((item) => item !== key), key].slice(-MAX_STORED_SENT_IDS)
        : [key];
      window.sessionStorage.setItem(SENT_IDS_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  }
}

export function createAttemptId(prefix = "att"): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `${prefix}_${crypto.randomUUID()}`;
  }
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
}

export function getAnalyticsIdentifiedUserId(): string | null {
  return identifiedAccountId;
}

/**
 * Links Web and Telegram Mini App sessions to the exact same internal Lummeo user ID.
 */
export function identifyAnalyticsUser(
  accountId: string,
  options?: { isPilot?: boolean },
): void {
  const cleanId = accountId.trim();
  if (!cleanId) return;
  if (typeof options?.isPilot === "boolean") {
    setAnalyticsContext({ is_test: options.isPilot || undefined });
  }
  if (identifiedAccountId === cleanId) return;
  identifiedAccountId = cleanId;

  const base = resolveBaseContextProps();
  const safePersonProps = sanitizeAnalyticsProps({
    platform: base.platform,
    environment: base.environment,
    is_test: base.is_test,
    ...(base.campaign_id ? { campaign_id: base.campaign_id } : {}),
    ...(base.source ? { source: base.source } : {}),
    ...(base.content_variant ? { content_variant: base.content_variant } : {}),
  });

  try {
    if (activeTransport?.identify) {
      activeTransport.identify(cleanId, safePersonProps);
      return;
    }
    if (typeof window !== "undefined") {
      const w = window as unknown as {
        posthog?: {
          identify?: (id: string, props?: Record<string, unknown>) => void;
        };
      };
      w.posthog?.identify?.(cleanId, safePersonProps);
    }
  } catch {
    // Non-blocking analytics
  }
}

export function resetAnalyticsUser(): void {
  if (!identifiedAccountId) return;
  identifiedAccountId = null;
  try {
    if (activeTransport?.reset) {
      activeTransport.reset();
      return;
    }
    if (typeof window !== "undefined") {
      const w = window as unknown as { posthog?: { reset?: () => void } };
      w.posthog?.reset?.();
    }
  } catch {
    // Non-blocking analytics
  }
}

export interface TrackOptions {
  idempotencyKey?: string;
}

export function trackAnalyticsEventName(
  name: string,
  rawProps?: Record<string, unknown>,
  options?: TrackOptions,
): boolean {
  if (typeof window === "undefined" && !activeTransport) return false;

  const dedupeKey = options?.idempotencyKey;
  if (dedupeKey && hasSentIdempotencyKey(dedupeKey)) {
    return false;
  }

  const baseContext = resolveBaseContextProps();
  const safeProps = sanitizeAnalyticsProps({
    ...baseContext,
    ...(rawProps ?? {}),
    ...(dedupeKey ? { $insert_id: dedupeKey } : {}),
  });

  try {
    if (activeTransport) {
      activeTransport.capture(name, safeProps);
    } else if (typeof window !== "undefined") {
      const w = window as unknown as {
        plausible?: (n: string, opts?: { props?: Record<string, unknown> }) => void;
        posthog?: { capture?: (n: string, props?: Record<string, unknown>) => void };
      };
      if (typeof w.plausible === "function") {
        w.plausible(name, { props: safeProps });
      }
      if (w.posthog && typeof w.posthog.capture === "function") {
        w.posthog.capture(name, safeProps);
      }
    }
    if (dedupeKey) markSentIdempotencyKey(dedupeKey);
    return true;
  } catch {
    // Analytics must never break user flows
    return false;
  }
}

export function trackLummeoEvent(
  event: LummeoAnalyticsEvent,
  options?: TrackOptions,
): boolean {
  return trackAnalyticsEventName(
    event.name,
    (event.props ?? {}) as Record<string, unknown>,
    options,
  );
}

export function trackAnalyticsFailure(
  flow:
    | "auth"
    | "catalog"
    | "lesson"
    | "vocabulary_practice"
    | "mock"
    | "placement",
  errorCode: string,
  extra?: {
    level?: string;
    lesson_id?: string;
    test_id?: string;
    kind?: string;
  },
): void {
  const safeCode = errorCode
    .toLowerCase()
    .replace(/[^a-z0-9_:-]/g, "_")
    .slice(0, 48);
  trackLummeoEvent({
    name: "learning_flow_failed",
    props: {
      flow,
      error_code: safeCode || "unknown_error",
      ...extra,
    },
  });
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

    const checkMilestone = (
      day: 1 | 7 | 30,
      name: "d1_return" | "d7_return" | "d30_return",
    ) => {
      if (diffDays >= day && !sent.includes(name)) {
        trackLummeoEvent(
          { name, props: { days_since_first: diffDays } },
          { idempotencyKey: `milestone:${name}` },
        );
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
