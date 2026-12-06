"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { Shell } from "@/components/learning/shell";
import a0CurriculumRaw from "@/data/a0_curriculum.json";
import { A0_ALPHABET, type A0AlphabetLetter } from "@/lib/a0/phase6-curriculum";
import { saveLessonCompletionLocal } from "@/lib/roadmap/progress-store";
import { recordLearningActivity } from "@/lib/retention/streak-xp-srs";
import { trackLummeoEvent } from "@/lib/analytics/lummeo-analytics";
import { evaluateGermanTyping } from "@/packages/gamification";
import {
  AnswerOption,
  ArticleChip,
  Badge,
  Input,
  LumiMascot,
  LummeoButton,
  LummeoCard,
  LummeoIcon,
  Toast,
  type LummeoIconName,
} from "@/components/lummeo";
import { GermanKeyboardBar } from "@/components/search/german-keyboard-bar";
import { playGermanAudio } from "@/components/search/word-detail-sheet";

interface A0Word {
  id: string;
  lemma: string;
  article: "der" | "die" | "das" | null;
  translationUz: string;
  pronunciationUz: string;
  exampleDe: string;
  exampleUz: string;
}

interface A0Lesson {
  id: string;
  number: number;
  titleUz: string;
  estimatedMinutes: number;
  words: A0Word[];
}

interface A0Section {
  id: string;
  order: number;
  titleUz: string;
  subtitleUz: string;
  icon: LummeoIconName;
  estimatedMinutes: number;
  lessons: A0Lesson[];
}

const A0_SECTIONS: A0Section[] = (
  a0CurriculumRaw as { sections: A0Section[] }
).sections;

const TOTAL_LESSONS = A0_SECTIONS.reduce((s, sec) => s + sec.lessons.length, 0);

const A0_PROGRESS_KEY = "lummeo_a0_v2_progress";

interface A0ProgressStore {
  completedLessonIds: string[];
  todayDate: string;
  todayLessons: number;
  xp: number;
}

function getTodayKey(): string {
  return new Date().toISOString().slice(0, 10);
}

function loadA0Progress(): A0ProgressStore {
  const today = getTodayKey();
  const fallback: A0ProgressStore = {
    completedLessonIds: [],
    todayDate: today,
    todayLessons: 0,
    xp: 0,
  };
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(A0_PROGRESS_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<A0ProgressStore>;
    const sameDay = parsed.todayDate === today;
    return {
      completedLessonIds: Array.isArray(parsed.completedLessonIds)
        ? parsed.completedLessonIds
        : [],
      todayDate: today,
      todayLessons: sameDay ? Number(parsed.todayLessons ?? 0) : 0,
      xp: Number(parsed.xp ?? 0),
    };
  } catch {
    return fallback;
  }
}

function saveA0Progress(store: A0ProgressStore) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(A0_PROGRESS_KEY, JSON.stringify(store));
  } catch {
    // ignore storage quota errors
  }
}

const LATIN_EXT_FONT: React.CSSProperties = {
  fontFamily:
    '-apple-system, BlinkMacSystemFont, "Segoe UI", "Inter", "Helvetica Neue", Arial, sans-serif',
};

const SOUND_QUIZ_ITEMS = [
  { audioWord: "Straße", answer: "\u00DF", options: ["\u00DF", "ä", "ö", "ü"] },
  { audioWord: "Äpfel", answer: "ä", options: ["ö", "ä", "ü", "\u00DF"] },
  { audioWord: "Öl", answer: "ö", options: ["ü", "ä", "ö", "\u00DF"] },
  { audioWord: "über", answer: "ü", options: ["\u00DF", "ö", "ä", "ü"] },
];

type LessonStage = "cards" | "quiz" | "match" | "typing" | "done";

