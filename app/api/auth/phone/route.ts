import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

const sendOtpSchema = z.object({
  action: z.literal("send"),
  phone: z
    .string()
    .trim()
    .regex(/^\+[1-9]\d{7,14}$/, "Telefon raqami +998901234567 ko‘rinishida bo‘lishi kerak"),
});

const verifyOtpSchema = z.object({
  action: z.literal("verify"),
  phone: z.string().trim().regex(/^\+[1-9]\d{7,14}$/),
  token: z.string().trim().min(4).max(8),
});

const requestSchema = z.discriminatedUnion("action", [
  sendOtpSchema,
  verifyOtpSchema,
]);

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Noto‘g‘ri so‘rov formati" }, { status: 400 });
  }

  const parsed = requestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Ma’lumot noto‘g‘ri" },
      { status: 400 },
    );
  }

  try {
    const supabase = await createClient();
    if (parsed.data.action === "send") {
      const { error } = await supabase.auth.signInWithOtp({
        phone: parsed.data.phone,
      });
      if (error) {
        return NextResponse.json(
          { error: error.message || "SMS yuborishda xatolik" },
          { status: 400 },
        );
      }
      return NextResponse.json({ ok: true, sent: true });
    }

    const { data, error } = await supabase.auth.verifyOtp({
      phone: parsed.data.phone,
      token: parsed.data.token,
      type: "sms",
    });
    if (error || !data.user) {
      return NextResponse.json(
        { error: error?.message || "Tasdiqlash kodi noto‘g‘ri" },
        { status: 400 },
      );
    }

    return NextResponse.json({ ok: true, userId: data.user.id });
  } catch {
    return NextResponse.json(
      { error: "SMS xizmati hozircha faol emas" },
      { status: 503 },
    );
  }
}
