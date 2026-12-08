import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createAdmin } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { XP_RULES } from "@/lib/xp/config";
import { awardXpEvents, type XpAwardResult } from "@/lib/xp/server";
import { tashkentDay } from "@/lib/srs";
import { jsonError, rateLimit, sameOrigin } from "@/lib/auth/http";
import {
  constantTimeSecretMatch,
  signChallengeToken,
} from "@/lib/security/request";

function quizTokenSecret(): string | null {
  const raw =
    process.env.ADMIN_SESSION_SECRET ||
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.TELEGRAM_CODE_PEPPER ||
    "";
  return raw.trim() ? `quiz:${raw.trim()}` : null;
}

function signQuestionAnswer(questionId: string, correctAnswer: string): string | undefined {
  const secret = quizTokenSecret();
  if (!secret) return undefined;
  return signChallengeToken(
    secret,
    `${questionId}::${correctAnswer.trim().toLowerCase()}`,
  );
}

export type QuizQuestion = {
  id: string;
  question_type: "multiple_choice" | "article" | "translation";
  prompt: string;
  german_hint?: string;
  options: string[];
  correct_answer: string;
  explanation_uz: string;
  answer_token?: string;
};

export type QuizTest = {
  id: string;
  slug: string;
  title_uz: string;
  description_uz: string;
  level_code: string;
  time_limit_seconds: number;
  questions: QuizQuestion[];
};

const SubmitSchema = z.object({
  test_id: z.string().min(1).max(120),
  duration_seconds: z.number().int().min(0).max(7200),
  answers: z
    .array(
      z.object({
        question_id: z.string().min(1).max(120),
        selected_answer: z.string().max(400),
        correct_answer: z.string().max(400),
        answer_token: z.string().max(128).optional(),
      }),
    )
    .max(100),
});

function buildDynamicTests(
  words: Array<{
    id: string;
    lemma: string;
    article: string | null;
    translation_uz: string;
    level?: string | null;
  }>,
): QuizTest[] {
  const levels = [
    {
      code: "A1",
      title: "A1 Boshlang‘ich lug‘at testi",
      desc: "Eng ko‘p ishlatiladigan kundalik nemischa so‘zlar va artikllar.",
      time: 180,
      sliceStart: 0,
    },
    {
      code: "A2",
      title: "A2 Asosiy muloqot testi",
      desc: "Sayohat, ish va kundalik vaziyatlar bo‘yicha so‘z boyligi.",
      time: 240,
      sliceStart: 20,
    },
    {
      code: "B1",
      title: "B1 O‘rta daraja testi",
      desc: "Murakkab otlar, fe’llar va aniq artikl tanlash mashqlari.",
      time: 300,
      sliceStart: 40,
    },
    {
      code: "B2",
      title: "B2 Yuqori o‘rta daraja testi",
      desc: "Akademik va professional nemis tili leksikasi.",
      time: 300,
      sliceStart: 60,
    },
  ];

  const pool = words.length ? words : [];
  return levels.map((lvl, idx) => {
    const start = Math.min(lvl.sliceStart, Math.max(0, pool.length - 10));
    const chunk = pool.slice(start, start + 10);
    const questions: QuizQuestion[] = chunk.map((w, qIdx) => {
      if (w.article && qIdx % 2 === 1) {
        return {
          id: `${lvl.code}-q-${qIdx}`,
          question_type: "article",
          prompt: `“${w.lemma}” (${w.translation_uz}) so‘zining to‘g‘ri artiklini tanlang:`,
          german_hint: w.lemma,
          options: ["der", "die", "das"],
          correct_answer: w.article,
          explanation_uz: `To‘g‘ri shakl: ${w.article} ${w.lemma} — ${w.translation_uz}.`,
        };
      }
      const otherPool = pool.filter(
        (other) => other.id !== w.id && other.translation_uz !== w.translation_uz,
      );
      const startOffset =
        otherPool.length > 0 ? (idx * 3 + qIdx) % otherPool.length : 0;
      const distractors: string[] = [];
      for (let d = 0; d < Math.min(3, otherPool.length); d++) {
        distractors.push(otherPool[(startOffset + d) % otherPool.length].translation_uz);
      }
      const options = Array.from(
        new Set([w.translation_uz, ...distractors]),
      ).slice(0, 4);
      // Deterministic shuffle by question index
      options.sort((a, b) => ((a.length + qIdx) % 5) - ((b.length + qIdx) % 5));
      return {
        id: `${lvl.code}-q-${qIdx}`,
        question_type: "multiple_choice",
        prompt: `“${w.article ? `${w.article} ` : ""}${w.lemma}” so‘zining o‘zbekcha ma’nosi nima?`,
        german_hint: w.lemma,
        options,
        correct_answer: w.translation_uz,
        explanation_uz: `${w.article ? `${w.article} ` : ""}${w.lemma} = ${w.translation_uz}.`,
      };
    });

    return {
      id: `dynamic-${lvl.code.toLowerCase()}`,
      slug: `level-${lvl.code.toLowerCase()}`,
      title_uz: lvl.title,
      description_uz: lvl.desc,
      level_code: lvl.code,
      time_limit_seconds: lvl.time,
      questions,
    };
  });
}

