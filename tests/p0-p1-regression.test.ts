import { readFileSync } from "node:fs";
import { NextRequest } from "next/server";
import { describe, expect, it, beforeEach } from "vitest";
import { ESSAY_TOPICS } from "@/lib/essay/topics";
import {
  evaluateEssayHeuristic,
  normalizeAndVerifyEssayResult,
  peekDailyEssayQuota,
  resetDailyEssayLimits,
} from "@/lib/essay/evaluator";
import {
  handleEssayCheckRequest,
  resetEssayCheckCache,
} from "@/app/api/essay/check/route";
import {
  evaluateSpeakingTranscript,
  SPEAKING_TASKS,
} from "@/lib/speaking/evaluator";
import {
  buildOfflineTutorReply,
  getVerifiedStarterGrammarReply,
  sanitizeTutorGrammarReply,
} from "@/lib/tutor/tutor-engine";
import { buildQuizOptions } from "@/packages/gamification/distractors";
import {
  prepareSearchIndex,
  searchPreparedIndex,
} from "@/packages/api-client/search-engine";
import { resetLlmClientState } from "@/packages/api-client/llm-client";

const LENA_FLAWED =
  "Hallo! Ich heiße Lena und ich komme aus Polen. Ich wohne in Berlin. Jeden Morgen ich lerne Deutsch, weil ich möchte in Deutschland arbeiten. Am Abend lese ich ein Buch. Viele Grüße, Lena.";

const LENA_CLEAN =
  "Hallo! Ich heiße Lena und ich komme aus Polen. Ich wohne in Berlin. Jeden Morgen lerne ich Deutsch, weil ich in Deutschland arbeiten möchte. Am Abend lese ich ein Buch. Viele Grüße, Lena.";

