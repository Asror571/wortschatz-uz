import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  buildOfflineTutorReply,
  checkTutorRateGuard,
  getCachedTutorReply,
  setCachedTutorReply,
  type TutorReply,
  type TutorScenario,
} from "@/lib/tutor/tutor-engine";

const requestSchema = z.object({
  scenario: z
    .enum(["grammar_qa", "dokonda", "shifokorda", "ish_suhbati"])
    .default("grammar_qa"),
  message: z.string().min(2).max(600),
});

function buildTutorSystemPrompt(scenario: TutorScenario): string {
  return scenario === "grammar_qa"
    ? `Sen Lummeo nemis tili repetitorisan. Foydalanuvchining savoliga yoki nemischa gapiga O‘zbek tilida (lotin yozuvi, to‘g‘ri o‘, g‘ harflari bilan) qisqa va tushunarli javob ber. Nemis grammatikasini o‘zbek tili xususiyatlari bilan taqqoslab tushuntir (masalan: o‘zbek tilida rod/artikl yo‘q va fe’l gap oxirida keladi; nemis tilida otlar der/die/das artiklli va darak gapda fe’l 2-o‘rinda — V2 qoidasi). Qat’iy JSON qaytar: {"replyDe":"1-2 ta namunaviy nemischa gap","explanationUz":"o‘zbekcha qiyosiy tushuntirish","correctionUz":"agar foydalanuvchi nemischa gapida xato qilgan bo‘lsa muloyim tuzatish, aks holda bo‘sh satr"}`
    : `Sen Lummeo nemis tili rolli suhbat sherigisan (vaziyat: ${scenario}, daraja: A1-A2). Foydalanuvchiga oddiy, tabiiy nemis tilida 1-2 gap bilan javob ber, o‘zbekcha tarjimasini yoz va agar foydalanuvchi nemischa gapida grammatik yoki imlo xatosi qilgan bo‘lsa muloyim o‘zbekcha tuzatish yoz. Qat’iy JSON qaytar: {"replyDe":"nemischa javob","replyUz":"o‘zbekcha tarjima","explanationUz":"keyingi qadam uchun qisqa maslahat","correctionUz":"xato bo‘lsa tuzatish, aks holda bo‘sh satr"}`;
}

async function askOpenAiOrClaude(
  scenario: TutorScenario,
  message: string,
): Promise<{ reply: TutorReply; source: "openai" | "anthropic" } | null> {
  const systemPrompt = buildTutorSystemPrompt(scenario);

  // 1. OpenAI (gpt-4o-mini — ultra-fast, high quality, ~$0.0002 per turn)
  if (process.env.OPENAI_API_KEY) {
    try {
      const res = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: process.env.LUMMEO_LLM_MODEL ?? "gpt-4o-mini",
          temperature: 0.25,
          max_tokens: 280,
          response_format: { type: "json_object" },
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: message },
          ],
        }),
        signal: AbortSignal.timeout(15_000),
      });

      if (res.ok) {
        const data = (await res.json()) as {
          choices?: Array<{ message?: { content?: string } }>;
        };
        const raw = data.choices?.[0]?.message?.content;
        if (raw) {
          const parsed = JSON.parse(raw) as Partial<TutorReply>;
          if (parsed.explanationUz || parsed.replyDe) {
            return {
              reply: {
                replyDe: parsed.replyDe || undefined,
                replyUz: parsed.replyUz || undefined,
                explanationUz:
                  parsed.explanationUz ??
                  "Savolingiz bo‘yicha yuqoridagi namunaga e’tibor bering.",
                correctionUz: parsed.correctionUz || undefined,
              },
              source: "openai",
            };
          }
        }
      }
    } catch {
      // fall through to Anthropic or offline fallback
    }
  }

  // 2. Optional Anthropic fallback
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
        signal: AbortSignal.timeout(15_000),
      });
      if (res.ok) {
        const data = await res.json();
        const text = String(data?.content?.[0]?.text ?? "");
        const match = text.match(/\{[\s\S]*\}/);
        if (match) {
          const parsed = JSON.parse(match[0]) as TutorReply;
          if (parsed.explanationUz) {
            return { reply: parsed, source: "anthropic" };
          }
        }
      }
    } catch {
      // fall through to offline fallback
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

  // 1. Check response cache first (protects API budget)
  const cached = getCachedTutorReply(scenario, message);
  if (cached) {
    return NextResponse.json({ ...cached, cached: true, source: "cache" });
  }

  // 2. Ask OpenAI (gpt-4o-mini) / Claude or fall back to built-in Uzbek-German tutor engine
  const llmHit = await askOpenAiOrClaude(scenario, message);
  const finalReply = llmHit?.reply ?? buildOfflineTutorReply(scenario, message);
  const source = llmHit?.source ?? "offline";

  setCachedTutorReply(scenario, message, finalReply);
  return NextResponse.json({ ...finalReply, cached: false, source });
}
