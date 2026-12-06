"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Shell } from "@/components/learning/shell";
import {
  A0_ALPHABET,
  A0_FOUR_PHASES,
  A0_GENTLE_LESSONS,
  type A0AlphabetLetter,
  type A0GentleLesson,
} from "@/lib/a0/phase6-curriculum";
import { saveLessonCompletionLocal } from "@/lib/roadmap/progress-store";
import {
  AnswerOption,
  ArticleChip,
  Badge,
  LumiMascot,
  LummeoButton,
  LummeoCard,
  LummeoIcon,
  ProgressBar,
  Toast,
} from "@/components/lummeo";
import { playGermanAudio } from "@/components/search/word-detail-sheet";

const A0_DONE_KEY = "lummeo_a0_completed_v1";

function loadCompletedA0(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(A0_DONE_KEY);
    return raw ? (JSON.parse(raw) as string[]) : [];
  } catch {
    return [];
  }
}

function saveCompletedA0(ids: string[]) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(A0_DONE_KEY, JSON.stringify(ids));
  } catch {
    // ignore
  }
}

const SOUND_QUIZ_ITEMS = [
  { audioWord: "Straße", answer: "ß", options: ["ß", "ä", "ö", "ü"] },
  { audioWord: "Äpfel", answer: "ä", options: ["ö", "ä", "ü", "ß"] },
  { audioWord: "Öl", answer: "ö", options: ["ü", "ä", "ö", "ß"] },
  { audioWord: "Über", answer: "ü", options: ["ß", "ö", "ä", "ü"] },
];

