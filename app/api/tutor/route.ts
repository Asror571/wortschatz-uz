import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  buildOfflineTutorReply,
  checkTutorRateGuard,
  getCachedTutorReply,
  getVerifiedStarterGrammarReply,
  sanitizeTutorGrammarReply,
  setCachedTutorReply,
  type TutorHistoryTurn,
  type TutorReply,
  type TutorScenario,
} from "@/lib/tutor/tutor-engine";

import {
  extractClientIp,
  hasAllowedBrowserOrigin,
} from "@/lib/security/request";
import { createClient } from "@/lib/supabase/server";
import { createAdmin } from "@/lib/supabase/admin";

type LearnerLevel = "A0" | "A1" | "A2" | "B1" | "B2";

const LEVEL_REGISTER_UZ: Record<LearnerLevel, string> = {
  A0: "nol daraja (alifbo va eng sodda so‘zlar bilan)",
  A1: "A1 (juda sodda so‘z va qisqa gaplar bilan)",
  A2: "A2 (sodda, kundalik so‘z boyligi bilan)",
  B1: "B1 (biroz murakkabroq gap tuzilmalari bilan)",
  B2: "B2 (mustaqil, ancha murakkab so‘z boyligi bilan)",
};

/** Looks up the signed-in learner's onboarding CEFR level so the tutor can
 * calibrate vocabulary and sentence complexity instead of always targeting
 * A1-A2 — a guest or a user with no stored level falls back to "A1". */
async function resolveLearnerLevel(): Promise<LearnerLevel> {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return "A1";

    const admin = createAdmin();
    const { data } = await admin
      .from("profiles")
      .select("cefr_level")
      .eq("id", user.id)
      .maybeSingle();
    const raw = data?.cefr_level;
    if (
      raw === "A0" ||
      raw === "A1" ||
      raw === "A2" ||
      raw === "B1" ||
      raw === "B2"
    ) {
      return raw;
    }
    return "A1";
  } catch {
    return "A1";
  }
}

const requestSchema = z.object({
  scenario: z
    .enum(["grammar_qa", "dokonda", "shifokorda", "ish_suhbati"])
    .default("grammar_qa"),
  message: z.string().min(2).max(600),
  history: z
    .array(
      z.object({
        role: z.enum(["user", "tutor"]),
        text: z.string().min(1).max(600),
      }),
    )
    .max(12)
    .default([]),
});

function buildTutorSystemPrompt(
  scenario: TutorScenario,
  level: LearnerLevel,
): string {
  const register = LEVEL_REGISTER_UZ[level];
  return scenario === "grammar_qa"
    ? `Sen Lummeo nemis tili repetitorisan. O‘quvchining daragasi: ${register}. Foydalanuvchining savoliga yoki nemischa gapiga O‘zbek tilida (lotin yozuvi, to‘g‘ri o‘, g‘ harflari bilan) qisqa va tushunarli javob ber — tushuntirish va namuna gaplar shu darajaga mos lug‘at va murakkablikda bo‘lsin. Nemis grammatikasini o‘zbek tili xususiyatlari bilan taqqoslab tushuntir (masalan: o‘zbek tilida rod/artikl yo‘q va fe’l gap oxirida keladi; nemis tilida otlar der/die/das artiklli va darak gapda fe’l 2-o‘rinda — V2 qoidasi). MUHIM QOIDA: ‘kein/keine’ noaniq artiklli (ein/eine) yoki artiklsiz ot birikmalarini (sanaladigan ham, sanalmaydigan ham: kein Buch, kein Geld, keine Zeit) inkor qiladi — HECH QACHON ‘kein faqat sanaladigan narsalar uchun’ deb yozma! ‘nicht’ fe’lni, sifatni (‘Das ist nicht gut’) yoki aniq artiklli otni (‘nicht das Buch, sondern die Zeitung’) inkor qiladi. Qat’iy JSON qaytar: {"replyDe":"1-2 ta namunaviy nemischa gap","explanationUz":"o‘zbekcha qiyosiy tushuntirish","correctionUz":"agar foydalanuvchi nemischa gapida xato qilgan bo‘lsa muloyim tuzatish, aks holda bo‘sh satr"}`
    : `Sen Lummeo nemis tili rolli suhbat sherigisan (vaziyat: ${scenario}, daraja: ${register}). Oldingi suhbat kontekstini eslab qol va foydalanuvchiga shu darajaga mos, tabiiy nemis tilida 1-2 gap bilan javob ber — o‘quvchining darajasidan ancha murakkab so‘z yoki gap tuzilmasi ishlatma. HAR DOIM ‘replyUz’ maydonida o‘zbekcha to‘liq tarjimasini yoz va agar foydalanuvchi nemischa gapida xato qilgan bo‘lsa muloyim o‘zbekcha tuzatish yoz. Qat’iy JSON qaytar: {"replyDe":"nemischa javob","replyUz":"o‘zbekcha tarjima","explanationUz":"keyingi qadam uchun qisqa maslahat","correctionUz":"xato bo‘lsa tuzatish, aks holda bo‘sh satr"}`;
}

