"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Shell } from "@/components/learning/shell";
import {
  ALL_ROADMAP_LESSONS,
  ROADMAP_UNITS,
  type RoadmapLesson,
} from "@/lib/roadmap/curriculum";
import {
  getLessonModuleCards,
  loadLessonCardCompletionMap,
  markLessonCardDone,
  numberToGermanDe,
  type LessonCardCompletionMap,
  type LessonCardKey,
} from "@/lib/roadmap/lesson-module-cards";
import {
  loadDownloadedLessonIds,
  loadRoadmapProgress,
  toggleDownloadedLesson,
  type LessonProgressRecord,
} from "@/lib/roadmap/progress-store";
import { LESSON_PASS_THRESHOLD, isLessonPassed } from "@/packages/gamification";
import {
  loadSavedSearchWords,
  toggleSavedSearchWord,
} from "@/lib/search/saved-words-store";
import { playGermanAudio } from "@/components/search/word-detail-sheet";
import {
  AnswerOption,
  ArticleChip,
  Badge,
  LockedItem,
  LumiMascot,
  LummeoButton,
  LummeoCard,
  LummeoIcon,
  ProgressBar,
  Textarea,
} from "@/components/lummeo";

export type LessonWorkspaceTab =
  | "grammar"
  | "intro"
  | "vocab"
  | "homework"
  | "test";

const NUMBER_PRESETS = [0, 7, 12, 17, 21, 35, 50, 84, 100] as const;

