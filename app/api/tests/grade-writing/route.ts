import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  checkGradingRateLimit,
  gradeWritingServer,
} from "@/lib/cefr-tests/ai-grader";
import {
  extractClientIp,
  hasAllowedBrowserOrigin,
} from "@/lib/security/request";

const bodySchema = z.object({
  level: z.enum(["A0", "A1", "A2", "B1", "B2", "C1"]),
  promptUz: z.string().min(1).max(600),
  situationDe: z.string().min(1).max(600),
  text: z.string().min(5).max(3000),
  targetWordsMin: z.number().int().min(10).max(400).default(30),
});

export async function POST(request: NextRequest) {
  if (!hasAllowedBrowserOrigin(request, { allowMissingOrigin: true })) {
    return NextResponse.json({ error: "Ruxsat etilmagan manba." }, { status: 403 });
  }
  const subjectKey = extractClientIp(request);
  const rl = checkGradingRateLimit(`writing:${subjectKey}`);
  if (!rl.allowed) {
    return NextResponse.json(
      {
        error: "Juda ko‘p so‘rov yuborildi. Biroz kutib qayta urinib ko‘ring.",
        retryAfterSeconds: rl.retryAfterSeconds,
      },
      { status: 429 },
    );
  }

  try {
    const json = await request.json();
    const parsed = bodySchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Yozuv matni kamida 5 ta belgidan iborat bo‘lishi kerak." },
        { status: 400 },
      );
    }

    const result = await gradeWritingServer({
      ...parsed.data,
      subjectKey,
    });

    return NextResponse.json({
      rubric: result.rubric,
      cached: result.cached,
      costUsd: Number(result.costUsd.toFixed(6)),
    });
  } catch {
    return NextResponse.json(
      { error: "AI baholashda xatolik yuz berdi. Qayta urinib ko‘ring." },
      { status: 500 },
    );
  }
}