async function askOpenAiOrClaude(
  scenario: TutorScenario,
  message: string,
  history: TutorHistoryTurn[] = [],
  level: LearnerLevel = "A1",
): Promise<{ reply: TutorReply; source: "openai" | "anthropic" } | null> {
  const systemPrompt = buildTutorSystemPrompt(scenario, level);
  const chatMessages = [
    ...history.slice(-8).map((turn) => ({
      role: (turn.role === "tutor" ? "assistant" : "user") as
        "user" | "assistant",
      content: turn.text,
    })),
    { role: "user" as const, content: message },
  ];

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
            ...chatMessages,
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
            const candidate: TutorReply = {
              replyDe: parsed.replyDe || undefined,
              replyUz: parsed.replyUz || undefined,
              explanationUz:
                parsed.explanationUz ??
                "Savolingiz bo‘yicha yuqoridagi namunaga e’tibor bering.",
              correctionUz: parsed.correctionUz || undefined,
            };
            return {
              reply:
                scenario === "grammar_qa"
                  ? sanitizeTutorGrammarReply(candidate, message)
                  : candidate,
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
          max_tokens: 280,
          system: systemPrompt,
          messages: chatMessages,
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
            return {
              reply:
                scenario === "grammar_qa"
                  ? sanitizeTutorGrammarReply(parsed, message)
                  : parsed,
              source: "anthropic",
            };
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
  if (!hasAllowedBrowserOrigin(request, { allowMissingOrigin: true })) {
    return NextResponse.json(
      { error: "Ruxsat etilmagan manba." },
      { status: 403 },
    );
  }
  const ip = extractClientIp(request);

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

  const { scenario, message, history } = parsed.data;
  const level = await resolveLearnerLevel();

  // 0. Verified core grammar rules (guarantees 100% accurate nicht/kein explanations)
  if (scenario === "grammar_qa") {
    const vetted = getVerifiedStarterGrammarReply(message);
    if (vetted) {
      return NextResponse.json({
        ...vetted,
        cached: false,
        source: "verified",
      });
    }
  }

  // 1. Check response cache for single-turn queries (keyed per level so a
  // beginner and an advanced learner never get served each other's reply)
  if (history.length === 0) {
    const cached = getCachedTutorReply(scenario, message, level);
    if (cached) {
      return NextResponse.json({ ...cached, cached: true, source: "cache" });
    }
  }

  // 2. Ask OpenAI / Claude with conversation context or fall back to contextual engine
  const llmHit = await askOpenAiOrClaude(scenario, message, history, level);
  const finalReply =
    llmHit?.reply ?? buildOfflineTutorReply(scenario, message, history);
  const source = llmHit?.source ?? "offline";

  if (history.length === 0) {
    setCachedTutorReply(scenario, message, finalReply, level);
  }
  return NextResponse.json({ ...finalReply, cached: false, source });
}
