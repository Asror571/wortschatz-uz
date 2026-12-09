import { serverEnv } from "./lib/env/server";
import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { publicEnv } from "./lib/env/public";
import { ADMIN_COOKIE_NAME, verifyAdminSessionToken } from "./lib/admin/access";
import { localPilotEnabled } from "./lib/pilot/config";
import {
  ACTIVITY_PING_COOKIE,
  ONBOARDING_DONE_COOKIE,
  isPublicLearnerRoute,
  resolveGuardedRedirect,
} from "./lib/auth/route-guard";

export async function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  if (pathname === "/" && request.nextUrl.searchParams.has("code")) {
    const callbackUrl = new URL(
      `/auth/callback${request.nextUrl.search}`,
      request.url,
    );
    return NextResponse.redirect(callbackUrl);
  }

  // Admin panel always requires explicit lummeo_admin_session login + password cookie
  if (pathname.startsWith("/admin")) {
    if (pathname === "/admin/login" || localPilotEnabled()) {
      const res = NextResponse.next({ request });
      res.headers.set("Cache-Control", "private, no-store");
      return res;
    }
    const adminCookie = request.cookies.get(ADMIN_COOKIE_NAME)?.value;
    if (!verifyAdminSessionToken(adminCookie)) {
      const nextRaw = `${pathname}${request.nextUrl.search}`;
      return NextResponse.redirect(
        new URL(`/admin/login?next=${encodeURIComponent(nextRaw)}`, request.url),
      );
    }
    const res = NextResponse.next({ request });
    res.headers.set("Cache-Control", "private, no-store");
    return res;
  }

  let response = NextResponse.next({ request });
  const isHttps =
    new URL(serverEnv.APP_URL ?? "http://localhost:3000").protocol === "https:";
  const hasSessionCookie = request.cookies
    .getAll()
    .some((c) => c.name.startsWith("sb-"));

  // Fast exit for public routes when no auth cookie is present
  if (!hasSessionCookie) {
    const redirectTarget = resolveGuardedRedirect({
      pathname,
      search: request.nextUrl.search,
      isAuthenticated: false,
      onboardingCompleted: false,
    });
    if (redirectTarget) {
      return NextResponse.redirect(new URL(redirectTarget, request.url));
    }
    response.headers.set("Cache-Control", "private, no-store");
    return response;
  }

  const client = createServerClient(
    publicEnv.NEXT_PUBLIC_SUPABASE_URL,
    publicEnv.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    {
      cookieOptions: {
        httpOnly: true,
        secure: isHttps,
        sameSite: "lax",
        path: "/",
      },
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(values) {
          values.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          values.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options),
          );
        },
      },
    },
  );

  let userId: string | null = null;
  try {
    const {
      data: { user },
    } = await client.auth.getUser();
    userId = user?.id ?? null;
  } catch {
    userId = null;
  }

  if (!userId) {
    const redirectTarget = resolveGuardedRedirect({
      pathname,
      search: request.nextUrl.search,
      isAuthenticated: false,
      onboardingCompleted: false,
    });
    if (redirectTarget) {
      return NextResponse.redirect(new URL(redirectTarget, request.url));
    }
    response.headers.set("Cache-Control", "private, no-store");
    return response;
  }

  // Skip DB onboarding/activity checks on static/API/admin paths
  if (
    pathname.startsWith("/api/") ||
    pathname.startsWith("/admin") ||
    pathname.startsWith("/_next/")
  ) {
    response.headers.set("Cache-Control", "private, no-store");
    return response;
  }

  const cachedOnbCookie = request.cookies.get(ONBOARDING_DONE_COOKIE)?.value;
  let onboardingCompleted = cachedOnbCookie === userId;

  if (!onboardingCompleted && (!isPublicLearnerRoute(pathname) || pathname === "/" || pathname === "/onboarding")) {
    try {
      const [uRes, pRes, lpRes] = await Promise.all([
        client
          .from("users")
          .select("onboarding_completed_at")
          .eq("id", userId)
          .maybeSingle(),
        client
          .from("profiles")
          .select("onboarding_completed")
          .eq("id", userId)
          .maybeSingle(),
        client
          .from("learning_profiles")
          .select("completed_at")
          .eq("user_id", userId)
          .maybeSingle(),
      ]);
      onboardingCompleted = Boolean(
        uRes.data?.onboarding_completed_at ||
          pRes.data?.onboarding_completed ||
          lpRes.data?.completed_at,
      );
      if (onboardingCompleted) {
        response.cookies.set(ONBOARDING_DONE_COOKIE, userId, {
          httpOnly: true,
          secure: isHttps,
          sameSite: "lax",
          path: "/",
          maxAge: 86400,
        });
      }
    } catch {
      // Allow graceful fallback if DB read fails transiently
      onboardingCompleted = true;
    }
  }

  const redirectTarget = resolveGuardedRedirect({
    pathname,
    search: request.nextUrl.search,
    isAuthenticated: true,
    onboardingCompleted,
    allowEditOnboarding: request.nextUrl.searchParams.get("edit") === "1",
  });

  if (redirectTarget) {
    const redir = NextResponse.redirect(new URL(redirectTarget, request.url));
    if (onboardingCompleted) {
      redir.cookies.set(ONBOARDING_DONE_COOKIE, userId, {
        httpOnly: true,
        secure: isHttps,
        sameSite: "lax",
        path: "/",
        maxAge: 86400,
      });
    }
    return redir;
  }

  // Throttled activity heartbeat (max once every 15 min) for churn/re-engagement tracking
  if (!request.cookies.get(ACTIVITY_PING_COOKIE)?.value) {
    response.cookies.set(ACTIVITY_PING_COOKIE, "1", {
      httpOnly: true,
      secure: isHttps,
      sameSite: "lax",
      path: "/",
      maxAge: 900,
    });
    void client
      .from("users")
      .update({ last_active_at: new Date().toISOString() })
      .eq("id", userId)
      .then(
        () => undefined,
        () => undefined,
      );
  }

  response.headers.set("Cache-Control", "private, no-store");
  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|sw\\.js|lummeo-icon\\.svg).*)"],
};
