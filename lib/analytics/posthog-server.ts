import "server-only";
import { PostHog } from "posthog-node";
import { sanitizeAnalyticsProps } from "./lummeo-analytics";
import {
  detectIsTestTraffic,
  getPostHogServerConfig,
} from "./posthog-config";
import { parseCampaignCookieHeader } from "./campaign";

let cachedClient: PostHog | null = null;
let cachedSignature = "";

function getServerClient(): PostHog | null {
  const cfg = getPostHogServerConfig();
  if (!cfg.enabled || !cfg.key) return null;
  const sig = `${cfg.key}::${cfg.host}`;
  if (cachedClient && cachedSignature === sig) return cachedClient;
  cachedClient = new PostHog(cfg.key, {
    host: cfg.host,
    flushAt: 1,
    flushInterval: 0,
    requestTimeout: 800,
  });
  cachedSignature = sig;
  return cachedClient;
}

export interface ServerTrackInput {
  distinctId: string;
  event: string;
  properties?: Record<string, unknown>;
  idempotencyKey?: string;
  cookieHeader?: string | null;
  platform?: "web" | "telegram_mini_app";
  isTestOverride?: boolean;
}

/**
 * Non-blocking server-side PostHog capture with strict allowlist & short timeout.
 * Never throws or blocks user requests when key is absent or network fails.
 */
export async function captureServerPostHogEvent(
  input: ServerTrackInput,
): Promise<boolean> {
  const cfg = getPostHogServerConfig();
  if (!cfg.enabled || !input.distinctId) return false;

  const client = getServerClient();
  if (!client) return false;

  try {
    const campaign = parseCampaignCookieHeader(input.cookieHeader);
    const isTest =
      input.isTestOverride ??
      detectIsTestTraffic({ environment: cfg.environment });

    const safeProps = sanitizeAnalyticsProps({
      platform: input.platform ?? (campaign.source === "telegram_mini_app" ? "telegram_mini_app" : "web"),
      environment: cfg.environment,
      is_test: isTest,
      ...campaign,
      ...input.properties,
      ...(input.idempotencyKey ? { $insert_id: input.idempotencyKey } : {}),
    });

    await Promise.race([
      client.captureImmediate({
        distinctId: input.distinctId,
        event: input.event,
        properties: safeProps,
        uuid: input.idempotencyKey,
      }),
      new Promise<void>((resolve) => setTimeout(resolve, 750)),
    ]);
    return true;
  } catch {
    return false;
  }
}
