import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  buildOfflineTutorReply,
  checkTutorRateGuard,
  getCachedTutorReply,
  setCachedTutorReply,
  type TutorReply,
} from "@/lib/tutor/tutor-engine";

const requestSchema = z.object({
  scenario: z
    .enum(["grammar_qa", "dokonda", "shifokorda", "ish_suhbati"])
    .default("grammar_qa"),
  message: z.string().min(2).max(600),
});

async function askClaudeOrOpenAi(
  scenario: "grammar_qa" | "dokonda" | "shifokorda" | "ish_suhbati",
  message: string,
): Promise<TutorReply | null> {
  const systemPrompt =
    scenario === "grammar_qa"
      ? `Sen Lummeo nemis tili repetitorisan. Foydalanuvchining savoliga yoki nemischa gapiga O‘zbek tilida (lotin yozuvi, o‘, g‘ bilan) qisqa, tushunarli javob ber. Nemis grammatikasini o‘zbek tili xususiyatlari bilan taqqoslab tushuntir (masalan: o‘zbek tilida artikl yo‘q, fe’l oxirida keladi; nemis tilida otlar artiklli va fe’l 2-o‘rinda). Faqat JSON qaytar: {"replyDe":"...","explanationUz":"...","correctionUz":"..."}`
      : `Sen Lummeo nemis tili rolli suhbat sherigisan (vaziyat: ${scenario}, daraja: A1-A2). Foydalanuvchiga oddiy nemis tilida 1-2 gap bilan javob ber, o‘zbekcha tarjimasini yoz va agar foydalanuvchi nemischa gapida xato qilgan bo‘lsa muloyim o‘zbekcha tuzatish yoz. Faqat JSON qaytar: {"replyDe":"...","replyUz":"...","explanationUz":"...","correctionUz":"..."}`;

  if (process.env.ANTHROPIC_API_KEY) {
    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "x-api-key": process.env.ANTHROPIC_API_KEY,
          "anthropic-version": "2023-06-01",
        },
        body: JSON.stringify({
          model: process.env.CLAUDE_MODEL ?? "claude-3-5-haiku-latest",
          max_tokens: 260,
          system: systemPrompt,
          messages: [{ role: "user", content: message }],
        }),
      });
      if (res.ok) {
        const data = await res.json();
        const text = String(data?.content?.[0]?.text ?? "");
        const match = text.match(/\{[\s\S]*\}/);
        if (match) {
          const parsed = JSON.parse(match[0]) as TutorReply;
          if (parsed.explanationUz) return parsed;
        }
      }
    } catch {
      // fall through to offline/OpenAI fallback
    }
  }

  return null;
}

export async function POST(request: NextRequest) {
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "anon-local";

  const guard = checkTutorRateGuard(ip);
  if (!guard.allowed) {
    return NextResponse.json(
      { politeNoticeUz: guard.politeMessageUz },
      { status: 429 },
    );
  }

  const body = await request.json().catch(() => null);
  const parsed = requestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Iltimos, qisqa savol yoki gap yozing." },
      { status: 400 },
    );
  }

  const { scenario, message } = parsed.data;

  // 1. Check response cache first
  const cached = getCachedTutorReply(scenario, message);
  if (cached) {
    return NextResponse.json({ ...cached, cached: true });
  }

  // 2. Ask LLM (short max_tokens) or fall back to built-in Uzbek-German tutor engine
  const llmReply = await askClaudeOrOpenAi(scenario, message);
  const finalReply = llmReply ?? buildOfflineTutorReply(scenario, message);

  setCachedTutorReply(scenario, message, finalReply);
  return NextResponse.json({ ...finalReply, cached: false });
}
