import "server-only";
import { createHash } from "node:crypto";
import { createAdmin } from "../supabase/admin";
import { serverEnv } from "../env/server";
import { localPilotEnabled } from "../pilot/config";
export function appOrigin() {
  return new URL(serverEnv.APP_URL ?? "http://localhost:3000").origin;
}
export function sameOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return false;
  if (origin === appOrigin()) return true;
  try {
    const source = new URL(origin);
    const forwardedHost =
      request.headers.get("x-forwarded-host")?.split(",")[0].trim() ??
      request.headers.get("host");
    if (
      forwardedHost &&
      source.host === forwardedHost &&
      source.protocol === "https:" &&
      (forwardedHost === new URL(appOrigin()).host ||
        forwardedHost.endsWith(".vercel.app"))
    ) {
      return true;
    }
  } catch {
    return false;
  }
  if (!localPilotEnabled()) return false;
  try {
    const source = new URL(origin),
      target = new URL(request.url),
      canonical = new URL(appOrigin());
    const local = (url: URL) =>
      ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname) ||
      url.hostname.startsWith("192.168.") ||
      url.hostname.startsWith("10.") ||
      url.hostname.startsWith("172.");
    return (
      local(source) &&
      local(target) &&
      source.port === target.port &&
      source.protocol === canonical.protocol
    );
  } catch {
    return false;
  }
}
export async function rateLimit(
  request: Request,
  scope: string,
  limit = 20,
  globalLimit = 300,
): Promise<boolean> {
  const admin = createAdmin();
  const ip =
    request.headers.get("x-vercel-forwarded-for")?.split(",")[0].trim() ??
    request.headers.get("cf-connecting-ip")?.trim() ??
    request.headers.get("x-real-ip")?.trim() ??
    request.headers.get("x-forwarded-for")?.split(",")[0].trim() ??
    `ua:${request.headers.get("user-agent") ?? "shared"}`;
  for (const [key, max] of [
    [`global:${scope}`, globalLimit],
    [`${scope}:${createHash("sha256").update(ip).digest("hex")}`, limit],
  ] as const) {
    const { data, error } = await admin.rpc("consume_rate_limit", {
      p_key: key,
      p_limit: max,
      p_seconds: 60,
    });
    if (error || data !== true) return false;
  }
  return true;
}
export function jsonError(code: string, status: number) {
  return Response.json(
    { error: code },
    { status, headers: { "Cache-Control": "no-store" } },
  );
}
