import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createPaymentCheckout } from "@/lib/billing/payments";
import { currentUser } from "@/lib/learning/server";
import { jsonError, rateLimit, sameOrigin } from "@/lib/auth/http";

const checkoutSchema = z.object({
  planId: z.enum(["monthly", "semiannual", "yearly"]),
  provider: z
    .enum(["payme", "click", "uzum", "apple", "google", "test"])
    .default("test"),
});

export async function POST(request: NextRequest) {
  if (!sameOrigin(request)) return jsonError("origin", 403);
  try {
    const { user } = await currentUser();
    if (!user) return jsonError("unauthorized", 401);
    if (!(await rateLimit(request, `billing-checkout:${user.id}`, 15))) {
      return jsonError("rateLimit", 429);
    }

    const body = await request.json().catch(() => null);
    const parsed = checkoutSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Tarif yoki to‘lov usuli noto‘g‘ri tanlangan." },
        { status: 400 },
      );
    }

    const session = createPaymentCheckout(
      parsed.data.provider,
      parsed.data.planId,
      user.id,
    );

    return NextResponse.json(
      { session },
      { headers: { "Cache-Control": "private, no-store" } },
    );
  } catch {
    return NextResponse.json(
      { error: "To‘lov sessiyasini yaratishda xatolik." },
      { status: 500 },
    );
  }
}
