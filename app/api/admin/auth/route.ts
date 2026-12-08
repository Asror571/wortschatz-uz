import { NextResponse } from "next/server";
import { z } from "zod";
import {
  ADMIN_COOKIE_NAME,
  createAdminSessionToken,
  getAdminCookieIdentity,
  isAdminEmailAllowlisted,
  isPasscodeLoginEnabled,
  verifyAdminAccessCode,
} from "@/lib/admin/access";
import { createClient } from "@/lib/supabase/server";
import { createAdmin } from "@/lib/supabase/admin";
import { jsonError, rateLimit, sameOrigin } from "@/lib/auth/http";

const loginSchema = z.discriminatedUnion("mode", [
  z.object({
    mode: z.literal("password"),
    email: z.string().trim().email(),
    password: z.string().min(6).max(200),
  }),
  z.object({
    mode: z.literal("passcode"),
    accessCode: z.string().trim().min(4).max(160),
  }),
]);

export async function GET(request: Request) {
  const cookieIdentity = await getAdminCookieIdentity(request);
  let authenticated = Boolean(cookieIdentity);
  let adminEmail = cookieIdentity?.email ?? null;
  let adminRole = cookieIdentity?.role ?? null;

  if (!authenticated) {
    try {
      const client = await createClient();
      const {
        data: { user },
      } = await client.auth.getUser();
      if (user) {
        const { data: profile } = await client
          .from("users")
          .select("role")
          .eq("id", user.id)
          .maybeSingle();
        if (
          profile?.role === "admin" ||
          profile?.role === "super_admin" ||
          isAdminEmailAllowlisted(user.email)
        ) {
          authenticated = true;
          adminEmail = user.email ?? null;
          adminRole =
            profile?.role === "super_admin" ? "super_admin" : "admin";
        }
      }
    } catch {
      // unauthenticated
    }
  }

  return NextResponse.json(
    {
      authenticated,
      email: adminEmail,
      role: adminRole,
      passcodeEnabled: isPasscodeLoginEnabled(),
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}

export async function POST(request: Request) {
  if (!sameOrigin(request)) return jsonError("origin", 403);
  if (!(await rateLimit(request, "admin-auth", 8))) {
    return jsonError("rateLimit", 429);
  }

  const parsed = loginSchema.safeParse(await request.json().catch(() => ({})));
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Email/parol yoki kirish kalitini to‘liq kiriting." },
      { status: 400 },
    );
  }

  const secure = new URL(request.url).protocol === "https:";

  if (parsed.data.mode === "passcode") {
    if (!isPasscodeLoginEnabled()) {
      return NextResponse.json(
        {
          error:
            "Serverda ADMIN_ACCESS_CODE sozlanmagan. Supabase admin email/paroli orqali kiring.",
        },
        { status: 400 },
      );
    }

    if (!verifyAdminAccessCode(parsed.data.accessCode)) {
      console.warn("admin_auth_failed", { mode: "passcode" });
      return NextResponse.json(
        { error: "Admin kirish kaliti noto‘g‘ri." },
        { status: 401 },
      );
    }

    const token = createAdminSessionToken({
      sub: "admin-passcode",
      email: "admin@lummeo.uz",
      role: "super_admin",
      method: "passcode",
    });
    if (!token) {
      return NextResponse.json(
        { error: "Admin sessiya kalitini yaratib bo‘lmadi." },
        { status: 500 },
      );
    }

    const res = NextResponse.json({
      ok: true,
      role: "super_admin",
      email: "admin@lummeo.uz",
    });
    res.cookies.set(ADMIN_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure,
      path: "/",
      maxAge: 60 * 60 * 12,
    });
    return res;
  }

  // Email + password mode
  try {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.signInWithPassword({
      email: parsed.data.email,
      password: parsed.data.password,
    });

    if (error || !data.user) {
      console.warn("admin_auth_failed", { mode: "password" });
      return NextResponse.json(
        { error: "Email yoki parol noto‘g‘ri." },
        { status: 401 },
      );
    }

    const admin = createAdmin();
    const { data: profile } = await admin
      .from("users")
      .select("role")
      .eq("id", data.user.id)
      .maybeSingle();

    const isRoleAdmin =
      profile?.role === "admin" || profile?.role === "super_admin";
    const isAllowlisted = isAdminEmailAllowlisted(data.user.email);

    if (!isRoleAdmin && !isAllowlisted) {
      await supabase.auth.signOut();
      return NextResponse.json(
        {
          error:
            "Bu hisobda admin ruxsati yo‘q (role: admin/super_admin emas).",
        },
        { status: 403 },
      );
    }

    const role = profile?.role === "super_admin" ? "super_admin" : "admin";
    const token = createAdminSessionToken({
      sub: data.user.id,
      email: data.user.email ?? parsed.data.email,
      role,
      method: "password",
    });

    const res = NextResponse.json({
      ok: true,
      role,
      email: data.user.email ?? parsed.data.email,
    });

    if (token) {
      res.cookies.set(ADMIN_COOKIE_NAME, token, {
        httpOnly: true,
        sameSite: "lax",
        secure,
        path: "/",
        maxAge: 60 * 60 * 12,
      });
    }
    return res;
  } catch {
    return NextResponse.json(
      { error: "Kirish xizmati vaqtincha ishlamayapti." },
      { status: 503 },
    );
  }
}

export async function DELETE(request: Request) {
  if (!sameOrigin(request)) return jsonError("origin", 403);
  try {
    const supabase = await createClient();
    await supabase.auth.signOut();
  } catch {
    // ignore
  }
  const secure = new URL(request.url).protocol === "https:";
  const res = NextResponse.json({ ok: true });
  res.cookies.set(ADMIN_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure,
    path: "/",
    maxAge: 0,
  });
  return res;
}
