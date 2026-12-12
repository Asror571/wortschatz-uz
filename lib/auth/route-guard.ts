export const ONBOARDING_DONE_COOKIE = "lummeo_onb_done";
export const ACTIVITY_PING_COOKIE = "lummeo_act";

const PUBLIC_EXACT_ROUTES = new Set<string>([
  "/",
  "/welcome",
  "/login",
  "/register",
  "/about",
  "/ausbildung",
  "/privacy",
  "/terms",
  "/tg",
  "/design-system",
  "/icon.svg",
  "/lummeo-icon.svg",
  "/sw.js",
  "/manifest.webmanifest",
  "/sitemap.xml",
  "/robots.txt",
]);

const PUBLIC_PREFIX_ROUTES = [
  "/tg/",
  "/auth/",
  "/api/",
  "/admin",
  "/dev/",
  "/tests/verify/",
  "/_next/",
  // Lets a visitor try the first guest lesson straight from the landing CTA,
  // without a login wall. The learner client's own guest limit (lektion 1 only,
  // see lib/learning/guest.ts) still applies past this point.
  "/study",
];

const STATIC_ASSET_RE =
  /\.(?:svg|png|jpg|jpeg|webp|ico|js|css|json|webmanifest|txt|xml)$/i;

/**
 * Determines whether a pathname is accessible without an authenticated learner session.
 * Note: "/" renders LandingPage when unauthenticated and CleanHome when authenticated + onboarded.
 */
export function isPublicLearnerRoute(pathname: string): boolean {
  if (PUBLIC_EXACT_ROUTES.has(pathname)) return true;
  if (STATIC_ASSET_RE.test(pathname)) return true;
  return PUBLIC_PREFIX_ROUTES.some((prefix) => pathname.startsWith(prefix));
}

export function resolveGuardedRedirect(options: {
  pathname: string;
  search?: string;
  isAuthenticated: boolean;
  onboardingCompleted: boolean;
  allowEditOnboarding?: boolean;
}): string | null {
  const {
    pathname,
    search = "",
    isAuthenticated,
    onboardingCompleted,
    allowEditOnboarding = false,
  } = options;

  if (!isAuthenticated) {
    if (isPublicLearnerRoute(pathname)) return null;
    const nextRaw = `${pathname}${search}`;
    const safeNext =
      nextRaw.startsWith("/") && !nextRaw.startsWith("//") ? nextRaw : "/";
    return `/login?next=${encodeURIComponent(safeNext)}`;
  }

  // Signed-in learner checks
  if (
    !onboardingCompleted &&
    pathname !== "/onboarding" &&
    !pathname.startsWith("/auth/") &&
    !pathname.startsWith("/api/") &&
    !pathname.startsWith("/admin") &&
    !pathname.startsWith("/_next/") &&
    !["/welcome", "/about", "/privacy", "/terms"].includes(pathname)
  ) {
    return "/onboarding";
  }

  if (
    onboardingCompleted &&
    pathname === "/onboarding" &&
    !allowEditOnboarding
  ) {
    return "/";
  }

  return null;
}
