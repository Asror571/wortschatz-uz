/**
 * Centralized PostHog configuration & test-traffic classification.
 * US region Default project (787061) ingests at https://us.i.posthog.com.
 */

export const DEFAULT_POSTHOG_HOST = "https://us.i.posthog.com";

export type AnalyticsEnvironment =
  | "production"
  | "preview"
  | "staging"
  | "development"
  | "test";

function normalizeHost(raw?: string | null): string {
  const trimmed = (raw ?? "").trim().replace(/\/+$/, "");
  if (!trimmed) return DEFAULT_POSTHOG_HOST;
  if (!trimmed.startsWith("https://") && !trimmed.startsWith("http://")) {
    return DEFAULT_POSTHOG_HOST;
  }
  return trimmed;
}

function normalizeKey(raw?: string | null): string | null {
  const trimmed = (raw ?? "").trim();
  if (!trimmed || trimmed.startsWith("replace-")) return null;
  return trimmed;
}

export function resolveAnalyticsEnvironment(
  explicit?: string | null,
  vercelEnv?: string | null,
  nodeEnv?: string | null,
): AnalyticsEnvironment {
  const candidate = (explicit ?? "").trim().toLowerCase();
  if (
    candidate === "production" ||
    candidate === "preview" ||
    candidate === "staging" ||
    candidate === "development" ||
    candidate === "test"
  ) {
    return candidate;
  }
  if (vercelEnv === "preview") return "preview";
  if (vercelEnv === "production") return "production";
  if (nodeEnv === "test") return "test";
  if (nodeEnv === "development") return "development";
  return "production";
}

export interface PostHogClientConfig {
  key: string | null;
  host: string;
  environment: AnalyticsEnvironment;
  enabled: boolean;
}

export function getPostHogClientConfig(): PostHogClientConfig {
  const key = normalizeKey(
    process.env.NEXT_PUBLIC_POSTHOG_KEY ??
      process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN,
  );
  const host = normalizeHost(process.env.NEXT_PUBLIC_POSTHOG_HOST);
  const environment = resolveAnalyticsEnvironment(
    process.env.NEXT_PUBLIC_POSTHOG_ENV,
    process.env.NEXT_PUBLIC_VERCEL_ENV,
    process.env.NODE_ENV,
  );
  return {
    key,
    host,
    environment,
    enabled: Boolean(key),
  };
}

export function getPostHogServerConfig(): PostHogClientConfig {
  const key = normalizeKey(
    process.env.POSTHOG_API_KEY ??
      process.env.NEXT_PUBLIC_POSTHOG_KEY ??
      process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN,
  );
  const host = normalizeHost(
    process.env.POSTHOG_HOST ?? process.env.NEXT_PUBLIC_POSTHOG_HOST,
  );
  const environment = resolveAnalyticsEnvironment(
    process.env.POSTHOG_ENV ?? process.env.NEXT_PUBLIC_POSTHOG_ENV,
    process.env.VERCEL_ENV ?? process.env.NEXT_PUBLIC_VERCEL_ENV,
    process.env.NODE_ENV,
  );
  return {
    key,
    host,
    environment,
    enabled: Boolean(key),
  };
}

export function detectIsTestTraffic(options?: {
  environment?: AnalyticsEnvironment;
  hostname?: string | null;
  webdriver?: boolean;
  searchParams?: URLSearchParams | null;
  storedTestFlag?: string | null;
  isPilot?: boolean;
}): boolean {
  const env = options?.environment ?? getPostHogClientConfig().environment;
  if (env !== "production") return true;
  if (options?.isPilot) return true;
  if (options?.webdriver) return true;

  const host = (options?.hostname ?? "").toLowerCase();
  if (
    host === "localhost" ||
    host === "127.0.0.1" ||
    host === "[::1]" ||
    host.endsWith(".local") ||
    host.includes("preview") ||
    host.includes("staging")
  ) {
    return true;
  }

  const sp = options?.searchParams;
  if (
    sp &&
    (sp.get("test_traffic") === "1" ||
      sp.get("is_test") === "1" ||
      sp.get("qa") === "1")
  ) {
    return true;
  }

  if (options?.storedTestFlag === "1" || options?.storedTestFlag === "true") {
    return true;
  }

  return false;
}