export async function GET() {
  try {
    const admin = createAdmin();
    const { data: dbTests } = await admin
      .from("tests")
      .select("id, slug, title_uz, description_uz, level_code, time_limit_seconds")
      .eq("is_published", true)
      .order("level_code", { ascending: true });

    if (dbTests && dbTests.length > 0) {
      const testIds = dbTests.map((t) => t.id);
      const { data: dbQuestions } = await admin
        .from("test_questions")
        .select("*")
        .in("test_id", testIds)
        .order("sort_order", { ascending: true });

      const hydrated: QuizTest[] = dbTests.map((t) => ({
        id: t.id,
        slug: t.slug,
        title_uz: t.title_uz,
        description_uz: t.description_uz || "",
        level_code: t.level_code,
        time_limit_seconds: t.time_limit_seconds,
        questions: (dbQuestions || [])
          .filter((q) => q.test_id === t.id)
          .map((q) => ({
            id: q.id,
            question_type: q.question_type,
            prompt: q.prompt,
            options: Array.isArray(q.options) ? q.options : [],
            correct_answer: q.correct_answer,
            explanation_uz: q.explanation_uz || "",
            answer_token: signQuestionAnswer(q.id, q.correct_answer),
          })),
      }));
      return NextResponse.json({ tests: hydrated });
    }

    const { data: words } = await admin
      .from("words")
      .select("id, lemma, article, translation_uz")
      .eq("status", "published")
      .limit(100);

    const dynamicTests = buildDynamicTests(words || []).map((test) => ({
      ...test,
      questions: test.questions.map((q) => ({
        ...q,
        answer_token: signQuestionAnswer(q.id, q.correct_answer),
      })),
    }));
    return NextResponse.json({ tests: dynamicTests });
  } catch {
    return NextResponse.json(
      { error: "Testlarni yuklab bo‘lmadi" },
      { status: 500 },
    );
  }
}

