import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  evaluateSpeakingTranscript,
  SPEAKING_TASKS,
} from "@/lib/speaking/evaluator";

const speakingRequestSchema = z.object({
  taskId: z.string().trim().min(1).max(80),
  transcript: z.string().trim().max(1000).default(""),
  targetSentenceDe: z.string().trim().min(1).max(1000).optional(),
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

  return NextResponse.json({
    ...result,
    retentionPolicy: "Audio va nutq yozuvlari 30 kundan ortiq saqlanmaydi.",
  });
}
