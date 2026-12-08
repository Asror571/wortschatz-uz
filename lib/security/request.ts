import { createHash, createHmac, timingSafeEqual } from "node:crypto";

export interface RateLimitDecision {
  allowed: boolean;
  retryAfterSeconds: number;
}

const MAX_RATE_BUCKETS = 10_000;
const rateBuckets = new Map<string, number[]>();

/**
 * Extracts the most trustworthy client IP available without falling back to a single
 * global `"shared"` key across unrelated reverse-proxy clients.
 */
export function extractClientIp(request: Request): string {
  const vercelIp = request.headers
    .get("x-vercel-forwarded-for")
    ?.split(",")[0]
    ?.trim();
  if (vercelIp) return vercelIp;

  const cfIp = request.headers.get("cf-connecting-ip")?.trim();
  if (cfIp) return cfIp;

  const realIp = request.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;

  const xff = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  if (xff) return xff;

  const ua = request.headers.get("user-agent") ?? "";
  if (ua) {
    return `ua-${createHash("sha256").update(ua).digest("hex").slice(0, 12)}`;
  }
  return "loopback";
}

/**
 * Bounded in-memory sliding-window rate limiter safe for Edge/Node API routes without DB deps.
 */
export function checkSlidingRateLimit(
  key: string,
  maxRequests: number,
  windowMs = 60_000,
): RateLimitDecision {
  const now = Date.now();
  const cutoff = now - windowMs;
  const timestamps = (rateBuckets.get(key) ?? []).filter((ts) => ts > cutoff);

  if (timestamps.length >= maxRequests) {
    const oldest = timestamps[0] ?? now;
    rateBuckets.set(key, timestamps);
    return {
      allowed: false,
      retryAfterSeconds: Math.max(1, Math.ceil((windowMs - (now - oldest)) / 1000)),
    };
  }

  timestamps.push(now);
  if (!rateBuckets.has(key) && rateBuckets.size >= MAX_RATE_BUCKETS) {
    const oldestKey = rateBuckets.keys().next().value;
    if (oldestKey) rateBuckets.delete(oldestKey);
  }
  rateBuckets.set(key, timestamps);
  return { allowed: true, retryAfterSeconds: 0 };
}

export function resetSlidingRateLimits(): void {
  rateBuckets.clear();
}

/**
 * Origin / Fetch-Metadata guard that avoids `server-only` imports so route handlers stay Vitest-safe.
 */
export function hasAllowedBrowserOrigin(
  request: Request,
  options: { allowMissingOrigin?: boolean } = {},
): boolean {
  const fetchSite = request.headers.get("sec-fetch-site");
  if (fetchSite === "cross-site") return false;

  const origin = request.headers.get("origin");
  if (!origin) {
    return options.allowMissingOrigin === true;
  }

  let source: URL;
  try {
    source = new URL(origin);
  } catch {
    return false;
  }

  const configuredAppUrl = process.env.APP_URL;
  if (configuredAppUrl) {
    try {
      if (source.origin === new URL(configuredAppUrl).origin) return true;
    } catch {
      // ignore invalid APP_URL
    }
  }

  try {
    const reqUrl = new URL(request.url);
    if (source.origin === reqUrl.origin) return true;
  } catch {
    // ignore
  }

  const forwardedHost =
    request.headers.get("x-forwarded-host")?.split(",")[0].trim() ??
    request.headers.get("host");
  if (
    forwardedHost &&
    source.host === forwardedHost &&
    source.protocol === "https:" &&
    (forwardedHost.endsWith(".vercel.app") ||
      (configuredAppUrl &&
        (() => {
          try {
            return forwardedHost === new URL(configuredAppUrl).host;
          } catch {
            return false;
          }
        })()))
  ) {
    return true;
  }

  if (process.env.NODE_ENV !== "production") {
    const localHosts = new Set(["localhost", "127.0.0.1", "[::1]"]);
    if (localHosts.has(source.hostname)) return true;
  }

  return false;
}

/**
 * Escapes `<`, `>`, `&` inside JSON-LD `<script type="application/ld+json">` tags
 * to prevent HTML script-tag breakout XSS.
 */
export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data)
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/&/g, "\\u0026");
}

/**
 * Verifies real file magic bytes for uploaded images (never trusts Content-Type header alone).
 */
export function detectImageMagicMime(
  bytes: Uint8Array,
): "image/jpeg" | "image/png" | "image/webp" | null {
  if (bytes.length < 12) return null;

  // JPEG: FF D8 FF
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return "image/jpeg";
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a
  ) {
    return "image/png";
  }

  // WebP: "RIFF" + 4 bytes + "WEBP"
  if (
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return "image/webp";
  }

  return null;
}

export function constantTimeSecretMatch(
  candidate: string,
  expected: string,
): boolean {
  if (!expected || !candidate) return false;
  const a = createHash("sha256").update(candidate).digest();
  const b = createHash("sha256").update(expected).digest();
  return timingSafeEqual(a, b);
}

export function signChallengeToken(secret: string, data: string): string {
  return createHmac("sha256", secret).update(data).digest("base64url");
}
