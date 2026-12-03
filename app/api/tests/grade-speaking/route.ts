import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  checkGradingRateLimit,
  gradeSpeakingServer,
  transcribeGermanAudio,
} from "@/lib/cefr-tests/ai-grader";

const levelSchema = z.enum(["A0", "A1", "A2", "B1", "B2", "C1"]);

export async function POST(request: NextRequest) {
  const subjectKey =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    "anonymous";
  const rl = checkGradingRateLimit(`speaking:${subjectKey}`);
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
    const contentType = request.headers.get("content-type") ?? "";
    let level: z.infer<typeof levelSchema> = "A1";
    let promptDe = "";
    let transcript = "";
    let durationSeconds = 20;

    if (contentType.includes("multipart/form-data")) {
      const form = await request.formData();
      const lvlParsed = levelSchema.safeParse(form.get("level"));
      if (lvlParsed.success) level = lvlParsed.data;
      promptDe = String(form.get("promptDe") ?? "").slice(0, 600);
      transcript = String(form.get("transcript") ?? "").slice(0, 3000);
      durationSeconds = Math.max(
        1,
        Math.min(300, Number(form.get("durationSeconds") ?? 20) || 20),
      );
      const audioFile = form.get("audio");
      if (audioFile instanceof File && audioFile.size > 0) {
        const buf = await audioFile.arrayBuffer();
        const whispered = await transcribeGermanAudio(
          buf,
          audioFile.type || "audio/webm",
        );
        if (whispered) transcript = whispered;
      }
    } else {
      const body = (await request.json()) as {
        level?: string;
        promptDe?: string;
        transcript?: string;
        durationSeconds?: number;
      };
      const lvlParsed = levelSchema.safeParse(body.level);
      if (lvlParsed.success) level = lvlParsed.data;
      promptDe = String(body.promptDe ?? "").slice(0, 600);
      transcript = String(body.transcript ?? "").slice(0, 3000);
      durationSeconds = Math.max(
        1,
        Math.min(300, Number(body.durationSeconds ?? 20) || 20),
      );
    }

    const result = await gradeSpeakingServer({
      level,
      promptDe,
      transcript,
      durationSeconds,
      subjectKey,
    });

    return NextResponse.json({
      rubric: result.rubric,
      cached: result.cached,
      costUsd: Number(result.costUsd.toFixed(6)),
    });
  } catch {
    return NextResponse.json(
      { error: "Nutqni baholashda xatolik yuz berdi. Qayta urinib ko‘ring." },
      { status: 500 },
    );
  }
}