export function A0Phase6Hub() {
  const [progress, setProgress] = useState<A0ProgressStore>(() => ({
    completedLessonIds: [],
    todayDate: "",
    todayLessons: 0,
    xp: 0,
  }));

  // Alphabet accordion (collapsed by default so the page feels airy and focused)
  const [alphabetOpen, setAlphabetOpen] = useState(false);
  const [selectedLetter, setSelectedLetter] = useState<A0AlphabetLetter>(
    A0_ALPHABET[1],
  );
  const [soundQuizIdx, setSoundQuizIdx] = useState(0);
  const [soundQuizMsg, setSoundQuizMsg] = useState<string | null>(null);

  // Expanded section in vertical path
  const [expandedSectionId, setExpandedSectionId] = useState<string>(
    A0_SECTIONS[0]?.id ?? "",
  );

  // Active lesson runner state
  const [activeLesson, setActiveLesson] = useState<{
    section: A0Section;
    lesson: A0Lesson;
  } | null>(null);
  const [stage, setStage] = useState<LessonStage>("cards");
  const [wordIdx, setWordIdx] = useState(0);
  const [feedback, setFeedback] = useState<{
    tone: "success" | "info" | "error";
    text: string;
  } | null>(null);

  // Matching stage state
  const [selectedDeId, setSelectedDeId] = useState<string | null>(null);
  const [matchedIds, setMatchedIds] = useState<string[]>([]);

  // Typing stage state
  const [typedAnswer, setTypedAnswer] = useState("");
  const [typingChecked, setTypingChecked] = useState<ReturnType<
    typeof evaluateGermanTyping
  > | null>(null);
  const typingInputRef = useRef<HTMLInputElement>(null);
  const typingActionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    queueMicrotask(() => setProgress(loadA0Progress()));
  }, []);

  const completedSet = useMemo(
    () => new Set(progress.completedLessonIds),
    [progress.completedLessonIds],
  );

  const completedCount = progress.completedLessonIds.length;
  const progressPct = Math.min(
    100,
    Math.round((completedCount / Math.max(1, TOTAL_LESSONS)) * 100),
  );
  const dailyGoal = 3;
  const a1Unlocked = completedCount >= 5;

  // Determine the next recommended lesson
  let nextLessonTarget = {
    section: A0_SECTIONS[0],
    lesson: A0_SECTIONS[0].lessons[0],
  };
  outer: for (const sec of A0_SECTIONS) {
    for (const ls of sec.lessons) {
      if (!completedSet.has(ls.id)) {
        nextLessonTarget = { section: sec, lesson: ls };
        break outer;
      }
    }
  }

  function openLesson(section: A0Section, lesson: A0Lesson) {
    setActiveLesson({ section, lesson });
    setStage("cards");
    setWordIdx(0);
    setFeedback(null);
    setSelectedDeId(null);
    setMatchedIds([]);
    setTypedAnswer("");
    setTypingChecked(null);
    trackLummeoEvent({
      name: "lesson_started",
      props: { lesson_id: lesson.id, level: "A0" },
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function finishActiveLesson() {
    if (!activeLesson) return;
    const { lesson } = activeLesson;
    const alreadyDone = completedSet.has(lesson.id);
    const nextCompleted = alreadyDone
      ? progress.completedLessonIds
      : [...progress.completedLessonIds, lesson.id];

    const updated: A0ProgressStore = {
      completedLessonIds: nextCompleted,
      todayDate: getTodayKey(),
      todayLessons: progress.todayLessons + 1,
      xp: progress.xp + (alreadyDone ? 10 : 25),
    };
    setProgress(updated);
    saveA0Progress(updated);
    const retention = recordLearningActivity({ xpEarned: alreadyDone ? 10 : 25 });
    trackLummeoEvent({
      name: "lesson_completed",
      props: { lesson_id: lesson.id, score: 100, stars: 3, offline: !navigator.onLine },
    });
    trackLummeoEvent({
      name: "streak_continued",
      props: {
        streak_days: retention.streak,
        freeze_used: retention.lastFreezeUsedOn === retention.todayDate,
      },
    });

    // Sync with Roadmap A0 progress
    saveLessonCompletionLocal("a0-u1-l1", 100, 3, 25);
    if (nextCompleted.length >= 5) {
      saveLessonCompletionLocal("a0-u1-l2", 100, 3, 35);
      saveLessonCompletionLocal("a0-u1-cp", 100, 3, 40);
    }
    setStage("done");
  }

  function insertTypingChar(char: string) {
    const el = typingInputRef.current;
    if (!el) {
      setTypedAnswer((prev) => prev + char);
      return;
    }
    const start = el.selectionStart ?? typedAnswer.length;
    const end = el.selectionEnd ?? typedAnswer.length;
    const nextVal = typedAnswer.slice(0, start) + char + typedAnswer.slice(end);
    setTypedAnswer(nextVal);
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(start + char.length, start + char.length);
    });
  }

  // Deterministic shuffled Uzbek side for matching stage
  const shuffledUzWords = useMemo(() => {
    if (!activeLesson) return [];
    const copy = [...activeLesson.lesson.words];
    return copy.sort((a, b) => a.translationUz.localeCompare(b.translationUz));
  }, [activeLesson]);

  // --------------------------------------------------------------------------
  // ACTIVE LESSON RUNNER VIEW
  // --------------------------------------------------------------------------
  if (activeLesson) {
    const { section, lesson } = activeLesson;
    const words = lesson.words;
    const currentWord = words[wordIdx] ?? words[0];

    const stageStepIndex =
      stage === "cards"
        ? 1
        : stage === "quiz"
          ? 2
          : stage === "match"
            ? 3
            : stage === "typing"
              ? 4
              : 4;

    return (
      <Shell>
        <div className="mx-auto max-w-xl space-y-5 pb-28">
          {/* Compact Ghost Back Button + Stage Indicator */}
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setActiveLesson(null)}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-2.5 text-sm font-bold text-[var(--lm-ink-secondary)] hover:bg-[var(--lm-surface-muted)] hover:text-[var(--lm-ink)] cursor-pointer touch-manipulation"
            >
              <LummeoIcon name="arrowLeft" className="size-4" />
              <span>Orqaga</span>
            </button>
            <div className="text-right">
              <p className="text-xs font-bold text-[var(--lm-ink)]">
                {lesson.titleUz}
              </p>
              <p className="text-[11px] text-[var(--lm-ink-muted)]">
                {section.order}-bo‘lim · Bosqich {stageStepIndex}/4
              </p>
            </div>
          </div>

          {/* Smooth Gradient Stage Progress */}
          <div className="h-2.5 w-full overflow-hidden rounded-full bg-[var(--lm-surface-muted)]">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#4F46E5] via-[#6366F1] to-[#22A06B] transition-all duration-300"
              style={{
                width: `${
                  stage === "done"
                    ? 100
                    : Math.round(((stageStepIndex - 1) * 25 + ((wordIdx + 1) / words.length) * 25))
                }%`,
              }}
            />
          </div>

          {/* STAGE 1: WORD CARDS */}
          {stage === "cards" && (
            <LummeoCard padding="lg" className="space-y-4">
              <div className="flex items-center justify-between">
                <Badge tone="indigo">
                  So‘z {wordIdx + 1} / {words.length}
                </Badge>
                <span className="text-xs font-semibold text-[var(--lm-ink-muted)]">
                  Taymersiz · xotirjam
                </span>
              </div>

              <div className="flex flex-col items-center py-2 text-center">
                {currentWord.article && (
                  <ArticleChip article={currentWord.article} size="lg" />
                )}
                <h2
                  style={LATIN_EXT_FONT}
                  className="mt-2 text-3xl font-extrabold tracking-tight text-[var(--lm-ink)]"
                >
                  {currentWord.lemma}
                </h2>
                <p className="mt-1 text-xl font-bold text-[var(--lm-primary)]">
                  {currentWord.translationUz}
                </p>

                <div className="mt-4 flex flex-wrap justify-center gap-2">
                  <LummeoButton
                    size="sm"
                    variant="secondary"
                    onClick={() =>
                      playGermanAudio(
                        currentWord.article
                          ? `${currentWord.article} ${currentWord.lemma}`
                          : currentWord.lemma,
                        "normal",
                      )
                    }
                  >
                    <LummeoIcon name="volume" className="size-4" />
                    Oddiy
                  </LummeoButton>
                  <LummeoButton
                    size="sm"
                    variant="secondary"
                    onClick={() =>
                      playGermanAudio(
                        currentWord.article
                          ? `${currentWord.article} ${currentWord.lemma}`
                          : currentWord.lemma,
                        "slow",
                      )
                    }
                  >
                    <LummeoIcon name="slow" className="size-4" />
                    Sekin
                  </LummeoButton>
                </div>
              </div>

              {/* Pronunciation hint */}
              <div className="rounded-[16px] border border-[var(--lm-amber)]/35 bg-[var(--lm-amber-soft)] p-3.5">
                <p className="inline-flex items-center gap-1.5 text-xs font-bold text-[#B45309] dark:text-[#FCD34D]">
                  <LummeoIcon name="lightbulb" className="size-3.5" />
                  Talaffuz izohi
                </p>
                <p className="mt-1 text-xs leading-5 text-[var(--lm-ink)]">
                  {currentWord.pronunciationUz}
                </p>
              </div>

              {/* Example sentence */}
              <div className="flex items-start justify-between gap-3 rounded-[16px] border border-[var(--lm-border)] bg-[var(--lm-surface-muted)] p-3.5">
                <div className="min-w-0">
                  <p className="text-sm font-bold text-[var(--lm-ink)]">
                    {currentWord.exampleDe}
                  </p>
                  <p className="mt-0.5 text-xs text-[var(--lm-ink-secondary)]">
                    {currentWord.exampleUz}
                  </p>
                </div>
                <button
                  type="button"
                  aria-label="Misol gapni eshitish"
                  onClick={() => playGermanAudio(currentWord.exampleDe, "normal")}
                  className="grid size-10 min-h-[44px] min-w-[44px] shrink-0 place-items-center rounded-xl border border-[var(--lm-border)] bg-[var(--lm-surface)] text-[var(--lm-primary)] cursor-pointer"
                >
                  <LummeoIcon name="volume" className="size-4" />
                </button>
              </div>

              <LummeoButton
                size="lg"
                fullWidth
                onClick={() => {
                  if (wordIdx + 1 < words.length) {
                    setWordIdx((i) => i + 1);
                  } else {
                    setWordIdx(0);
                    setFeedback(null);
                    setStage("quiz");
                  }
                }}
              >
                {wordIdx + 1 < words.length
                  ? "Keyingi so‘z"
                  : "Tinglash va tanlashga o‘tish"}
              </LummeoButton>
            </LummeoCard>
          )}

          {/* STAGE 2: LISTENING & MULTIPLE CHOICE */}
          {stage === "quiz" && (
            <LummeoCard padding="lg" className="space-y-4">
              <div className="flex items-center justify-between">
                <Badge tone="indigo">
                  Tanlash · {wordIdx + 1} / {words.length}
                </Badge>
                <LummeoButton
                  size="sm"
                  variant="secondary"
                  onClick={() => playGermanAudio(currentWord.lemma, "slow")}
                >
                  <LummeoIcon name="volume" className="size-4" />
                  Eshitish
                </LummeoButton>
              </div>

              <div className="text-center py-1">
                <h2
                  style={LATIN_EXT_FONT}
                  className="text-2xl font-extrabold text-[var(--lm-ink)]"
                >
                  {currentWord.article ? `${currentWord.article} ` : ""}
                  {currentWord.lemma}
                </h2>
                <p className="mt-1 text-xs text-[var(--lm-ink-muted)]">
                  To‘g‘ri o‘zbekcha tarjimani tanlang
                </p>
              </div>

              <div className="grid gap-2">
                {words.map((opt, oi) => (
                  <AnswerOption
                    key={opt.id}
                    indexLabel={String.fromCharCode(65 + oi)}
                    title={opt.translationUz}
                    onClick={() => {
                      if (opt.id === currentWord.id) {
                        setFeedback({
                          tone: "success",
                          text: "Barakalla! To‘g‘ri javob.",
                        });
                        if (wordIdx + 1 < words.length) {
                          setWordIdx((i) => i + 1);
                        } else {
                          setWordIdx(0);
                          setFeedback(null);
                          setStage("match");
                        }
                      } else {
                        setFeedback({
                          tone: "info",
                          text: `Xavotir olmang! “${currentWord.lemma}” — “${currentWord.translationUz}”. Qayta bosing.`,
                        });
                      }
                    }}
                  />
                ))}
              </div>

              {feedback && <Toast tone={feedback.tone} title={feedback.text} />}
            </LummeoCard>
          )}

          {/* STAGE 3: MATCHING PAIRS */}
          {stage === "match" && (
            <LummeoCard padding="lg" className="space-y-4">
              <div className="flex items-center justify-between">
                <Badge tone="indigo">
                  Juftlarni toping ({matchedIds.length}/{words.length})
                </Badge>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div className="space-y-2">
                  {words.map((w) => {
                    const done = matchedIds.includes(w.id);
                    const active = selectedDeId === w.id;
                    return (
                      <button
                        key={w.id}
                        type="button"
                        disabled={done}
                        onClick={() => {
                          setSelectedDeId(w.id);
                          playGermanAudio(w.lemma, "normal");
                        }}
                        style={LATIN_EXT_FONT}
                        className={`min-h-[48px] w-full rounded-[14px] border px-3 py-2 text-left text-sm font-bold transition-all cursor-pointer touch-manipulation ${
                          done
                            ? "border-[var(--lm-success)] bg-[var(--lm-success-soft)] text-[var(--lm-success)] opacity-60"
                            : active
                              ? "border-[var(--lm-primary)] bg-[var(--lm-primary-soft)] text-[var(--lm-primary)]"
                              : "border-[var(--lm-border-strong)] bg-[var(--lm-surface)] text-[var(--lm-ink)]"
                        }`}
                      >
                        {w.article ? `${w.article} ` : ""}
                        {w.lemma}
                      </button>
                    );
                  })}
                </div>

                <div className="space-y-2">
                  {shuffledUzWords.map((w) => {
                    const done = matchedIds.includes(w.id);
                    return (
                      <button
                        key={w.id}
                        type="button"
                        disabled={done || !selectedDeId}
                        onClick={() => {
                          if (selectedDeId === w.id) {
                            const next = [...matchedIds, w.id];
                            setMatchedIds(next);
                            setSelectedDeId(null);
                            setFeedback(null);
                            if (next.length === words.length) {
                              setWordIdx(0);
                              setTypedAnswer("");
                              setTypingChecked(null);
                              setStage("typing");
                            }
                          } else {
                            setFeedback({
                              tone: "info",
                              text: "Mos kelmadi, boshqa juftni sinab ko‘ring.",
                            });
                          }
                        }}
                        className={`min-h-[48px] w-full rounded-[14px] border px-3 py-2 text-left text-sm font-semibold transition-all cursor-pointer touch-manipulation ${
                          done
                            ? "border-[var(--lm-success)] bg-[var(--lm-success-soft)] text-[var(--lm-success)] opacity-60"
                            : "border-[var(--lm-border-strong)] bg-[var(--lm-surface)] text-[var(--lm-ink-secondary)] hover:border-[var(--lm-primary)]"
                        }`}
                      >
                        {w.translationUz}
                      </button>
                    );
                  })}
                </div>
              </div>

              {feedback && <Toast tone={feedback.tone} title={feedback.text} />}
            </LummeoCard>
          )}

          {/* STAGE 4: SMART TYPING PRACTICE */}
          {stage === "typing" && (
            <LummeoCard padding="lg" className="space-y-4">
              <div className="flex items-center justify-between">
                <Badge tone="indigo">
                  Yozish · {wordIdx + 1} / {Math.min(3, words.length)}
                </Badge>
                <span className="text-xs text-[var(--lm-ink-muted)]">
                  Nemischa yozing
                </span>
              </div>

              <div className="rounded-[16px] bg-[var(--lm-surface-muted)] p-4 text-center">
                <p className="text-xs font-bold uppercase tracking-wider text-[var(--lm-ink-muted)]">
                  O‘zbekcha ma’nosi
                </p>
                <h2 className="mt-1 font-display text-2xl font-bold text-[var(--lm-ink)]">
                  {currentWord.translationUz}
                </h2>
                {currentWord.article && (
                  <p className="mt-1 text-xs text-[var(--lm-ink-muted)]">
                    Artikl bilan yoki artiklsiz yozishingiz mumkin
                  </p>
                )}
              </div>

              <Input
                ref={typingInputRef}
                label="Javobingiz"
                value={typedAnswer}
                disabled={Boolean(typingChecked)}
                onFocus={() => {
                  window.setTimeout(() => {
                    typingActionRef.current?.scrollIntoView({
                      behavior: "smooth",
                      block: "nearest",
                    });
                  }, 180);
                }}
                onChange={(e) => setTypedAnswer(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !typingChecked && typedAnswer.trim()) {
                    const res = evaluateGermanTyping(
                      typedAnswer,
                      currentWord.lemma,
                      {
                        article: currentWord.article,
                        isNoun: Boolean(currentWord.article),
                      },
                    );
                    setTypingChecked(res);
                  }
                }}
                placeholder="Nemischa javobni yozing..."
              />

              {/* Context-aware special German letters (hidden if answer has no ä/ö/ü/ß) */}
              <GermanKeyboardBar
                expectedAnswer={
                  currentWord.article
                    ? `${currentWord.article} ${currentWord.lemma}`
                    : currentWord.lemma
                }
                onInsert={insertTypingChar}
              />

              <div ref={typingActionRef}>
                {!typingChecked ? (
                  <LummeoButton
                    size="lg"
                    fullWidth
                    disabled={!typedAnswer.trim()}
                    onClick={() => {
                      const res = evaluateGermanTyping(
                        typedAnswer,
                        currentWord.lemma,
                        {
                          article: currentWord.article,
                          isNoun: Boolean(currentWord.article),
                        },
                      );
                      setTypingChecked(res);
                    }}
                  >
                    Tekshirish
                  </LummeoButton>
                ) : (
                  <div className="space-y-3">
                    <Toast
                      tone={typingChecked.accepted ? "success" : "error"}
                      title={
                        typingChecked.accepted
                          ? "Ajoyib! To‘g‘ri yozdingiz."
                          : `To‘g‘ri javob: ${typingChecked.expectedDisplay}`
                      }
                      description={typingChecked.warningsUz.join(" · ") || undefined}
                    />
                    <LummeoButton
                      size="lg"
                      fullWidth
                      onClick={() => {
                        setTypingChecked(null);
                        setTypedAnswer("");
                        if (wordIdx + 1 < Math.min(3, words.length)) {
                          setWordIdx((i) => i + 1);
                        } else {
                          finishActiveLesson();
                        }
                      }}
                    >
                      {wordIdx + 1 < Math.min(3, words.length)
                        ? "Keyingi so‘z"
                        : "Darsni yakunlash"}
                    </LummeoButton>
                  </div>
                )}
              </div>
            </LummeoCard>
          )}

          {/* STAGE 5: LESSON COMPLETE */}
          {stage === "done" && (
            <LummeoCard
              padding="lg"
              className="flex flex-col items-center space-y-4 text-center"
            >
              <LumiMascot pose="trophy" size={112} />
              <Badge tone="success">Dars yakunlandi</Badge>
              <h2 className="font-display text-2xl font-bold text-[var(--lm-ink)]">
                Barakalla! +25 XP oldingiz
              </h2>
              <p className="max-w-sm text-sm text-[var(--lm-ink-secondary)]">
                “{lesson.titleUz}” darsidagi 5 ta yangi so‘z muvaffaqiyatli
                mustahkamlandi.
              </p>
              <div className="flex w-full flex-col gap-2 sm:flex-row">
                <LummeoButton
                  size="lg"
                  fullWidth
                  onClick={() => setActiveLesson(null)}
                >
                  A0 yo‘liga qaytish
                </LummeoButton>
              </div>
            </LummeoCard>
          )}
        </div>
      </Shell>
    );
  }

  // --------------------------------------------------------------------------
  // MAIN A0 LEARNING PATH VIEW
  // --------------------------------------------------------------------------
  return (
    <Shell>
      <div className="mx-auto max-w-3xl space-y-5 pb-28">
        {/* Compact Header */}
        <div className="space-y-1">
          <Badge tone="amber">A0 · 0 dan boshlash</Badge>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[var(--lm-ink)] sm:text-3xl">
            Nemis tilini noldan boshlaymiz
          </h1>
          <p className="text-sm text-[var(--lm-ink-secondary)]">
            {A0_SECTIONS.length} bo‘lim · {TOTAL_LESSONS} ta qisqa dars ·
            taymersiz va o‘zbekcha tushuntirish bilan
          </p>
        </div>

        {/* HERO / PROGRESS CARD (Mascot + Gradient Progress + Daily Goal + XP + Next Lesson) */}
        <LummeoCard padding="md" className="space-y-4">
          <div className="flex items-start gap-3.5">
            <LumiMascot
              pose={a1Unlocked ? "trophy" : "wave"}
              size={64}
              className="shrink-0"
            />
            <div className="min-w-0 flex-1 space-y-1">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-display text-base font-bold text-[var(--lm-ink)]">
                  {a1Unlocked
                    ? "A1 yo‘li ochildi! Zo‘r natija"
                    : "A0 yo‘lingiz"}
                </h2>
                <span className="font-mono text-xs font-extrabold text-[var(--lm-primary)]">
                  {progressPct}%
                </span>
              </div>
              <p className="text-xs text-[var(--lm-ink-muted)]">
                {completedCount} / {TOTAL_LESSONS} dars yakunlandi
              </p>

              {/* Daily Goal & XP chips */}
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--lm-primary-soft)] px-2.5 py-1 text-[11px] font-bold text-[var(--lm-primary)]">
                  <LummeoIcon name="target" className="size-3.5" />
                  Bugun: {Math.min(progress.todayLessons, dailyGoal)}/{dailyGoal} dars
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-[var(--lm-amber-soft)] px-2.5 py-1 text-[11px] font-bold text-[#B45309] dark:text-[#FCD34D]">
                  <LummeoIcon name="bolt" className="size-3.5" />
                  {progress.xp} XP
                </span>
              </div>
            </div>
          </div>

          {/* Animated Gradient Progress Bar */}
          <div className="h-3 w-full overflow-hidden rounded-full bg-[var(--lm-surface-muted)]">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#4F46E5] via-[#6366F1] to-[#22A06B] transition-all duration-500"
              style={{ width: `${Math.max(progressPct, completedCount > 0 ? 4 : 0)}%` }}
            />
          </div>

          {/* Next Lesson Quick Action */}
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-[16px] border border-[var(--lm-border)] bg-[var(--lm-surface-muted)] px-3.5 py-2.5">
            <div className="min-w-0">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--lm-ink-muted)]">
                Keyingi dars
              </p>
              <p className="truncate text-sm font-bold text-[var(--lm-ink)]">
                {nextLessonTarget.section.order}.{nextLessonTarget.lesson.number}{" "}
                {nextLessonTarget.lesson.titleUz}
              </p>
            </div>
            <div className="flex items-center gap-2">
              {a1Unlocked && (
                <Link href="/roadmap">
                  <LummeoButton size="sm" variant="amber">
                    A1 ga o‘tish
                  </LummeoButton>
                </Link>
              )}
              <LummeoButton
                size="sm"
                variant="primary"
                onClick={() =>
                  openLesson(nextLessonTarget.section, nextLessonTarget.lesson)
                }
              >
                <LummeoIcon name="play" className="size-3.5" />
                Boshlash
              </LummeoButton>
            </div>
          </div>
        </LummeoCard>

        {/* COMPACT COLLAPSIBLE ALPHABET ACCORDION */}
        <LummeoCard padding="none" className="overflow-hidden">
          <button
            type="button"
            aria-expanded={alphabetOpen}
            onClick={() => setAlphabetOpen((o) => !o)}
            className="flex min-h-[60px] w-full items-center justify-between gap-3 px-4 py-3.5 text-left hover:bg-[var(--lm-surface-muted)]/60 transition-colors cursor-pointer touch-manipulation"
          >
            <div className="flex items-center gap-3 min-w-0">
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[var(--lm-amber-soft)] text-[#B45309] dark:text-[#FCD34D]">
                <LummeoIcon name="volume" className="size-5" />
              </span>
              <div className="min-w-0">
                <p className="font-display text-sm font-bold text-[var(--lm-ink)]">
                  Nemis alifbosi va maxsus harflar
                </p>
                <p
                  style={LATIN_EXT_FONT}
                  className="text-xs text-[var(--lm-ink-muted)]"
                >
                  A–Z + ä, ö, ü, {"\u00DF"} · audio va “Tovushni top”
                </p>
              </div>
            </div>
            <LummeoIcon
              name={alphabetOpen ? "chevronUp" : "chevronDown"}
              className="size-5 shrink-0 text-[var(--lm-ink-muted)]"
            />
          </button>

          {alphabetOpen && (
            <div className="space-y-4 border-t border-[var(--lm-border)] p-4">
              {/* 5-column mobile-friendly alphabet grid */}
              <div className="grid grid-cols-5 gap-2 sm:grid-cols-6">
                {A0_ALPHABET.map((item) => {
                  const active = selectedLetter.letter === item.letter;
                  return (
                    <button
                      key={item.letter}
                      type="button"
                      style={LATIN_EXT_FONT}
                      onClick={() => {
                        setSelectedLetter(item);
                        playGermanAudio(item.exampleDe, "slow");
                      }}
                      className={`flex min-h-[46px] items-center justify-center rounded-[12px] border border-b-2 text-sm font-bold transition-transform active:translate-y-[1px] cursor-pointer touch-manipulation ${
                        active
                          ? "border-[var(--lm-primary)] bg-[var(--lm-primary)] text-white"
                          : item.special
                            ? "border-[#F59E0B] bg-[#FFFBEB] text-[#B45309] dark:bg-[#3F2D16] dark:text-[#FCD34D]"
                            : "border-[var(--lm-border-strong)] bg-[var(--lm-surface)] text-[var(--lm-ink)]"
                      }`}
                    >
                      {item.letter}
                    </button>
                  );
                })}
              </div>

              {/* Compact Selected Letter Info Card */}
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-[16px] border border-[var(--lm-border)] bg-[var(--lm-surface-muted)] p-3.5">
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <span
                    style={LATIN_EXT_FONT}
                    className="grid size-12 shrink-0 place-items-center rounded-2xl bg-[var(--lm-primary)] text-lg font-extrabold text-white"
                  >
                    {selectedLetter.letter}
                  </span>
                  <div className="min-w-0 space-y-0.5">
                    <p className="text-sm font-bold text-[var(--lm-ink)]">
                      O‘qilishi:{" "}
                      <span className="text-[var(--lm-primary)]">
                        {selectedLetter.uzbekSound}
                      </span>
                    </p>
                    <p className="text-xs text-[var(--lm-ink-secondary)]">
                      {selectedLetter.mouthTipUz}
                    </p>
                    <p className="text-xs font-semibold text-[var(--lm-ink)]">
                      {selectedLetter.exampleDe} — {selectedLetter.exampleUz}
                    </p>
                  </div>
                </div>
                <LummeoButton
                  size="sm"
                  variant="secondary"
                  onClick={() => playGermanAudio(selectedLetter.exampleDe, "slow")}
                >
                  <LummeoIcon name="volume" className="size-4" />
                  Eshitish
                </LummeoButton>
              </div>

              {/* Compact "Tovushni top" Mini Quiz */}
              <div className="space-y-2.5 rounded-[16px] border border-[var(--lm-border)] bg-[var(--lm-surface)] p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--lm-ink)]">
                    <LummeoIcon
                      name="headphones"
                      className="size-4 text-[var(--lm-primary)]"
                    />
                    Mini mashq: “Tovushni top” ({soundQuizIdx + 1}/
                    {SOUND_QUIZ_ITEMS.length})
                  </span>
                  <LummeoButton
                    size="sm"
                    variant="amber"
                    onClick={() =>
                      playGermanAudio(
                        SOUND_QUIZ_ITEMS[soundQuizIdx].audioWord,
                        "slow",
                      )
                    }
                  >
                    <LummeoIcon name="volume" className="size-3.5" />
                    Eshitish
                  </LummeoButton>
                </div>
                <div className="grid grid-cols-4 gap-2">
                  {SOUND_QUIZ_ITEMS[soundQuizIdx].options.map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      style={LATIN_EXT_FONT}
                      onClick={() => {
                        const expected = SOUND_QUIZ_ITEMS[soundQuizIdx].answer;
                        if (opt === expected) {
                          setSoundQuizMsg("Barakalla! To‘g‘ri topdingiz.");
                          setSoundQuizIdx(
                            (i) => (i + 1) % SOUND_QUIZ_ITEMS.length,
                          );
                        } else {
                          setSoundQuizMsg(
                            `Yana bir bor eshiting — bu so‘zda “${expected}” tovushi bor.`,
                          );
                        }
                      }}
                      className="min-h-[44px] rounded-xl border border-[var(--lm-border-strong)] bg-[var(--lm-surface-muted)] text-base font-bold text-[var(--lm-ink)] hover:border-[var(--lm-primary)] hover:bg-[var(--lm-primary-soft)] cursor-pointer touch-manipulation"
                    >
                      {opt}
                    </button>
                  ))}
                </div>
                {soundQuizMsg && <Toast tone="info" title={soundQuizMsg} />}
              </div>
            </div>
          )}
        </LummeoCard>

        {/* VERTICAL DUOLINGO-STYLE LEARNING PATH (15 SECTIONS) */}
        <section aria-label="A0 darslar yo‘li" className="space-y-3">
          <div className="flex items-center justify-between px-1">
            <h2 className="font-display text-base font-bold text-[var(--lm-ink)]">
              Darslar yo‘li ({A0_SECTIONS.length} bo‘lim)
            </h2>
            <span className="text-xs font-semibold text-[var(--lm-ink-muted)]">
              Har bo‘limda 5 dars
            </span>
          </div>

          <div className="relative space-y-3">
            {A0_SECTIONS.map((sec, idx) => {
              const secDoneCount = sec.lessons.filter((l) =>
                completedSet.has(l.id),
              ).length;
              const isCompleted = secDoneCount === sec.lessons.length;

              // First 2 sections unlocked by default so beginners can explore; rest unlock sequentially
              const prevSec = idx > 0 ? A0_SECTIONS[idx - 1] : null;
              const prevDoneCount = prevSec
                ? prevSec.lessons.filter((l) => completedSet.has(l.id)).length
                : 0;
              const isUnlocked =
                idx <= 1 || prevDoneCount >= 1 || secDoneCount > 0;
              const isCurrent =
                isUnlocked &&
                !isCompleted &&
                nextLessonTarget.section.id === sec.id;
              const isExpanded = expandedSectionId === sec.id;

              return (
                <div key={sec.id} className="relative flex gap-3.5">
                  {/* Vertical Connector Rail + Status Node */}
                  <div className="flex flex-col items-center">
                    <button
                      type="button"
                      aria-label={`${sec.order}-bo‘lim: ${sec.titleUz}`}
                      onClick={() =>
                        isUnlocked &&
                        setExpandedSectionId(isExpanded ? "" : sec.id)
                      }
                      className={`relative z-10 grid size-12 shrink-0 place-items-center rounded-full border-b-4 transition-transform active:scale-95 ${
                        isCompleted
                          ? "border-[#15803D] bg-[#22A06B] text-white cursor-pointer"
                          : isCurrent
                            ? "border-[#3730A3] bg-[#4F46E5] text-white shadow-[0_0_0_6px_rgba(79,70,229,0.18)] cursor-pointer"
                            : isUnlocked
                              ? "border-[var(--lm-primary-edge)] bg-[var(--lm-primary-soft)] text-[var(--lm-primary)] cursor-pointer"
                              : "border-[var(--lm-border-strong)] bg-[var(--lm-surface-muted)] text-[var(--lm-ink-muted)] cursor-not-allowed"
                      }`}
                    >
                      {isCurrent && (
                        <span
                          aria-hidden="true"
                          className="absolute inset-0 rounded-full border-2 border-[#4F46E5] animate-ping opacity-30"
                        />
                      )}
                      <LummeoIcon
                        name={
                          isCompleted
                            ? "check"
                            : isUnlocked
                              ? isCurrent
                                ? "play"
                                : sec.icon
                              : "lock"
                        }
                        className="size-5"
                      />
                    </button>

                    {idx < A0_SECTIONS.length - 1 && (
                      <div
                        aria-hidden="true"
                        className={`my-1 w-0.5 flex-1 min-h-[18px] rounded-full ${
                          isCompleted
                            ? "bg-[#22A06B]"
                            : "bg-[var(--lm-border-strong)]"
                        }`}
                      />
                    )}
                  </div>

                  {/* Section Card + Expandable 5 Lessons */}
                  <div className="min-w-0 flex-1 pb-1">
                    <LummeoCard
                      padding="none"
                      className={`overflow-hidden transition-colors ${
                        isCurrent
                          ? "border-[var(--lm-primary)]/60"
                          : !isUnlocked
                            ? "opacity-75"
                            : ""
                      }`}
                    >
                      <button
                        type="button"
                        disabled={!isUnlocked}
                        aria-expanded={isExpanded}
                        onClick={() =>
                          setExpandedSectionId(isExpanded ? "" : sec.id)
                        }
                        className="flex w-full items-center justify-between gap-2 p-3.5 text-left cursor-pointer disabled:cursor-not-allowed touch-manipulation"
                      >
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="font-mono text-[11px] font-bold text-[var(--lm-primary)]">
                              {sec.order}-bo‘lim
                            </span>
                            <span className="text-[11px] text-[var(--lm-ink-muted)]">
                              · {sec.lessons.length} dars · ~{sec.estimatedMinutes} daq
                            </span>
                          </div>
                          <h3 className="mt-0.5 font-display text-sm font-bold text-[var(--lm-ink)] sm:text-base">
                            {sec.titleUz}
                          </h3>
                          <p className="mt-0.5 truncate text-xs text-[var(--lm-ink-secondary)]">
                            {sec.subtitleUz}
                          </p>
                        </div>

                        <div className="flex shrink-0 items-center gap-2">
                          <Badge
                            tone={
                              isCompleted
                                ? "success"
                                : isCurrent
                                  ? "indigo"
                                  : "neutral"
                            }
                          >
                            {secDoneCount}/{sec.lessons.length}
                          </Badge>
                          {isUnlocked && (
                            <LummeoIcon
                              name={isExpanded ? "chevronUp" : "chevronDown"}
                              className="size-4 text-[var(--lm-ink-muted)]"
                            />
                          )}
                        </div>
                      </button>

                      {/* 5 Lessons List inside expanded section */}
                      {isUnlocked && isExpanded && (
                        <div className="space-y-2 border-t border-[var(--lm-border)] bg-[var(--lm-surface-muted)]/50 p-3">
                          {sec.lessons.map((lesson) => {
                            const done = completedSet.has(lesson.id);
                            return (
                              <button
                                key={lesson.id}
                                type="button"
                                onClick={() => openLesson(sec, lesson)}
                                className="flex min-h-[56px] w-full items-center justify-between gap-3 rounded-[14px] border border-[var(--lm-border)] bg-[var(--lm-surface)] px-3.5 py-2.5 text-left hover:border-[var(--lm-primary)] transition-colors cursor-pointer touch-manipulation"
                              >
                                <div className="flex items-center gap-2.5 min-w-0">
                                  <span
                                    className={`grid size-8 shrink-0 place-items-center rounded-xl text-xs font-extrabold ${
                                      done
                                        ? "bg-[var(--lm-success-soft)] text-[var(--lm-success)]"
                                        : "bg-[var(--lm-primary-soft)] text-[var(--lm-primary)]"
                                    }`}
                                  >
                                    {done ? (
                                      <LummeoIcon name="check" className="size-4" />
                                    ) : (
                                      lesson.number
                                    )}
                                  </span>
                                  <div className="min-w-0">
                                    <p className="truncate text-sm font-bold text-[var(--lm-ink)]">
                                      {lesson.titleUz}
                                    </p>
                                    <p className="text-[11px] text-[var(--lm-ink-muted)]">
                                      {lesson.words.length} so‘z · ~{lesson.estimatedMinutes} daq
                                    </p>
                                  </div>
                                </div>
                                <span className="shrink-0 text-xs font-bold text-[var(--lm-primary)]">
                                  {done ? "Qayta" : "Boshlash"}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </LummeoCard>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </Shell>
  );
}