export function LessonWorkspace({
  lesson,
  initialTab = "grammar",
}: {
  lesson: RoadmapLesson;
  initialTab?: LessonWorkspaceTab;
}) {
  const router = useRouter();

  const [activeTab, setActiveTab] = useState<LessonWorkspaceTab>(initialTab);
  const [progressMap, setProgressMap] = useState<
    Record<string, LessonProgressRecord>
  >({});
  const [cardDoneMap, setCardDoneMap] = useState<LessonCardCompletionMap>({});
  const [downloadedIds, setDownloadedIds] = useState<string[]>([]);
  const [savedLemmas, setSavedLemmas] = useState<Set<string>>(new Set());

  // Video selector & A0 interactive states
  const [videoIdx, setVideoIdx] = useState(0);
  const [selectedAlphaIdx, setSelectedAlphaIdx] = useState(0);
  const [showAllCombos, setShowAllCombos] = useState(false);
  const [activeNumber, setActiveNumber] = useState(21);

  // Vocab tab states
  const [vocabMode, setVocabMode] = useState<"cards" | "list">("cards");
  const [flashIdx, setFlashIdx] = useState(0);
  const [flashRevealed, setFlashRevealed] = useState(false);

  // Grammar drill & solution state
  const [drillAnswer, setDrillAnswer] = useState<number | null>(null);
  const [showSolution, setShowSolution] = useState(false);

  // Homework state
  const [homeworkDraft, setHomeworkDraft] = useState("");
  const [showHomeworkSample, setShowHomeworkSample] = useState(false);
  const [homeworkDone, setHomeworkDone] = useState(false);

  // Final Test launcher options
  const [directions, setDirections] = useState<Array<"lesen" | "hoeren">>([
    "lesen",
    "hoeren",
  ]);
  const [includeEssay, setIncludeEssay] = useState(false);

  useEffect(() => {
    queueMicrotask(() => {
      setActiveTab(initialTab);
      setProgressMap(loadRoadmapProgress());
      setCardDoneMap(loadLessonCardCompletionMap());
      setDownloadedIds(loadDownloadedLessonIds());
      setSavedLemmas(
        new Set(loadSavedSearchWords().map((w) => w.lemma.toLowerCase())),
      );
      setVideoIdx(0);
      setDrillAnswer(null);
      setShowSolution(false);
      setFlashIdx(0);
      setFlashRevealed(false);
      setShowHomeworkSample(false);
    });
  }, [lesson.id, initialTab]);

  const cardsBundle = useMemo(() => getLessonModuleCards(lesson), [lesson]);
  const unit = useMemo(
    () =>
      ROADMAP_UNITS.find((u) => u.id === lesson.unitId) ?? ROADMAP_UNITS[0],
    [lesson.unitId],
  );

  const levelLessons = useMemo(
    () => ALL_ROADMAP_LESSONS.filter((l) => l.level === lesson.level),
    [lesson.level],
  );
  const currentLevelIdx = levelLessons.findIndex((l) => l.id === lesson.id);
  const prevLesson = currentLevelIdx > 0 ? levelLessons[currentLevelIdx - 1] : null;
  const nextLesson =
    currentLevelIdx >= 0 && currentLevelIdx + 1 < levelLessons.length
      ? levelLessons[currentLevelIdx + 1]
      : null;

  const progress = progressMap[lesson.id];
  const passed = progress ? isLessonPassed(progress.bestScore) : false;
  const prevPassed =
    !prevLesson ||
    isLessonPassed(progressMap[prevLesson.id]?.bestScore ?? 0);
  const isLocked = currentLevelIdx > 0 && !passed && !prevPassed;

  const doneForLesson = cardDoneMap[lesson.id] ?? {};
  const isDownloaded = downloadedIds.includes(lesson.id);

  const videos = cardsBundle.videoTrack.videos ?? [];
  const activeVideo = videos[videoIdx] ?? videos[0];

  const activeLetter =
    cardsBundle.alphabetLetters[selectedAlphaIdx] ??
    cardsBundle.alphabetLetters[0];
  const visibleCombos = showAllCombos
    ? cardsBundle.phoneticCombos
    : cardsBundle.phoneticCombos.slice(0, 8);
  const currentFlashWord = lesson.words[flashIdx] ?? lesson.words[0];
  const germanNumWord = numberToGermanDe(activeNumber);

  const hasEssayActivity = lesson.activities.some((a) => a.type === "essay");
  const hasReadingActivity = lesson.activities.some((a) => a.type === "reading");
  const hasListeningActivity = lesson.activities.some(
    (a) => a.type === "listening",
  );

  function markStepDone(step: LessonCardKey, nextTab?: LessonWorkspaceTab) {
    setCardDoneMap(markLessonCardDone(lesson.id, step));
    if (nextTab) setActiveTab(nextTab);
  }

  function handleToggleSaveWord(w: RoadmapLesson["words"][number]) {
    const res = toggleSavedSearchWord({
      id: w.id,
      lemma: w.lemma,
      article: w.article ?? null,
      pos: w.pos,
      cefr: w.level,
      translationUz: w.translationUz,
      ipa: w.ipa ?? null,
    });
    setSavedLemmas(new Set(res.items.map((item) => item.lemma.toLowerCase())));
  }

  function toggleDirection(dir: "lesen" | "hoeren") {
    setDirections((prev) =>
      prev.includes(dir)
        ? prev.length === 1
          ? prev
          : prev.filter((d) => d !== dir)
        : [...prev, dir],
    );
  }

  function startFinalTest() {
    markLessonCardDone(lesson.id, "intro");
    markLessonCardDone(lesson.id, "grammar");
    markLessonCardDone(lesson.id, "vocab");
    const params = new URLSearchParams();
    params.set("play", "1");
    params.set("dirs", directions.join(","));
    if (includeEssay) params.set("essay", "1");
    router.push(`/lesson/${lesson.id}?${params.toString()}`);
  }

  const cardsCompletedCount = passed
    ? 4
    : (["intro", "grammar", "vocab", "test"] as const).filter((k) =>
        Boolean(doneForLesson[k]),
      ).length;

  return (
    <Shell>
      <div className="mx-auto max-w-[1280px] space-y-5 pb-20">
        {/* TOP USTOZATION LESSON BAR */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--lm-border)] bg-[var(--lm-surface)] px-4 py-3 shadow-[var(--lm-shadow-card)]">
          <div className="flex flex-wrap items-center gap-2.5 min-w-0">
            <Link
              href={`/roadmap?level=${lesson.level}`}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-[var(--lm-border-strong)] bg-[var(--lm-bg)] px-3.5 text-xs font-bold text-[var(--lm-ink)] hover:border-[var(--lm-primary)] transition-colors"
            >
              <LummeoIcon name="arrowLeft" className="size-3.5" />
              <span>Dasturga qaytish</span>
            </Link>
            <div className="min-w-0">
              <p className="truncate text-[11px] font-bold uppercase tracking-wider text-[var(--lm-primary)]">
                {lesson.level} · {unit.titleUz}
              </p>
              <h1 className="truncate font-display text-base sm:text-lg font-extrabold text-[var(--lm-ink)]">
                {lesson.titleUz}
              </h1>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Badge tone={passed ? "success" : "indigo"}>
              {cardsCompletedCount}/4 bosqich
            </Badge>
            <button
              type="button"
              onClick={() => setDownloadedIds(toggleDownloadedLesson(lesson.id))}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-[var(--lm-border)] bg-[var(--lm-bg)] px-3 text-xs font-bold text-[var(--lm-ink-secondary)] hover:border-[var(--lm-primary)] cursor-pointer"
            >
              <LummeoIcon
                name={isDownloaded ? "check" : "download"}
                className="size-3.5"
              />
              <span className="hidden sm:inline">
                {isDownloaded ? "Oflayn yuklangan" : "Oflayn"}
              </span>
            </button>
            {prevLesson && (
              <Link
                href={`/lesson/${prevLesson.id}`}
                aria-label="Oldingi dars"
                className="inline-flex min-h-9 items-center gap-1 rounded-full border border-[var(--lm-border)] bg-[var(--lm-bg)] px-3 text-xs font-bold text-[var(--lm-ink)] hover:border-[var(--lm-primary)]"
              >
                ←
              </Link>
            )}
            {nextLesson && !isLocked && (
              <Link
                href={`/lesson/${nextLesson.id}`}
                aria-label="Keyingi dars"
                className="inline-flex min-h-9 items-center gap-1 rounded-full border border-[var(--lm-border)] bg-[var(--lm-bg)] px-3 text-xs font-bold text-[var(--lm-ink)] hover:border-[var(--lm-primary)]"
              >
                →
              </Link>
            )}
          </div>
        </div>

        {/* LOCKED STATE */}
        {isLocked ? (
          <LummeoCard padding="lg" className="mx-auto max-w-2xl space-y-4">
            <LockedItem
              title={lesson.titleUz}
              reason={`Oldingi dars testini kamida ${LESSON_PASS_THRESHOLD}% natija bilan tugating.`}
              badgeText={`Yopiq · ${LESSON_PASS_THRESHOLD}%+ kerak`}
            />
            <div className="flex flex-wrap gap-3">
              {prevLesson && (
                <Link
                  href={`/lesson/${prevLesson.id}`}
                  className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[var(--lm-primary)] px-6 text-sm font-bold text-[var(--lm-on-primary)]"
                >
                  Oldingi darsga o‘tish ({prevLesson.titleUz}) →
                </Link>
              )}
              <Link
                href={`/roadmap?level=${lesson.level}`}
                className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[var(--lm-border-strong)] bg-[var(--lm-bg)] px-5 text-sm font-bold text-[var(--lm-ink)]"
              >
                Yo‘l xaritasiga qaytish
              </Link>
            </div>
          </LummeoCard>
        ) : (
          <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_330px] lg:items-start">
            {/* LEFT COLUMN: TOP VIDEO + SIMPLE IDEAL GRAMMAR BELOW IT */}
            <div className="min-w-0 space-y-5">
              {/* 1. VIDEO STAGE CARD */}
              <section className="overflow-hidden rounded-[24px] border border-[var(--lm-border)] bg-[var(--lm-surface)] shadow-[var(--lm-shadow-card)]">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--lm-border)] px-4 py-3 sm:px-5">
                  <div className="flex min-w-0 items-center gap-2">
                    <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[var(--lm-primary-soft)] px-2.5 py-0.5 text-[11px] font-extrabold text-[var(--lm-primary)]">
                      <span className="size-1.5 rounded-full bg-[var(--lm-amber)]" />
                      VIDEO DARS
                    </span>
                    <p className="truncate text-xs sm:text-sm font-bold text-[var(--lm-ink)]">
                      {activeVideo?.title_de ?? lesson.titleDe}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="rounded-full border border-[var(--lm-border)] bg-[var(--lm-bg)] px-2.5 py-0.5 text-[11px] font-bold text-[var(--lm-ink-secondary)]">
                      {cardsBundle.videoTrack.duration_label}
                    </span>
                    <button
                      type="button"
                      onClick={() => markStepDone("intro")}
                      className={`min-h-8 rounded-full px-3 text-xs font-bold cursor-pointer transition-colors ${
                        doneForLesson.intro || passed
                          ? "bg-[var(--lm-success-soft)] text-[var(--lm-success)]"
                          : "border border-[var(--lm-border-strong)] bg-[var(--lm-bg)] text-[var(--lm-ink)] hover:border-[var(--lm-primary)]"
                      }`}
                    >
                      {doneForLesson.intro || passed
                        ? "✓ Video ko‘rildi"
                        : "Ko‘rdim ✓"}
                    </button>
                  </div>
                </div>

                {activeVideo ? (
                  <div className="bg-black">
                    <div className="aspect-video w-full">
                      <iframe
                        key={activeVideo.youtubeId}
                        src={`https://www.youtube.com/embed/${activeVideo.youtubeId}?rel=0`}
                        title={activeVideo.title_de}
                        className="h-full w-full border-0"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                      />
                    </div>
                  </div>
                ) : null}

                {/* Video footer bar: video selector + pronunciation audio tip */}
                <div className="flex flex-wrap items-center justify-between gap-3 bg-[var(--lm-bg)]/70 px-4 py-3 text-xs sm:px-5">
                  <div className="flex flex-wrap items-center gap-2">
                    {videos.length > 1 &&
                      videos.map((v, idx) => (
                        <button
                          key={v.youtubeId}
                          type="button"
                          onClick={() => setVideoIdx(idx)}
                          className={`min-h-8 rounded-full px-3 text-xs font-bold cursor-pointer ${
                            videoIdx === idx
                              ? "bg-[var(--lm-primary)] text-[var(--lm-on-primary)]"
                              : "border border-[var(--lm-border)] bg-[var(--lm-surface)] text-[var(--lm-ink-secondary)]"
                          }`}
                        >
                          {idx + 1}-video
                        </button>
                      ))}
                    {activeVideo && (
                      <a
                        href={activeVideo.course_url}
                        target="_blank"
                        rel="noreferrer"
                        className="font-semibold text-[var(--lm-primary)] hover:underline"
                      >
                        {activeVideo.source_label_uz}
                      </a>
                    )}
                  </div>

                  {cardsBundle.videoTrack.pronunciationTipUz && (
                    <button
                      type="button"
                      onClick={() =>
                        playGermanAudio(cardsBundle.grammar.exampleDe, "normal")
                      }
                      className="inline-flex min-h-8 items-center gap-1.5 rounded-full border border-[var(--lm-border)] bg-[var(--lm-surface)] px-3 text-xs font-bold text-[var(--lm-primary)] cursor-pointer hover:border-[var(--lm-primary)]"
                    >
                      <LummeoIcon name="volume" className="size-3.5" />
                      Misolni tinglash
                    </button>
                  )}
                </div>
              </section>

              {/* 2. LESSON CONTENT TABS (Grammar is default right below the video!) */}
              <div
                role="tablist"
                aria-label="Dars bo‘limlari"
                className="flex flex-wrap gap-1.5 rounded-2xl border border-[var(--lm-border)] bg-[var(--lm-surface)] p-1.5 shadow-[var(--lm-shadow-card)]"
              >
                {(
                  [
                    {
                      id: "grammar" as const,
                      label: "Grammatika",
                      done: Boolean(doneForLesson.grammar || passed),
                    },
                    {
                      id: "intro" as const,
                      label:
                        cardsBundle.introMode === "alphabet"
                          ? "Alifbo (30 harf)"
                          : cardsBundle.introMode === "numbers"
                            ? "Sonlar (0–100)"
                            : "Dialog & Subtitr",
                      done: Boolean(doneForLesson.intro || passed),
                    },
                    {
                      id: "vocab" as const,
                      label: `Lug‘at (${lesson.wordCount})`,
                      done: Boolean(doneForLesson.vocab || passed),
                    },
                    {
                      id: "homework" as const,
                      label: "Uy vazifasi",
                      done: Boolean(homeworkDone || passed),
                    },
                    {
                      id: "test" as const,
                      label: `Yakuniy Test (${LESSON_PASS_THRESHOLD}%+)`,
                      done: passed,
                    },
                  ] as const
                ).map((t) => {
                  const active = activeTab === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setActiveTab(t.id)}
                      className={`inline-flex min-h-10 flex-1 min-w-[115px] items-center justify-center gap-1.5 rounded-xl px-3 text-xs sm:text-sm font-bold cursor-pointer transition-colors ${
                        active
                          ? "bg-[var(--lm-primary)] text-[var(--lm-on-primary)] shadow-xs"
                          : "text-[var(--lm-ink-secondary)] hover:bg-[var(--lm-bg)] hover:text-[var(--lm-ink)]"
                      }`}
                    >
                      <span>{t.label}</span>
                      {t.done && (
                        <span
                          aria-hidden="true"
                          className={`text-[11px] ${
                            active ? "text-[#FFE29A]" : "text-[var(--lm-success)]"
                          }`}
                        >
                          ✓
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {/* TAB PANEL 1: IDEAL & SIMPLE GRAMMAR RIGHT BELOW THE VIDEO */}
              {activeTab === "grammar" && (
                <section className="space-y-5 rounded-[24px] border border-[var(--lm-border)] bg-[var(--lm-surface)] p-5 shadow-[var(--lm-shadow-card)] sm:p-7">
                  {/* Heading + Lumi Badge */}
                  <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--lm-border)] pb-4">
                    <div>
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--lm-primary-soft)] px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-[var(--lm-primary)]">
                        <span className="size-1.5 rounded-full bg-[var(--lm-amber)]" />
                        Sodda va aniq grammatika
                      </span>
                      <h2 className="mt-2 font-display text-xl sm:text-2xl font-extrabold text-[var(--lm-ink)]">
                        {cardsBundle.grammar.titleUz}
                      </h2>
                    </div>
                    <LumiMascot pose="think" size={52} />
                  </div>

                  {/* Step 1: Plain Uzbek Rule */}
                  <div className="rounded-2xl border border-[var(--lm-primary)]/20 bg-[var(--lm-primary-soft)]/50 p-4 sm:p-5 space-y-2">
                    <p className="text-xs font-extrabold uppercase tracking-wider text-[var(--lm-primary)]">
                      1. Asosiy qoida (oddiy tilda)
                    </p>
                    <p className="text-sm sm:text-base font-medium leading-7 text-[var(--lm-ink)]">
                      {cardsBundle.grammar.ruleUz}
                    </p>
                    <div className="rounded-xl border border-[var(--lm-border)] bg-[var(--lm-surface)] px-3.5 py-2.5 text-xs sm:text-sm text-[var(--lm-ink-secondary)]">
                      <strong className="text-[var(--lm-ink)]">
                        🇺🇿 O‘zbekcha kalit:{" "}
                      </strong>
                      {cardsBundle.grammar.l1TipUz}
                    </div>
                  </div>

                  {/* Step 2: Formula / Qolip Cards */}
                  {cardsBundle.grammar.formulaRows.length > 0 && (
                    <div className="space-y-2.5">
                      <p className="text-xs font-extrabold uppercase tracking-wider text-[var(--lm-ink-muted)]">
                        2. Gap qoliplari va formulalar (bosib eshiting)
                      </p>
                      <div className="grid gap-3 sm:grid-cols-2">
                        {cardsBundle.grammar.formulaRows.map((row) => (
                          <div
                            key={row.patternDe}
                            className="flex flex-col justify-between gap-2 rounded-2xl border border-[var(--lm-border)] bg-[var(--lm-bg)] p-4"
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div className="min-w-0">
                                <p className="font-display text-sm sm:text-base font-extrabold text-[var(--lm-primary)]">
                                  {row.patternDe}
                                </p>
                                <p className="mt-0.5 text-xs font-bold text-[var(--lm-ink)]">
                                  {row.uzbekMeaning}
                                </p>
                              </div>
                              <button
                                type="button"
                                aria-label={`${row.patternDe} ni tinglash`}
                                onClick={() =>
                                  playGermanAudio(row.patternDe, "slow")
                                }
                                className="grid size-9 shrink-0 place-items-center rounded-full border border-[var(--lm-border)] bg-[var(--lm-surface)] text-[var(--lm-primary)] cursor-pointer hover:border-[var(--lm-primary)]"
                              >
                                <LummeoIcon name="volume" className="size-4" />
                              </button>
                            </div>
                            {row.tipUz && (
                              <p className="text-xs leading-5 text-[var(--lm-ink-secondary)]">
                                {row.tipUz}
                              </p>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Step 3: Highlighted Audio Example + Der/Die/Das Colors */}
                  <div className="rounded-2xl border border-[var(--lm-border)] bg-[var(--lm-bg)] p-4 sm:p-5 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-xs font-extrabold uppercase tracking-wider text-[var(--lm-ink-muted)]">
                        3. Jonli misol (sekin va tabiiy talaffuz)
                      </p>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            playGermanAudio(cardsBundle.grammar.exampleDe, "slow")
                          }
                          className="inline-flex min-h-9 items-center gap-1 rounded-full border border-[var(--lm-border)] bg-[var(--lm-surface)] px-3 text-xs font-bold text-[var(--lm-ink)] cursor-pointer hover:border-[var(--lm-primary)]"
                        >
                          0.7x Sekin
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            playGermanAudio(
                              cardsBundle.grammar.exampleDe,
                              "normal",
                            )
                          }
                          className="inline-flex min-h-9 items-center gap-1.5 rounded-full bg-[var(--lm-primary)] px-3.5 text-xs font-bold text-[var(--lm-on-primary)] cursor-pointer"
                        >
                          <LummeoIcon name="volume" className="size-3.5" />
                          Eshitish
                        </button>
                      </div>
                    </div>

                    <p className="font-display text-lg font-extrabold text-[var(--lm-ink)]">
                      “{cardsBundle.grammar.exampleDe}”
                    </p>
                    <p className="text-sm text-[var(--lm-ink-secondary)]">
                      — {cardsBundle.grammar.exampleUz}
                    </p>

                    {lesson.words.some((w) => w.article) && (
                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        <span className="text-[11px] font-bold text-[var(--lm-ink-muted)]">
                          Dars artikllari:
                        </span>
                        {lesson.words
                          .filter((w) => w.article)
                          .slice(0, 4)
                          .map((w) => (
                            <span
                              key={w.id}
                              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--lm-border)] bg-[var(--lm-surface)] px-2.5 py-1 text-xs font-bold"
                            >
                              <ArticleChip article={w.article!} size="sm" />
                              <span>{w.lemma}</span>
                            </span>
                          ))}
                      </div>
                    )}
                  </div>

                  {/* Step 4: Common Mistake Comparison (❌ vs ✅) */}
                  {cardsBundle.grammar.commonMistake && (
                    <div className="grid gap-3 sm:grid-cols-2">
                      <div className="rounded-2xl border border-[var(--lm-danger)]/35 bg-[var(--lm-danger-soft)]/70 p-4 space-y-1">
                        <p className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--lm-danger)]">
                          ❌ Ko‘p uchraydigan xato
                        </p>
                        <p className="text-sm font-bold text-[var(--lm-ink)] line-through decoration-[var(--lm-danger)]">
                          {cardsBundle.grammar.commonMistake.wrongDe}
                        </p>
                      </div>
                      <div className="rounded-2xl border border-[var(--lm-success)]/35 bg-[var(--lm-success-soft)]/70 p-4 space-y-1">
                        <p className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--lm-success)]">
                          ✅ To‘g‘ri nemischa shakl
                        </p>
                        <p className="text-sm font-bold text-[var(--lm-ink)]">
                          {cardsBundle.grammar.commonMistake.correctDe}
                        </p>
                        <p className="text-xs leading-5 text-[var(--lm-ink-secondary)]">
                          {cardsBundle.grammar.commonMistake.reasonUz}
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Step 5: Interactive Mini-Drill + Yechimni ko‘rish */}
                  <div className="rounded-2xl border border-[var(--lm-border)] bg-[var(--lm-bg)] p-4 sm:p-5 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-xs font-extrabold uppercase tracking-wider text-[var(--lm-primary)]">
                        4. Tezkor mustahkamlash (1 savol)
                      </p>
                      <button
                        type="button"
                        onClick={() => setShowSolution((s) => !s)}
                        className="text-xs font-extrabold text-[var(--lm-primary)] underline cursor-pointer"
                      >
                        {showSolution ? "Yechimni yopish" : "📖 Yechimni ko‘rish"}
                      </button>
                    </div>

                    <p className="text-sm font-bold text-[var(--lm-ink)]">
                      {cardsBundle.grammar.drill.promptUz}
                    </p>

                    <div className="space-y-2">
                      {cardsBundle.grammar.drill.options.map((opt, idx) => {
                        const chosen = drillAnswer === idx;
                        const isRight =
                          idx === cardsBundle.grammar.drill.correctIndex;
                        const state =
                          drillAnswer === null
                            ? "default"
                            : isRight
                              ? "correct"
                              : chosen
                                ? "wrong"
                                : "default";
                        return (
                          <AnswerOption
                            key={opt}
                            state={state}
                            indexLabel={String(idx + 1)}
                            title={opt}
                            onClick={() => {
                              setDrillAnswer(idx);
                              setShowSolution(true);
                              if (isRight) markStepDone("grammar");
                            }}
                          />
                        );
                      })}
                    </div>

                    {showSolution && (
                      <div className="rounded-xl border border-[var(--lm-primary)]/30 bg-[var(--lm-primary-soft)] p-3.5 text-xs leading-5 text-[var(--lm-ink)]">
                        <strong className="font-extrabold">Yechim: </strong>
                        {cardsBundle.grammar.drill.explanationUz}
                      </div>
                    )}
                  </div>

                  {/* Next Step Footer */}
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                    <LummeoButton
                      variant="primary"
                      size="md"
                      onClick={() => markStepDone("grammar", "vocab")}
                      className="rounded-full"
                    >
                      Keyingi qadam: Lug‘at ({lesson.wordCount} so‘z) →
                    </LummeoButton>
                    <button
                      type="button"
                      onClick={startFinalTest}
                      className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-[var(--lm-border-strong)] bg-[var(--lm-bg)] px-5 text-xs font-extrabold text-[var(--lm-ink)] hover:border-[var(--lm-primary)] cursor-pointer"
                    >
                      To‘g‘ridan-to‘g‘ri Testni boshlash →
                    </button>
                  </div>
                </section>
              )}

              {/* TAB PANEL 2: ALPHABET / NUMBERS / DIALOG + VIDEO SUBTITLES */}
              {activeTab === "intro" && (
                <section className="space-y-4 rounded-[24px] border border-[var(--lm-border)] bg-[var(--lm-surface)] p-5 shadow-[var(--lm-shadow-card)] sm:p-7">
                  <div>
                    <p className="text-xs font-extrabold uppercase tracking-wider text-[var(--lm-primary)]">
                      {cardsBundle.introTitleUz}
                    </p>
                    <p className="mt-1 text-sm text-[var(--lm-ink-secondary)]">
                      {cardsBundle.introSubtitleUz}
                    </p>
                  </div>

                  {cardsBundle.introMode === "alphabet" && activeLetter && (
                    <div className="space-y-4">
                      <div className="grid grid-cols-5 gap-1.5 sm:grid-cols-10">
                        {cardsBundle.alphabetLetters.map((item, idx) => {
                          const isSel = idx === selectedAlphaIdx;
                          return (
                            <button
                              key={item.letter}
                              type="button"
                              onClick={() => {
                                setSelectedAlphaIdx(idx);
                                playGermanAudio(item.exampleDe, "slow");
                              }}
                              className={`min-h-[42px] rounded-xl border text-xs font-extrabold cursor-pointer ${
                                isSel
                                  ? "border-[var(--lm-primary)] bg-[var(--lm-primary)] text-[var(--lm-on-primary)]"
                                  : "border-[var(--lm-border)] bg-[var(--lm-bg)] text-[var(--lm-ink)] hover:border-[var(--lm-primary)]/50"
                              }`}
                            >
                              {item.letter.split(" ")[0]}
                            </button>
                          );
                        })}
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--lm-border)] bg-[var(--lm-bg)] p-4">
                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="font-display text-2xl font-extrabold text-[var(--lm-primary)]">
                              {activeLetter.letter}
                            </span>
                            <span className="font-mono text-xs text-[var(--lm-ink-muted)]">
                              {activeLetter.ipa} · «{activeLetter.uzbekSound}»
                            </span>
                          </div>
                          <p className="text-sm font-bold text-[var(--lm-ink)]">
                            Misol: {activeLetter.exampleDe} —{" "}
                            {activeLetter.exampleUz}
                          </p>
                          <p className="text-xs text-[var(--lm-ink-secondary)]">
                            {activeLetter.mouthTipUz}
                          </p>
                        </div>
                        <LummeoButton
                          size="sm"
                          variant="secondary"
                          onClick={() =>
                            playGermanAudio(activeLetter.exampleDe, "slow")
                          }
                        >
                          🔊 Eshitish
                        </LummeoButton>
                      </div>

                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold uppercase tracking-wider text-[var(--lm-ink-muted)]">
                            Fonetik birikmalar ({cardsBundle.phoneticCombos.length})
                          </span>
                          <button
                            type="button"
                            onClick={() => setShowAllCombos((v) => !v)}
                            className="text-xs font-extrabold text-[var(--lm-primary)] underline cursor-pointer"
                          >
                            {showAllCombos ? "Kamroq" : "Barchasini ko‘rish"}
                          </button>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {visibleCombos.map((combo) => (
                            <button
                              key={combo.id}
                              type="button"
                              onClick={() =>
                                playGermanAudio(
                                  combo.examples[0]?.de ?? combo.combo,
                                  "slow",
                                )
                              }
                              className="min-h-9 rounded-xl border border-[var(--lm-border)] bg-[var(--lm-bg)] px-3 py-1 text-xs font-bold text-[var(--lm-ink)] hover:border-[var(--lm-primary)] cursor-pointer"
                            >
                              {combo.combo} → {combo.uzbekSound}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  {cardsBundle.introMode === "numbers" && (
                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-3 rounded-2xl border border-[var(--lm-primary)]/30 bg-[var(--lm-bg)] p-4">
                        <div>
                          <span className="font-mono text-3xl font-extrabold text-[var(--lm-primary)]">
                            {activeNumber}
                          </span>
                          <p className="font-display text-lg font-bold text-[var(--lm-ink)]">
                            {germanNumWord}
                          </p>
                          <p className="text-xs text-[var(--lm-ink-muted)]">
                            21–99 sonlar teskari: birlik + und + o‘nlik
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              setActiveNumber((n) => Math.max(0, n - 1))
                            }
                            className="grid size-11 place-items-center rounded-xl border border-[var(--lm-border)] bg-[var(--lm-surface)] font-bold cursor-pointer"
                          >
                            −
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setActiveNumber((n) => Math.min(100, n + 1))
                            }
                            className="grid size-11 place-items-center rounded-xl border border-[var(--lm-border)] bg-[var(--lm-surface)] font-bold cursor-pointer"
                          >
                            +
                          </button>
                          <LummeoButton
                            size="sm"
                            onClick={() => playGermanAudio(germanNumWord, "slow")}
                          >
                            🔊
                          </LummeoButton>
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-1.5">
                        {NUMBER_PRESETS.map((num) => (
                          <button
                            key={num}
                            type="button"
                            onClick={() => {
                              setActiveNumber(num);
                              playGermanAudio(numberToGermanDe(num), "slow");
                            }}
                            className={`min-h-9 rounded-full border px-3 text-xs font-bold cursor-pointer ${
                              activeNumber === num
                                ? "border-[var(--lm-primary)] bg-[var(--lm-primary)] text-[var(--lm-on-primary)]"
                                : "border-[var(--lm-border)] bg-[var(--lm-bg)] text-[var(--lm-ink)]"
                            }`}
                          >
                            {num}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {cardsBundle.introMode === "kursraum" && (
                    <div className="grid gap-2.5 sm:grid-cols-2">
                      {cardsBundle.tprCommands.map((cmd) => (
                        <button
                          key={cmd.de}
                          type="button"
                          onClick={() => playGermanAudio(cmd.de, "slow")}
                          className="rounded-2xl border border-[var(--lm-border)] bg-[var(--lm-bg)] p-3.5 text-left hover:border-[var(--lm-primary)] cursor-pointer"
                        >
                          <p className="font-display text-sm font-bold text-[var(--lm-primary)]">
                            {cmd.de}
                          </p>
                          <p className="mt-0.5 text-xs font-semibold text-[var(--lm-ink)]">
                            {cmd.uz}
                          </p>
                          <p className="mt-0.5 text-[11px] text-[var(--lm-ink-muted)]">
                            {cmd.actionHintUz}
                          </p>
                        </button>
                      ))}
                    </div>
                  )}

                  {/* Video transcript lines for every lesson */}
                  {cardsBundle.videoTrack.lines &&
                    cardsBundle.videoTrack.lines.length > 0 && (
                      <div className="space-y-2 pt-2 border-t border-[var(--lm-border)]">
                        <p className="text-xs font-extrabold uppercase tracking-wider text-[var(--lm-ink-muted)]">
                          Video dialog matni (bosib tinglang)
                        </p>
                        <div className="space-y-2">
                          {cardsBundle.videoTrack.lines.slice(0, 6).map((line) => (
                            <button
                              key={line.de}
                              type="button"
                              onClick={() => playGermanAudio(line.de, "normal")}
                              className="flex w-full items-start justify-between gap-3 rounded-2xl border border-[var(--lm-border)] bg-[var(--lm-bg)] p-3 text-left hover:border-[var(--lm-primary)] cursor-pointer"
                            >
                              <div className="min-w-0">
                                <p className="text-sm font-bold text-[var(--lm-ink)]">
                                  {line.de}
                                </p>
                                <p className="mt-0.5 text-xs text-[var(--lm-ink-secondary)]">
                                  {line.uz}
                                </p>
                              </div>
                              <LummeoIcon
                                name="volume"
                                className="size-4 shrink-0 text-[var(--lm-primary)]"
                              />
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                  <div className="pt-2">
                    <LummeoButton
                      onClick={() => markStepDone("intro", "grammar")}
                      className="rounded-full"
                    >
                      Grammatikani ko‘rish →
                    </LummeoButton>
                  </div>
                </section>
              )}

              {/* TAB PANEL 3: VOCABULARY (DER/DIE/DAS + FLASHCARDS + LIST) */}
              {activeTab === "vocab" && (
                <section className="space-y-4 rounded-[24px] border border-[var(--lm-border)] bg-[var(--lm-surface)] p-5 shadow-[var(--lm-shadow-card)] sm:p-7">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="text-xs font-extrabold uppercase tracking-wider text-[var(--lm-primary)]">
                        Dars lug‘ati ({lesson.words.length} ta so‘z)
                      </p>
                      <p className="text-xs text-[var(--lm-ink-secondary)]">
                        der (ko‘k) · die (pushti) · das (yashil)
                      </p>
                    </div>
                    <div className="inline-flex rounded-xl border border-[var(--lm-border)] bg-[var(--lm-bg)] p-1">
                      {(["cards", "list"] as const).map((m) => (
                        <button
                          key={m}
                          type="button"
                          onClick={() => setVocabMode(m)}
                          className={`min-h-8 rounded-lg px-3 text-xs font-bold cursor-pointer ${
                            vocabMode === m
                              ? "bg-[var(--lm-primary)] text-[var(--lm-on-primary)]"
                              : "text-[var(--lm-ink-secondary)]"
                          }`}
                        >
                          {m === "cards" ? "Kartochka" : "Ro‘yxat"}
                        </button>
                      ))}
                    </div>
                  </div>

                  {vocabMode === "cards" && currentFlashWord ? (
                    <div className="space-y-3">
                      <div className="flex items-center justify-between text-xs font-bold text-[var(--lm-ink-muted)]">
                        <span>
                          So‘z {flashIdx + 1} / {lesson.words.length}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleToggleSaveWord(currentFlashWord)}
                          className="text-xs font-bold text-[var(--lm-primary)] underline cursor-pointer"
                        >
                          {savedLemmas.has(currentFlashWord.lemma.toLowerCase())
                            ? "✓ Saqlangan"
                            : "+ So‘zlarimga saqlash"}
                        </button>
                      </div>

                      <div className="rounded-2xl border border-[var(--lm-border)] bg-[var(--lm-bg)] p-6 text-center space-y-3">
                        {currentFlashWord.article && (
                          <div className="flex justify-center">
                            <ArticleChip
                              article={currentFlashWord.article}
                              size="sm"
                            />
                          </div>
                        )}
                        <p className="font-display text-2xl font-extrabold text-[var(--lm-ink)]">
                          {currentFlashWord.article
                            ? `${currentFlashWord.article} ${currentFlashWord.lemma}`
                            : currentFlashWord.lemma}
                        </p>
                        {currentFlashWord.ipa && (
                          <p className="font-mono text-xs text-[var(--lm-ink-muted)]">
                            {currentFlashWord.ipa}
                          </p>
                        )}
                        {flashRevealed ? (
                          <div className="space-y-1 border-t border-[var(--lm-border)] pt-3">
                            <p className="text-base font-bold text-[var(--lm-primary)]">
                              {currentFlashWord.translationUz}
                            </p>
                            <p className="text-xs text-[var(--lm-ink-secondary)]">
                              “{currentFlashWord.exampleDe}” —{" "}
                              {currentFlashWord.exampleUz}
                            </p>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setFlashRevealed(true)}
                            className="min-h-10 rounded-full border border-[var(--lm-border-strong)] bg-[var(--lm-surface)] px-5 text-xs font-bold text-[var(--lm-ink)] cursor-pointer"
                          >
                            Tarjimasini ko‘rish
                          </button>
                        )}
                        <div className="flex items-center justify-center gap-2 pt-2">
                          <LummeoButton
                            size="sm"
                            variant="secondary"
                            onClick={() =>
                              playGermanAudio(
                                currentFlashWord.article
                                  ? `${currentFlashWord.article} ${currentFlashWord.lemma}`
                                  : currentFlashWord.lemma,
                                "slow",
                              )
                            }
                          >
                            0.7x
                          </LummeoButton>
                          <LummeoButton
                            size="sm"
                            onClick={() =>
                              playGermanAudio(
                                currentFlashWord.article
                                  ? `${currentFlashWord.article} ${currentFlashWord.lemma}`
                                  : currentFlashWord.lemma,
                                "normal",
                              )
                            }
                          >
                            🔊 Eshitish
                          </LummeoButton>
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-2">
                        <LummeoButton
                          size="sm"
                          variant="secondary"
                          disabled={flashIdx === 0}
                          onClick={() => {
                            setFlashIdx((i) => Math.max(0, i - 1));
                            setFlashRevealed(false);
                          }}
                        >
                          ← Oldingi
                        </LummeoButton>
                        <LummeoButton
                          size="sm"
                          onClick={() => {
                            if (flashIdx + 1 < lesson.words.length) {
                              setFlashIdx((i) => i + 1);
                              setFlashRevealed(false);
                            } else {
                              markStepDone("vocab", "homework");
                            }
                          }}
                        >
                          {flashIdx + 1 < lesson.words.length
                            ? "Keyingi so‘z →"
                            : "Uy vazifasiga o‘tish →"}
                        </LummeoButton>
                      </div>
                    </div>
                  ) : (
                    <div className="divide-y divide-[var(--lm-border)] rounded-2xl border border-[var(--lm-border)] bg-[var(--lm-bg)]">
                      {lesson.words.map((w) => {
                        const isSaved = savedLemmas.has(w.lemma.toLowerCase());
                        return (
                          <div
                            key={w.id}
                            className="flex flex-wrap items-center justify-between gap-2 px-4 py-3"
                          >
                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5">
                                {w.article && (
                                  <ArticleChip article={w.article} size="sm" />
                                )}
                                <span className="font-display text-sm font-extrabold text-[var(--lm-ink)]">
                                  {w.lemma}
                                </span>
                                {w.ipa && (
                                  <span className="font-mono text-[11px] text-[var(--lm-ink-muted)]">
                                    {w.ipa}
                                  </span>
                                )}
                              </div>
                              <p className="text-xs text-[var(--lm-ink-secondary)]">
                                {w.translationUz}
                              </p>
                            </div>
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() =>
                                  playGermanAudio(
                                    w.article
                                      ? `${w.article} ${w.lemma}`
                                      : w.lemma,
                                    "normal",
                                  )
                                }
                                className="grid size-9 place-items-center rounded-full border border-[var(--lm-border)] bg-[var(--lm-surface)] text-[var(--lm-primary)] cursor-pointer"
                              >
                                <LummeoIcon name="volume" className="size-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleToggleSaveWord(w)}
                                className="min-h-9 rounded-full border border-[var(--lm-border)] bg-[var(--lm-surface)] px-3 text-xs font-bold text-[var(--lm-ink)] cursor-pointer"
                              >
                                {isSaved ? "✓" : "Saqlash"}
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  <div className="pt-2">
                    <LummeoButton
                      onClick={() => markStepDone("vocab", "homework")}
                      className="rounded-full"
                    >
                      Lug‘atni tugatdim → Uy vazifasi
                    </LummeoButton>
                  </div>
                </section>
              )}

              {/* TAB PANEL 4: HOMEWORK (UY VAZIFASI) */}
              {activeTab === "homework" && (
                <section className="space-y-4 rounded-[24px] border border-[var(--lm-border)] bg-[var(--lm-surface)] p-5 shadow-[var(--lm-shadow-card)] sm:p-7">
                  <div>
                    <p className="text-xs font-extrabold uppercase tracking-wider text-[var(--lm-primary)]">
                      UY VAZIFASI · HOMEWORK
                    </p>
                    <h2 className="mt-1 font-display text-xl font-extrabold text-[var(--lm-ink)]">
                      Bugungi mavzuda 2 ta mustaqil gap yozing
                    </h2>
                    <p className="mt-1 text-sm text-[var(--lm-ink-secondary)]">
                      Yuqoridagi videoda va grammatikada o‘rganilgan qolipdan
                      foydalanib nemischa gap tuzing.
                    </p>
                  </div>

                  {cardsBundle.grammar.canDoChecksUz && (
                    <div className="rounded-2xl border border-[var(--lm-border)] bg-[var(--lm-bg)] p-4 space-y-2">
                      <p className="text-xs font-bold uppercase tracking-wider text-[var(--lm-ink-muted)]">
                        O‘z-o‘zini tekshirish mezonlari:
                      </p>
                      <ul className="space-y-1.5">
                        {cardsBundle.grammar.canDoChecksUz.map((c) => (
                          <li
                            key={c}
                            className="flex items-start gap-2 text-xs sm:text-sm text-[var(--lm-ink)]"
                          >
                            <span className="text-[var(--lm-success)] font-bold">
                              ✓
                            </span>
                            <span>{c}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  <Textarea
                    label="Sizning nemischa javobingiz:"
                    value={homeworkDraft}
                    onChange={(e) => setHomeworkDraft(e.target.value)}
                    placeholder={`Masalan: ${cardsBundle.grammar.exampleDe}`}
                    rows={3}
                  />

                  <div className="flex flex-wrap items-center gap-3">
                    <LummeoButton
                      onClick={() => {
                        setHomeworkDone(true);
                        markStepDone("grammar", "test");
                      }}
                      className="rounded-full"
                    >
                      Vazifani bajarilgan deb belgilash → Test
                    </LummeoButton>
                    <button
                      type="button"
                      onClick={() => setShowHomeworkSample((v) => !v)}
                      className="text-xs font-extrabold text-[var(--lm-primary)] underline cursor-pointer"
                    >
                      {showHomeworkSample
                        ? "Namunani yopish"
                        : "Namunaviy javobni ko‘rish"}
                    </button>
                  </div>

                  {showHomeworkSample && (
                    <div className="rounded-2xl border border-[var(--lm-primary)]/25 bg-[var(--lm-primary-soft)] p-4 text-xs sm:text-sm space-y-1">
                      <p className="font-bold text-[var(--lm-primary)]">
                        Namuna:
                      </p>
                      <p className="font-extrabold text-[var(--lm-ink)]">
                        {cardsBundle.grammar.exampleDe}
                      </p>
                      <p className="text-[var(--lm-ink-secondary)]">
                        {cardsBundle.grammar.exampleUz}
                      </p>
                    </div>
                  )}
                </section>
              )}

              {/* TAB PANEL 5: FINAL TEST LAUNCHER */}
              {activeTab === "test" && (
                <section className="space-y-4 rounded-[24px] border border-[var(--lm-border)] bg-[var(--lm-surface)] p-5 shadow-[var(--lm-shadow-card)] sm:p-7">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="text-xs font-extrabold uppercase tracking-wider text-[var(--lm-primary)]">
                        YAKUNIY NAZORAT TESTI
                      </p>
                      <h2 className="mt-1 font-display text-xl font-extrabold text-[var(--lm-ink)]">
                        Keyingi bo‘limni ochish uchun {LESSON_PASS_THRESHOLD}%+
                        natija to‘plang
                      </h2>
                    </div>
                    <Badge tone={passed ? "success" : "amber"}>
                      {passed
                        ? `Eng yaxshi: ${progress?.bestScore}%`
                        : `${LESSON_PASS_THRESHOLD}%+ mezon`}
                    </Badge>
                  </div>

                  <ProgressBar
                    value={(cardsCompletedCount / 4) * 100}
                    label="Dars bosqichlari"
                    tone="primary"
                  />

                  <div className="rounded-2xl border border-[var(--lm-border)] bg-[var(--lm-bg)] p-4 space-y-2.5">
                    <p className="text-xs font-extrabold uppercase tracking-wider text-[var(--lm-ink-muted)]">
                      Mashq yo‘nalishlari
                    </p>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        disabled={!hasReadingActivity}
                        onClick={() => toggleDirection("lesen")}
                        className={`min-h-9 rounded-full border px-3.5 text-xs font-bold cursor-pointer ${
                          directions.includes("lesen")
                            ? "border-[var(--lm-primary)] bg-[var(--lm-primary-soft)] text-[var(--lm-primary)]"
                            : "border-[var(--lm-border)] bg-[var(--lm-surface)] text-[var(--lm-ink-secondary)]"
                        }`}
                      >
                        ✓ O‘qish (Lesen)
                      </button>
                      <button
                        type="button"
                        disabled={!hasListeningActivity}
                        onClick={() => toggleDirection("hoeren")}
                        className={`min-h-9 rounded-full border px-3.5 text-xs font-bold cursor-pointer ${
                          directions.includes("hoeren")
                            ? "border-[var(--lm-primary)] bg-[var(--lm-primary-soft)] text-[var(--lm-primary)]"
                            : "border-[var(--lm-border)] bg-[var(--lm-surface)] text-[var(--lm-ink-secondary)]"
                        }`}
                      >
                        ✓ Tinglash (Hören)
                      </button>
                      {hasEssayActivity && (
                        <button
                          type="button"
                          onClick={() => setIncludeEssay((v) => !v)}
                          className={`min-h-9 rounded-full border px-3.5 text-xs font-bold cursor-pointer ${
                            includeEssay
                              ? "border-[var(--lm-primary)] bg-[var(--lm-primary-soft)] text-[var(--lm-primary)]"
                              : "border-[var(--lm-border)] bg-[var(--lm-surface)] text-[var(--lm-ink-secondary)]"
                          }`}
                        >
                          {includeEssay ? "✓ Yozma mashq" : "+ Yozma mashq"}
                        </button>
                      )}
                    </div>
                  </div>

                  <LummeoButton
                    size="lg"
                    fullWidth
                    onClick={startFinalTest}
                    className="rounded-full"
                  >
                    {passed
                      ? `Testni qayta topshirish (${progress?.bestScore}%) →`
                      : `Yakuniy testni boshlash (${LESSON_PASS_THRESHOLD}%+ kerak) →`}
                  </LummeoButton>
                </section>
              )}
            </div>

            {/* RIGHT SIDEBAR: USTOZATION COURSE PLAYLIST & STEP TRACKER */}
            <aside className="space-y-4 lg:sticky lg:top-20">
              <div className="rounded-[24px] border border-[var(--lm-border)] bg-[var(--lm-surface)] p-5 shadow-[var(--lm-shadow-card)] space-y-4">
                <div className="border-b border-[var(--lm-border)] pb-3">
                  <p className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-[var(--lm-primary)]">
                    {String(unit.order).padStart(2, "0")} · BO‘LIM DASTURI
                  </p>
                  <h2 className="mt-1 font-display text-base font-extrabold text-[var(--lm-ink)]">
                    {unit.titleUz}
                  </h2>
                </div>

                {/* Steps inside current lesson */}
                <div className="space-y-1.5">
                  {[
                    {
                      tab: "grammar" as const,
                      title: "Video & Grammatika",
                      sub: "Sodda tushuntirish + formula",
                      done: Boolean(doneForLesson.grammar || passed),
                    },
                    {
                      tab: "intro" as const,
                      title:
                        cardsBundle.introMode === "alphabet"
                          ? "Alifbo va tovushlar"
                          : cardsBundle.introMode === "numbers"
                            ? "Sonlar (0–100)"
                            : "Dialog & Video matni",
                      sub: "Talaffuz va audio mashq",
                      done: Boolean(doneForLesson.intro || passed),
                    },
                    {
                      tab: "vocab" as const,
                      title: `Lug‘at (${lesson.wordCount} so‘z)`,
                      sub: "der / die / das kartochkalari",
                      done: Boolean(doneForLesson.vocab || passed),
                    },
                    {
                      tab: "homework" as const,
                      title: "Uy vazifasi",
                      sub: "Amaliy gap tuzish",
                      done: Boolean(homeworkDone || passed),
                    },
                    {
                      tab: "test" as const,
                      title: "Yakuniy Test",
                      sub: `${LESSON_PASS_THRESHOLD}%+ o‘tish mezoni`,
                      done: passed,
                    },
                  ].map((item, idx) => {
                    const active = activeTab === item.tab;
                    return (
                      <button
                        key={item.tab}
                        type="button"
                        onClick={() => setActiveTab(item.tab)}
                        className={`flex w-full items-center justify-between gap-2 rounded-xl border px-3 py-2.5 text-left cursor-pointer transition-colors ${
                          active
                            ? "border-[var(--lm-primary)] bg-[var(--lm-primary-soft)]"
                            : "border-[var(--lm-border)] bg-[var(--lm-bg)] hover:border-[var(--lm-primary)]/40"
                        }`}
                      >
                        <div className="flex min-w-0 items-center gap-2.5">
                          <span
                            className={`grid size-6 shrink-0 place-items-center rounded-full text-[11px] font-extrabold ${
                              item.done
                                ? "bg-[var(--lm-success)] text-white"
                                : active
                                  ? "bg-[var(--lm-primary)] text-white"
                                  : "bg-[var(--lm-surface)] text-[var(--lm-ink-muted)]"
                            }`}
                          >
                            {item.done ? "✓" : idx + 1}
                          </span>
                          <div className="min-w-0">
                            <p className="truncate text-xs font-extrabold text-[var(--lm-ink)]">
                              {item.title}
                            </p>
                            <p className="truncate text-[11px] text-[var(--lm-ink-muted)]">
                              {item.sub}
                            </p>
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Other lessons in same unit */}
                {unit.lessons.length > 1 && (
                  <div className="space-y-1.5 border-t border-[var(--lm-border)] pt-3">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--lm-ink-muted)]">
                      Shu bo‘limdagi darslar
                    </p>
                    {unit.lessons.map((ul) => {
                      const isCur = ul.id === lesson.id;
                      const ulPassed = isLessonPassed(
                        progressMap[ul.id]?.bestScore ?? 0,
                      );
                      return (
                        <Link
                          key={ul.id}
                          href={`/lesson/${ul.id}`}
                          className={`flex items-center justify-between gap-2 rounded-xl px-3 py-2 text-xs font-bold transition-colors ${
                            isCur
                              ? "bg-[var(--lm-primary)] text-[var(--lm-on-primary)]"
                              : "bg-[var(--lm-bg)] text-[var(--lm-ink)] hover:bg-[var(--lm-surface-muted)]"
                          }`}
                        >
                          <span className="truncate">{ul.titleUz}</span>
                          <span>{ulPassed ? "✓" : isCur ? "●" : "→"}</span>
                        </Link>
                      );
                    })}
                  </div>
                )}

                <LummeoButton
                  fullWidth
                  onClick={startFinalTest}
                  className="rounded-full"
                >
                  Yakuniy testni boshlash →
                </LummeoButton>
              </div>

              <div className="rounded-[24px] border border-[var(--lm-border)] bg-[var(--lm-surface)] p-4 shadow-[var(--lm-shadow-card)] space-y-2">
                <p className="text-xs font-extrabold text-[var(--lm-ink)]">
                  Qoida bo‘yicha savol bormi?
                </p>
                <p className="text-xs text-[var(--lm-ink-secondary)]">
                  AI Repetitor o‘zbek tili bilan solishtirib darhol tushuntirib
                  beradi.
                </p>
                <Link
                  href="/tutor"
                  className="inline-flex min-h-9 w-full items-center justify-center rounded-full border border-[var(--lm-border-strong)] bg-[var(--lm-bg)] px-3 text-xs font-bold text-[var(--lm-primary)] hover:border-[var(--lm-primary)]"
                >
                  AI Repetitordan so‘rash →
                </Link>
              </div>
            </aside>
          </div>
        )}
      </div>
    </Shell>
  );
}
