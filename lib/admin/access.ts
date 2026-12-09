import "server-only";
import { createHmac, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";
import { createClient } from "../supabase/server";
import { createAdmin } from "../supabase/admin";
import { mobileIdentity } from "../mobile/server";
import { z } from "zod";
import { ADMIN_COOKIE_NAME } from "./constants";

export { ADMIN_COOKIE_NAME };
const ADMIN_SESSION_TTL_MS = 1000 * 60 * 60 * 12; // 12 hours

export interface AdminCookiePayload {
  sub: string;
  email: string | null;
  role: "admin" | "super_admin";
  method: "password" | "passcode";
  exp: number;
}

function adminSigningKey(): Buffer | null {
  const dedicated = process.env.ADMIN_SESSION_SECRET?.trim();
  const fallback =
    process.env.ADMIN_PANEL_PASSWORD?.trim() ||
    process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() ||
    (process.env.NODE_ENV !== "production"
      ? process.env.ADMIN_ACCESS_CODE?.trim()
      : "") ||
    "";
  const raw = dedicated || fallback;
  if (!raw) return null;
  // Derive an isolated session-signing key rather than signing directly with a passcode or service key
  return createHmac("sha256", raw).update("lummeo:admin-session-v1").digest();
}

export function isPasscodeLoginEnabled(): boolean {
  const code = (
    process.env.ADMIN_ACCESS_CODE ||
    process.env.ADMIN_PANEL_PASSWORD ||
    ""
  ).trim();
  const minLength = process.env.NODE_ENV === "production" ? 8 : 4;
  return code.length >= minLength;
}

export function verifyAdminAccessCode(candidate: string): boolean {
  const expected = (
    process.env.ADMIN_ACCESS_CODE ||
    process.env.ADMIN_PANEL_PASSWORD ||
    ""
  ).trim();
  const provided = candidate.trim();
  const minLength = process.env.NODE_ENV === "production" ? 8 : 4;
  if (expected.length < minLength || !provided) return false;
  const a = Buffer.from(expected, "utf8");
  const b = Buffer.from(provided, "utf8");
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

export function isAdminEmailAllowlisted(email?: string | null): boolean {
  if (!email) return false;
  const list = (process.env.ADMIN_EMAILS ?? "")
    .split(",")
    .map((item) => item.trim().toLowerCase())
    .filter(Boolean);
  return list.includes(email.trim().toLowerCase());
}

export function createAdminSessionToken(input: {
  sub: string;
  email?: string | null;
  role?: "admin" | "super_admin";
  method: "password" | "passcode";
}): string | null {
  const secret = adminSigningKey();
  if (!secret) return null;
  const payload: AdminCookiePayload = {
    sub: input.sub,
    email: input.email ?? null,
    role: input.role ?? "admin",
    method: input.method,
    exp: Date.now() + ADMIN_SESSION_TTL_MS,
  };
  const body = Buffer.from(JSON.stringify(payload), "utf8").toString(
    "base64url",
  );
  const sig = createHmac("sha256", secret).update(body).digest("base64url");
  return `${body}.${sig}`;
}

export function verifyAdminSessionToken(
  token?: string | null,
): AdminCookiePayload | null {
  if (!token) return null;
  const secret = adminSigningKey();
  if (!secret) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [body, sig] = parts;
  if (!body || !sig) return null;
  const expectedSig = createHmac("sha256", secret)
    .update(body)
    .digest("base64url");
  const a = Buffer.from(sig, "utf8");
  const b = Buffer.from(expectedSig, "utf8");
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  try {
    const decoded = JSON.parse(
      Buffer.from(body, "base64url").toString("utf8"),
    ) as AdminCookiePayload;
    if (!decoded || typeof decoded.exp !== "number" || decoded.exp <= Date.now()) {
      return null;
    }
    if (decoded.role !== "admin" && decoded.role !== "super_admin") {
      return null;
    }
    return decoded;
  } catch {
    return null;
  }
}

function readCookieFromHeader(
  header: string | null,
  name: string,
): string | null {
  if (!header) return null;
  for (const part of header.split(";")) {
    const idx = part.indexOf("=");
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    if (key === name) {
      return decodeURIComponent(part.slice(idx + 1).trim());
    }
  }
  return null;
}

export async function getAdminCookieIdentity(
  request?: Request,
): Promise<AdminCookiePayload | null> {
  if (request) {
    const token = readCookieFromHeader(
      request.headers.get("cookie"),
      ADMIN_COOKIE_NAME,
    );
    const verified = verifyAdminSessionToken(token);
    if (verified) return verified;
  }
  try {
    const store = await cookies();
    return verifyAdminSessionToken(store.get(ADMIN_COOKIE_NAME)?.value);
  } catch {
    return null;
  }
}

export async function staffIdentity(request: Request) {
  const bearer = request.headers.has("authorization");
  const native = bearer ? await mobileIdentity(request) : null;
  if (bearer && !native) return null;

  if (!bearer) {
    const cookieAdmin = await getAdminCookieIdentity(request);
    if (cookieAdmin) {
      return {
        client: createAdmin(),
        user: {
          id: cookieAdmin.sub,
          email: cookieAdmin.email ?? undefined,
        },
        role: cookieAdmin.role,
      };
    }
  }

  const client = native?.client ?? (await createClient());
  const user = native?.user ?? (await client.auth.getUser()).data.user;
  if (!user) return null;
  const { data, error } = await client
    .from("users")
    .select("role")
    .eq("id", user.id)
    .single();
  const role = z
    .enum(["editor", "reviewer", "admin", "super_admin"])
    .safeParse(data?.role);
  if (!error && role.success) {
    return { client, user, role: role.data };
  }
  if (isAdminEmailAllowlisted(user.email)) {
    return { client: createAdmin(), user, role: "admin" as const };
  }
  return null;
}

/** Vocabulary-only local preview; never used to authorize writes or account statistics. */
export async function contentAccess(request: Request) {
  const identity = await staffIdentity(request);
  if (identity) return { ...identity, readonly: false as const };
  const { localPilotEnabled } = await import("../pilot/config");
  if (
    request.headers.has("authorization") ||
    !localPilotEnabled() ||
    !["localhost", "127.0.0.1", "[::1]"].includes(new URL(request.url).hostname)
  )
    return null;
  return {
    client: createAdmin(),
    user: null,
    role: null,
    readonly: true as const,
  };
}
