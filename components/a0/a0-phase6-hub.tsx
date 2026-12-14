"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { Shell } from "@/components/learning/shell";
import a0CurriculumRaw from "@/data/a0_curriculum.json";
import { A0_UNITS } from "@/lib/a0/curriculum";
import { A0_SECTION_GRAMMAR_GUIDE } from "@/lib/a0/pedagogy-studio-data";
import { saveLessonCompletionLocal } from "@/lib/roadmap/progress-store";
import { recordLearningActivity } from "@/lib/retention/streak-xp-srs";
import {
  createAttemptId,
  trackAnalyticsFailure,
  trackLummeoEvent,
} from "@/lib/analytics/lummeo-analytics";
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
  ProgressRing,
  Toast,
  type LummeoIconName,
} from "@/components/lummeo";
import { GermanKeyboardBar } from "@/components/search/german-keyboard-bar";
import { playGermanAudio } from "@/components/search/word-detail-sheet";
import { A0AlphabetStudio } from "@/components/a0/a0-alphabet-studio";
import { A0GreetingsStudio } from "@/components/a0/a0-greetings-studio";
import { A0GrammarStudio } from "@/components/a0/a0-grammar-studio";
import { A0SyllabusStudio } from "@/components/a0/a0-syllabus-studio";

interface A0Word {
  id: string;
  lemma: string;
  article: "der" | "die" | "das" | null;
  isPlural?: boolean;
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

function saveA0Progress(store: A0ProgressStore): boolean {
  if (typeof window === "undefined") return false;
  try {
    window.localStorage.setItem(A0_PROGRESS_KEY, JSON.stringify(store));
    return true;
  } catch {
    return false;
  }
}

function shuffleDeterministic<T>(items: T[], seed: string): T[] {
  const arr = [...items];
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }
  for (let i = arr.length - 1; i > 0; i--) {
    hash = (hash * 1664525 + 1013904223) >>> 0;
    const j = hash % (i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function findNextLesson(completedSet: Set<string>): {
  section: A0Section;
  lesson: A0Lesson;
} {
  for (const sec of A0_SECTIONS) {
    for (const ls of sec.lessons) {
      if (!completedSet.has(ls.id)) {
        return { section: sec, lesson: ls };
      }
    }
  }
  return { section: A0_SECTIONS[0], lesson: A0_SECTIONS[0].lessons[0] };
}

function findLessonAfter(
  sectionId: string,
  lessonId: string,
): { section: A0Section; lesson: A0Lesson } | null {
  const sIdx = A0_SECTIONS.findIndex((s) => s.id === sectionId);
  if (sIdx < 0) return null;
  const sec = A0_SECTIONS[sIdx];
  const lIdx = sec.lessons.findIndex((l) => l.id === lessonId);
  if (lIdx >= 0 && lIdx + 1 < sec.lessons.length) {
    return { section: sec, lesson: sec.lessons[lIdx + 1] };
  }
  if (sIdx + 1 < A0_SECTIONS.length) {
    const nextSec = A0_SECTIONS[sIdx + 1];
    return { section: nextSec, lesson: nextSec.lessons[0] };
  }
  return null;
}

const LATIN_EXT_FONT: React.CSSProperties = {
  fontFamily:
    '-apple-system, BlinkMacSystemFont, "Segoe UI", "Inter", "Helvetica Neue", Arial, sans-serif',
};

const LESSON_STEPS: { id: LessonStage; num: number; label: string }[] = [
  { id: "cards", num: 1, label: "So‘zlar" },
  { id: "rule", num: 2, label: "Qoida" },
  { id: "quiz", num: 3, label: "Tanlash" },
  { id: "match", num: 4, label: "Juftlash" },
  { id: "typing", num: 5, label: "Yozish" },
];

const ARTICLE_META: Record<
  "der" | "die" | "das",
  { badge: string; idleCls: string; activeCls: string }
> = {
  der: {
    badge: "der ■",
    idleCls:
      "border-[var(--lm-der)]/45 bg-[var(--lm-der-bg)] text-[var(--lm-der-text)]",
    activeCls: "border-[var(--lm-der-edge)] bg-[var(--lm-der)] text-white",
  },
  die: {
    badge: "die ▲",
    idleCls:
      "border-[var(--lm-die)]/45 bg-[var(--lm-die-bg)] text-[var(--lm-die-text)]",
    activeCls: "border-[var(--lm-die-edge)] bg-[var(--lm-die)] text-white",
  },
  das: {
    badge: "das ●",
    idleCls:
      "border-[var(--lm-das)]/45 bg-[var(--lm-das-bg)] text-[var(--lm-das-text)]",
    activeCls: "border-[var(--lm-das-edge)] bg-[var(--lm-das)] text-white",
  },
};

type HubTab = "syllabus" | "lessons" | "alphabet" | "greetings" | "grammar";
type LessonStage = "cards" | "rule" | "quiz" | "match" | "typing" | "done";
type TypingInputMode = "tiles" | "keyboard";

export function A0Phase6Hub() {
  const [hubTab, setHubTab] = useState<HubTab>("syllabus");
  const [deepUnitsOpen, setDeepUnitsOpen] = useState(false);

  const [progress, setProgress] = useState<A0ProgressStore>(() => ({
    completedLessonIds: [],
    todayDate: getTodayKey(),
    todayLessons: 0,
    xp: 0,
  }));

  const [expandedSectionId, setExpandedSectionId] = useState<string>(
    A0_SECTIONS[0]?.id ?? "",
  );

  // Active Lesson Runner State
  const [activeLesson, setActiveLesson] = useState<{
    section: A0Section;
    lesson: A0Lesson;
  } | null>(null);
  const [stage, setStage] = useState<LessonStage>("cards");
  const [wordIdx, setWordIdx] = useState(0);

  // Stage 2: Grammar Rule quick-check
  const [rulePickedIdx, setRulePickedIdx] = useState<number | null>(null);

  // Stage 3: Multiple Choice Quiz State
  const [quizCorrectId, setQuizCorrectId] = useState<string | null>(null);
  const [quizWrongIds, setQuizWrongIds] = useState<string[]>([]);
  const [quizShowHint, setQuizShowHint] = useState(false);

  // Stage 4: Matching State
  const [selectedDeId, setSelectedDeId] = useState<string | null>(null);
  const [selectedUzId, setSelectedUzId] = useState<string | null>(null);
  const [mismatchPair, setMismatchPair] = useState<{
    deId: string;
    uzId: string;
  } | null>(null);
  const [matchedIds, setMatchedIds] = useState<string[]>([]);
  const mismatchTimerRef = useRef<number | null>(null);

  // Stage 5: Typing State
  const [typingMode, setTypingMode] = useState<TypingInputMode>("tiles");
  const [pickedTileIndices, setPickedTileIndices] = useState<number[]>([]);
  const [selectedArticle, setSelectedArticle] = useState<
    "der" | "die" | "das" | null
  >(null);
  const [typedAnswer, setTypedAnswer] = useState("");
  const [typingShowHint, setTypingShowHint] = useState(false);
  const [typingChecked, setTypingChecked] = useState<ReturnType<
    typeof evaluateGermanTyping
  > | null>(null);
  const [lessonEarnedXp, setLessonEarnedXp] = useState(25);
  const typingInputRef = useRef<HTMLInputElement>(null);
  const typingActionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    queueMicrotask(() => {
      const loaded = loadA0Progress();
      setProgress(loaded);
      const nextTarget = findNextLesson(new Set(loaded.completedLessonIds));
      setExpandedSectionId(nextTarget.section.id);
    });
    return () => {
      if (mismatchTimerRef.current) {
        window.clearTimeout(mismatchTimerRef.current);
      }
    };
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

  const nextLessonTarget = useMemo(
    () => findNextLesson(completedSet),
    [completedSet],
  );

  function resetExerciseStates() {
    setRulePickedIdx(null);
    setQuizCorrectId(null);
    setQuizWrongIds([]);
    setQuizShowHint(false);
    setSelectedDeId(null);
    setSelectedUzId(null);
    setMismatchPair(null);
    setMatchedIds([]);
    setPickedTileIndices([]);
    setSelectedArticle(null);
    setTypedAnswer("");
    setTypingShowHint(false);
    setTypingChecked(null);
  }

  const activeAttemptIdRef = useRef<string>("");

  function openLesson(section: A0Section, lesson: A0Lesson) {
    const attemptId = createAttemptId("a0");
    activeAttemptIdRef.current = attemptId;
    setActiveLesson({ section, lesson });
    setStage("cards");
    setWordIdx(0);
    resetExerciseStates();
    trackLummeoEvent(
      {
        name: "lesson_started",
        props: {
          lesson_id: lesson.id,
          level: "A0",
          unit_id: section.id,
          attempt_id: attemptId,
        },
      },
      { idempotencyKey: `lesson_start:${lesson.id}:${attemptId}` },
    );
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function finishActiveLesson() {
    if (!activeLesson) return;
    const { lesson, section } = activeLesson;
    const attemptId = activeAttemptIdRef.current || createAttemptId("a0");
    const alreadyDone = completedSet.has(lesson.id);
    const earned = alreadyDone ? 10 : 25;
    setLessonEarnedXp(earned);

    const nextCompleted = alreadyDone
      ? progress.completedLessonIds
      : [...progress.completedLessonIds, lesson.id];

    const updated: A0ProgressStore = {
      completedLessonIds: nextCompleted,
      todayDate: getTodayKey(),
      todayLessons: progress.todayLessons + 1,
      xp: progress.xp + earned,
    };
    setProgress(updated);
    const a0Saved = saveA0Progress(updated);
    const retention = recordLearningActivity({ xpEarned: earned });

    let roadmapSavedOk = true;
    if (progress.completedLessonIds.length === 0 && nextCompleted.length >= 1) {
      roadmapSavedOk = saveLessonCompletionLocal("a0-u1-l1", 100, 3, 25).savedOk;
    }
    if (progress.completedLessonIds.length < 5 && nextCompleted.length >= 5) {
      const s2 = saveLessonCompletionLocal("a0-u1-l2", 100, 3, 35);
      const scp = saveLessonCompletionLocal("a0-u1-cp", 100, 3, 40);
      roadmapSavedOk = roadmapSavedOk && s2.savedOk && scp.savedOk;
    }

    if (a0Saved && roadmapSavedOk) {
      trackLummeoEvent(
        {
          name: "lesson_completed",
          props: {
            lesson_id: lesson.id,
            level: "A0",
            unit_id: section.id,
            attempt_id: attemptId,
            score: 100,
            stars: 3,
            offline: typeof navigator !== "undefined" ? !navigator.onLine : false,
          },
        },
        { idempotencyKey: `lesson_completed:${lesson.id}:${attemptId}` },
      );
      trackLummeoEvent(
        {
          name: "streak_continued",
          props: {
            streak_days: retention.streak,
            freeze_used: retention.lastFreezeUsedOn === retention.todayDate,
          },
        },
        { idempotencyKey: `streak:${retention.todayDate}:${retention.streak}` },
      );
    } else {
      trackAnalyticsFailure("lesson", "lesson_save_failed", {
        level: "A0",
        lesson_id: lesson.id,
      });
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

  const shuffledUzWords = useMemo(() => {
    if (!activeLesson) return [];
    const words = activeLesson.lesson.words;
    let shuffled = shuffleDeterministic(
      words,
      `${activeLesson.lesson.id}-match`,
    );
    if (words.length > 1 && shuffled.every((w, i) => w.id === words[i]?.id)) {
      shuffled = [...shuffled.slice(1), shuffled[0]];
    }
    return shuffled;
  }, [activeLesson]);

  const quizOptions = useMemo(() => {
    if (!activeLesson) return [];
    const words = activeLesson.lesson.words;
    const target = words[wordIdx];
    if (!target) return [];
    const distractors = shuffleDeterministic(
      words.filter((w) => w.id !== target.id),
      `${activeLesson.lesson.id}-${target.id}-dist`,
    ).slice(0, 3);
    return shuffleDeterministic(
      [target, ...distractors],
      `${activeLesson.lesson.id}-${target.id}-opts`,
    );
  }, [activeLesson, wordIdx]);

  const typingLetters = useMemo(() => {
    if (!activeLesson) return [];
    const target = activeLesson.lesson.words[wordIdx];
    if (!target) return [];
    const chars = Array.from(target.lemma);
    let shuffled = shuffleDeterministic(
      chars,
      `${activeLesson.lesson.id}-${target.id}-tiles`,
    );
    if (chars.length > 2 && shuffled.join("") === chars.join("")) {
      shuffled = [...shuffled.slice(1), shuffled[0]];
    }
    return shuffled;
  }, [activeLesson, wordIdx]);

  // --------------------------------------------------------------------------
  // ACTIVE LESSON RUNNER VIEW (5 PEDAGOGICAL STAGES)
  // --------------------------------------------------------------------------
  if (activeLesson) {
    const { section, lesson } = activeLesson;
    const words = lesson.words;
    const currentWord = words[wordIdx] ?? words[0];
    const typingTotal = words.length;
    const nextAfterLesson = findLessonAfter(section.id, lesson.id);
    const sectionRule =
      A0_SECTION_GRAMMAR_GUIDE[section.id] ??
      A0_SECTION_GRAMMAR_GUIDE["a0-s01-alifbo"];

    const stageStepIndex =
      stage === "cards"
        ? 1
        : stage === "rule"
          ? 2
          : stage === "quiz"
            ? 3
            : stage === "match"
              ? 4
              : 5;

    const lessonProgressPct =
      stage === "done"
        ? 100
        : stage === "rule"
          ? 28
          : stage === "match"
            ? Math.round(
                60 + (matchedIds.length / Math.max(1, words.length)) * 20,
              )
            : stage === "typing"
              ? Math.round(80 + (wordIdx / Math.max(1, typingTotal)) * 20)
              : stage === "cards"
                ? Math.round(((wordIdx + 1) / Math.max(1, words.length)) * 20)
                : Math.round(
                    40 + ((wordIdx + 1) / Math.max(1, words.length)) * 20,
                  );

    function speakWord(w: A0Word, speed: "normal" | "slow" = "normal") {
      playGermanAudio(w.article ? `${w.article} ${w.lemma}` : w.lemma, speed);
    }

    function attemptMatchPair(deId: string, uzId: string) {
      if (mismatchTimerRef.current) {
        window.clearTimeout(mismatchTimerRef.current);
        mismatchTimerRef.current = null;
      }
      if (deId === uzId) {
        const next = [...matchedIds, deId];
        setMatchedIds(next);
        setSelectedDeId(null);
        setSelectedUzId(null);
        setMismatchPair(null);
      } else {
        setMismatchPair({ deId, uzId });
        setSelectedDeId(null);
        setSelectedUzId(null);
        mismatchTimerRef.current = window.setTimeout(() => {
          setMismatchPair(null);
        }, 700);
      }
    }

    const builtTileText = pickedTileIndices
      .map((i) => typingLetters[i])
      .join("");
    const composedTileAnswer = selectedArticle
      ? `${selectedArticle} ${builtTileText}`
      : builtTileText;
    const activeTypingAnswer =
      typingMode === "tiles" ? composedTileAnswer : typedAnswer;

    function runTypingCheck() {
      const candidate = activeTypingAnswer.trim();
      if (!candidate || typingChecked) return;
      const res = evaluateGermanTyping(candidate, currentWord.lemma, {
        article: currentWord.article,
        isNoun: Boolean(currentWord.article),
      });
      setTypingChecked(res);
      speakWord(currentWord, "normal");
    }

    function resetCurrentTypingWord() {
      setTypingChecked(null);
      setPickedTileIndices([]);
      setSelectedArticle(null);
      setTypedAnswer("");
      setTypingShowHint(false);
    }

    return (
      <Shell>
        <div className="mx-auto max-w-xl space-y-4 pb-28">
          {/* Top Bar */}
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setActiveLesson(null)}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl px-3 text-sm font-bold text-[var(--lm-ink-secondary)] hover:bg-[var(--lm-surface-muted)] hover:text-[var(--lm-ink)] cursor-pointer touch-manipulation"
            >
              <LummeoIcon name="arrowLeft" className="size-4" />
              <span>Chiqish</span>
            </button>
            <div className="min-w-0 text-right">
              <p className="truncate text-sm font-bold text-[var(--lm-ink)]">
                {lesson.titleUz}
              </p>
              <p className="text-xs font-medium text-[var(--lm-ink-muted)]">
                {section.order}-bo‘lim · Bosqich {stageStepIndex}/5
              </p>
            </div>
          </div>

          {/* 5-Step Stepper */}
          {stage !== "done" && (
            <div className="space-y-2">
              <div className="grid grid-cols-5 gap-1">
                {LESSON_STEPS.map((s) => {
                  const doneStep = stageStepIndex > s.num;
                  const activeStep = stageStepIndex === s.num;
                  return (
                    <div
                      key={s.id}
                      className={`flex items-center justify-center gap-1 rounded-xl border px-1.5 py-1.5 text-[11px] font-bold transition-colors ${
                        doneStep
                          ? "border-[var(--lm-success)]/40 bg-[var(--lm-success-soft)] text-[var(--lm-success)]"
                          : activeStep
                            ? "border-[var(--lm-primary)] bg-[var(--lm-primary-soft)] text-[var(--lm-primary)]"
                            : "border-[var(--lm-border)] bg-[var(--lm-surface)] text-[var(--lm-ink-muted)]"
                      }`}
                    >
                      <span>{doneStep ? "✓" : `${s.num}.`}</span>
                      <span className="truncate">{s.label}</span>
                    </div>
                  );
                })}
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-[var(--lm-surface-muted)]">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#4F46E5] via-[#6366F1] to-[#22A06B] transition-all duration-300"
                  style={{ width: `${lessonProgressPct}%` }}
                />
              </div>
            </div>
          )}

          {/* STAGE 1: WORD CARDS */}
          {stage === "cards" && (
            <LummeoCard padding="lg" className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Badge tone="indigo">
                  So‘z {wordIdx + 1} / {words.length}
                </Badge>
                <div className="flex items-center gap-1.5">
                  {words.map((w, idx) => (
                    <button
                      key={w.id}
                      type="button"
                      aria-label={`${idx + 1}-so‘z: ${w.lemma}`}
                      onClick={() => setWordIdx(idx)}
                      className={`grid size-9 min-h-[36px] min-w-[36px] place-items-center rounded-lg text-xs font-extrabold transition-colors cursor-pointer touch-manipulation ${
                        idx === wordIdx
                          ? "bg-[var(--lm-primary)] text-white"
                          : idx < wordIdx
                            ? "bg-[var(--lm-success-soft)] text-[var(--lm-success)]"
                            : "bg-[var(--lm-surface-muted)] text-[var(--lm-ink-muted)] hover:text-[var(--lm-ink)]"
                      }`}
                    >
                      {idx + 1}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-col items-center rounded-[18px] border border-[var(--lm-border)] bg-[var(--lm-surface-muted)]/45 px-4 py-5 text-center">
                {currentWord.article && (
                  <div className="flex flex-wrap items-center justify-center gap-1.5">
                    <ArticleChip article={currentWord.article} size="lg" />
                    {currentWord.isPlural && (
                      <Badge tone="neutral">Ko‘plik (Pl.)</Badge>
                    )}
                  </div>
                )}
                <button
                  type="button"
                  onClick={() => speakWord(currentWord, "normal")}
                  style={LATIN_EXT_FONT}
                  className="mt-2 inline-flex min-h-[44px] items-center gap-2 rounded-xl px-3 py-1 text-3xl font-extrabold tracking-tight text-[var(--lm-ink)] hover:bg-[var(--lm-primary-soft)] transition-colors cursor-pointer touch-manipulation"
                >
                  <span>{currentWord.lemma}</span>
                  <LummeoIcon
                    name="volume"
                    className="size-5 text-[var(--lm-primary)]"
                  />
                </button>
                <p className="mt-1 text-xl font-bold text-[var(--lm-primary)]">
                  {currentWord.translationUz}
                </p>

                <div className="mt-4 flex flex-wrap justify-center gap-2">
                  <LummeoButton
                    size="sm"
                    variant="secondary"
                    onClick={() => speakWord(currentWord, "normal")}
                  >
                    <LummeoIcon name="volume" className="size-4" />
                    Oddiy (1x)
                  </LummeoButton>
                  <LummeoButton
                    size="sm"
                    variant="amber"
                    onClick={() => speakWord(currentWord, "slow")}
                  >
                    <LummeoIcon name="slow" className="size-4" />
                    Sekin (0.75x)
                  </LummeoButton>
                </div>
              </div>

              <div className="rounded-[16px] border border-[var(--lm-amber)]/35 bg-[var(--lm-amber-soft)] p-3.5">
                <p className="inline-flex items-center gap-1.5 text-xs font-bold text-[#875007] dark:text-[#FCD34D]">
                  <LummeoIcon name="lightbulb" className="size-4" />
                  Talaffuz izohi
                </p>
                <p className="mt-1 text-sm leading-5 text-[var(--lm-ink)]">
                  {currentWord.pronunciationUz}
                </p>
              </div>

              <div className="flex items-start justify-between gap-3 rounded-[16px] border border-[var(--lm-border)] bg-[var(--lm-surface-muted)] p-3.5">
                <div className="min-w-0">
                  <p
                    style={LATIN_EXT_FONT}
                    className="text-sm font-bold text-[var(--lm-ink)]"
                  >
                    {currentWord.exampleDe}
                  </p>
                  <p className="mt-1 text-xs font-medium text-[var(--lm-ink-secondary)]">
                    {currentWord.exampleUz}
                  </p>
                </div>
                <button
                  type="button"
                  aria-label="Misol gapni eshitish"
                  onClick={() =>
                    playGermanAudio(currentWord.exampleDe, "normal")
                  }
                  className="grid size-11 min-h-[44px] min-w-[44px] shrink-0 place-items-center rounded-xl border border-[var(--lm-border-strong)] bg-[var(--lm-surface)] text-[var(--lm-primary)] hover:bg-[var(--lm-primary-soft)] cursor-pointer touch-manipulation"
                >
                  <LummeoIcon name="volume" className="size-4" />
                </button>
              </div>

              <div className="flex gap-2.5">
                {wordIdx > 0 && (
                  <LummeoButton
                    size="lg"
                    variant="secondary"
                    onClick={() => setWordIdx((i) => Math.max(0, i - 1))}
                  >
                    Oldingi
                  </LummeoButton>
                )}
                <LummeoButton
                  size="lg"
                  fullWidth
                  onClick={() => {
                    if (wordIdx + 1 < words.length) {
                      setWordIdx((i) => i + 1);
                    } else {
                      setWordIdx(0);
                      setRulePickedIdx(null);
                      setStage("rule");
                    }
                  }}
                >
                  {wordIdx + 1 < words.length
                    ? "Keyingi so‘z →"
                    : "2-bosqich: Bo‘lim qoidasi →"}
                </LummeoButton>
              </div>
            </LummeoCard>
          )}

          {/* STAGE 2: GRAMMAR & PHONETIC MICRO-RULE + CHECK */}
          {stage === "rule" && (
            <LummeoCard padding="lg" className="space-y-4">
              <div className="space-y-1">
                <Badge tone="amber">Bo‘lim qoidasi · Grammatika</Badge>
                <h2 className="font-display text-xl font-bold text-[var(--lm-ink)]">
                  {sectionRule.titleUz}
                </h2>
              </div>

              <p className="rounded-[16px] border border-[var(--lm-border)] bg-[var(--lm-surface-muted)] p-4 text-sm leading-relaxed text-[var(--lm-ink)]">
                {sectionRule.ruleUz}
              </p>

              <div
                style={LATIN_EXT_FONT}
                className="rounded-[14px] border border-[var(--lm-primary)]/30 bg-[var(--lm-primary-soft)] px-4 py-3 text-xs font-extrabold text-[var(--lm-primary)]"
              >
                Formula: {sectionRule.formulaUz}
              </div>

              <div className="rounded-[14px] border border-[#F59E0B]/40 bg-[var(--lm-amber-soft)] px-4 py-3 text-xs font-medium text-[var(--lm-ink)]">
                <strong className="text-[#875007] dark:text-[#FCD34D]">
                  Ehtiyot bo‘ling:{" "}
                </strong>
                {sectionRule.trapUz}
              </div>

              <div className="space-y-2.5 border-t border-[var(--lm-border)] pt-3">
                <p className="text-sm font-bold text-[var(--lm-ink)]">
                  Tezkor tekshiruv: {sectionRule.checkQuestionUz}
                </p>
                <div className="grid gap-2">
                  {sectionRule.checkOptions.map((opt, idx) => {
                    const solved = rulePickedIdx !== null;
                    const isRight = idx === sectionRule.checkCorrectIdx;
                    const isPicked = rulePickedIdx === idx;
                    return (
                      <AnswerOption
                        key={opt}
                        title={opt}
                        indexLabel={String.fromCharCode(65 + idx)}
                        state={
                          solved && isRight
                            ? "correct"
                            : solved && isPicked && !isRight
                              ? "wrong"
                              : isPicked
                                ? "selected"
                                : "default"
                        }
                        onClick={() => setRulePickedIdx(idx)}
                      />
                    );
                  })}
                </div>
                {rulePickedIdx !== null && (
                  <Toast
                    tone={
                      rulePickedIdx === sectionRule.checkCorrectIdx
                        ? "success"
                        : "warning"
                    }
                    title={
                      rulePickedIdx === sectionRule.checkCorrectIdx
                        ? "Ajoyib! Qoidani tushundingiz."
                        : "Qayta qarab ko‘ring!"
                    }
                    description={sectionRule.checkWhyUz}
                  />
                )}
              </div>

              <div className="flex gap-2.5">
                <LummeoButton
                  size="lg"
                  variant="secondary"
                  onClick={() => {
                    setWordIdx(0);
                    setStage("cards");
                  }}
                >
                  So‘zlar
                </LummeoButton>
                <LummeoButton
                  size="lg"
                  fullWidth
                  onClick={() => {
                    setWordIdx(0);
                    setQuizCorrectId(null);
                    setQuizWrongIds([]);
                    setQuizShowHint(false);
                    setStage("quiz");
                  }}
                >
                  3-bosqich: Tanlash mashqi →
                </LummeoButton>
              </div>
            </LummeoCard>
          )}

          {/* STAGE 3: LISTENING & MULTIPLE CHOICE */}
          {stage === "quiz" && (
            <LummeoCard padding="lg" className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Badge tone="indigo">
                  Tanlash · {wordIdx + 1} / {words.length}
                </Badge>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setQuizShowHint((v) => !v)}
                    aria-expanded={quizShowHint}
                    className="inline-flex min-h-[44px] items-center gap-1 rounded-xl border border-[var(--lm-border)] bg-[var(--lm-surface)] px-3 text-xs font-bold text-[var(--lm-ink-secondary)] hover:border-[var(--lm-primary)] cursor-pointer touch-manipulation"
                  >
                    <LummeoIcon
                      name="lightbulb"
                      className="size-4 text-[#F59E0B]"
                    />
                    Yordam
                  </button>
                  <LummeoButton
                    size="sm"
                    variant="secondary"
                    onClick={() => speakWord(currentWord, "slow")}
                  >
                    <LummeoIcon name="volume" className="size-4" />
                    Eshitish
                  </LummeoButton>
                </div>
              </div>

              <div className="rounded-[16px] bg-[var(--lm-surface-muted)]/60 py-4 px-3 text-center">
                {currentWord.article && (
                  <div className="mb-1.5 flex items-center justify-center gap-1.5">
                    <ArticleChip article={currentWord.article} size="sm" />
                    {currentWord.isPlural && (
                      <Badge tone="neutral">Pl.</Badge>
                    )}
                  </div>
                )}
                <h2
                  style={LATIN_EXT_FONT}
                  className="text-2xl font-extrabold text-[var(--lm-ink)]"
                >
                  {currentWord.lemma}
                </h2>
                <p className="mt-1 text-xs font-semibold text-[var(--lm-ink-muted)]">
                  To‘g‘ri o‘zbekcha tarjimani tanlang
                </p>
              </div>

              {quizShowHint && (
                <div className="rounded-[14px] border border-[var(--lm-amber)]/35 bg-[var(--lm-amber-soft)] px-3.5 py-2.5 text-xs font-medium text-[var(--lm-ink)]">
                  Talaffuz: {currentWord.pronunciationUz}
                </div>
              )}

              <div className="grid gap-2.5">
                {quizOptions.map((opt, oi) => {
                  const isSolved = quizCorrectId !== null;
                  const isCorrectOpt = quizCorrectId === opt.id;
                  const isWrongOpt = quizWrongIds.includes(opt.id);
                  const state = isCorrectOpt
                    ? "correct"
                    : isWrongOpt
                      ? "wrong"
                      : isSolved
                        ? "disabled"
                        : "default";

                  return (
                    <AnswerOption
                      key={opt.id}
                      state={state}
                      disabled={isSolved || isWrongOpt}
                      indexLabel={String.fromCharCode(65 + oi)}
                      title={opt.translationUz}
                      onClick={() => {
                        if (isSolved) return;
                        if (opt.id === currentWord.id) {
                          setQuizCorrectId(opt.id);
                          speakWord(currentWord, "normal");
                        } else {
                          setQuizWrongIds((prev) =>
                            prev.includes(opt.id) ? prev : [...prev, opt.id],
                          );
                        }
                      }}
                    />
                  );
                })}
              </div>

              {quizCorrectId ? (
                <div className="space-y-3 pt-1">
                  <Toast
                    tone="success"
                    title={`Barakalla! “${currentWord.lemma}” — “${currentWord.translationUz}”`}
                  />
                  <LummeoButton
                    size="lg"
                    fullWidth
                    onClick={() => {
                      setQuizCorrectId(null);
                      setQuizWrongIds([]);
                      setQuizShowHint(false);
                      if (wordIdx + 1 < words.length) {
                        setWordIdx((i) => i + 1);
                      } else {
                        setWordIdx(0);
                        setSelectedDeId(null);
                        setSelectedUzId(null);
                        setMismatchPair(null);
                        setMatchedIds([]);
                        setStage("match");
                      }
                    }}
                  >
                    {wordIdx + 1 < words.length
                      ? "Keyingi savol →"
                      : "4-bosqich: Juftlash →"}
                  </LummeoButton>
                </div>
              ) : quizWrongIds.length > 0 ? (
                <Toast
                  tone="warning"
                  title="Boshqa variantni tanlab ko‘ring"
                  description={`Talaffuz yordami: ${currentWord.pronunciationUz}`}
                />
              ) : null}
            </LummeoCard>
          )}

          {/* STAGE 4: MATCHING PAIRS */}
          {stage === "match" && (
            <LummeoCard padding="lg" className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Badge tone="indigo">
                  Juftlar: {matchedIds.length} / {words.length}
                </Badge>
                <span className="text-xs font-semibold text-[var(--lm-ink-muted)]">
                  Istalgan tomondan boshlang
                </span>
              </div>

              <p className="text-xs font-medium text-[var(--lm-ink-secondary)]">
                Chapdagi nemischa so‘z bilan o‘ngdagi o‘zbekcha ma’noni birin-ketin bosing.
              </p>

              {mismatchPair && (
                <Toast
                  tone="error"
                  title="Mos kelmadi — boshqa juftni sinab ko‘ring"
                />
              )}
              {matchedIds.length === words.length && (
                <Toast
                  tone="success"
                  title="Barcha juftlar to‘g‘ri topildi!"
                />
              )}

              <div className="grid grid-cols-2 gap-2.5">
                <div className="space-y-2">
                  {words.map((w) => {
                    const done = matchedIds.includes(w.id);
                    const active = selectedDeId === w.id;
                    const wrong = mismatchPair?.deId === w.id;
                    return (
                      <button
                        key={w.id}
                        type="button"
                        disabled={done}
                        onClick={() => {
                          speakWord(w, "normal");
                          if (selectedUzId) {
                            attemptMatchPair(w.id, selectedUzId);
                          } else {
                            setMismatchPair(null);
                            setSelectedDeId((prev) =>
                              prev === w.id ? null : w.id,
                            );
                          }
                        }}
                        style={LATIN_EXT_FONT}
                        className={`min-h-[54px] w-full rounded-[14px] border border-b-2 px-3 py-2 text-left text-sm font-bold leading-snug transition-all cursor-pointer touch-manipulation ${
                          done
                            ? "border-[var(--lm-success)] bg-[var(--lm-success-soft)] text-[var(--lm-success)] opacity-60 cursor-default"
                            : wrong
                              ? "border-[var(--lm-danger)] bg-[var(--lm-danger-soft)] text-[var(--lm-danger)]"
                              : active
                                ? "border-[var(--lm-primary)] bg-[var(--lm-primary-soft)] text-[var(--lm-primary)] ring-2 ring-[var(--lm-primary)]/20"
                                : "border-[var(--lm-border-strong)] bg-[var(--lm-surface)] text-[var(--lm-ink)] hover:border-[var(--lm-primary)]"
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
                    const active = selectedUzId === w.id;
                    const wrong = mismatchPair?.uzId === w.id;
                    return (
                      <button
                        key={w.id}
                        type="button"
                        disabled={done}
                        onClick={() => {
                          if (selectedDeId) {
                            attemptMatchPair(selectedDeId, w.id);
                          } else {
                            setMismatchPair(null);
                            setSelectedUzId((prev) =>
                              prev === w.id ? null : w.id,
                            );
                          }
                        }}
                        className={`min-h-[54px] w-full rounded-[14px] border border-b-2 px-3 py-2 text-left text-sm font-semibold leading-snug transition-all cursor-pointer touch-manipulation ${
                          done
                            ? "border-[var(--lm-success)] bg-[var(--lm-success-soft)] text-[var(--lm-success)] opacity-60 cursor-default"
                            : wrong
                              ? "border-[var(--lm-danger)] bg-[var(--lm-danger-soft)] text-[var(--lm-danger)]"
                              : active
                                ? "border-[var(--lm-primary)] bg-[var(--lm-primary-soft)] text-[var(--lm-primary)] ring-2 ring-[var(--lm-primary)]/20"
                                : "border-[var(--lm-border-strong)] bg-[var(--lm-surface)] text-[var(--lm-ink-secondary)] hover:border-[var(--lm-primary)]"
                        }`}
                      >
                        {w.translationUz}
                      </button>
                    );
                  })}
                </div>
              </div>

              {matchedIds.length === words.length && (
                <LummeoButton
                  size="lg"
                  fullWidth
                  onClick={() => {
                    setWordIdx(0);
                    resetCurrentTypingWord();
                    setStage("typing");
                  }}
                >
                  5-bosqich: Yozish mashqiga o‘tish →
                </LummeoButton>
              )}
            </LummeoCard>
          )}

          {/* STAGE 5: WRITING (ALL WORDS IN LESSON) */}
          {stage === "typing" && (
            <LummeoCard padding="lg" className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Badge tone="indigo">
                  Yozish · {wordIdx + 1} / {typingTotal}
                </Badge>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setTypingShowHint((v) => !v)}
                    aria-expanded={typingShowHint}
                    className="inline-flex min-h-[44px] items-center gap-1 rounded-xl border border-[var(--lm-border)] bg-[var(--lm-surface)] px-3 text-xs font-bold text-[var(--lm-ink-secondary)] hover:border-[var(--lm-primary)] cursor-pointer touch-manipulation"
                  >
                    <LummeoIcon
                      name="lightbulb"
                      className="size-4 text-[#F59E0B]"
                    />
                    Yordam
                  </button>
                  <LummeoButton
                    size="sm"
                    variant="secondary"
                    onClick={() => speakWord(currentWord, "slow")}
                  >
                    <LummeoIcon name="volume" className="size-4" />
                    Eshitish
                  </LummeoButton>
                </div>
              </div>

              <div className="rounded-[16px] bg-[var(--lm-surface-muted)] p-4 text-center">
                <p className="text-xs font-bold uppercase tracking-wider text-[var(--lm-ink-muted)]">
                  O‘zbekcha ma’nosi
                </p>
                <h2 className="mt-1 font-display text-2xl font-bold text-[var(--lm-ink)]">
                  {currentWord.translationUz}
                </h2>
                {currentWord.article && (
                  <p className="mt-1 text-xs font-medium text-[var(--lm-ink-secondary)]">
                    Ot ·{" "}
                    {currentWord.isPlural
                      ? "ko‘plik shakli (die Pl.)"
                      : "artiklni ham tanlashingiz mumkin (ixtiyoriy)"}
                  </p>
                )}
              </div>

              {typingShowHint && (
                <div className="rounded-[14px] border border-[var(--lm-amber)]/35 bg-[var(--lm-amber-soft)] px-3.5 py-2.5 text-xs font-medium text-[var(--lm-ink)] space-y-1">
                  <p>
                    Bosh harfi:{" "}
                    <strong style={LATIN_EXT_FONT}>
                      {currentWord.article ? `${currentWord.article} ` : ""}
                      {currentWord.lemma.slice(0, 2)}…
                    </strong>{" "}
                    ({currentWord.lemma.length} harf)
                  </p>
                  <p className="text-[var(--lm-ink-secondary)]">
                    Talaffuzi: {currentWord.pronunciationUz}
                  </p>
                </div>
              )}

              <div
                role="tablist"
                aria-label="Yozish usuli"
                className="grid grid-cols-2 gap-1.5 rounded-2xl border border-[var(--lm-border)] bg-[var(--lm-surface-muted)] p-1"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={typingMode === "tiles"}
                  onClick={() => {
                    setTypingMode("tiles");
                    setTypingChecked(null);
                  }}
                  className={`min-h-[44px] rounded-xl px-3 text-xs font-bold transition-colors cursor-pointer touch-manipulation ${
                    typingMode === "tiles"
                      ? "bg-[var(--lm-surface)] text-[var(--lm-primary)] shadow-xs"
                      : "text-[var(--lm-ink-secondary)] hover:text-[var(--lm-ink)]"
                  }`}
                >
                  Harflardan terish
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={typingMode === "keyboard"}
                  onClick={() => {
                    setTypingMode("keyboard");
                    setTypingChecked(null);
                  }}
                  className={`min-h-[44px] rounded-xl px-3 text-xs font-bold transition-colors cursor-pointer touch-manipulation ${
                    typingMode === "keyboard"
                      ? "bg-[var(--lm-surface)] text-[var(--lm-primary)] shadow-xs"
                      : "text-[var(--lm-ink-secondary)] hover:text-[var(--lm-ink)]"
                  }`}
                >
                  Klaviaturada yozish
                </button>
              </div>

              {typingMode === "tiles" ? (
                <div className="space-y-3.5">
                  {currentWord.article && (
                    <div className="grid grid-cols-3 gap-2">
                      {(["der", "die", "das"] as const).map((art) => {
                        const active = selectedArticle === art;
                        return (
                          <button
                            key={art}
                            type="button"
                            disabled={Boolean(typingChecked)}
                            onClick={() =>
                              setSelectedArticle((prev) =>
                                prev === art ? null : art,
                              )
                            }
                            className={`min-h-[44px] rounded-xl border border-b-2 text-xs font-extrabold transition-all cursor-pointer touch-manipulation ${
                              active
                                ? ARTICLE_META[art].activeCls
                                : ARTICLE_META[art].idleCls
                            }`}
                          >
                            {art === "die" && currentWord.isPlural
                              ? "die (Pl.)"
                              : ARTICLE_META[art].badge}
                          </button>
                        );
                      })}
                    </div>
                  )}

                  <div className="flex items-center gap-2">
                    <output
                      aria-live="polite"
                      style={LATIN_EXT_FONT}
                      className="flex min-h-[52px] flex-1 items-center rounded-2xl border border-[var(--lm-border-strong)] bg-[var(--lm-surface)] px-4 py-2 text-xl font-extrabold tracking-wide text-[var(--lm-ink)]"
                    >
                      {composedTileAnswer ? (
                        composedTileAnswer
                      ) : (
                        <span className="text-sm font-medium text-[var(--lm-ink-muted)]">
                          Pastdagi harflarni bosing…
                        </span>
                      )}
                    </output>
                    <button
                      type="button"
                      disabled={
                        Boolean(typingChecked) || pickedTileIndices.length === 0
                      }
                      aria-label="Oxirgi harfni o‘chirish"
                      onClick={() =>
                        setPickedTileIndices((prev) => prev.slice(0, -1))
                      }
                      className="grid size-[52px] min-h-[44px] min-w-[44px] shrink-0 place-items-center rounded-2xl border border-[var(--lm-border-strong)] bg-[var(--lm-surface-muted)] text-base font-extrabold text-[var(--lm-ink)] disabled:opacity-35 cursor-pointer touch-manipulation"
                    >
                      ⌫
                    </button>
                  </div>

                  <div className="flex flex-wrap justify-center gap-2">
                    {typingLetters.map((ch, idx) => {
                      const used = pickedTileIndices.includes(idx);
                      return (
                        <button
                          key={`${ch}-${idx}`}
                          type="button"
                          disabled={Boolean(typingChecked) || used}
                          aria-label={ch === " " ? "Bo‘sh joy" : ch}
                          style={LATIN_EXT_FONT}
                          onClick={() =>
                            setPickedTileIndices((prev) => [...prev, idx])
                          }
                          className="grid min-h-[46px] min-w-[44px] place-items-center rounded-xl border border-[var(--lm-border-strong)] border-b-3 bg-[var(--lm-surface)] px-3 text-base font-extrabold text-[var(--lm-ink)] hover:border-[var(--lm-primary)] hover:bg-[var(--lm-primary-soft)] active:translate-y-[1px] disabled:opacity-25 cursor-pointer touch-manipulation"
                        >
                          {ch === " " ? "␣" : ch}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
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
                      if (e.key === "Enter") runTypingCheck();
                    }}
                    placeholder={
                      currentWord.article
                        ? "Masalan: der Apfel yoki Apfel"
                        : "Nemischa javobni yozing..."
                    }
                  />

                  <GermanKeyboardBar
                    expectedAnswer={
                      currentWord.article
                        ? `${currentWord.article} ${currentWord.lemma}`
                        : currentWord.lemma
                    }
                    onInsert={insertTypingChar}
                  />
                </div>
              )}

              <div ref={typingActionRef}>
                {!typingChecked ? (
                  <div className="flex gap-2">
                    {typingMode === "tiles" &&
                      (pickedTileIndices.length > 0 || selectedArticle) && (
                        <LummeoButton
                          size="lg"
                          variant="secondary"
                          onClick={() => {
                            setPickedTileIndices([]);
                            setSelectedArticle(null);
                          }}
                        >
                          Tozalash
                        </LummeoButton>
                      )}
                    <LummeoButton
                      size="lg"
                      fullWidth
                      disabled={!activeTypingAnswer.trim()}
                      onClick={runTypingCheck}
                    >
                      Tekshirish
                    </LummeoButton>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <Toast
                      tone={typingChecked.accepted ? "success" : "error"}
                      title={
                        typingChecked.accepted
                          ? "Ajoyib! To‘g‘ri yozdingiz."
                          : `To‘g‘ri javob: ${typingChecked.expectedDisplay}`
                      }
                      description={
                        typingChecked.warningsUz.join(" · ") || undefined
                      }
                    />
                    <div className="flex gap-2">
                      {!typingChecked.accepted && (
                        <LummeoButton
                          size="lg"
                          variant="secondary"
                          onClick={resetCurrentTypingWord}
                        >
                          Qayta urinish
                        </LummeoButton>
                      )}
                      <LummeoButton
                        size="lg"
                        fullWidth
                        onClick={() => {
                          resetCurrentTypingWord();
                          if (wordIdx + 1 < typingTotal) {
                            setWordIdx((i) => i + 1);
                          } else {
                            finishActiveLesson();
                          }
                        }}
                      >
                        {wordIdx + 1 < typingTotal
                          ? "Keyingi so‘z →"
                          : "Darsni yakunlash ✓"}
                      </LummeoButton>
                    </div>
                  </div>
                )}
              </div>
            </LummeoCard>
          )}

          {/* STAGE 6: LESSON COMPLETE */}
          {stage === "done" && (
            <LummeoCard
              padding="lg"
              className="flex flex-col items-center space-y-4 text-center"
            >
              <LumiMascot pose="trophy" size={112} />
              <Badge tone="success">Dars yakunlandi</Badge>
              <h2 className="font-display text-2xl font-bold text-[var(--lm-ink)]">
                Barakalla! +{lessonEarnedXp} XP oldingiz
              </h2>
              <p className="max-w-sm text-sm text-[var(--lm-ink-secondary)]">
                “{lesson.titleUz}” darsidagi {words.length} ta yangi so‘z va
                grammatika qoidasi muvaffaqiyatli mustahkamlandi.
              </p>
              <div className="flex w-full flex-col gap-2.5 sm:flex-row">
                <LummeoButton
                  size="lg"
                  variant="secondary"
                  fullWidth={!nextAfterLesson}
                  onClick={() => setActiveLesson(null)}
                >
                  A0 yo‘liga qaytish
                </LummeoButton>
                {nextAfterLesson && (
                  <LummeoButton
                    size="lg"
                    fullWidth
                    onClick={() =>
                      openLesson(
                        nextAfterLesson.section,
                        nextAfterLesson.lesson,
                      )
                    }
                  >
                    Keyingi dars: {nextAfterLesson.lesson.titleUz} →
                  </LummeoButton>
                )}
              </div>
            </LummeoCard>
          )}
        </div>
      </Shell>
    );
  }

  // --------------------------------------------------------------------------
  // MAIN A0 HUB VIEW
  // --------------------------------------------------------------------------
  return (
    <Shell>
      <div className="mx-auto max-w-3xl space-y-5 pb-28">
        {/* Compact Header */}
        <div className="space-y-1.5">
          <Badge tone="amber">NEMIS TILI · CEFR A0 → A2</Badge>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[var(--lm-ink)] sm:text-3xl">
            Deutsch von Null bis A2 — 0 dan boshlash
          </h1>
          <p className="text-sm text-[var(--lm-ink-secondary)]">
            A0.1–A0.8 (8 asosiy modul · ~26 soat) hamda {TOTAL_LESSONS} ta
            interaktiv micro-dars · oson va tizimli o‘rganish
          </p>
        </div>

        {/* AURORA HERO PROGRESS CARD */}
        <LummeoCard
          padding="md"
          className="space-y-4 border-[var(--lm-primary)]/20 bg-gradient-to-br from-[var(--lm-surface)] via-[var(--lm-surface)] to-[var(--lm-primary-soft)]/35"
        >
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-3">
              <LumiMascot
                pose={a1Unlocked ? "trophy" : "wave"}
                size={64}
                className="shrink-0"
              />
              <ProgressRing value={progressPct} size={64} strokeWidth={6} />
            </div>

            <div className="min-w-0 flex-1 space-y-1.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-display text-base font-bold text-[var(--lm-ink)]">
                  {a1Unlocked
                    ? "A1 yo‘li ochildi! Zo‘r natija"
                    : "A0 o‘quv yo‘lingiz"}
                </h2>
                <span className="font-mono text-xs font-extrabold text-[var(--lm-primary)]">
                  {completedCount}/{TOTAL_LESSONS} dars
                </span>
              </div>
              <p className="text-xs font-medium text-[var(--lm-ink-muted)]">
                {!a1Unlocked
                  ? "5 ta darsni tugatsangiz A1 yo‘l xaritasi darhol ochiladi"
                  : "Endi har kunlik so‘z takrori va yakuniy test bilan bilimingizni mustahkamlang"}
              </p>

              <div className="flex flex-wrap items-center gap-2 pt-0.5">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--lm-primary-soft)] px-2.5 py-1 text-xs font-bold text-[var(--lm-primary)]">
                  <LummeoIcon name="target" className="size-3.5" />
                  Bugun: {Math.min(progress.todayLessons, dailyGoal)}/
                  {dailyGoal} dars
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-[var(--lm-amber-soft)] px-2.5 py-1 text-xs font-bold text-[#875007] dark:text-[#FCD34D]">
                  <LummeoIcon name="bolt" className="size-3.5" />
                  {progress.xp} XP
                </span>
              </div>
            </div>
          </div>

          {/* Next Lesson Quick Action */}
          <div className="flex flex-col gap-3 rounded-[16px] border border-[var(--lm-border)] bg-[var(--lm-surface-muted)] p-3.5 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0 space-y-0.5">
              <p className="text-xs font-bold uppercase tracking-wider text-[var(--lm-primary)]">
                Keyingi dars · {nextLessonTarget.lesson.words.length} so‘z ·
                5-bosqich · ~{nextLessonTarget.lesson.estimatedMinutes} daq
              </p>
              <p className="text-sm font-bold leading-snug text-[var(--lm-ink)]">
                {nextLessonTarget.section.order}.
                {nextLessonTarget.lesson.number}{" "}
                {nextLessonTarget.lesson.titleUz}
              </p>
            </div>
            <div className="flex flex-col gap-2 sm:flex-row sm:shrink-0 sm:items-center">
              {a1Unlocked && (
                <Link
                  href="/roadmap"
                  className="inline-flex min-h-[44px] w-full items-center justify-center rounded-[16px] border-b-4 border-[var(--lm-amber-edge)] bg-[var(--lm-amber)] px-4 py-2 text-sm font-extrabold text-[#17153B] transition hover:brightness-105 sm:w-auto"
                >
                  A1 ga o‘tish
                </Link>
              )}
              <LummeoButton
                size="md"
                variant="primary"
                className="w-full sm:w-auto"
                onClick={() =>
                  openLesson(nextLessonTarget.section, nextLessonTarget.lesson)
                }
              >
                <LummeoIcon name="play" className="size-4" />
                Boshlash
              </LummeoButton>
            </div>
          </div>

          {/* Direct Links to FSRS Review & Final Check */}
          <div className="grid grid-cols-2 gap-2">
            <Link
              href="/a0/review"
              className="flex min-h-[46px] items-center justify-center gap-2 rounded-xl border border-[var(--lm-border)] bg-[var(--lm-surface)] px-3 py-2 text-xs font-bold text-[var(--lm-ink)] hover:border-[var(--lm-primary)] hover:text-[var(--lm-primary)] transition-colors"
            >
              <LummeoIcon name="refresh" className="size-4 text-[var(--lm-primary)]" />
              <span>Kunlik takrorlash (FSRS)</span>
            </Link>
            <Link
              href="/a0/final-check"
              className="flex min-h-[46px] items-center justify-center gap-2 rounded-xl border border-[var(--lm-border)] bg-[var(--lm-surface)] px-3 py-2 text-xs font-bold text-[var(--lm-ink)] hover:border-[var(--lm-primary)] hover:text-[var(--lm-primary)] transition-colors"
            >
              <LummeoIcon name="award" className="size-4 text-[#F59E0B]" />
              <span>A0 Yakuniy tekshiruv</span>
            </Link>
          </div>
        </LummeoCard>

        {/* 5-TAB PEDAGOGICAL STUDIO NAVIGATION */}
        <div
          role="tablist"
          aria-label="A0 bo‘limlari"
          className="grid grid-cols-2 gap-2 rounded-[18px] border border-[var(--lm-border)] bg-[var(--lm-surface)] p-1.5 sm:grid-cols-5"
        >
          {(
            [
              {
                id: "syllabus",
                label: "Dastur A0.1–A0.8",
                sub: "8 modul · 26 soat",
                icon: "graduation" as LummeoIconName,
              },
              {
                id: "lessons",
                label: "Kunlik darslar",
                sub: `${TOTAL_LESSONS} micro-dars`,
                icon: "map" as LummeoIconName,
              },
              {
                id: "alphabet",
                label: "Alifbo & Tovush",
                sub: "30 harf + 14",
                icon: "volume" as LummeoIconName,
              },
              {
                id: "greetings",
                label: "Salomlashuv",
                sub: "6 dialog",
                icon: "sparkles" as LummeoIconName,
              },
              {
                id: "grammar",
                label: "Grammatika",
                sub: "10 mavzu + 25",
                icon: "book" as LummeoIconName,
              },
            ] as const
          ).map((tab) => {
            const active = hubTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setHubTab(tab.id)}
                className={`flex min-h-[50px] items-center gap-2 rounded-xl px-2.5 py-2 text-left transition-all cursor-pointer touch-manipulation ${
                  active
                    ? "bg-[var(--lm-primary)] text-white shadow-xs"
                    : "text-[var(--lm-ink-secondary)] hover:bg-[var(--lm-surface-muted)] hover:text-[var(--lm-ink)]"
                }`}
              >
                <LummeoIcon name={tab.icon} className="size-4 shrink-0" />
                <div className="min-w-0">
                  <p className="truncate text-xs font-extrabold leading-tight">
                    {tab.label}
                  </p>
                  <p
                    className={`truncate text-[10px] font-semibold ${
                      active ? "text-white/80" : "text-[var(--lm-ink-muted)]"
                    }`}
                  >
                    {tab.sub}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        {/* TAB CONTENT */}
        {hubTab === "syllabus" && (
          <A0SyllabusStudio
            onLaunchSection={(sectionId) => {
              const targetSec = A0_SECTIONS.find((s) => s.id === sectionId);
              if (targetSec) {
                const nextInSec =
                  targetSec.lessons.find((l) => !completedSet.has(l.id)) ??
                  targetSec.lessons[0];
                if (nextInSec) {
                  openLesson(targetSec, nextInSec);
                  return;
                }
              }
              setExpandedSectionId(sectionId);
              setHubTab("lessons");
            }}
          />
        )}
        {hubTab === "alphabet" && <A0AlphabetStudio />}
        {hubTab === "greetings" && <A0GreetingsStudio />}
        {hubTab === "grammar" && <A0GrammarStudio />}

        {hubTab === "lessons" && (
          <div className="space-y-5">
            {/* VERTICAL LEARNING PATH (15 SECTIONS) */}
            <section aria-label="A0 darslar yo‘li" className="space-y-3">
              <div className="flex items-center justify-between px-1">
                <h2 className="font-display text-base font-bold text-[var(--lm-ink)]">
                  Bosqichma-bosqich yo‘l ({A0_SECTIONS.length} bo‘lim)
                </h2>
                <span className="text-xs font-semibold text-[var(--lm-ink-muted)]">
                  Har bo‘limda 5 dars + qoida
                </span>
              </div>

              <div className="relative space-y-3">
                {A0_SECTIONS.map((sec, idx) => {
                  const secDoneCount = sec.lessons.filter((l) =>
                    completedSet.has(l.id),
                  ).length;
                  const isCompleted = secDoneCount === sec.lessons.length;

                  const prevSec = idx > 0 ? A0_SECTIONS[idx - 1] : null;
                  const prevDoneCount = prevSec
                    ? prevSec.lessons.filter((l) => completedSet.has(l.id))
                        .length
                    : 0;
                  const isUnlocked =
                    idx <= 1 || prevDoneCount >= 1 || secDoneCount > 0;
                  const isCurrent =
                    isUnlocked &&
                    !isCompleted &&
                    nextLessonTarget.section.id === sec.id;
                  const isExpanded = expandedSectionId === sec.id;
                  const secRule = A0_SECTION_GRAMMAR_GUIDE[sec.id];

                  return (
                    <div key={sec.id} className="relative flex gap-3.5">
                      <div className="flex flex-col items-center">
                        <button
                          type="button"
                          disabled={!isUnlocked}
                          aria-disabled={!isUnlocked}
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
                              className="absolute inset-0 rounded-full border-2 border-[#4F46E5] animate-ping motion-reduce:animate-none opacity-30"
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
                            className={`mt-1 w-0.5 flex-1 rounded-full ${
                              isCompleted
                                ? "bg-[#22A06B]"
                                : "bg-[var(--lm-border-strong)]"
                            }`}
                          />
                        )}
                      </div>

                      <div className="min-w-0 flex-1 pb-1">
                        <LummeoCard
                          padding="none"
                          className={`overflow-hidden transition-colors ${
                            isCurrent
                              ? "border-[var(--lm-primary)]"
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
                              isUnlocked &&
                              setExpandedSectionId(isExpanded ? "" : sec.id)
                            }
                            className={`flex min-h-[68px] w-full items-center justify-between gap-2 px-4 py-3 text-left transition-colors ${
                              isUnlocked
                                ? "hover:bg-[var(--lm-surface-muted)]/60 cursor-pointer touch-manipulation"
                                : "cursor-not-allowed"
                            }`}
                          >
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span className="text-xs font-extrabold uppercase tracking-wider text-[var(--lm-primary)]">
                                  {sec.order}-bo‘lim
                                </span>
                                {isCurrent && (
                                  <Badge tone="indigo">Joriy</Badge>
                                )}
                                {!isUnlocked && (
                                  <Badge tone="neutral">Yopiq</Badge>
                                )}
                              </div>
                              <p className="mt-0.5 font-display text-sm font-bold leading-snug text-[var(--lm-ink)]">
                                {sec.titleUz}
                              </p>
                              <p className="mt-0.5 text-xs text-[var(--lm-ink-muted)]">
                                {isUnlocked
                                  ? sec.subtitleUz
                                  : `Ochilishi uchun ${sec.order - 1}-bo‘limdan kamida 1 ta darsni tugating`}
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
                                  name={
                                    isExpanded ? "chevronUp" : "chevronDown"
                                  }
                                  className="size-4 text-[var(--lm-ink-muted)]"
                                />
                              )}
                            </div>
                          </button>

                          {isUnlocked && isExpanded && (
                            <div className="space-y-2.5 border-t border-[var(--lm-border)] bg-[var(--lm-surface-muted)]/50 p-3">
                              {secRule && (
                                <div className="rounded-xl border border-[var(--lm-primary)]/25 bg-[var(--lm-primary-soft)]/50 px-3 py-2.5">
                                  <p className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--lm-primary)]">
                                    Bo‘lim qoidasi: {secRule.titleUz}
                                  </p>
                                  <p className="mt-0.5 text-xs text-[var(--lm-ink-secondary)]">
                                    {secRule.formulaUz}
                                  </p>
                                </div>
                              )}

                              {sec.lessons.map((lesson) => {
                                const done = completedSet.has(lesson.id);
                                const isNextLesson =
                                  nextLessonTarget.lesson.id === lesson.id;
                                return (
                                  <button
                                    key={lesson.id}
                                    type="button"
                                    onClick={() => openLesson(sec, lesson)}
                                    className={`flex min-h-[56px] w-full items-center justify-between gap-3 rounded-[14px] border bg-[var(--lm-surface)] px-3.5 py-2.5 text-left transition-colors cursor-pointer touch-manipulation ${
                                      isNextLesson
                                        ? "border-[var(--lm-primary)] ring-2 ring-[var(--lm-primary)]/15"
                                        : "border-[var(--lm-border)] hover:border-[var(--lm-primary)]"
                                    }`}
                                  >
                                    <div className="flex items-center gap-2.5 min-w-0">
                                      <span
                                        className={`grid size-9 shrink-0 place-items-center rounded-xl text-xs font-extrabold ${
                                          done
                                            ? "bg-[var(--lm-success-soft)] text-[var(--lm-success)]"
                                            : isNextLesson
                                              ? "bg-[var(--lm-primary)] text-white"
                                              : "bg-[var(--lm-primary-soft)] text-[var(--lm-primary)]"
                                        }`}
                                      >
                                        {done ? (
                                          <LummeoIcon
                                            name="check"
                                            className="size-4"
                                          />
                                        ) : (
                                          lesson.number
                                        )}
                                      </span>
                                      <div className="min-w-0">
                                        <p className="text-sm font-bold leading-snug text-[var(--lm-ink)]">
                                          {lesson.titleUz}
                                        </p>
                                        <p className="text-xs text-[var(--lm-ink-muted)]">
                                          {lesson.words.length} so‘z · 5 bosqich
                                          · ~{lesson.estimatedMinutes} daq
                                        </p>
                                      </div>
                                    </div>
                                    <span
                                      className={`shrink-0 rounded-xl px-3 py-1.5 text-xs font-bold ${
                                        isNextLesson
                                          ? "bg-[var(--lm-primary)] text-white"
                                          : done
                                            ? "bg-[var(--lm-success-soft)] text-[var(--lm-success)]"
                                            : "bg-[var(--lm-primary-soft)] text-[var(--lm-primary)]"
                                      }`}
                                    >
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

            {/* COLLAPSIBLE 8 DEEP PEDAGOGICAL A0 UNITS BRIDGE */}
            <LummeoCard padding="none" className="overflow-hidden">
              <button
                type="button"
                aria-expanded={deepUnitsOpen}
                onClick={() => setDeepUnitsOpen((o) => !o)}
                className="flex min-h-[64px] w-full items-center justify-between gap-3 px-4 py-3.5 text-left hover:bg-[var(--lm-surface-muted)]/60 transition-colors cursor-pointer touch-manipulation"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-[var(--lm-primary-soft)] text-[var(--lm-primary)]">
                    <LummeoIcon name="graduation" className="size-5" />
                  </span>
                  <div className="min-w-0">
                    <p className="font-display text-sm font-bold text-[var(--lm-ink)]">
                      Chuqurlashtirilgan {A0_UNITS.length} ta A0 Moduli
                    </p>
                    <p className="text-xs text-[var(--lm-ink-muted)]">
                      Audio diktant, gap tuzish, gapirish (mikrofon) va FSRS
                      kartalariga qo‘shish
                    </p>
                  </div>
                </div>
                <LummeoIcon
                  name={deepUnitsOpen ? "chevronUp" : "chevronDown"}
                  className="size-5 shrink-0 text-[var(--lm-ink-muted)]"
                />
              </button>

              {deepUnitsOpen && (
                <div className="grid gap-3 border-t border-[var(--lm-border)] bg-[var(--lm-surface-muted)]/40 p-4 sm:grid-cols-2">
                  {A0_UNITS.map((unit) => (
                    <div
                      key={unit.slug}
                      className="space-y-2 rounded-[16px] border border-[var(--lm-border)] bg-[var(--lm-surface)] p-3.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <Badge tone="indigo">{unit.unitNumber}-modul</Badge>
                        <span className="text-[11px] font-semibold text-[var(--lm-ink-muted)]">
                          {unit.lessons.length} dars
                        </span>
                      </div>
                      <h3 className="font-display text-sm font-bold text-[var(--lm-ink)]">
                        {unit.titleUz}
                      </h3>
                      <p className="text-xs text-[var(--lm-ink-secondary)] line-clamp-2">
                        {unit.descriptionUz}
                      </p>
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {unit.lessons.map((ls) => (
                          <Link
                            key={ls.slug}
                            href={`/a0/${unit.slug}/${ls.slug}`}
                            className="inline-flex min-h-[36px] items-center rounded-xl border border-[var(--lm-border)] bg-[var(--lm-surface-muted)] px-2.5 py-1 text-[11px] font-bold text-[var(--lm-ink)] hover:border-[var(--lm-primary)] hover:text-[var(--lm-primary)] transition-colors"
                          >
                            {ls.lessonNumber}. {ls.titleUz}
                          </Link>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </LummeoCard>
          </div>
        )}
      </div>
    </Shell>
  );
}
