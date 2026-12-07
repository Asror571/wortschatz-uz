import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  evaluateSpeakingTranscript,
  SPEAKING_TASKS,
} from "@/lib/speaking/evaluator";
import { callLlmJson } from "@/packages/api-client";

const speakingRequestSchema = z.object({
  taskId: z.string().trim().min(1).max(80),
  transcript: z.string().trim().max(1000).default(""),
  targetSentenceDe: z.string().trim().min(1).max(1000).optional(),
});

const coachTipSchema = z.object({
  coachTipUz: z.string().min(4),
});

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Noto‘g‘ri JSON formati." }, { status: 400 });
  }

  const parsed = speakingRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "So‘rov noto‘g‘ri." }, { status: 400 });
  }

  const task =
    SPEAKING_TASKS.find((t) => t.id === parsed.data.taskId) ?? SPEAKING_TASKS[0];
  const target = parsed.data.targetSentenceDe ?? task.targetSentenceDe;
  const transcript = parsed.data.transcript.trim();

  if (!transcript) {
    return NextResponse.json(
      { error: "Nutq aniqlanmadi. Mikrofonni yoqib qayta gapirib ko‘ring." },
      { status: 400 },
    );
  }

  const result = evaluateSpeakingTranscript(transcript, target);
  let source: "ai" | "heuristic" = "heuristic";
  let tipsUz = [...result.tipsUz];

  if (process.env.OPENAI_API_KEY && result.overallScore < 100) {
    const userKey =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "anon";
    try {
      const aiCoach = await callLlmJson({
        schema: coachTipSchema,
        userKey: `speak-coach:${userKey}`,
        maxTokens: 140,
        temperature: 0.2,
        systemPrompt:
          'Sen nemis tili talaffuz murabbiyisan. O‘zbek tilida (lotin, o‘, g‘ bilan) 1-2 gaplik aniq va samimiy talaffuz maslahatini ber. Qat’iy JSON qaytar: {"coachTipUz":"..."}',
        userPrompt: `Namuna gap: "${target}"\nO‘quvchi aytgan matn: "${transcript}"`,
      });
      tipsUz = [aiCoach.data.coachTipUz, ...tipsUz].slice(0, 4);
      source = "ai";
    } catch {
      // keep instant heuristic tips if AI call fails or hits rate limit
    }
  }

  return NextResponse.json({
    ...result,
    tipsUz,
    source,
    retentionPolicy: "Audio va nutq yozuvlari 30 kundan ortiq saqlanmaydi.",
  });
}