export async function POST(request: NextRequest) {
  if (!sameOrigin(request)) return jsonError("origin", 403);
  if (!(await rateLimit(request, "tests-submit", 20))) {
    return jsonError("rateLimit", 429);
  }

  const parsed = SubmitSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid test submission" }, { status: 400 });
  }

  const { test_id, duration_seconds, answers } = parsed.data;
  const isUuid =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      test_id,
    );

  // Authoritative server-side truth: look up DB answers for DB tests, or verify HMAC answer_token for dynamic tests
  const serverAnswersMap = new Map<string, string>();
  if (isUuid) {
    try {
      const admin = createAdmin();
      const { data: qRows } = await admin
        .from("test_questions")
        .select("id, correct_answer")
        .eq("test_id", test_id);
      for (const row of qRows ?? []) {
        serverAnswersMap.set(String(row.id), String(row.correct_answer));
      }
    } catch {
      // ignore DB lookup failure; token check handles fallback
    }
  }

  const hasSecret = Boolean(quizTokenSecret());
  const results = answers.map((a) => {
    const dbCorrect = serverAnswersMap.get(a.question_id);
    let authoritativeCorrect: string | null = dbCorrect ?? null;
    if (authoritativeCorrect === null) {
      if (hasSecret) {
        const expectedToken = signQuestionAnswer(a.question_id, a.correct_answer);
        if (
          expectedToken &&
          a.answer_token &&
          constantTimeSecretMatch(a.answer_token, expectedToken)
        ) {
          authoritativeCorrect = a.correct_answer;
        }
      } else {
        authoritativeCorrect = a.correct_answer;
      }
    }

    const isCorrect =
      authoritativeCorrect !== null &&
      a.selected_answer.trim().toLowerCase() ===
        authoritativeCorrect.trim().toLowerCase();

    return {
      question_id: a.question_id,
      selected_answer: a.selected_answer,
      correct_answer: authoritativeCorrect ?? a.correct_answer,
      is_correct: isCorrect,
    };
  });
  const score = results.filter((r) => r.is_correct).length;
  const total = results.length;

  let xpResult: XpAwardResult | null = null;
  const answersXpPotential = score * XP_RULES.TEST_ANSWER_CORRECT;
  const completionXpPotential = total > 0 ? XP_RULES.TEST_COMPLETE : 0;
  const perfectBonusPotential =
    total > 0 && score === total ? XP_RULES.TEST_PERFECT_BONUS : 0;

  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    let attemptId = `${test_id}:${tashkentDay(new Date())}`;

    // Persist attempt if user is logged in and test_id is a real UUID
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      test_id,
    );
    if (user && isUuid) {
      const admin = createAdmin();
      const { data: attempt } = await admin
        .from("test_attempts")
        .insert({
          test_id,
          user_id: user.id,
          score,
          total_questions: total,
          duration_seconds,
        })
        .select("id")
        .single();

      if (attempt) {
        attemptId = attempt.id;
        await admin.from("test_answers").insert(
          results.map((r) => ({
            attempt_id: attempt.id,
            question_id: r.question_id,
            selected_answer: r.selected_answer,
            is_correct: r.is_correct,
          })),
        );
      }
    }

    if (user) {
      const grants = [];
      if (answersXpPotential > 0) {
        grants.push({
          type: "test_answer" as const,
          sourceType: "test_answers",
          sourceId: attemptId,
          amount: answersXpPotential,
        });
      }
      if (completionXpPotential > 0) {
        grants.push({
          type: "test_complete" as const,
          sourceType: "test_complete",
          sourceId: attemptId,
          amount: completionXpPotential,
        });
      }
      if (perfectBonusPotential > 0) {
        grants.push({
          type: "test_perfect" as const,
          sourceType: "test_perfect",
          sourceId: attemptId,
          amount: perfectBonusPotential,
        });
      }
      xpResult = await awardXpEvents(user.id, grants);
    }
  } catch {
    // Non-blocking persistence
  }

  return NextResponse.json({
    score,
    total,
    percent: total > 0 ? Math.round((score / total) * 100) : 0,
    duration_seconds,
    results,
    xpBreakdown: {
      answersXp: xpResult?.awardedByType.test_answer ?? answersXpPotential,
      completionXp: xpResult?.awardedByType.test_complete ?? completionXpPotential,
      perfectBonusXp: xpResult?.awardedByType.test_perfect ?? perfectBonusPotential,
      totalAwarded:
        xpResult?.awardedTotal ??
        answersXpPotential + completionXpPotential + perfectBonusPotential,
      totalXp: xpResult?.totalXp ?? null,
      todayXp: xpResult?.todayXp ?? null,
      dailyCap: xpResult?.dailyCap ?? null,
      capped: xpResult?.capped ?? false,
      leveledUp: xpResult?.leveledUp ?? false,
      levelInfo: xpResult?.levelInfo ?? null,
    },
  });
}
