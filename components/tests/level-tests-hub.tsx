"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Shell } from "@/components/learning/shell";
import { BrandMark } from "@/components/design/brand";
import {
  createPlacementSession,
  finalizePlacement,
  generateCertificateCode,
  nextDifficultyLevel,
  recordPlacementAnswer,
  type PlacementCefrLevel,
  type PlacementResult,
} from "@/packages/cefr";
import { evaluateEssayHeuristic } from "@/lib/essay/evaluator";
import { evaluateSpeakingTranscript } from "@/lib/speaking/evaluator";
import {
  analyzeMockWeakTopics,
  DIAGNOSTIC_TOPICS,
  getEssayTopicForLevel,
  getMockQuestionsForLevel,
  getMockSpeakingTask,
  MOCK_PACK_LIST,
  OFFICIAL_LEVEL_FORMAT_GUIDE,
  type MockDiagnosticSummary,
  type MockExamLevel,
  type MockObjectiveQuestion,
  type MockScenarioPackId,
  type MockSkillKind,
} from "@/lib/tests/mock-exam-bank";
import { recordLearningActivity } from "@/lib/retention/streak-xp-srs";
import { useLearning } from "@/components/learning/provider";
import {
  AnswerOption,
  Badge,
  Chip,
  Input,
  LumiMascot,
  LummeoButton,
  LummeoCard,
  LummeoIcon,
  ProgressBar,
  Textarea,
  Toast,
} from "@/components/lummeo";
import { VoiceInputButton } from "@/components/search/voice-input";
import { playGermanAudio } from "@/components/search/word-detail-sheet";

type RunnerMode = "home" | "skill_test" | "placement" | "result";

const SKILL_LABELS: Record<MockSkillKind, string> = {
  hoeren: "Hören (Tinglash)",
  lesen: "Lesen (O‘qish)",
  schreiben: "Schreiben (Yozish)",
  sprechen: "Sprechen (Gapirish)",
};

export const PLACEMENT_BANK: Record<
  PlacementCefrLevel,
  Array<{ promptDe: string; options: string[]; correct: number }>
> = {
  A0: [
    {
      promptDe: "Was bedeutet 'Hallo'?",
      options: ["Salom", "Xayr", "Rahmat", "Uy"],
      correct: 0,
    },
    {
      promptDe: "Was bedeutet 'Danke'?",
      options: ["Kitob", "Rahmat", "Suv", "Olma"],
      correct: 1,
    },
    {
      promptDe: "Was bedeutet 'Tschüss'?",
      options: ["Xayr", "Salom", "Ha", "Yo‘q"],
      correct: 0,
    },
    {
      promptDe: "Was bedeutet 'Bitte'?",
      options: ["Kechirasiz", "Marhamat", "Xayr", "Salom"],
      correct: 1,
    },
    {
      promptDe: "Wie sagt man 'Ha' auf Usbekisch?",
      options: ["Yo‘q", "Ha", "Balki", "Yaxshi"],
      correct: 1,
    },
    {
      promptDe: "Was bedeutet 'Wasser'?",
      options: ["Non", "Sut", "Suv", "Choy"],
      correct: 2,
    },
  ],
  A1: [
    {
      promptDe: "Ich ___ aus Usbekistan.",
      options: ["komme", "kommst", "kommt", "kommen"],
      correct: 0,
    },
    {
      promptDe: "Welcher Artikel passt? ___ Apfel",
      options: ["die", "das", "der", "den"],
      correct: 2,
    },
    {
      promptDe: "Meine Mutter ___ Lehrerin.",
      options: ["bin", "ist", "sind", "bist"],
      correct: 1,
    },
    {
      promptDe: "___ Buch ist neu.",
      options: ["Der", "Die", "Das", "Den"],
      correct: 2,
    },
    {
      promptDe: "Wir ___ heute ins Kino.",
      options: ["gehe", "gehst", "gehen", "geht"],
      correct: 2,
    },
    {
      promptDe: "Hast du ___ Bruder?",
      options: ["ein", "eine", "einen", "eins"],
      correct: 2,
    },
  ],
  A2: [
    {
      promptDe: "Gestern ___ ich ein interessantes Buch gelesen.",
      options: ["bin", "habe", "hatte", "werde"],
      correct: 1,
    },
    {
      promptDe: "Ich komme nicht, ___ ich krank bin.",
      options: ["denn", "aber", "weil", "oder"],
      correct: 2,
    },
    {
      promptDe: "Er ist müde, ___ er hat lange gearbeitet.",
      options: ["obwohl", "weil", "denn", "aber"],
      correct: 2,
    },
    {
      promptDe: "Ich möchte ___ Hund kaufen.",
      options: ["ein", "eine", "einen", "einem"],
      correct: 2,
    },
    {
      promptDe: "Wenn es regnet, ___ wir zu Hause.",
      options: ["bleiben", "blieben", "geblieben", "bleibt"],
      correct: 0,
    },
    {
      promptDe: "Letztes Jahr ___ wir nach Deutschland gereist.",
      options: ["sind", "haben", "sein", "war"],
      correct: 0,
    },
  ],
  B1: [
    {
      promptDe: "___ es stark regnete, gingen wir spazieren.",
      options: ["Obwohl", "Weil", "Deshalb", "Trotz"],
      correct: 0,
    },
    {
      promptDe: "Das Projekt muss bis Freitag ___ werden.",
      options: ["abschließen", "abgeschlossen", "abgeschloss", "schließt"],
      correct: 1,
    },
    {
      promptDe: "Ich weiß nicht, ___ er kommt.",
      options: ["dass", "ob", "wenn", "als"],
      correct: 1,
    },
    {
      promptDe: "Die E-Mail wurde gestern ___.",
      options: ["schicken", "geschickt", "schickte", "schickst"],
      correct: 1,
    },
    {
      promptDe: "Nachdem er gegessen hatte, ___ er spazieren.",
      options: ["ging", "geht", "gegangen", "gehen"],
      correct: 0,
    },
    {
      promptDe: "Das Auto, ___ ich gekauft habe, ist sehr schnell.",
      options: ["das", "der", "die", "dem"],
      correct: 0,
    },
  ],
  B2: [
    {
      promptDe: "Je mehr man übt, ___ sicherer spricht man.",
      options: ["so", "als", "desto", "wie"],
      correct: 2,
    },
    {
      promptDe: "Er tat so, als ___ er nichts gehört.",
      options: ["hat", "hätte", "habe", "würde"],
      correct: 1,
    },
    {
      promptDe: "___ ich mehr Zeit hätte, würde ich mehr lesen.",
      options: ["Wenn", "Als", "Ob", "Dass"],
      correct: 0,
    },
    {
      promptDe: "Er spricht, ___ er alles wüsste.",
      options: ["als ob", "weil", "obwohl", "damit"],
      correct: 0,
    },
    {
      promptDe: "Kaum hatte er das Haus verlassen, ___ es zu regnen.",
      options: ["begann", "beginnt", "begonnen", "begänne"],
      correct: 0,
    },
    {
      promptDe:
        "Kein Schüler hätte die Prüfung bestanden, wenn er nicht gelernt ___.",
      options: ["hat", "hätte", "habe", "würde"],
      correct: 1,
    },
  ],
};

