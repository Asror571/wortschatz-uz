import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  evaluateSpeakingTranscript,
  SPEAKING_TASKS,
} from "@/lib/speaking/evaluator";
import { callLlmJson } from "@/packages/api-client";
import {
  checkSlidingRateLimit,
  extractClientIp,
  hasAllowedBrowserOrigin,
} from "@/lib/security/request";

const speakingRequestSchema = z.object({
  taskId: z.string().trim().min(1).max(80),
  transcript: z.string().trim().max(1000).default(""),
  targetSentenceDe: z.string().trim().min(1).max(1000).optional(),
  mode: z.enum(["free", "repeat"]).default("free"),
  inputChannel: z.enum(["text", "stt", "audio"]).default("text"),
  hasAudio: z.boolean().optional(),
});

const coachTipSchema = z.object({
  coachTipUz: z.string().min(4),
});

export async function POST(request: NextRequest) {
  if (!hasAllowedBrowserOrigin(request, { allowMissingOrigin: true })) {
    return NextResponse.json({ error: "Ruxsat etilmagan manba." }, { status: 403 });
  }
  const userKey = extractClientIp(request);
  if (!checkSlidingRateLimit(`speak-check:${userKey}`, 20, 60_000).allowed) {
    return NextResponse.json(
      { error: "Juda ko‘p so‘rov yuborildi. Birozdan so‘ng urinib ko‘ring." },
      { status: 429 },
    );
  }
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

  const effectiveChannel =
    parsed.data.hasAudio === true
      ? "audio"
      : parsed.data.inputChannel;

  const result = evaluateSpeakingTranscript(transcript, target, {
    mode: parsed.data.mode,
    inputChannel: effectiveChannel,
    taskCategory: task.category,
  });
  let source: "ai" | "heuristic" = "heuristic";
  let tipsUz = [...result.tipsUz];

  if (process.env.OPENAI_API_KEY && result.overallScore < 100) {
    try {
      const sysPrompt =
        effectiveChannel === "audio"
          ? 'Sen nemis tili talaffuz murabbiyisan. O‘zbek tilida (lotin, o‘, g‘ bilan) 1-2 gaplik aniq va samimiy talaffuz maslahatini ber. Qat’iy JSON qaytar: {"coachTipUz":"..."}'
          : 'Sen nemis tili o‘qituvchisan. O‘quvchi faqat matn/transkript kiritgan (akustik talaffuz o‘lchanmagan), shuning uchun talaffuzni maqtama va fonetik maslahat berma — faqat vazifaga moslik va grammatika bo‘yicha 1-2 gaplik o‘zbekcha izoh ber. Turli shahar va davlat nomlarini (Polen, Berlin, Taschkent va h.k.) to‘g‘ri qabul qil. Qat’iy JSON qaytar: {"coachTipUz":"..."}';
      const aiCoach = await callLlmJson({
        schema: coachTipSchema,
        userKey: `speak-coach:${userKey}`,
        maxTokens: 140,
        temperature: 0.2,
        systemPrompt: sysPrompt,
        userPrompt: `Vazifa (${task.category}): "${task.promptDe}"\nO‘quvchi javobi (${effectiveChannel}, ${parsed.data.mode}): "${transcript}"`,
      });
      tipsUz = [aiCoach.data.coachTipUz, ...tipsUz].slice(0, 4);
      source = "ai";
    } catch {
      // keep deterministic tips
    }
  }

  return NextResponse.json({
    ...result,
    tipsUz,
    source,
    retentionPolicy: "Audio va nutq yozuvlari 30 kundan ortiq saqlanmaydi.",
  });
}
