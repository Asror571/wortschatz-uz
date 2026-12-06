"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Shell } from "@/components/learning/shell";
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
import { ESSAY_TOPICS } from "@/lib/essay/topics";
import { evaluateSpeakingTranscript } from "@/lib/speaking/evaluator";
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

type SkillKind = "hoeren" | "lesen" | "schreiben" | "sprechen";
type RunnerMode = "home" | "skill_test" | "placement" | "result";

interface ObjectiveQuestion {
  id: string;
  skill: "hoeren" | "lesen";
  level: PlacementCefrLevel;
  passageDe?: string;
  audioTextDe?: string;
  promptUz: string;
  options: string[];
  correctIndex: number;
  explanationUz: string;
}

const TEST_QUESTIONS: ObjectiveQuestion[] = [
  {
    id: "q-h1",
    skill: "hoeren",
    level: "A1",
    audioTextDe: "Guten Tag! Der Zug nach München fährt heute von Gleis 4 um 10 Uhr ab.",
    promptUz: "Myunxenga poyezd qaysi platformadan (Gleis) jo‘naydi?",
    options: ["Gleis 2", "Gleis 4", "Gleis 6", "Gleis 10"],
    correctIndex: 1,
    explanationUz: "Audioda 'von Gleis 4' (4-platformadan) deb aniq aytildi.",
  },
  {
    id: "q-h2",
    skill: "hoeren",
    level: "A2",
    audioTextDe: "Entschuldigung, das Museum ist montags geschlossen. Kommen Sie bitte am Dienstag ab 9 Uhr.",
    promptUz: "Muzey qaysi kuni yopiq bo‘ladi?",
    options: ["Dushanba (Montag)", "Seshanba (Dienstag)", "Yakshanba", "Shanba"],
    correctIndex: 0,
    explanationUz: "'montags geschlossen' = dushanba kunlari yopiq.",
  },
  {
    id: "q-l1",
    skill: "lesen",
    level: "A1",
    passageDe:
      "Liebe Kollegen, am Freitag feiern wir ab 16 Uhr im Café Zentrum das Sommerfest. Bitte bringen Sie gute Laune mit! Essen und Getränke sind kostenlos.",
    promptUz: "Yozgi bayramda ovqat va ichimliklar narxi qanday?",
    options: ["10 yevro", "Bepul (kostenlos)", "Faqat ichimlik bepul", "Ko‘rsatilmagan"],
    correctIndex: 1,
    explanationUz: "Matnda 'Essen und Getränke sind kostenlos' (bepul) deb yozilgan.",
  },
  {
    id: "q-l2",
    skill: "lesen",
    level: "B1",
    passageDe:
      "Immer mehr junge Menschen in Deutschland entscheiden sich für eine Ausbildung, weil sie dabei schon ab dem ersten Jahr ein Gehalt bekommen und praktische Berufserfahrung sammeln.",
    promptUz: "Nima uchun ko‘plab yoshlar Ausbildung ni tanlamoqda?",
    options: [
      "Faqat onlayn bo‘lgani uchun",
      "Birinchi yildan maosh va amaliy tajriba olgani uchun",
      "Imtihonsiz diplom berilgani uchun",
      "Faqat 3 oy davom etgani uchun",
    ],
    correctIndex: 1,
    explanationUz: "'Gehalt bekommen' (maosh olish) va 'praktische Berufserfahrung' (amaliy tajriba).",
  },
];

const PLACEMENT_BANK: Record<
  PlacementCefrLevel,
  Array<{ promptDe: string; options: string[]; correct: number }>
> = {
  A0: [
    { promptDe: "Was bedeutet 'Hallo'?", options: ["Salom", "Xayr", "Rahmat", "Uy"], correct: 0 },
    { promptDe: "Was bedeutet 'Danke'?", options: ["Kitob", "Rahmat", "Suv", "Olma"], correct: 1 },
  ],
  A1: [
    { promptDe: "Ich ___ aus Usbekistan.", options: ["komme", "kommst", "kommt", "kommen"], correct: 0 },
    { promptDe: "Welcher Artikel passt? ___ Apfel", options: ["die", "das", "der", "den"], correct: 2 },
  ],
  A2: [
    { promptDe: "Gestern ___ ich ein interessantes Buch gelesen.", options: ["bin", "habe", "hatte", "werde"], correct: 1 },
    { promptDe: "Ich komme nicht, ___ ich krank bin.", options: ["denn", "aber", "weil", "oder"], correct: 2 },
  ],
  B1: [
    { promptDe: "___ es stark regnete, gingen wir spazieren.", options: ["Obwohl", "Weil", "Deshalb", "Trotz"], correct: 0 },
    { promptDe: "Das Projekt muss bis Freitag ___ werden.", options: ["abschließen", "abgeschlossen", "abgeschloss", "schließt"], correct: 1 },
  ],
  B2: [
    { promptDe: "Je mehr man übt, ___ sicherer spricht man.", options: ["so", "als", "desto", "wie"], correct: 2 },
    { promptDe: "Er tat so, als ___ er nichts gehört.", options: ["hat", "hätte", "habe", "würde"], correct: 1 },
  ],
};

