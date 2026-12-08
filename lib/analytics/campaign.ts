/**
 * Safe campaign attribution & platform detection for Web UTM and Telegram Mini App startapp.
 * Strictly allows sanitized campaign slugs and never captures PII or raw URL queries.
 */

export type AnalyticsPlatform = "web" | "telegram_mini_app";

export interface CampaignAttribution {
  campaign_id?: string;
  source?: string;
  content_variant?: string;
  captured_at: string;
}

const ATTRIBUTION_STORAGE_KEY = "lummeo_campaign_attribution_v1";
const ATTRIBUTION_COOKIE_NAME = "lummeo_attr";
const ATTRIBUTION_TTL_MS = 30 * 24 * 60 * 60 * 1000;

const SAFE_TOKEN_RE = /^[a-zA-Z0-9._:-]{1,64}$/;

const ALLOWED_START_ROUTES: Record<string, string> = {
  roadmap: "/roadmap",
  a0: "/a0",
  search: "/search",
  tests: "/tests",
  mock: "/mock",
  words: "/words",
  speaking: "/speaking",
  tutor: "/tutor",
};

function sanitizeCampaignToken(raw?: string | null): string | undefined {
  if (!raw) return undefined;
  const trimmed = raw.trim();
  if (!SAFE_TOKEN_RE.test(trimmed)) return undefined;
  const lower = trimmed.toLowerCase();
  if (
    lower.includes("@") ||
    lower.includes("initdata") ||
    lower.includes("token") ||
    lower.includes("phone") ||
    lower.includes("email")
  ) {
    return undefined;
  }
  return trimmed;
}

export interface ParsedTelegramStart {
  route: string | null;
  attribution: Partial<Omit<CampaignAttribution, "captured_at">>;
}

/**
 * Parses Telegram startapp / tgWebAppStartParam safely into navigation target + campaign fields.
 * Examples:
 * - "a0" -> route: "/a0", source: "telegram_startapp"
 * - "a0__c_uz_spring26" -> route: "/a0", campaign_id: "uz_spring26", source: "telegram_mini_app"
 * - "camp_tg_reels_a" -> route: null, campaign_id: "tg_reels_a", source: "telegram_mini_app"
 * - "c-promo1_v-video2" -> campaign_id: "promo1", content_variant: "video2"
 */
export function parseTelegramStartParam(
  rawStartParam?: string | null,
): ParsedTelegramStart {
  const token = sanitizeCampaignToken(rawStartParam);
  if (!token) return { route: null, attribution: {} };

  if (ALLOWED_START_ROUTES[token]) {
    return {
      route: ALLOWED_START_ROUTES[token],
      attribution: { source: "telegram_startapp" },
    };
  }

  let route: string | null = null;
  let campaignRaw = token;

  const sepIdx = token.indexOf("__");
  if (sepIdx > 0) {
    const prefix = token.slice(0, sepIdx);
    const rest = token.slice(sepIdx + 2);
    if (ALLOWED_START_ROUTES[prefix]) {
      route = ALLOWED_START_ROUTES[prefix];
      campaignRaw = rest;
    }
  } else {
    const dashSep = token.indexOf("--");
    if (dashSep > 0) {
      const prefix = token.slice(0, dashSep);
      if (ALLOWED_START_ROUTES[prefix]) {
        route = ALLOWED_START_ROUTES[prefix];
        campaignRaw = token.slice(dashSep + 2);
      }
    }
  }

  let campaignId: string | undefined;
  let source: string | undefined = "telegram_mini_app";
  let contentVariant: string | undefined;

  if (/^(camp_|campaign_|c_)/i.test(campaignRaw)) {
    campaignId = sanitizeCampaignToken(
      campaignRaw.replace(/^(camp_|campaign_|c_)/i, ""),
    );
  } else if (campaignRaw.includes("_v-") || campaignRaw.startsWith("c-")) {
    for (const part of campaignRaw.split("_")) {
      if (part.startsWith("c-")) campaignId = sanitizeCampaignToken(part.slice(2));
      else if (part.startsWith("s-")) source = sanitizeCampaignToken(part.slice(2)) ?? source;
      else if (part.startsWith("v-")) contentVariant = sanitizeCampaignToken(part.slice(2));
    }
  } else {
    campaignId = sanitizeCampaignToken(campaignRaw);
  }

  return {
    route,
    attribution: {
      ...(campaignId ? { campaign_id: campaignId } : {}),
      ...(source ? { source } : {}),
      ...(contentVariant ? { content_variant: contentVariant } : {}),
    },
  };
}