describe("P0 & P1 Regression Suite — Lummeo Audit Fixes", () => {
  beforeEach(() => {
    resetDailyEssayLimits();
    resetEssayCheckCache();
    resetLlmClientState();
  });

  it("P0.1: flags V2 inversion and Nebensatz verb-final errors cleanly, leaves clean text spotless, and never fakes scores on LLM failure", async () => {
    const topic = ESSAY_TOPICS[0];

    // 1. Flawed essay detects both V2 & weil verb-final corrections and repairs corrected_text
    const flawed = evaluateEssayHeuristic(LENA_FLAWED, topic);
    const categories = flawed.corrections.map((c) => c.category);
    expect(categories).toContain("V2 so‘z tartibi");
    expect(categories).toContain("Ergash gap (fe’l o‘rni)");
    expect(flawed.corrected_text).toContain("Jeden Morgen lerne ich Deutsch");
    expect(flawed.corrected_text).toContain(
      "weil ich in Deutschland arbeiten möchte",
    );
    expect(flawed.overall_score).toBeLessThan(90);
    expect(flawed.rubric.grammar).toBeLessThan(85);

    // 2. Even if an LLM misses V2/Nebensatz and returns 95/0, normalizer catches and reconciles score & text
    const reconciled = normalizeAndVerifyEssayResult(LENA_FLAWED, topic, {
      overall_score: 95,
      estimated_cefr: "A1",
      rubric: { task: 96, coherence: 95, vocabulary: 94, grammar: 95 },
      corrections: [],
      corrected_text: LENA_FLAWED,
      new_words: [],
      grammar_tips_uz: [],
    });
    expect(reconciled.corrections.length).toBeGreaterThanOrEqual(2);
    expect(reconciled.corrected_text).toContain(
      "Jeden Morgen lerne ich Deutsch",
    );
    expect(reconciled.corrected_text).toContain(
      "weil ich in Deutschland arbeiten möchte",
    );
    expect(reconciled.overall_score).toBeLessThan(92);

    // 3. Clean control essay gets 0 fabricated errors
    const clean = evaluateEssayHeuristic(LENA_CLEAN, topic);
    expect(clean.corrections).toHaveLength(0);
    expect(clean.corrected_text).toBe(LENA_CLEAN);

    // 4. Invalid / failing LLM returns HTTP 503 without consuming quota or giving fake score
    const badTransport = async () => "{not valid json";
    const req = new NextRequest("http://localhost/api/essay/check", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-user-id": "retry-user",
      },
      body: JSON.stringify({ topic_id: topic.id, text: LENA_FLAWED }),
    });
    const res = await handleEssayCheckRequest(req, badTransport);
    expect(res.status).toBe(503);
    const body = (await res.json()) as {
      error?: string;
      overall_score?: number;
      unavailable?: boolean;
    };
    expect(body.overall_score).toBeUndefined();
    expect(body.unavailable).toBe(true);
    expect(body.error).toContain("Hozir tekshirib bo‘lmadi");
    expect(peekDailyEssayQuota("retry-user").used).toBe(0);
  });

  it("P0.2: Sprechen distinguishes text vs audio modes and accepts Polen/Berlin just like Usbekistan/Taschkent", () => {
    const task = SPEAKING_TASKS[0];
    const polenRes = evaluateSpeakingTranscript(
      "Hallo, ich heiße Timur. Ich komme aus Polen und wohne in Berlin.",
      task.targetSentenceDe,
      { mode: "free", inputChannel: "text", taskCategory: "Vorstellen" },
    );
    const uzbekRes = evaluateSpeakingTranscript(
      "Hallo, ich heiße Timur. Ich komme aus Usbekistan und wohne in Taschkent.",
      task.targetSentenceDe,
      { mode: "free", inputChannel: "text", taskCategory: "Vorstellen" },
    );

    expect(polenRes.pronunciationMeasured).toBe(false);
    expect(polenRes.overallScore).toBe(uzbekRes.overallScore);
    expect(polenRes.overallScore).toBeGreaterThanOrEqual(95);
    expect(polenRes.words.some((w) => w.status === "red")).toBe(false);
    const joinedTips = polenRes.tipsUz.join(" ").toLowerCase();
    expect(joinedTips).not.toContain("talaffuzingiz juda aniq");
    expect(joinedTips).not.toContain("umlautlarni");

    const audioRes = evaluateSpeakingTranscript(
      task.targetSentenceDe,
      task.targetSentenceDe,
      { mode: "repeat", inputChannel: "audio", taskCategory: "Vorstellen" },
    );
    expect(audioRes.pronunciationMeasured).toBe(true);
  });

  it("P0.3: AI Repetitor gives vetted nicht/kein explanation, guards contradictions, and keeps dokonda context + replyUz", () => {
    const vetted = getVerifiedStarterGrammarReply(
      "nicht va kein orasidagi farq nima?",
    );
    expect(vetted).toBeTruthy();
    expect(vetted!.explanationUz.toLowerCase()).not.toContain(
      "faqat sanaladigan",
    );
    expect(vetted!.replyDe).toContain("Ich habe kein Geld");
    expect(vetted!.replyDe).toContain("Das ist nicht gut");

    const sanitized = sanitizeTutorGrammarReply(
      { explanationUz: "kein faqat sanaladigan otlar uchun ishlatiladi" },
      "nicht va kein farqi?",
    );
    expect(sanitized.explanationUz).not.toContain("faqat sanaladigan");

    const shopTurn1 = buildOfflineTutorReply(
      "dokonda",
      "Ich möchte bitte Brot und Milch.",
    );
    expect(shopTurn1.replyDe).toBeTruthy();
    expect(shopTurn1.replyUz).toBeTruthy();

    const shopTurn2 = buildOfflineTutorReply(
      "dokonda",
      "Das ist alles. Wie viel kostet das?",
      [{ role: "user", text: "Ich möchte bitte Brot und Milch." }],
    );
    expect(shopTurn2.replyDe).toContain("Brot und Milch");
    expect(shopTurn2.replyUz).toBeTruthy();
  });

  it("P1.4: Gap-fill quiz never produces 'Das das Buch' or 'Der der Apfel' duplicates", () => {
    const pool = [
      {
        id: "1",
        lemma: "Apfel",
        article: "der" as const,
        pos: "noun",
        level: "A1",
        translationUz: "olma",
      },
      {
        id: "2",
        lemma: "Buch",
        article: "das" as const,
        pos: "noun",
        level: "A1",
        translationUz: "kitob",
      },
      {
        id: "3",
        lemma: "Haus",
        article: "das" as const,
        pos: "noun",
        level: "A1",
        translationUz: "uy",
      },
      {
        id: "4",
        lemma: "Straße",
        article: "die" as const,
        pos: "noun",
        level: "A1",
        translationUz: "ko‘cha",
      },
    ];

    const optsWithArticle = buildQuizOptions(pool[1], pool, "uz_de", 7, {
      gapSentenceDe: "Das ___ liegt auf dem Tisch.",
    });
    expect(optsWithArticle.find((o) => o.isCorrect)?.label).toBe("Buch");
    expect(
      optsWithArticle.every((o) => !/^(der|die|das)\s+/i.test(o.label)),
    ).toBe(true);

    const optsWithoutArticle = buildQuizOptions(pool[0], pool, "uz_de", 7, {
      gapSentenceDe: "___ ist rot und süß.",
    });
    expect(optsWithoutArticle.find((o) => o.isCorrect)?.label).toBe(
      "der Apfel",
    );
  });

  it("P1.5: Searching 'olma' puts der Apfel first cleanly and separates near-spelling Oma; plural Äpfel is not feminine", () => {
    const idx = prepareSearchIndex([
      {
        id: "1",
        lemma: "Oma",
        article: "die",
        pos: "Ot (Nomen)",
        cefr: "A1",
        translationUz: "buvi",
        frequencyRank: 40,
      },
      {
        id: "2",
        lemma: "Apfel",
        article: "der",
        pos: "Ot (Nomen)",
        cefr: "A1",
        translationUz: "olma",
        frequencyRank: 45,
        plural: "die Äpfel",
      },
    ]);
    const res = searchPreparedIndex(idx, "olma", "auto", 10);
    expect(res.results[0].lemma).toBe("Apfel");
    expect(res.results[0].matchType).toBe("exact");
    if (res.results[1]) {
      expect(res.results[1].matchType).toBe("fuzzy");
    }

    const searchRouteSrc = readFileSync(
      new URL("../app/api/search/route.ts", import.meta.url),
      "utf8",
    );
    expect(searchRouteSrc).not.toContain("Ko‘pchilik mevalar 'die'");
    expect(searchRouteSrc).toContain("isPluralEntry");
  });

  it("P1.1, P1.3 & P1.7: verifies dialog a11y, non-nested home CTAs, and contextual short MOCK completion titles", () => {
    const overlaySrc = readFileSync(
      new URL("../components/lummeo/overlays.tsx", import.meta.url),
      "utf8",
    );
    expect(overlaySrc).not.toContain('"Oyna"');
    expect(overlaySrc).toContain("useDialogA11y");
    expect(overlaySrc).toContain('document.body.style.overflow = "hidden"');

    const cleanHomeSrc = readFileSync(
      new URL("../components/home/clean-home.tsx", import.meta.url),
      "utf8",
    );
    expect(cleanHomeSrc).not.toContain(
      '<Link href="/roadmap">\n              <LummeoButton',
    );
    expect(cleanHomeSrc).toContain('placeholder="Masalan: Haus yoki uy"');

    const runnerSrc = readFileSync(
      new URL("../components/tests/mock-station-runner.tsx", import.meta.url),
      "utf8",
    );
    expect(runnerSrc).toContain("mashqi yakunlandi");
    expect(runnerSrc).toContain("Avto-saqlandi");
  });
});
