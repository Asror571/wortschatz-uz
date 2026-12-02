import { serverEnv } from "./lib/env/server";
import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { publicEnv } from "./lib/env/public";
export async function proxy(request: NextRequest) {
  if (
    request.nextUrl.pathname === "/" &&
    request.nextUrl.searchParams.has("code")
  ) {
    const callbackUrl = new URL(
      `/auth/callback${request.nextUrl.search}`,
      request.url,
    );
    return NextResponse.redirect(callbackUrl);
  }
  let response = NextResponse.next({ request });
  const client = createServerClient(
    publicEnv.NEXT_PUBLIC_SUPABASE_URL,
    publicEnv.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    {
      cookieOptions: { httpOnly: true, secure: new URL(serverEnv.APP_URL ?? "http://localhost:3000").protocol === "https:", sameSite: "lax", path: "/" },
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
  // Public/guest browsing works without Auth requests; validate only existing sessions.
  if (request.cookies.getAll().some((c) => c.name.startsWith("sb-"))) {
    try {
      await client.auth.getUser();
    } catch {
      /* Routes independently validate authorization and fail closed. */
    }
  }
  response.headers.set("Cache-Control", "private, no-store");
  return response;
}
export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