/**
 * Extracts ONLY allowlisted Web UTM params and Telegram start_param from URL/WebApp.
 */
export function extractCampaignAttribution(options?: {
  searchParams?: URLSearchParams | null;
  telegramStartParam?: string | null;
  platform?: AnalyticsPlatform;
}): Partial<Omit<CampaignAttribution, "captured_at">> {
  const sp = options?.searchParams;
  const tgParsed = parseTelegramStartParam(options?.telegramStartParam);

  const urlStartParam =
    sp?.get("tgWebAppStartParam") ?? sp?.get("startapp") ?? undefined;
  const urlTgParsed = parseTelegramStartParam(urlStartParam);

  const webCampaign = sanitizeCampaignToken(
    sp?.get("utm_campaign") ?? sp?.get("campaign_id"),
  );
  const webSource = sanitizeCampaignToken(
    sp?.get("utm_source") ?? sp?.get("ref"),
  );
  const webContent = sanitizeCampaignToken(
    sp?.get("utm_content") ?? sp?.get("content_variant") ?? sp?.get("utm_medium"),
  );

  const campaignId =
    webCampaign ??
    tgParsed.attribution.campaign_id ??
    urlTgParsed.attribution.campaign_id;

  const source =
    webSource ??
    tgParsed.attribution.source ??
    urlTgParsed.attribution.source ??
    (campaignId
      ? options?.platform === "telegram_mini_app"
        ? "telegram_mini_app"
        : "web"
      : undefined);

  const contentVariant =
    webContent ??
    tgParsed.attribution.content_variant ??
    urlTgParsed.attribution.content_variant;

  if (!campaignId && !source && !contentVariant) return {};

  return {
    ...(campaignId ? { campaign_id: campaignId } : {}),
    ...(source ? { source } : {}),
    ...(contentVariant ? { content_variant: contentVariant } : {}),
  };
}

function readCookieValue(name: string): string | null {
  if (typeof document === "undefined") return null;
  const prefix = `${name}=`;
  for (const part of document.cookie.split(";")) {
    const trimmed = part.trim();
    if (trimmed.startsWith(prefix)) {
      return decodeURIComponent(trimmed.slice(prefix.length));
    }
  }
  return null;
}

function isFreshAttribution(attr: Partial<CampaignAttribution>): boolean {
  if (!attr.captured_at) return true;
  const ts = Date.parse(attr.captured_at);
  return Number.isFinite(ts) && Date.now() - ts <= ATTRIBUTION_TTL_MS;
}

export function loadCampaignAttribution(): CampaignAttribution | null {
  if (typeof window === "undefined") return null;
  const candidates: Array<string | null> = [];
  try {
    candidates.push(window.localStorage.getItem(ATTRIBUTION_STORAGE_KEY));
  } catch {
    // ignore storage access errors
  }
  try {
    candidates.push(window.sessionStorage.getItem(ATTRIBUTION_STORAGE_KEY));
  } catch {
    // ignore
  }
  candidates.push(readCookieValue(ATTRIBUTION_COOKIE_NAME));

  for (const raw of candidates) {
    if (!raw) continue;
    try {
      const parsed = JSON.parse(raw) as Partial<CampaignAttribution>;
      if (!isFreshAttribution(parsed)) continue;
      const clean: CampaignAttribution = {
        campaign_id: sanitizeCampaignToken(parsed.campaign_id),
        source: sanitizeCampaignToken(parsed.source),
        content_variant: sanitizeCampaignToken(parsed.content_variant),
        captured_at: parsed.captured_at ?? new Date().toISOString(),
      };
      if (clean.campaign_id || clean.source || clean.content_variant) {
        return clean;
      }
    } catch {
      // ignore malformed JSON
    }
  }
  return null;
}