export function A0Phase6Hub() {
  const [view, setView] = useState<"landing" | "alphabet" | "lesson">("landing");
  const [selectedLetter, setSelectedLetter] = useState<A0AlphabetLetter>(A0_ALPHABET[1]);
  const [soundQuizIdx, setSoundQuizIdx] = useState(0);
  const [soundQuizMsg, setSoundQuizMsg] = useState<string | null>(null);

  const [activeLesson, setActiveLesson] = useState<A0GentleLesson | null>(null);
  const [wordIdx, setWordIdx] = useState(0);
  const [quizPhase, setQuizPhase] = useState(false);
  const [gentleFeedback, setGentleFeedback] = useState<string | null>(null);
  const [completedLessons, setCompletedLessons] = useState<string[]>([]);

  useEffect(() => {
    queueMicrotask(() => setCompletedLessons(loadCompletedA0()));
  }, []);

  const totalA0 = A0_GENTLE_LESSONS.length + 1; // +1 for alphabet
  const progressPct = Math.min(
    100,
    Math.round((completedLessons.length / totalA0) * 100),
  );
  const a1Unlocked = completedLessons.length >= 2;

  function markA0ItemDone(id: string) {
    const next = Array.from(new Set([...completedLessons, id]));
    setCompletedLessons(next);
    saveCompletedA0(next);
    // Share progress with Roadmap data model (level = 'A0') -> unlocks A1
    saveLessonCompletionLocal("a0-u1-l1", 100, 3, 35);
    if (next.length >= 2) {
      saveLessonCompletionLocal("a0-u1-l2", 100, 3, 35);
      saveLessonCompletionLocal("a0-u1-cp", 100, 3, 40);
    }
  }

  return (
    <Shell>
      <div className="mx-auto max-w-4xl space-y-6 pb-12">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <Badge tone="amber">A0 · 0 dan boshlash</Badge>
            <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-[var(--lm-ink)] sm:text-3xl">
              Nemis tilini noldan boshlaymiz
            </h1>
            <p className="text-sm text-[var(--lm-ink-secondary)]">
              Taymersiz, xotirjam va har qadamda o‘zbekcha yordam bilan — 5
              so‘zli yumshoq darslar
            </p>
          </div>
          {view !== "landing" && (
            <LummeoButton
              size="sm"
              variant="secondary"
              onClick={() => {
                setView("landing");
                setActiveLesson(null);
                setGentleFeedback(null);
              }}
            >
              ← A0 bosqichlariga qaytish
            </LummeoButton>
          )}
        </div>

        {/* Progress + A1 Unlock Banner */}
        <LummeoCard padding="md" className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-3">
              <LumiMascot pose={a1Unlocked ? "trophy" : "wave"} size={56} />
              <div>
                <p className="font-display text-sm font-bold text-[var(--lm-ink)]">
                  {a1Unlocked
                    ? "A1 darajasi Yo‘l xaritasida ochildi!"
                    : "A0 yo‘lingiz: shoshilmasdan o‘rganing"}
                </p>
                <p className="text-xs text-[var(--lm-ink-muted)]">
                  {completedLessons.length} / {totalA0} bo‘lim yakunlandi ({progressPct}%)
                </p>
              </div>
            </div>
            {a1Unlocked && (
              <Link href="/roadmap">
                <LummeoButton size="sm" variant="amber">
                  A1 Yo‘l xaritasiga o‘tish →
                </LummeoButton>
              </Link>
            )}
          </div>
          <ProgressBar value={progressPct} tone="success" />
        </LummeoCard>

        {/* 1. LANDING: 4 PHASES */}
        {view === "landing" && (
          <div className="space-y-4">
            {A0_FOUR_PHASES.map((phase) => {
              const phaseLessons = A0_GENTLE_LESSONS.filter(
                (l) => l.phaseIndex === phase.phaseIndex,
              );
              return (
                <LummeoCard key={phase.phaseIndex} padding="md" className="space-y-3">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <Badge tone="indigo">{phase.badge}</Badge>
                      <h2 className="mt-1.5 font-display text-lg font-bold text-[var(--lm-ink)]">
                        {phase.titleUz}
                      </h2>
                      <p className="text-xs text-[var(--lm-ink-secondary)]">
                        {phase.descUz}
                      </p>
                    </div>
                  </div>

                  {phase.phaseIndex === 1 ? (
                    <LummeoButton
                      variant="primary"
                      onClick={() => setView("alphabet")}
                    >
                      <LummeoIcon name="book" className="size-4" />
                      Alifbo va “Tovushni top” mashqini ochish
                    </LummeoButton>
                  ) : (
                    <div className="grid gap-2.5 sm:grid-cols-2">
                      {phaseLessons.map((lesson) => {
                        const done = completedLessons.includes(lesson.id);
                        return (
                          <button
                            key={lesson.id}
                            type="button"
                            onClick={() => {
                              setActiveLesson(lesson);
                              setWordIdx(0);
                              setQuizPhase(false);
                              setGentleFeedback(null);
                              setView("lesson");
                            }}
                            className="flex min-h-[68px] items-center justify-between gap-3 rounded-[16px] border border-[var(--lm-border)] bg-[var(--lm-surface-muted)] p-3.5 text-left hover:border-[var(--lm-primary)] cursor-pointer"
                          >
                            <div>
                              <p className="font-display text-sm font-bold text-[var(--lm-ink)]">
                                {lesson.titleUz}
                              </p>
                              <p className="text-xs text-[var(--lm-ink-muted)]">
                                {lesson.subtitleUz}
                              </p>
                            </div>
                            <Badge tone={done ? "success" : "indigo"}>
                              {done ? "✓ Tayyor" : "Boshlash →"}
                            </Badge>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </LummeoCard>
              );
            })}
          </div>
        )}

        {/* 2. ALPHABET SCREEN + MOUTH POSITION + "TOVUSHNI TOP" MINI QUIZ */}
        {view === "alphabet" && (
          <div className="space-y-6">
            <LummeoCard padding="md" className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-display text-lg font-bold text-[var(--lm-ink)]">
                  Nemis alifbosi (ä ö ü ß ajratib ko‘rsatilgan)
                </h2>
                <Badge tone="amber">Harfga bosib eshiting</Badge>
              </div>

              <div className="grid grid-cols-5 gap-2 sm:grid-cols-6 md:grid-cols-10">
                {A0_ALPHABET.map((item) => {
                  const active = selectedLetter.letter === item.letter;
                  return (
                    <button
                      key={item.letter}
                      type="button"
                      onClick={() => {
                        setSelectedLetter(item);
                        playGermanAudio(item.exampleDe, "slow");
                      }}
                      className={`flex min-h-[54px] flex-col items-center justify-center rounded-[14px] border border-b-4 font-display text-sm font-bold transition-transform active:translate-y-[1px] cursor-pointer ${
                        active
                          ? "border-[var(--lm-primary)] bg-[var(--lm-primary)] text-white"
                          : item.special
                            ? "border-[#F59E0B] bg-[#FFFBEB] text-[#B45309] dark:bg-[#3F2D16] dark:text-[#FCD34D]"
                            : "border-[var(--lm-border-strong)] bg-[var(--lm-surface)] text-[var(--lm-ink)]"
                      }`}
                    >
                      <span>{item.letter}</span>
                    </button>
                  );
                })}
              </div>

              {/* Selected Letter Card + Mouth Position SVG */}
              <div className="grid gap-4 rounded-[20px] border border-[var(--lm-border)] bg-[var(--lm-surface-muted)] p-4 sm:grid-cols-[120px_1fr] items-center">
                <div className="flex flex-col items-center justify-center rounded-[16px] bg-[var(--lm-surface)] p-3 text-center">
                  {/* Minimal stylized mouth-position illustration */}
                  <svg width="72" height="48" viewBox="0 0 72 48" aria-hidden="true">
                    <ellipse
                      cx="36"
                      cy="24"
                      rx={selectedLetter.special ? 14 : 24}
                      ry={selectedLetter.special ? 14 : 10}
                      fill="#FFF1F3"
                      stroke="#F4607A"
                      strokeWidth="3"
                    />
                    <circle cx="36" cy="24" r={selectedLetter.special ? 6 : 4} fill="#BE123C" />
                  </svg>
                  <span className="mt-1 font-display text-xl font-bold text-[var(--lm-primary)]">
                    {selectedLetter.letter}
                  </span>
                </div>
                <div className="space-y-1.5">
                  <p className="text-sm font-bold text-[var(--lm-ink)]">
                    O‘zbekcha yaqin tovush:{" "}
                    <span className="text-[var(--lm-primary)]">
                      {selectedLetter.uzbekSound}
                    </span>
                  </p>
                  <p className="text-xs text-[var(--lm-ink-secondary)]">
                    Og‘iz holati: {selectedLetter.mouthTipUz}
                  </p>
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <Badge tone="indigo">
                      {selectedLetter.exampleDe} — {selectedLetter.exampleUz}
                    </Badge>
                    <LummeoButton
                      size="sm"
                      variant="secondary"
                      onClick={() => playGermanAudio(selectedLetter.exampleDe, "slow")}
                    >
                      <LummeoIcon name="volume" className="size-4" />
                      Eshitish
                    </LummeoButton>
                  </div>
                </div>
              </div>
            </LummeoCard>

            {/* Mini Quiz: "Tovushni top" */}
            <LummeoCard padding="md" className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="inline-flex items-center gap-2 font-display text-base font-bold text-[var(--lm-ink)]">
                  <LummeoIcon name="headphones" className="size-4 text-[var(--lm-primary)]" />
                  Mini mashq: “Tovushni top”
                </h3>
                <span className="font-mono text-xs text-[var(--lm-ink-muted)]">
                  {soundQuizIdx + 1} / {SOUND_QUIZ_ITEMS.length}
                </span>
              </div>

              <LummeoButton
                variant="amber"
                onClick={() =>
                  playGermanAudio(SOUND_QUIZ_ITEMS[soundQuizIdx].audioWord, "slow")
                }
              >
                <LummeoIcon name="volume" className="size-4" />
                Tovushni eshitish
              </LummeoButton>

              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                {SOUND_QUIZ_ITEMS[soundQuizIdx].options.map((opt) => (
                  <AnswerOption
                    key={opt}
                    title={opt}
                    onClick={() => {
                      const expected = SOUND_QUIZ_ITEMS[soundQuizIdx].answer;
                      if (opt === expected) {
                        setSoundQuizMsg("Barakalla! To‘g‘ri topdingiz.");
                        if (soundQuizIdx + 1 < SOUND_QUIZ_ITEMS.length) {
                          setSoundQuizIdx((i) => i + 1);
                        } else {
                          markA0ItemDone("a0-alphabet");
                          setSoundQuizMsg("Ajoyib! Alifbo bo‘limi yakunlandi.");
                        }
                      } else {
                        setSoundQuizMsg(
                          `Hechqisi yo‘q! Yana bir bor eshitib ko‘ring — bu so‘zda '${expected}' tovushi bor.`,
                        );
                      }
                    }}
                  />
                ))}
              </div>

              {soundQuizMsg && <Toast tone="info" title={soundQuizMsg} />}
            </LummeoCard>
          </div>
        )}

        {/* 3. GENTLE 5-WORD LESSON RUNNER (No timer, always-visible hints, forgiving) */}
        {view === "lesson" && activeLesson && (
          <div className="mx-auto max-w-xl space-y-4">
            <ProgressBar
              variant="segmented"
              segments={activeLesson.words.length}
              value={((wordIdx + 1) / activeLesson.words.length) * 100}
              tone="success"
            />

            {!quizPhase ? (
              <LummeoCard padding="lg" className="flex flex-col items-center text-center space-y-3">
                <span className="text-6xl" aria-hidden="true">
                  {activeLesson.words[wordIdx].emoji}
                </span>
                {activeLesson.words[wordIdx].article ? (
                  <ArticleChip
                    article={activeLesson.words[wordIdx].article!}
                    size="lg"
                  />
                ) : null}
                <h2 className="font-display text-3xl font-bold text-[var(--lm-ink)]">
                  {activeLesson.words[wordIdx].lemma}
                </h2>
                <p className="text-xl font-bold text-[var(--lm-primary)]">
                  {activeLesson.words[wordIdx].translationUz}
                </p>

                {/* Always-visible Uzbek explanation & hint */}
                <div className="w-full rounded-[16px] border border-[var(--lm-amber)]/35 bg-[var(--lm-amber-soft)] p-3.5 text-left">
                  <p className="inline-flex items-center gap-1.5 text-xs font-bold text-[#B45309] dark:text-[#FCD34D]">
                    <LummeoIcon name="lightbulb" className="size-3.5" />
                    {activeLesson.words[wordIdx].hintUz}
                  </p>
                  <p className="mt-1 text-xs text-[var(--lm-ink-secondary)]">
                    {activeLesson.words[wordIdx].explanationUz}
                  </p>
                </div>

                <LummeoButton
                  variant="secondary"
                  onClick={() =>
                    playGermanAudio(
                      activeLesson.words[wordIdx].article
                        ? `${activeLesson.words[wordIdx].article} ${activeLesson.words[wordIdx].lemma}`
                        : activeLesson.words[wordIdx].lemma,
                      "slow",
                    )
                  }
                >
                  <LummeoIcon name="volume" className="size-4" />
                  Sekin eshitish
                </LummeoButton>

                <LummeoButton
                  size="lg"
                  fullWidth
                  onClick={() => {
                    if (wordIdx + 1 < activeLesson.words.length) {
                      setWordIdx((i) => i + 1);
                    } else {
                      setWordIdx(0);
                      setQuizPhase(true);
                    }
                  }}
                >
                  {wordIdx + 1 < activeLesson.words.length
                    ? "Keyingi so‘z →"
                    : "Yumshoq tekshiruvga o‘tish"}
                </LummeoButton>
              </LummeoCard>
            ) : (
              <LummeoCard padding="lg" className="space-y-4">
                <div className="flex items-center gap-3">
                  <LumiMascot pose="cheer" size={56} />
                  <div>
                    <p className="text-xs font-bold text-[var(--lm-primary)]">
                      Taymersiz mashq · {wordIdx + 1} / {activeLesson.words.length}
                    </p>
                    <h3 className="font-display text-xl font-bold text-[var(--lm-ink)]">
                      {activeLesson.words[wordIdx].emoji}{" "}
                      {activeLesson.words[wordIdx].lemma} — nimani anglatadi?
                    </h3>
                  </div>
                </div>

                <p className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--lm-amber-soft)] px-3 py-2 text-xs font-semibold text-[#92400E] dark:text-[#FCD34D]">
                  <LummeoIcon name="lightbulb" className="size-3.5" />
                  Yordam: {activeLesson.words[wordIdx].hintUz}
                </p>

                <div className="grid gap-2">
                  {activeLesson.words.slice(0, 4).map((opt) => (
                    <AnswerOption
                      key={opt.id}
                      title={opt.translationUz}
                      onClick={() => {
                        if (opt.id === activeLesson.words[wordIdx].id) {
                          setGentleFeedback("Ajoyib! Zo‘r ketayapsiz.");
                          if (wordIdx + 1 < activeLesson.words.length) {
                            setWordIdx((i) => i + 1);
                          } else {
                            markA0ItemDone(activeLesson.id);
                            setView("landing");
                            setActiveLesson(null);
                          }
                        } else {
                          setGentleFeedback(
                            `Xavotir olmang! “${activeLesson.words[wordIdx].lemma}” — “${activeLesson.words[wordIdx].translationUz}”. Yana bir urinib ko‘ring!`,
                          );
                        }
                      }}
                    />
                  ))}
                </div>

                {gentleFeedback && <Toast tone="info" title={gentleFeedback} />}
              </LummeoCard>
            )}
          </div>
        )}
      </div>
    </Shell>
  );
}