const AUTOSAVE_TEST_KEY = "lummeo_level_test_autosave_v1";

export function LevelTestsHub() {
  const [selectedLevel, setSelectedLevel] = useState<"A1" | "A2" | "B1" | "B2">("A1");
  const [mode, setMode] = useState<RunnerMode>("home");
  const [activeSkills, setActiveSkills] = useState<SkillKind[]>([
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

  // Placement state
  const [placementState, setPlacementState] = useState(() =>
    createPlacementSession(12, 20),
  );
  const [placementResult, setPlacementResult] = useState<PlacementResult | null>(null);

  // Final result state
  const [finalResult, setFinalResult] = useState<{
    overall: number;
    estimatedLevel: PlacementCefrLevel;
    skillScores: Record<SkillKind, number>;
    certCode: string;
    date: string;
  } | null>(null);
  const [showReview, setShowReview] = useState(false);

  // Restore autosave if present
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(AUTOSAVE_TEST_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as { answers?: Record<string, number> };
        if (parsed.answers) queueMicrotask(() => setAnswers(parsed.answers!));
      }
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    if (mode !== "skill_test") return;
    const t = window.setInterval(
      () => setSecondsLeft((s) => (s > 0 ? s - 1 : 0)),
      1000,
    );
    return () => window.clearInterval(t);
  }, [mode]);

  const activeObjectiveQuestions = useMemo(
    () =>
      TEST_QUESTIONS.filter((q) => activeSkills.includes(q.skill)),
    [activeSkills],
  );

  const totalSteps =
    activeObjectiveQuestions.length +
    (activeSkills.includes("schreiben") ? 1 : 0) +
    (activeSkills.includes("sprechen") ? 1 : 0);

  function startTest(skills: SkillKind[]) {
    setActiveSkills(skills);
    setStepIdx(0);
    setFlagged([]);
    setSecondsLeft(skills.length * 300);
    setFinalResult(null);
    setShowReview(false);
    setMode("skill_test");
  }

  function finishSkillTest() {
    const hoerenQs = activeObjectiveQuestions.filter((q) => q.skill === "hoeren");
    const lesenQs = activeObjectiveQuestions.filter((q) => q.skill === "lesen");

    const scoreSection = (qs: ObjectiveQuestion[]) =>
      qs.length === 0
        ? 0
        : Math.round(
            (qs.filter((q) => answers[q.id] === q.correctIndex).length / qs.length) *
              100,
          );

    const hoerenScore = activeSkills.includes("hoeren") ? scoreSection(hoerenQs) : 0;
    const lesenScore = activeSkills.includes("lesen") ? scoreSection(lesenQs) : 0;
    const schreibenScore = activeSkills.includes("schreiben")
      ? writingText.trim().length >= 20
        ? evaluateEssayHeuristic(writingText.trim(), ESSAY_TOPICS[0]).overall_score
        : 30
      : 0;
    const sprechenScore = activeSkills.includes("sprechen")
      ? speakingText.trim().length > 0
        ? evaluateSpeakingTranscript(
            speakingText.trim(),
            "Hallo, ich heiße Timur. Ich wohne in Taschkent.",
          ).overallScore
        : 30
      : 0;

    const skillScores: Record<SkillKind, number> = {
      hoeren: hoerenScore,
      lesen: lesenScore,
      schreiben: schreibenScore,
      sprechen: sprechenScore,
    };

    const activeValues = activeSkills.map((k) => skillScores[k]);
    const overall =
      activeValues.length > 0
        ? Math.round(activeValues.reduce((a, b) => a + b, 0) / activeValues.length)
        : 0;

    // Targeted level test caps estimated level at the tested level (A1 test cannot award B2)
    const LEVEL_ORDER: PlacementCefrLevel[] = ["A0", "A1", "A2", "B1", "B2"];
    const testedIdx = LEVEL_ORDER.indexOf(selectedLevel);
    const estimatedLevel: PlacementCefrLevel =
      overall >= 60
        ? selectedLevel
        : LEVEL_ORDER[Math.max(0, testedIdx - 1)];

    setFinalResult({
      overall,
      estimatedLevel,
      skillScores,
      certCode: generateCertificateCode(),
      date: new Date().toISOString().slice(0, 10),
    });
    try {
      window.localStorage.removeItem(AUTOSAVE_TEST_KEY);
    } catch {
      // ignore
    }
    setMode("result");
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
      <div className="mx-auto max-w-5xl space-y-6 pb-12">
        {/* 1. TESTS HOME */}
        {mode === "home" && (
          <>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h1 className="inline-flex items-center gap-2.5 font-display text-2xl font-bold tracking-tight text-[var(--lm-ink)] sm:text-3xl">
                  <span className="grid size-9 place-items-center rounded-xl bg-[var(--lm-primary-soft)] text-[var(--lm-primary)]">
                    <LummeoIcon name="clipboard" className="size-5" />
                  </span>
                  Daraja testlari (A1–B2)
                </h1>
                <p className="mt-1 text-sm text-[var(--lm-ink-secondary)]">
                  4 ko‘nikma bo‘yicha mashq testlari va moslashuvchan daraja
                  aniqlash testi
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <LummeoButton
                  variant="amber"
                  onClick={() => {
                    setPlacementState(createPlacementSession(12, 20));
                    setPlacementResult(null);
                    setMode("placement");
                  }}
                >
                  <LummeoIcon name="compass" className="size-4" />
                  Daraja aniqlash testi
                </LummeoButton>
                <LummeoButton
                  variant="primary"
                  onClick={() =>
                    startTest(["hoeren", "lesen", "schreiben", "sprechen"])
                  }
                >
                  To‘liq test ({selectedLevel})
                </LummeoButton>
              </div>
            </div>

            {/* Level Chips */}
            <div className="flex flex-wrap gap-2">
              {(["A1", "A2", "B1", "B2"] as const).map((lv) => (
                <Chip
                  key={lv}
                  selected={selectedLevel === lv}
                  onClick={() => setSelectedLevel(lv)}
                >
                  {lv} daraja
                </Chip>
              ))}
            </div>

            {/* 4 Skill Cards */}
            <div className="grid gap-4 sm:grid-cols-2">
              {(
                [
                  {
                    id: "hoeren" as const,
                    icon: "headphones" as const,
                    title: "Hören (Tinglash)",
                    meta: "2 topshiriq · 10 daqiqa · max 2 marta eshitish",
                    desc: "Dialog va e’lonlarni tinglab savollarga javob bering.",
                  },
                  {
                    id: "lesen" as const,
                    icon: "book" as const,
                    title: "Lesen (O‘qish)",
                    meta: "2 topshiriq · 15 daqiqa · yonma-yon ko‘rinish",
                    desc: "Xat, e’lon va qisqa maqolalarni tushunish.",
                  },
                  {
                    id: "schreiben" as const,
                    icon: "pen" as const,
                    title: "Schreiben (Yozish)",
                    meta: "1 insho · 15 daqiqa · AI rubrika",
                    desc: "AI insho baholash mezonlari bilan tekshiriladi.",
                  },
                  {
                    id: "sprechen" as const,
                    icon: "mic" as const,
                    title: "Sprechen (Gapirish)",
                    meta: "1 nutq · 5 daqiqa · talaffuz tahlili",
                    desc: "Mikrofon orqali gapiring va so‘zma-so‘z aniqlikni ko‘ring.",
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
                        className="grid size-10 place-items-center rounded-xl bg-[var(--lm-primary-soft)] text-[var(--lm-primary)]"
                        aria-hidden="true"
                      >
                        <LummeoIcon name={sk.icon} className="size-5" />
                      </span>
                      <Badge tone="indigo">{selectedLevel}</Badge>
                    </div>
                    <h2 className="mt-2 font-display text-lg font-bold text-[var(--lm-ink)]">
                      {sk.title}
                    </h2>
                    <p className="text-xs font-semibold text-[var(--lm-ink-muted)]">
                      {sk.meta}
                    </p>
                    <p className="mt-1.5 text-xs text-[var(--lm-ink-secondary)]">
                      {sk.desc}
                    </p>
                  </div>
                  <LummeoButton
                    size="sm"
                    variant="secondary"
                    fullWidth
                    onClick={() => startTest([sk.id])}
                  >
                    Mashqni boshlash →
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
                className="text-xs font-bold text-[var(--lm-ink-muted)] cursor-pointer"
              >
                Chiqish ✕
              </button>
            </div>

            {!placementResult ? (
              <>
                <ProgressBar
                  value={
                    (placementState.answeredCount / placementState.maxItems) * 100
                  }
                />
                <LummeoCard padding="lg" className="space-y-4">
                  <p className="font-mono text-xs text-[var(--lm-ink-muted)]">
                    Savol {placementState.answeredCount + 1} / ~{placementState.maxItems}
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
              <LummeoCard padding="lg" className="flex flex-col items-center text-center space-y-4">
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
                    <LummeoButton>Tavsiya etilgan yo‘lga o‘tish →</LummeoButton>
                  </Link>
                  <LummeoButton variant="secondary" onClick={() => setMode("home")}>
                    Testlarga qaytish
                  </LummeoButton>
                </div>
              </LummeoCard>
            )}
          </div>
        )}

        {/* 3. UNIFIED 4-SKILL TEST RUNNER */}
        {mode === "skill_test" && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-[18px] border border-[var(--lm-border)] bg-[var(--lm-surface)] p-4">
              <div className="flex items-center gap-2">
                <Badge tone="indigo">{selectedLevel} Test</Badge>
                <span className="inline-flex items-center gap-1 font-mono text-sm font-bold text-[var(--lm-primary)]">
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
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setStepIdx(idx)}
                      className={`grid size-9 min-h-[36px] min-w-[36px] place-items-center rounded-xl border font-mono text-xs font-bold cursor-pointer ${
                        idx === stepIdx
                          ? "border-[var(--lm-primary)] bg-[var(--lm-primary)] text-white"
                          : isFlagged
                            ? "border-[#F59E0B] bg-[#FFFBEB] text-[#B45309]"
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
                {flagged.includes(`step-${stepIdx}`) ? "Belgilangan" : "Qayta ko‘rish"}
              </button>
            </div>

            {/* Step content */}
            {stepIdx < activeObjectiveQuestions.length ? (
              (() => {
                const q = activeObjectiveQuestions[stepIdx];
                const plays = playCounts[q.id] ?? 0;
                return (
                  <div
                    className={
                      q.passageDe ? "grid gap-4 lg:grid-cols-2" : "space-y-4"
                    }
                  >
                    {q.passageDe && (
                      <LummeoCard padding="md" className="space-y-2">
                        <Badge tone="indigo">Lesen matni</Badge>
                        <p className="text-[15px] leading-7 text-[var(--lm-ink)]">
                          {q.passageDe}
                        </p>
                      </LummeoCard>
                    )}

                    <LummeoCard padding="md" className="space-y-4">
                      {q.audioTextDe && (
                        <div className="flex items-center justify-between gap-2 rounded-[14px] bg-[var(--lm-surface-muted)] p-3">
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
                            {plays >= 2 ? "Limit tugadi (2/2)" : `Tinglash (${plays}/2)`}
                          </LummeoButton>
                          <span className="text-xs text-[var(--lm-ink-muted)]">
                            Test rejimi: max 2 marta
                          </span>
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
                            state={answers[q.id] === idx ? "selected" : "default"}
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
                <Badge tone="amber">Schreiben ({selectedLevel})</Badge>
                <p className="font-display text-base font-bold text-[var(--lm-ink)]">
                  {ESSAY_TOPICS[0].promptDe}
                </p>
                <Textarea
                  label="Javobingiz (AI rubrika bilan baholanadi)"
                  value={writingText}
                  onChange={(e) => setWritingText(e.target.value)}
                  maxChars={1500}
                  placeholder="Hallo! Ich heiße..."
                />
              </LummeoCard>
            ) : (
              <LummeoCard padding="md" className="space-y-4">
                <Badge tone="indigo">Sprechen ({selectedLevel})</Badge>
                <p className="font-display text-base font-bold text-[var(--lm-ink)]">
                  “Hallo, ich heiße Timur. Ich wohne in Taschkent.”
                </p>
                <div className="flex items-center gap-3">
                  <VoiceInputButton
                    locale="de-DE"
                    onTranscript={(txt) => setSpeakingText(txt)}
                  />
                  <span className="text-xs text-[var(--lm-ink-muted)]">
                    Mikrofonni bosib gapiring yoki pastga yozing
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
                ← Oldingi
              </LummeoButton>
              {stepIdx + 1 < totalSteps ? (
                <LummeoButton onClick={() => setStepIdx((i) => i + 1)}>
                  Keyingi →
                </LummeoButton>
              ) : (
                <LummeoButton variant="amber" onClick={finishSkillTest}>
                  Testni yakunlash ✓
                </LummeoButton>
              )}
            </div>
          </div>
        )}

        {/* 4. RESULT SCREEN + SHAREABLE PNG CERTIFICATE */}
        {mode === "result" && finalResult && (
          <div className="space-y-5">
            <LummeoCard padding="lg" className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="grid size-24 place-items-center rounded-full border-4 border-[var(--lm-primary)] bg-[var(--lm-primary-soft)] font-mono text-2xl font-bold text-[var(--lm-primary)]">
                    {finalResult.overall}%
                  </div>
                  <div>
                    <Badge tone="amber">
                      Taxminiy daraja: {finalResult.estimatedLevel}
                    </Badge>
                    <h2 className="mt-1 font-display text-2xl font-bold text-[var(--lm-ink)]">
                      Test natijangiz tayyor!
                    </h2>
                    <p className="text-xs text-[var(--lm-ink-muted)]">
                      Bu taxminiy daraja — mashq natijasi, rasmiy Goethe/ÖSD/telc
                      imtihoni emas.
                    </p>
                  </div>
                </div>
                <LummeoButton variant="secondary" onClick={() => setMode("home")}>
                  Testlarga qaytish
                </LummeoButton>
              </div>

              {/* Per-skill bars */}
              <div className="grid gap-3 sm:grid-cols-2">
                {activeSkills.map((sk) => (
                  <div key={sk} className="space-y-1">
                    <div className="flex justify-between text-xs font-bold">
                      <span className="capitalize text-[var(--lm-ink-secondary)]">
                        {sk}
                      </span>
                      <span className="font-mono text-[var(--lm-ink)]">
                        {finalResult.skillScores[sk]}%
                      </span>
                    </div>
                    <ProgressBar
                      value={finalResult.skillScores[sk]}
                      tone={finalResult.skillScores[sk] >= 70 ? "success" : "primary"}
                    />
                  </div>
                ))}
              </div>

              {/* Shareable PNG Certificate */}
              <div className="space-y-3 border-t border-[var(--lm-border)] pt-4">
                <div className="flex flex-wrap items-end justify-between gap-3">
                  <div className="w-full sm:w-64">
                    <Input
                      label="Sertifikatdagi ismingiz"
                      value={learnerName}
                      onChange={(e) => setLearnerName(e.target.value)}
                    />
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <a
                      href={`/api/tests/certificate?name=${encodeURIComponent(learnerName)}&level=${finalResult.estimatedLevel}&score=${finalResult.overall}&code=${finalResult.certCode}&date=${finalResult.date}`}
                      download={`lummeo-${finalResult.certCode}.svg`}
                      className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[14px] bg-[var(--lm-primary)] px-4 text-xs font-bold text-white"
                    >
                      <LummeoIcon name="download" className="size-4" />
                      Sertifikatni yuklab olish
                    </a>
                    <Link
                      href={`/tests/verify/${finalResult.certCode}?name=${encodeURIComponent(learnerName)}&level=${finalResult.estimatedLevel}&score=${finalResult.overall}&date=${finalResult.date}`}
                      className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[14px] border border-[var(--lm-border-strong)] bg-[var(--lm-surface)] px-4 text-xs font-bold text-[var(--lm-ink)]"
                    >
                      <LummeoIcon name="link" className="size-4" />
                      Tekshirish havolasi
                    </Link>
                  </div>
                </div>

                {/* Live responsive PNG preview (renders cleanly on mobile & desktop) */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={`/api/tests/certificate?name=${encodeURIComponent(learnerName)}&level=${finalResult.estimatedLevel}&score=${finalResult.overall}&code=${finalResult.certCode}&date=${finalResult.date}`}
                  alt="Lummeo taxminiy daraja sertifikati"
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
                  {showReview ? "Tahlilni yashirish ▲" : "Savollar tahlilini ko‘rish ▼"}
                </LummeoButton>
                <Link href="/roadmap">
                  <LummeoButton size="sm" variant="amber">
                    Tavsiya etilgan darslarga o‘tish →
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
                      title={`${q.promptUz} — ${ok ? "To‘g‘ri ✓" : `To‘g‘ri javob: ${q.options[q.correctIndex]}`}`}
                      description={q.explanationUz}
                    />
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
    </Shell>
  );
}