export function persistCampaignAttribution(
  incoming: Partial<Omit<CampaignAttribution, "captured_at">>,
): CampaignAttribution | null {
  if (typeof window === "undefined") return null;
  const existing = loadCampaignAttribution();

  const hasNewCampaign = Boolean(
    incoming.campaign_id || incoming.content_variant || (incoming.source && incoming.source !== "web"),
  );
  if (!hasNewCampaign && existing) return existing;
  if (!hasNewCampaign && !existing) return null;

  const merged: CampaignAttribution = {
    campaign_id: incoming.campaign_id ?? existing?.campaign_id,
    source: incoming.source ?? existing?.source,
    content_variant: incoming.content_variant ?? existing?.content_variant,
    captured_at: new Date().toISOString(),
  };

  if (!merged.campaign_id && !merged.source && !merged.content_variant) {
    return existing;
  }

  const serialized = JSON.stringify(merged);
  try {
    window.localStorage.setItem(ATTRIBUTION_STORAGE_KEY, serialized);
  } catch {
    // ignore
  }
  try {
    window.sessionStorage.setItem(ATTRIBUTION_STORAGE_KEY, serialized);
  } catch {
    // ignore
  }
  try {
    const secureFlag = window.location.protocol === "https:" ? "; Secure" : "";
    document.cookie = `${ATTRIBUTION_COOKIE_NAME}=${encodeURIComponent(serialized)}; Path=/; Max-Age=${Math.floor(ATTRIBUTION_TTL_MS / 1000)}; SameSite=Lax${secureFlag}`;
  } catch {
    // ignore
  }
  return merged;
}

export function parseCampaignCookieHeader(
  cookieHeader?: string | null,
): Partial<Omit<CampaignAttribution, "captured_at">> {
  if (!cookieHeader) return {};
  const prefix = `${ATTRIBUTION_COOKIE_NAME}=`;
  for (const part of cookieHeader.split(";")) {
    const trimmed = part.trim();
    if (!trimmed.startsWith(prefix)) continue;
    try {
      const parsed = JSON.parse(
        decodeURIComponent(trimmed.slice(prefix.length)),
      ) as Partial<CampaignAttribution>;
      const campaign_id = sanitizeCampaignToken(parsed.campaign_id);
      const source = sanitizeCampaignToken(parsed.source);
      const content_variant = sanitizeCampaignToken(parsed.content_variant);
      return {
        ...(campaign_id ? { campaign_id } : {}),
        ...(source ? { source } : {}),
        ...(content_variant ? { content_variant } : {}),
      };
    } catch {
      return {};
    }
  }
  return {};
}

export function detectAnalyticsPlatform(): AnalyticsPlatform {
  if (typeof window === "undefined") return "web";
  const w = window as unknown as {
    Telegram?: {
      WebApp?: {
        initData?: string;
        platform?: string;
        initDataUnsafe?: { start_param?: string };
      };
    };
  };
  const tg = w.Telegram?.WebApp;
  const hasTgSdk =
    Boolean(tg?.initData) ||
    Boolean(tg?.platform && tg.platform !== "unknown") ||
    Boolean(tg?.initDataUnsafe?.start_param);
  const hasTmaDataset = document.documentElement?.dataset?.tma === "true";
  const sp = new URLSearchParams(window.location.search);
  const hasTgParam =
    sp.has("tgWebAppStartParam") ||
    sp.has("tgWebAppData") ||
    window.location.pathname === "/tg" ||
    window.location.pathname.startsWith("/tg/");
  return hasTgSdk || hasTmaDataset || hasTgParam ? "telegram_mini_app" : "web";
}
