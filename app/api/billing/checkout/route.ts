import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createPaymentCheckout } from "@/lib/billing/payments";

const checkoutSchema = z.object({
  planId: z.enum(["monthly", "semiannual", "yearly"]),
  provider: z
    .enum(["payme", "click", "uzum", "apple", "google", "test"])
    .default("test"),
  userRef: z.string().max(120).optional(),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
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
      parsed.data.userRef ?? "guest",
    );

    return NextResponse.json({ session });
  } catch {
    return NextResponse.json(
      { error: "To‘lov sessiyasini yaratishda xatolik." },
      { status: 500 },
    );
  }
}