const AUTOSAVE_TEST_KEY = "lummeo_level_test_autosave_v2";
const GUEST_RESULT_KEY = "lummeo_level_test_guest_result_v1";

type StoredGuestResult = {
  activeSkills: MockSkillKind[];
  selectedLevel: MockExamLevel;
  selectedPack: MockScenarioPackId;
  learnerName: string;
  finalResult: {
    overall: number;
    estimatedLevel: PlacementCefrLevel;
    skillScores: Record<MockSkillKind, number>;
    diagnostics: MockDiagnosticSummary;
    certCode: string;
    date: string;
  };
};

function buildCertificateQuery(params: {
  name: string;
  level: string;
  score: number;
  code: string;
  date: string;
  activeSkills: MockSkillKind[];
  skillScores: Record<MockSkillKind, number>;
}): string {
  const qs = new URLSearchParams({
    name: params.name,
    level: params.level,
    score: String(params.score),
    code: params.code,
    date: params.date,
  });
  if (params.activeSkills.includes("hoeren"))
    qs.set("h", String(params.skillScores.hoeren));
  if (params.activeSkills.includes("lesen"))
    qs.set("l", String(params.skillScores.lesen));
  if (params.activeSkills.includes("schreiben"))
    qs.set("w", String(params.skillScores.schreiben));
  if (params.activeSkills.includes("sprechen"))
    qs.set("s", String(params.skillScores.sprechen));
  return qs.toString();
}

