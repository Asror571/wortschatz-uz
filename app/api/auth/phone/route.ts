import { createHash } from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { createAdmin } from "@/lib/supabase/admin";
import { jsonError, rateLimit, sameOrigin } from "@/lib/auth/http";
import { isUserOnboardingCompleted } from "@/lib/auth/bot-deep-link";

const sendOtpSchema = z.object({
  action: z.literal("send"),
  phone: z
    .string()
    .trim()
    .regex(
      /^\+[1-9]\d{7,14}$/,
      "Telefon raqami +998901234567 ko‘rinishida bo‘lishi kerak",
    ),
});

const verifyOtpSchema = z.object({
  action: z.literal("verify"),
  phone: z
    .string()
    .trim()
    .regex(
      /^\+[1-9]\d{7,14}$/,
      "Telefon raqami +998901234567 ko‘rinishida bo‘lishi kerak",
    ),
  token: z
    .string()
    .trim()
    .regex(/^\d{4,8}$/, "Tasdiqlash kodi 4–8 ta raqamdan iborat bo‘lishi kerak"),
});

const requestSchema = z.discriminatedUnion("action", [
  sendOtpSchema,
  verifyOtpSchema,
]);

export async function POST(request: Request) {
  if (!sameOrigin(request)) return jsonError("origin", 403);

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Noto‘g‘ri so‘rov formati." },
      { status: 400, headers: { "Cache-Control": "no-store" } },
    );
  }

  const parsed = requestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Ma’lumot noto‘g‘ri." },
      { status: 400, headers: { "Cache-Control": "no-store" } },
    );
  }

  try {
    if (!(await rateLimit(request, "phone-auth", 8))) {
      return NextResponse.json(
        {
          error:
            "Urinishlar juda ko‘p. Bir daqiqadan so‘ng qayta urinib ko‘ring.",
        },
        { status: 429, headers: { "Cache-Control": "no-store" } },
      );
    }
    const phoneDigest = createHash("sha256")
      .update(parsed.data.phone)
      .digest("hex");
    if (!(await rateLimit(request, `phone-target:${phoneDigest}`, 4, 4))) {
      return NextResponse.json(
        {
          error:
            "Bu raqamga so‘rovlar ko‘payib ketdi. Birozdan so‘ng urinib ko‘ring.",
        },
        { status: 429, headers: { "Cache-Control": "no-store" } },
      );
    }

    const supabase = await createClient();
    if (parsed.data.action === "send") {
      const { error } = await supabase.auth.signInWithOtp({
        phone: parsed.data.phone,
      });
      if (error) {
        return NextResponse.json(
          {
            error:
              "SMS kod yuborib bo‘lmadi. Raqamni tekshiring yoki birozdan keyin urining.",
          },
          { status: 400, headers: { "Cache-Control": "no-store" } },
        );
      }
      return NextResponse.json(
        { ok: true, sent: true },
        { headers: { "Cache-Control": "no-store" } },
      );
    }

    const { data, error } = await supabase.auth.verifyOtp({
      phone: parsed.data.phone,
      token: parsed.data.token,
      type: "sms",
    });
    if (error || !data.user) {
      return NextResponse.json(
        { error: "Tasdiqlash kodi noto‘g‘ri yoki muddati tugagan." },
        { status: 400, headers: { "Cache-Control": "no-store" } },
      );
    }

    try {
      const admin = createAdmin();
      const { data: userRow } = await admin
        .from("users")
        .select("is_blocked")
        .eq("id", data.user.id)
        .maybeSingle();

      if (userRow?.is_blocked) {
        await supabase.auth.signOut({ scope: "local" });
        return NextResponse.json(
          { error: "Ushbu hisob bloklangan. Admin bilan bog‘laning." },
          { status: 403, headers: { "Cache-Control": "no-store" } },
        );
      }

      const meta = (data.user.user_metadata ?? {}) as Record<string, unknown>;
      await admin.auth.admin.updateUserById(data.user.id, {
        user_metadata: {
          ...meta,
          phone: parsed.data.phone,
          auth_provider: "phone",
        },
      });
      const nowIso = new Date().toISOString();
      await admin.from("users").upsert(
        {
          id: data.user.id,
          auth_provider: "phone",
          source: "phone",
          phone: parsed.data.phone,
          last_active_at: nowIso,
          display_name:
            typeof meta.full_name === "string"
              ? meta.full_name
              : typeof meta.name === "string"
                ? meta.name
                : null,
        },
        { onConflict: "id" },
      );
    } catch {
      // Non-blocking profile sync fallback
    }

    const onboardingCompleted = await isUserOnboardingCompleted(data.user.id);
    return NextResponse.json(
      {
        ok: true,
        userId: data.user.id,
        onboardingCompleted,
        redirectTo: onboardingCompleted
          ? "/auth/complete"
          : "/auth/complete?next=/onboarding",
      },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch {
    return NextResponse.json(
      { error: "SMS xizmati hozircha faol emas." },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }
}