export function LevelTestsHub() {
  const { catalog, status: learningStatus } = useLearning();
  const isGuest = learningStatus !== "loading" && !catalog?.user;
  const [selectedLevel, setSelectedLevel] = useState<MockExamLevel>("A1");
  const [selectedPack, setSelectedPack] = useState<MockScenarioPackId>("core");
  const [mode, setMode] = useState<RunnerMode>("home");
  const [activeSkills, setActiveSkills] = useState<MockSkillKind[]>([
    "hoeren",
    "lesen",
    "schreiben",
    "sprechen",
  ]);

  // Skill test runner state
  const [stepIdx, setStepIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [flagged, setFlagged] = useState<string[]>([]);
  const [playCounts, setPlayCounts] = useState<Record<string, number>>({});
  const [writingText, setWritingText] = useState("");
  const [speakingText, setSpeakingText] = useState("");
  const [secondsLeft, setSecondsLeft] = useState(900);
  const [learnerName, setLearnerName] = useState("Lummeo O‘quvchisi");
  const [shareFeedback, setShareFeedback] = useState<string | null>(null);
  const [finishing, setFinishing] = useState(false);

  // Placement state
  const [placementState, setPlacementState] = useState(() =>
    createPlacementSession(12, 20),
  );
  const [placementResult, setPlacementResult] =
    useState<PlacementResult | null>(null);

  // Final result state
  const [finalResult, setFinalResult] = useState<{
    overall: number;
    estimatedLevel: PlacementCefrLevel;
    skillScores: Record<MockSkillKind, number>;
    diagnostics: MockDiagnosticSummary;
    certCode: string;
    date: string;
  } | null>(null);
  const [showReview, setShowReview] = useState(false);

  // Restore autosave + optional URL ?level=...&pack=... deep-link
  useEffect(() => {
    try {
      const qs = new URLSearchParams(window.location.search);
      const qLvl = qs.get("level")?.toUpperCase();
      const qPack = qs.get("pack");
      if (qLvl === "A1" || qLvl === "A2" || qLvl === "B1" || qLvl === "B2") {
        queueMicrotask(() => setSelectedLevel(qLvl));
      }
      if (
        qPack === "core" ||
        qPack === "ausbildung_ish" ||
        qPack === "hayot_viza" ||
        qPack === "all"
      ) {
        queueMicrotask(() => setSelectedPack(qPack));
      }
      const raw = window.localStorage.getItem(AUTOSAVE_TEST_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as {
          level?: string;
          pack?: string;
          answers?: Record<string, number>;
        };
        if (
          parsed.answers &&
          (!parsed.level || parsed.level === selectedLevel) &&
          (!parsed.pack || parsed.pack === selectedPack)
        ) {
          queueMicrotask(() => setAnswers(parsed.answers!));
        }
      }

      // A guest who finished a test and left to sign up returns here to the
      // same result instead of losing it.
      const savedResultRaw = window.localStorage.getItem(GUEST_RESULT_KEY);
      if (savedResultRaw) {
        const saved = JSON.parse(savedResultRaw) as StoredGuestResult;
        if (saved.finalResult) {
          queueMicrotask(() => {
            setActiveSkills(saved.activeSkills);
            setSelectedLevel(saved.selectedLevel);
            setSelectedPack(saved.selectedPack);
            setLearnerName(saved.learnerName);
            setFinalResult(saved.finalResult);
            setMode("result");
          });
        }
      }
    } catch {
      // ignore
    }
  }, []);

  // Once the guest signs in, the locally-held result has served its purpose
  // as a preview; drop it so a later guest session on the same device
  // doesn't resurface someone else's result.
  useEffect(() => {
    if (!isGuest) {
      try {
        window.localStorage.removeItem(GUEST_RESULT_KEY);
      } catch {
        // ignore
      }
    }
  }, [isGuest]);

  useEffect(() => {
    if (mode !== "skill_test") return;
    const t = window.setInterval(
      () => setSecondsLeft((s) => (s > 0 ? s - 1 : 0)),
      1000,
    );
    return () => window.clearInterval(t);
  }, [mode]);

  const activeObjectiveQuestions = getMockQuestionsForLevel(
    selectedLevel,
    activeSkills,
    selectedPack,
  );
  const activeEssayTopic = getEssayTopicForLevel(selectedLevel, selectedPack);
  const activeSpeakingTask = getMockSpeakingTask(selectedLevel, selectedPack);
  const activePackMeta =
    MOCK_PACK_LIST.find((p) => p.id === selectedPack) ?? MOCK_PACK_LIST[0];
  const levelFormatGuide = OFFICIAL_LEVEL_FORMAT_GUIDE[selectedLevel];

  const totalSteps =
    activeObjectiveQuestions.length +
    (activeSkills.includes("schreiben") ? 1 : 0) +
    (activeSkills.includes("sprechen") ? 1 : 0);

  function startTest(skills: MockSkillKind[]) {
    const qCount = getMockQuestionsForLevel(
      selectedLevel,
      skills,
      selectedPack,
    ).length;
    setActiveSkills(skills);
    setAnswers({});
    setStepIdx(0);
    setFlagged([]);
    setWritingText("");
    setSpeakingText("");
    try {
      window.localStorage.removeItem(AUTOSAVE_TEST_KEY);
    } catch {
      // ignore
    }
    setSecondsLeft(
      Math.max(
        360,
        qCount * 120 +
          (skills.includes("schreiben") ? 360 : 0) +
          (skills.includes("sprechen") ? 240 : 0),
      ),
    );
    setFinalResult(null);
    setShowReview(false);
    setShareFeedback(null);
    setMode("skill_test");
  }

  async function finishSkillTest() {
    if (finishing) return;
    setFinishing(true);
    try {
      const hoerenQs = activeObjectiveQuestions.filter(
        (q) => q.skill === "hoeren",
      );
      const lesenQs = activeObjectiveQuestions.filter(
        (q) => q.skill === "lesen",
      );

      const scoreSection = (qs: MockObjectiveQuestion[]) =>
        qs.length === 0
          ? 0
          : Math.round(
              (qs.filter((q) => answers[q.id] === q.correctIndex).length /
                qs.length) *
                100,
            );

      const hoerenScore = activeSkills.includes("hoeren")
        ? scoreSection(hoerenQs)
        : 0;
      const lesenScore = activeSkills.includes("lesen")
        ? scoreSection(lesenQs)
        : 0;

      let schreibenScore = 0;
      if (activeSkills.includes("schreiben")) {
        const trimmedWriting = writingText.trim();
        if (trimmedWriting.length >= activeEssayTopic.minChars) {
          let aiScore: number | null = null;
          try {
            const res = await fetch("/api/tests/grade-writing", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                level: selectedLevel,
                promptUz: activeEssayTopic.promptUz,
                situationDe: activeEssayTopic.promptDe,
                text: trimmedWriting,
                targetWordsMin: activeEssayTopic.targetMinWords,
              }),
            });
            if (res.ok) {
              const data = (await res.json()) as {
                rubric?: { scorePct?: number };
              };
              if (typeof data.rubric?.scorePct === "number") {
                aiScore = Math.round(data.rubric.scorePct);
              }
            }
          } catch {
            // fallback to local heuristic below
          }
          schreibenScore =
            aiScore ??
            evaluateEssayHeuristic(trimmedWriting, activeEssayTopic)
              .overall_score;
        } else {
          schreibenScore = 25;
        }
      }

      const sprechenScore = activeSkills.includes("sprechen")
        ? speakingText.trim().length > 0
          ? evaluateSpeakingTranscript(
              speakingText.trim(),
              activeSpeakingTask.targetDe,
            ).overallScore
          : 25
        : 0;

      const skillScores: Record<MockSkillKind, number> = {
        hoeren: hoerenScore,
        lesen: lesenScore,
        schreiben: schreibenScore,
        sprechen: sprechenScore,
      };

      const activeValues = activeSkills.map((k) => skillScores[k]);
      const overall =
        activeValues.length > 0
          ? Math.round(
              activeValues.reduce((a, b) => a + b, 0) / activeValues.length,
            )
          : 0;

      const LEVEL_ORDER: PlacementCefrLevel[] = ["A0", "A1", "A2", "B1", "B2"];
      const testedIdx = LEVEL_ORDER.indexOf(selectedLevel);
      const estimatedLevel: PlacementCefrLevel =
        overall >= 60 ? selectedLevel : LEVEL_ORDER[Math.max(0, testedIdx - 1)];

      const diagnostics = analyzeMockWeakTopics({
        questions: activeObjectiveQuestions,
        answers,
        activeSkills,
        schreibenScore: activeSkills.includes("schreiben")
          ? schreibenScore
          : undefined,
        sprechenScore: activeSkills.includes("sprechen")
          ? sprechenScore
          : undefined,
      });

      recordLearningActivity({
        xpEarned: selectedPack === "all" ? 45 : 25,
        lessonIncrement: 1,
        type: "test_complete",
        sourceType: "mock_exam",
      });

      const result = {
        overall,
        estimatedLevel,
        skillScores,
        diagnostics,
        certCode: generateCertificateCode(),
        date: new Date().toISOString().slice(0, 10),
      };
      setFinalResult(result);
      try {
        window.localStorage.removeItem(AUTOSAVE_TEST_KEY);
        if (isGuest) {
          const toStore: StoredGuestResult = {
            activeSkills,
            selectedLevel,
            selectedPack,
            learnerName,
            finalResult: result,
          };
          window.localStorage.setItem(
            GUEST_RESULT_KEY,
            JSON.stringify(toStore),
          );
        }
      } catch {
        // ignore
      }
      setMode("result");
    } finally {
      setFinishing(false);
    }
  }

  async function shareReadinessReport(verifyPath: string) {
    const shareUrl =
      typeof window !== "undefined"
        ? `${window.location.origin}${verifyPath}`
        : verifyPath;
    const shareTitle = `Lummeo tayyorgarlik hisoboti — ${finalResult?.estimatedLevel ?? selectedLevel} (${finalResult?.overall ?? 0}%)`;
    try {
      if (
        typeof navigator !== "undefined" &&
        typeof navigator.share === "function"
      ) {
        await navigator.share({
          title: shareTitle,
          text: `${shareTitle} (taxminiy daraja, rasmiy imtihon emas)`,
          url: shareUrl,
        });
        setShareFeedback("Hisobot muvaffaqiyatli ulashildi.");
        return;
      }
      if (typeof navigator !== "undefined" && navigator.clipboard) {
        await navigator.clipboard.writeText(shareUrl);
        setShareFeedback(
          "Tekshirish havolasi nusxalandi — Telegram yoki do‘stlaringizga yuboring.",
        );
      }
    } catch {
      // user cancelled native share sheet
    }
  }

  function answerPlacement(isCorrect: boolean) {
    const next = recordPlacementAnswer(placementState, isCorrect);
    setPlacementState(next);
    if (next.converged) {
      setPlacementResult(finalizePlacement(next));
    }
  }

  const currentPlacementLevel = nextDifficultyLevel(placementState);
  const placementList = PLACEMENT_BANK[currentPlacementLevel];
  const currentPlacementQ =
    placementList[placementState.answeredCount % placementList.length];

  return (
    <Shell>
      <div className="mx-auto max-w-5xl space-y-6 pb-28">
        {/* 1. TESTS HOME */}
        {mode === "home" && (
          <>
            <section className="relative overflow-hidden rounded-[26px] border border-[#7C76F0]/35 bg-gradient-to-br from-[#171449] via-[#2A2490] to-[#4338CA] p-5 text-white shadow-lg sm:p-6">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-12 -top-12 size-44 rounded-full bg-[#F59E0B]/15 blur-3xl"
              />
              <div className="relative z-10 flex flex-wrap items-center justify-between gap-4">
                <div className="space-y-2">
                  <div className="flex items-center gap-2.5">
                    <Link
                      href="/mock"
                      className="inline-flex min-h-[32px] items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 text-xs font-semibold text-white hover:bg-white/20 transition-colors"
                    >
                      <LummeoIcon name="arrowLeft" className="size-3.5" />
                      MOCK
                    </Link>
                    <BrandMark className="size-5 shrink-0" />
                  </div>
                  <h1 className="font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
                    Sinov testlari (A1–B2)
                  </h1>
                  <p className="text-sm font-normal text-white/80">
                    4 ko‘nikma · taymerli tahlil
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setPlacementState(createPlacementSession(12, 20));
                      setPlacementResult(null);
                      setMode("placement");
                    }}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-white/25 bg-white/10 px-4 text-xs font-semibold text-white hover:bg-white/20 transition-colors cursor-pointer"
                  >
                    <LummeoIcon
                      name="compass"
                      className="size-4 text-[#FFE29A]"
                    />
                    Daraja testi
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      startTest(["hoeren", "lesen", "schreiben", "sprechen"])
                    }
                    className="inline-flex min-h-[40px] items-center gap-2 rounded-xl bg-[#F59E0B] px-4 text-xs font-bold text-[#171449] shadow-md hover:bg-[#FFE29A] transition-colors cursor-pointer"
                  >
                    To‘liq mock ({selectedLevel})
                    <LummeoIcon name="arrowRight" className="size-4" />
                  </button>
                </div>
              </div>
            </section>

            {/* Level Chips */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-2">
                {(["A1", "A2", "B1", "B2"] as const).map((lv) => (
                  <Chip
                    key={lv}
                    selected={selectedLevel === lv}
                    onClick={() => setSelectedLevel(lv)}
                  >
                    {lv}
                  </Chip>
                ))}
              </div>
              <Link
                href="/tests/cefr"
                className="text-xs font-semibold text-[var(--lm-primary)] hover:underline"
              >
                CEFR 25+ →
              </Link>
            </div>

            {/* Scenario Pack Selector */}
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {MOCK_PACK_LIST.map((pack) => {
                const active = selectedPack === pack.id;
                return (
                  <button
                    key={pack.id}
                    type="button"
                    onClick={() => setSelectedPack(pack.id)}
                    className={`rounded-2xl border p-4 text-left transition-all cursor-pointer ${
                      active
                        ? "border-[#4338CA] bg-[var(--lm-primary-soft)]/70 shadow-sm ring-2 ring-[#4338CA]/15 dark:border-[#7C76F0] dark:bg-[#5B52EE]/20"
                        : "border-[var(--line)] bg-[var(--card)] hover:-translate-y-0.5 hover:border-[#4338CA]/40"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--lm-primary)]">
                        <LummeoIcon name={pack.icon} className="size-3.5" />
                        {pack.objectivePerLevel} savol
                      </span>
                    </div>
                    <h2 className="mt-2 font-display text-sm font-bold text-[var(--lm-ink)]">
                      {pack.titleUz}
                    </h2>
                  </button>
                );
              })}
            </div>

            {/* Official Format Strip */}
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[var(--line)] bg-[var(--card)] px-4 py-2.5 text-xs text-[var(--lm-ink-secondary)]">
              <span className="font-semibold text-[var(--lm-ink)]">
                {levelFormatGuide.examsUz}
              </span>
              <span>{levelFormatGuide.passRuleUz}</span>
            </div>

            {/* 4 Skill Cards */}
            <div className="grid gap-4 sm:grid-cols-2">
              {(
                [
                  {
                    id: "hoeren" as const,
                    icon: "headphones" as const,
                    title: "Hören",
                    meta: `${selectedPack === "all" ? 9 : 3} savol · max 2 marta`,
                  },
                  {
                    id: "lesen" as const,
                    icon: "book" as const,
                    title: "Lesen",
                    meta: `${selectedPack === "all" ? 9 : 3} savol · ${activePackMeta.titleUz}`,
                  },
                  {
                    id: "schreiben" as const,
                    icon: "pen" as const,
                    title: "Schreiben",
                    meta: `1 vazifa · 6 min · ${activeEssayTopic.targetMinWords}–${activeEssayTopic.targetMaxWords} so‘z`,
                  },
                  {
                    id: "sprechen" as const,
                    icon: "mic" as const,
                    title: "Sprechen",
                    meta: "1 vazifa · 4 min · Talaffuz",
                  },
                ] as const
              ).map((sk) => (
                <LummeoCard
                  key={sk.id}
                  padding="md"
                  className="flex flex-col justify-between gap-4"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span
                        className="grid size-9 place-items-center rounded-xl bg-[var(--lm-primary-soft)] text-[var(--lm-primary)]"
                        aria-hidden="true"
                      >
                        <LummeoIcon name={sk.icon} className="size-4" />
                      </span>
                      <Badge tone="indigo">{selectedLevel}</Badge>
                    </div>
                    <h2 className="mt-2.5 font-display text-lg font-bold text-[var(--lm-ink)]">
                      {sk.title}
                    </h2>
                    <p className="mt-0.5 text-xs text-[var(--lm-ink-muted)]">
                      {sk.meta}
                    </p>
                  </div>
                  <LummeoButton
                    size="sm"
                    variant="secondary"
                    fullWidth
                    onClick={() => startTest([sk.id])}
                  >
                    Boshlash
                    <LummeoIcon name="arrowRight" className="size-4" />
                  </LummeoButton>
                </LummeoCard>
              ))}
            </div>
          </>
        )}

        {/* 2. ADAPTIVE PLACEMENT TEST */}
        {mode === "placement" && (
          <div className="mx-auto max-w-xl space-y-5">
            <div className="flex items-center justify-between">
              <Badge tone="amber">
                Daraja aniqlash · Hozirgi qiyinlik: {currentPlacementLevel}
              </Badge>
              <button
                type="button"
                onClick={() => setMode("home")}
                className="inline-flex items-center gap-1 text-xs font-bold text-[var(--lm-ink-muted)] cursor-pointer"
              >
                Chiqish
                <LummeoIcon name="x" className="size-3.5" />
              </button>
            </div>

            {!placementResult ? (
              <>
                <ProgressBar
                  value={
                    (placementState.answeredCount / placementState.maxItems) *
                    100
                  }
                />
                <LummeoCard padding="lg" className="space-y-4">
                  <p className="font-mono text-xs text-[var(--lm-ink-muted)]">
                    Savol {placementState.answeredCount + 1} / ~
                    {placementState.maxItems}
                  </p>
                  <h2 className="font-display text-xl font-bold text-[var(--lm-ink)]">
                    {currentPlacementQ.promptDe}
                  </h2>
                  <div className="grid gap-2.5">
                    {currentPlacementQ.options.map((opt, idx) => (
                      <AnswerOption
                        key={opt}
                        indexLabel={String.fromCharCode(65 + idx)}
                        title={opt}
                        onClick={() =>
                          answerPlacement(idx === currentPlacementQ.correct)
                        }
                      />
                    ))}
                  </div>
                </LummeoCard>
              </>
            ) : (
              <LummeoCard
                padding="lg"
                className="flex flex-col items-center space-y-4 text-center"
              >
                <LumiMascot pose="trophy" size={112} />
                <Badge tone="indigo">
                  Taxminiy daraja: {placementResult.estimatedLevel}
                </Badge>
                <h2 className="font-display text-2xl font-bold text-[var(--lm-ink)]">
                  Sizning taxminiy darajangiz: {placementResult.estimatedLevel}
                </h2>
                <p className="text-xs text-[var(--lm-ink-secondary)]">
                  {placementResult.disclaimerUz} ({placementResult.itemCount} ta
                  savol, {placementResult.confidence}% ishonchlilik)
                </p>
                <div className="flex flex-wrap justify-center gap-3">
                  <Link href={placementResult.recommendedPath}>
                    <LummeoButton>
                      Tavsiya etilgan yo‘lga o‘tish
                      <LummeoIcon name="arrowRight" className="size-4" />
                    </LummeoButton>
                  </Link>
                  <LummeoButton
                    variant="secondary"
                    onClick={() => setMode("home")}
                  >
                    Testlarga qaytish
                  </LummeoButton>
                </div>
              </LummeoCard>
            )}
          </div>
        )}

        {/* 3. UNIFIED 4-SKILL MOCK TEST RUNNER */}
        {mode === "skill_test" && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-[18px] border border-[var(--lm-border)] bg-[var(--lm-surface)] p-4">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setMode("home")}
                  aria-label="Testdan chiqish"
                  className="grid size-9 place-items-center rounded-xl border border-[var(--lm-border)] text-[var(--lm-ink-secondary)] cursor-pointer"
                >
                  <LummeoIcon name="arrowLeft" className="size-4" />
                </button>
                <Badge tone="indigo">{selectedLevel} Mock</Badge>
                <span
                  className={`inline-flex items-center gap-1 font-mono text-sm font-bold ${
                    secondsLeft <= 60
                      ? "text-[#E11D48]"
                      : "text-[var(--lm-primary)]"
                  }`}
                >
                  <LummeoIcon name="clock" className="size-4" />
                  {Math.floor(secondsLeft / 60)}:
                  {String(secondsLeft % 60).padStart(2, "0")}
                </span>
              </div>

              {/* Navigator Grid */}
              <div className="flex flex-wrap gap-1.5">
                {Array.from({ length: totalSteps }).map((_, idx) => {
                  const key = `step-${idx}`;
                  const isFlagged = flagged.includes(key);
                  const qAtIdx = activeObjectiveQuestions[idx];
                  const isAnswered = qAtIdx
                    ? answers[qAtIdx.id] !== undefined
                    : false;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setStepIdx(idx)}
                      className={`grid size-9 min-h-[36px] min-w-[36px] place-items-center rounded-xl border font-mono text-xs font-bold cursor-pointer ${
                        idx === stepIdx
                          ? "border-[var(--lm-primary)] bg-[var(--lm-primary)] text-white"
                          : isFlagged
                            ? "border-[#F59E0B] bg-[#FFFBEB] text-[#B45309] dark:bg-[#3F2D16] dark:text-[#FCD34D]"
                            : isAnswered
                              ? "border-[var(--lm-primary)]/40 bg-[var(--lm-primary-soft)] text-[var(--lm-primary)]"
                              : "border-[var(--lm-border)] bg-[var(--lm-surface-muted)] text-[var(--lm-ink)]"
                      }`}
                    >
                      {idx + 1}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => {
                  const key = `step-${stepIdx}`;
                  setFlagged((prev) =>
                    prev.includes(key)
                      ? prev.filter((k) => k !== key)
                      : [...prev, key],
                  );
                }}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[var(--lm-border)] px-3 text-xs font-bold text-[var(--lm-ink-secondary)] cursor-pointer"
              >
                <LummeoIcon
                  name="flag"
                  className={`size-3.5 ${flagged.includes(`step-${stepIdx}`) ? "text-[var(--lm-amber)]" : ""}`}
                />
                {flagged.includes(`step-${stepIdx}`)
                  ? "Belgilangan"
                  : "Qayta ko‘rish"}
              </button>
            </div>

            {/* Step content */}
            {stepIdx < activeObjectiveQuestions.length ? (
              (() => {
                const q = activeObjectiveQuestions[stepIdx];
                const plays = playCounts[q.id] ?? 0;
                const topicMeta = DIAGNOSTIC_TOPICS[q.topicId];
                return (
                  <div
                    className={
                      q.passageDe ? "grid gap-4 lg:grid-cols-2" : "space-y-4"
                    }
                  >
                    {q.passageDe && (
                      <LummeoCard padding="md" className="space-y-2">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <Badge tone="indigo">Lesen matni ({q.level})</Badge>
                          <span className="text-xs font-medium text-[var(--lm-ink-muted)]">
                            Mavzu: {topicMeta.titleUz}
                          </span>
                        </div>
                        <p className="text-[15px] leading-7 text-[var(--lm-ink)]">
                          {q.passageDe}
                        </p>
                      </LummeoCard>
                    )}

                    <LummeoCard padding="md" className="space-y-4">
                      {q.audioTextDe && (
                        <div className="space-y-2">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <Badge tone="indigo">Hören audio ({q.level})</Badge>
                            <span className="text-xs font-medium text-[var(--lm-ink-muted)]">
                              Mavzu: {topicMeta.titleUz}
                            </span>
                          </div>
                          <div className="flex flex-wrap items-center justify-between gap-2 rounded-[14px] bg-[var(--lm-surface-muted)] p-3">
                            <LummeoButton
                              size="sm"
                              disabled={plays >= 2}
                              onClick={() => {
                                setPlayCounts((p) => ({
                                  ...p,
                                  [q.id]: (p[q.id] ?? 0) + 1,
                                }));
                                playGermanAudio(q.audioTextDe!, "normal");
                              }}
                            >
                              <LummeoIcon name="volume" className="size-4" />
                              {plays >= 2
                                ? "Eshitish yakunlandi (2/2)"
                                : `Tinglash (${plays}/2)`}
                            </LummeoButton>
                            <span className="text-xs text-[var(--lm-ink-muted)]">
                              Sinov tartibi: max 2 marta
                            </span>
                          </div>
                        </div>
                      )}

                      <p className="font-display text-base font-bold text-[var(--lm-ink)]">
                        {q.promptUz}
                      </p>

                      <div className="grid gap-2">
                        {q.options.map((opt, idx) => (
                          <AnswerOption
                            key={opt}
                            indexLabel={String.fromCharCode(65 + idx)}
                            title={opt}
                            state={
                              answers[q.id] === idx ? "selected" : "default"
                            }
                            onClick={() => {
                              const next = { ...answers, [q.id]: idx };
                              setAnswers(next);
                              try {
                                window.localStorage.setItem(
                                  AUTOSAVE_TEST_KEY,
                                  JSON.stringify({ answers: next }),
                                );
                              } catch {
                                // ignore
                              }
                            }}
                          />
                        ))}
                      </div>
                    </LummeoCard>
                  </div>
                );
              })()
            ) : activeSkills.includes("schreiben") &&
              stepIdx === activeObjectiveQuestions.length ? (
              <LummeoCard padding="md" className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Badge tone="amber">Schreiben ({selectedLevel})</Badge>
                  <span className="text-xs font-medium text-[var(--lm-ink-muted)]">
                    Tavsiya etilgan hajm: {activeEssayTopic.targetMinWords}–
                    {activeEssayTopic.targetMaxWords} so‘z
                  </span>
                </div>
                <p className="font-display text-base font-bold text-[var(--lm-ink)]">
                  {activeEssayTopic.promptDe}
                </p>
                <p className="text-xs text-[var(--lm-ink-secondary)]">
                  {activeEssayTopic.promptUz}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {activeEssayTopic.hintWords.map((hw) => (
                    <span
                      key={hw}
                      className="rounded-lg bg-[var(--lm-surface-muted)] px-2.5 py-1 text-xs font-medium text-[var(--lm-ink-secondary)]"
                    >
                      {hw}
                    </span>
                  ))}
                </div>
                <Textarea
                  label="Javobingiz (AI mezonlar asosida baholanadi)"
                  value={writingText}
                  onChange={(e) => setWritingText(e.target.value)}
                  maxChars={1500}
                  placeholder="Nemis tilida javobingizni yozing..."
                />
              </LummeoCard>
            ) : (
              <LummeoCard padding="md" className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Badge tone="indigo">Sprechen ({selectedLevel})</Badge>
                  <button
                    type="button"
                    onClick={() =>
                      playGermanAudio(activeSpeakingTask.targetDe, "normal")
                    }
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--lm-surface-muted)] px-3 py-1.5 text-xs font-bold text-[var(--lm-primary)] cursor-pointer"
                  >
                    <LummeoIcon name="volume" className="size-3.5" />
                    Namunani eshitish
                  </button>
                </div>
                <p className="text-xs text-[var(--lm-ink-secondary)]">
                  {activeSpeakingTask.situationUz}
                </p>
                <p className="font-display text-base font-bold text-[var(--lm-ink)]">
                  “{activeSpeakingTask.targetDe}”
                </p>
                <div className="flex items-center gap-3">
                  <VoiceInputButton
                    locale="de-DE"
                    onTranscript={(txt) => setSpeakingText(txt)}
                  />
                  <span className="text-xs text-[var(--lm-ink-muted)]">
                    Mikrofonni bosib gapiring yoki pastdagi maydonga yozing
                  </span>
                </div>
                <Textarea
                  label="Eshitilgan nutq"
                  value={speakingText}
                  onChange={(e) => setSpeakingText(e.target.value)}
                  maxChars={600}
                />
              </LummeoCard>
            )}

            <div className="flex justify-between gap-3">
              <LummeoButton
                variant="secondary"
                disabled={stepIdx === 0}
                onClick={() => setStepIdx((i) => Math.max(0, i - 1))}
              >
                <LummeoIcon name="arrowLeft" className="size-4" />
                Oldingi
              </LummeoButton>
              {stepIdx + 1 < totalSteps ? (
                <LummeoButton onClick={() => setStepIdx((i) => i + 1)}>
                  Keyingi
                  <LummeoIcon name="arrowRight" className="size-4" />
                </LummeoButton>
              ) : (
                <LummeoButton
                  variant="amber"
                  disabled={finishing}
                  onClick={finishSkillTest}
                >
                  <LummeoIcon name="check" className="size-4" />
                  {finishing ? "Baholanmoqda..." : "Testni yakunlash"}
                </LummeoButton>
              )}
            </div>
          </div>
        )}

        {/* 4. RESULT SCREEN + WEAK-TOPIC DIAGNOSTICS + SHAREABLE READINESS REPORT */}
        {mode === "result" &&
          finalResult &&
          (() => {
            const certQuery = buildCertificateQuery({
              name: learnerName,
              level: finalResult.estimatedLevel,
              score: finalResult.overall,
              code: finalResult.certCode,
              date: finalResult.date,
              activeSkills,
              skillScores: finalResult.skillScores,
            });
            const certSvgUrl = `/api/tests/certificate?${certQuery}`;
            const certStorySvgUrl = `/api/tests/certificate-story?${certQuery}`;
            const verifyUrl = `/tests/verify/${finalResult.certCode}?${certQuery}`;

            return (
              <div className="space-y-5">
                {isGuest && (
                  <LummeoCard
                    padding="md"
                    className="flex flex-wrap items-center justify-between gap-3 border-[#F59E0B]/40 bg-[#FFFBEB] dark:bg-[#3F2D16]"
                  >
                    <div className="flex items-center gap-3">
                      <span className="grid size-10 shrink-0 place-items-center rounded-full bg-[#F59E0B]/15 text-[#B45309] dark:text-[#FCD34D]">
                        <LummeoIcon name="user" className="size-5" />
                      </span>
                      <div>
                        <p className="font-display text-sm font-bold text-[var(--lm-ink)]">
                          Natijangizni saqlang
                        </p>
                        <p className="text-xs text-[var(--lm-ink-secondary)]">
                          Siz mehmon sifatida test topshirdingiz. Ro‘yxatdan
                          o‘ting — natija va tavsiya etilgan darslar
                          hisobingizga bog‘lanadi.
                        </p>
                      </div>
                    </div>
                    <div className="flex shrink-0 flex-wrap gap-2">
                      <Link href="/register?next=%2Ftests">
                        <LummeoButton size="sm" variant="amber">
                          Ro‘yxatdan o‘tish
                        </LummeoButton>
                      </Link>
                      <Link href="/login?next=%2Ftests">
                        <LummeoButton size="sm" variant="secondary">
                          Kirish
                        </LummeoButton>
                      </Link>
                    </div>
                  </LummeoCard>
                )}
                <LummeoCard padding="lg" className="space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                      <div className="grid size-20 shrink-0 place-items-center rounded-full border-4 border-[var(--lm-primary)] bg-[var(--lm-primary-soft)] font-mono text-xl font-bold text-[var(--lm-primary)] sm:size-24 sm:text-2xl">
                        {finalResult.overall}%
                      </div>
                      <div>
                        <Badge tone="amber">
                          Taxminiy daraja: {finalResult.estimatedLevel}
                        </Badge>
                        <h2 className="mt-1 font-display text-xl font-bold text-[var(--lm-ink)] sm:text-2xl">
                          Lummeo tayyorgarlik hisoboti
                        </h2>
                        <p className="text-xs text-[var(--lm-ink-muted)]">
                          Taxminiy daraja — mashq natijasi, rasmiy Goethe / ÖSD
                          / telc imtihoni emas. (+25 XP qo‘shildi)
                        </p>
                      </div>
                    </div>
                    <LummeoButton
                      variant="secondary"
                      onClick={() => setMode("home")}
                    >
                      Testlarga qaytish
                    </LummeoButton>
                  </div>

                  {/* Per-skill bars */}
                  <div className="grid gap-3 sm:grid-cols-2">
                    {activeSkills.map((sk) => (
                      <div key={sk} className="space-y-1">
                        <div className="flex justify-between text-xs font-bold">
                          <span className="text-[var(--lm-ink-secondary)]">
                            {SKILL_LABELS[sk]}
                          </span>
                          <span className="font-mono text-[var(--lm-ink)]">
                            {finalResult.skillScores[sk]}%
                          </span>
                        </div>
                        <ProgressBar
                          value={finalResult.skillScores[sk]}
                          tone={
                            finalResult.skillScores[sk] >= 70
                              ? "success"
                              : "primary"
                          }
                        />
                      </div>
                    ))}
                  </div>

                  {/* WEAK-TOPIC DIAGNOSTICS */}
                  <div className="space-y-3 border-t border-[var(--lm-border)] pt-4">
                    <div className="flex items-center gap-2">
                      <span className="grid size-8 place-items-center rounded-lg bg-[var(--lm-primary-soft)] text-[var(--lm-primary)]">
                        <LummeoIcon name="target" className="size-4" />
                      </span>
                      <div>
                        <h3 className="font-display text-base font-bold text-[var(--lm-ink)]">
                          Mavzular diagnostikasi: nimani takrorlash kerak?
                        </h3>
                        <p className="text-xs text-[var(--lm-ink-muted)]">
                          Javoblaringiz asosida aniqlangan zaif va kuchli
                          yo‘nalishlar
                        </p>
                      </div>
                    </div>

                    {finalResult.diagnostics.weakTopics.length > 0 ? (
                      <div className="grid gap-3 sm:grid-cols-2">
                        {finalResult.diagnostics.weakTopics.map((wt) => (
                          <div
                            key={wt.topicId}
                            className="flex flex-col justify-between gap-3 rounded-[16px] border border-[#F59E0B]/40 bg-[var(--lm-surface-muted)] p-3.5"
                          >
                            <div className="space-y-1">
                              <div className="flex items-center justify-between gap-2">
                                <span className="font-display text-sm font-bold text-[var(--lm-ink)]">
                                  {wt.titleUz}
                                </span>
                                <Badge tone="amber">{wt.accuracyPct}%</Badge>
                              </div>
                              <p className="text-xs leading-5 text-[var(--lm-ink-secondary)]">
                                {wt.adviceUz}
                              </p>
                            </div>
                            <Link
                              href={wt.reviewHref}
                              className="inline-flex items-center gap-1 text-xs font-bold text-[var(--indigo)] hover:underline"
                            >
                              {wt.reviewCtaUz}
                              <LummeoIcon
                                name="arrowRight"
                                className="size-3.5"
                              />
                            </Link>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="rounded-[16px] border border-[#22A06B]/30 bg-[#ECFDF5] p-3.5 text-xs font-medium text-[#166534] dark:bg-[#052E16]/50 dark:text-[#6EE7B7]">
                        Ajoyib natija! Barcha sinov mavzularida 70% va undan
                        yuqori ko‘rsatkich qayd etdingiz — keyingi darajaga
                        o‘tishga tayyorsiz.
                      </div>
                    )}

                    {finalResult.diagnostics.strongTopics.length > 0 && (
                      <div className="flex flex-wrap items-center gap-1.5 pt-1">
                        <span className="text-xs font-semibold text-[var(--lm-ink-muted)]">
                          Kuchli mavzular:
                        </span>
                        {finalResult.diagnostics.strongTopics.map((st) => (
                          <Badge key={st.topicId} tone="success">
                            {st.titleUz} ({st.accuracyPct}%)
                          </Badge>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Shareable Readiness Report */}
                  <div className="space-y-3 border-t border-[var(--lm-border)] pt-4">
                    <div className="flex flex-wrap items-end justify-between gap-3">
                      <div className="w-full sm:w-64">
                        <Input
                          label="Hisobotdagi ismingiz"
                          value={learnerName}
                          onChange={(e) => setLearnerName(e.target.value)}
                        />
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <LummeoButton
                          size="sm"
                          variant="amber"
                          onClick={() => shareReadinessReport(verifyUrl)}
                        >
                          <LummeoIcon name="share" className="size-4" />
                          Hisobotni ulashish
                        </LummeoButton>
                        <a
                          href={certSvgUrl}
                          download={`lummeo-hisobot-${finalResult.certCode}.svg`}
                          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-[14px] bg-[var(--lm-primary)] px-4 text-xs font-bold text-white"
                        >
                          <LummeoIcon name="download" className="size-4" />
                          Yuklab olish
                        </a>
                        <a
                          href={certStorySvgUrl}
                          download={`lummeo-hisobot-${finalResult.certCode}-story.svg`}
                          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-[14px] border border-[var(--lm-border-strong)] bg-[var(--lm-surface)] px-4 text-xs font-bold text-[var(--lm-ink)]"
                        >
                          <LummeoIcon name="camera" className="size-4" />
                          Story uchun (IG/Telegram)
                        </a>
                        <Link
                          href={verifyUrl}
                          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-[14px] border border-[var(--lm-border-strong)] bg-[var(--lm-surface)] px-4 text-xs font-bold text-[var(--lm-ink)]"
                        >
                          <LummeoIcon name="link" className="size-4" />
                          Tekshirish havolasi
                        </Link>
                      </div>
                    </div>

                    {shareFeedback && (
                      <Toast tone="info" title={shareFeedback} />
                    )}

                    {/* Live responsive SVG report preview */}
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={certSvgUrl}
                      alt="Lummeo tayyorgarlik hisoboti"
                      className="w-full rounded-[18px] border border-[var(--lm-border)] shadow-[var(--lm-shadow-card)]"
                    />
                  </div>

                  {/* Review mode toggle */}
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
                    <LummeoButton
                      variant="secondary"
                      size="sm"
                      onClick={() => setShowReview((s) => !s)}
                    >
                      {showReview
                        ? "Savollar tahlilini yashirish"
                        : "Savollar tahlilini ko‘rish"}
                      <LummeoIcon
                        name={showReview ? "chevronUp" : "chevronDown"}
                        className="size-4"
                      />
                    </LummeoButton>
                    <Link href="/roadmap">
                      <LummeoButton size="sm" variant="primary">
                        Tavsiya etilgan darslarga o‘tish
                        <LummeoIcon name="arrowRight" className="size-4" />
                      </LummeoButton>
                    </Link>
                  </div>
                </LummeoCard>

                {showReview && (
                  <div className="space-y-3">
                    {activeObjectiveQuestions.map((q) => {
                      const picked = answers[q.id];
                      const ok = picked === q.correctIndex;
                      return (
                        <Toast
                          key={q.id}
                          tone={ok ? "success" : "error"}
                          title={`${q.promptUz} — ${
                            ok
                              ? "To‘g‘ri javob"
                              : `To‘g‘ri javob: ${q.options[q.correctIndex]}`
                          }`}
                          description={q.explanationUz}
                        />
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })()}
      </div>
    </Shell>
  );
}
