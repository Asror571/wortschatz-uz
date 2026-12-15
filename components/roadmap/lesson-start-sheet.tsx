"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import type { RoadmapLesson } from "@/lib/roadmap/curriculum";
import type { LessonProgressRecord } from "@/lib/roadmap/progress-store";
import { LESSON_PASS_THRESHOLD, isLessonPassed } from "@/packages/gamification";
import {
  getLessonModuleCards,
  loadLessonCardCompletionMap,
  markLessonCardDone,
  numberToGermanDe,
  type LessonCardCompletionMap,
  type LessonCardKey,
} from "@/lib/roadmap/lesson-module-cards";
import {
  loadSavedSearchWords,
  toggleSavedSearchWord,
} from "@/lib/search/saved-words-store";
import { playGermanAudio } from "@/components/search/word-detail-sheet";
import {
  AnswerOption,
  ArticleChip,
  Badge,
  BottomSheet,
  Chip,
  LockedItem,
  LumiMascot,
  LummeoButton,
  LummeoIcon,
  ProgressBar,
} from "@/components/lummeo";

export interface LessonStartSheetProps {
  lesson: RoadmapLesson | null;
  status: "locked" | "available" | "current" | "completed";
  initialCard?: LessonCardKey;
  progress?: LessonProgressRecord;
  downloaded: boolean;
  onToggleDownload: (lessonId: string) => void;
  onClose: () => void;
}

const NUMBER_PRESETS = [0, 7, 12, 17, 21, 35, 50, 84, 100] as const;

export function LessonStartSheet({
  lesson,
  status,
  initialCard = "intro",
  progress,
  downloaded,
  onToggleDownload,
  onClose,
}: LessonStartSheetProps) {
  const router = useRouter();
  const workspaceRef = useRef<HTMLDivElement>(null);

  const [sheetPrefs, setSheetPrefs] = useState<{
    lessonId: string;
    directions: Array<"lesen" | "hoeren">;
    includeEssay: boolean;
  } | null>(null);
  const [activeCard, setActiveCard] = useState<LessonCardKey>("intro");
  const [cardDoneMap, setCardDoneMap] = useState<LessonCardCompletionMap>({});
  const [savedLemmas, setSavedLemmas] = useState<Set<string>>(new Set());

  // Card 1 states
  const [selectedAlphaIdx, setSelectedAlphaIdx] = useState(0);
  const [showAllCombos, setShowAllCombos] = useState(false);
  const [activeNumber, setActiveNumber] = useState(21);

  // Card 2 states (Flashcard vs List)
  const [vocabMode, setVocabMode] = useState<"cards" | "list">("cards");
  const [flashIdx, setFlashIdx] = useState(0);
  const [flashRevealed, setFlashRevealed] = useState(false);

  // Card 3 states
  const [drillAnswer, setDrillAnswer] = useState<number | null>(null);
  const [showSolution, setShowSolution] = useState(false);

  useEffect(() => {
    queueMicrotask(() => {
      setCardDoneMap(loadLessonCardCompletionMap());
      setSavedLemmas(
        new Set(loadSavedSearchWords().map((w) => w.lemma.toLowerCase())),
      );
    });
  }, []);

  useEffect(() => {
    if (!lesson) return;
    queueMicrotask(() => {
      setActiveCard(initialCard);
      setSelectedAlphaIdx(0);
      setShowAllCombos(false);
      setActiveNumber(21);
      setVocabMode("cards");
      setFlashIdx(0);
      setFlashRevealed(false);
      setDrillAnswer(null);
      setShowSolution(false);
    });
  }, [lesson, initialCard]);

  const cardsBundle = useMemo(
    () => (lesson ? getLessonModuleCards(lesson) : null),
    [lesson],
  );

  if (!lesson || !cardsBundle) return null;

  const directions: Array<"lesen" | "hoeren"> =
    sheetPrefs?.lessonId === lesson.id ? sheetPrefs.directions : ["lesen", "hoeren"];
  const includeEssay =
    sheetPrefs?.lessonId === lesson.id ? sheetPrefs.includeEssay : false;

  const hasEssayActivity = lesson.activities.some((a) => a.type === "essay");
  const hasReadingActivity = lesson.activities.some((a) => a.type === "reading");
  const hasListeningActivity = lesson.activities.some((a) => a.type === "listening");

  const doneForLesson = cardDoneMap[lesson.id] ?? {};
  const passed = progress ? isLessonPassed(progress.bestScore) : false;

  function selectCardTab(card: LessonCardKey) {
    setActiveCard(card);
    requestAnimationFrame(() => {
      workspaceRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "nearest",
      });
    });
  }

  function completeCurrentAndMove(current: LessonCardKey, next: LessonCardKey) {
    if (!lesson) return;
    setCardDoneMap(markLessonCardDone(lesson.id, current));
    selectCardTab(next);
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
    if (!lesson) return;
    const prev = directions;
    const next = prev.includes(dir)
      ? prev.length === 1
        ? prev
        : prev.filter((d) => d !== dir)
      : [...prev, dir];
    setSheetPrefs({
      lessonId: lesson.id,
      directions: next,
      includeEssay,
    });
  }

  function startLessonTest() {
    if (!lesson) return;
    markLessonCardDone(lesson.id, "intro");
    markLessonCardDone(lesson.id, "vocab");
    markLessonCardDone(lesson.id, "grammar");
    const params = new URLSearchParams();
    params.set("dirs", directions.join(","));
    if (includeEssay) params.set("essay", "1");
    onClose();
    router.push(`/lesson/${lesson.id}?${params.toString()}`);
  }

  const modalTitle =
    lesson.titleUz.startsWith("Dars ") || /^\d+-dars/.test(lesson.titleUz)
      ? lesson.titleUz
      : `Dars ${lesson.number}: ${lesson.titleUz}`;

  const fourCards: Array<{
    key: LessonCardKey;
    num: string;
    title: string;
    subtitle: string;
    icon: "sparkles" | "cards" | "book" | "target";
    done: boolean;
  }> = [
    {
      key: "intro",
      num: "1",
      title: cardsBundle.introMode === "alphabet" ? "Alifbo" : "Mavzu",
      subtitle:
        cardsBundle.introMode === "alphabet"
          ? "30 harf · IPA"
          : cardsBundle.introMode === "numbers"
            ? "Sonlar 0–100"
            : "Dialog · kirish",
      icon: "sparkles",
      done: Boolean(doneForLesson.intro || passed),
    },
    {
      key: "vocab",
      num: "2",
      title: "Lug‘at",
      subtitle: `${lesson.wordCount} ta so‘z`,
      icon: "cards",
      done: Boolean(doneForLesson.vocab || passed),
    },
    {
      key: "grammar",
      num: "3",
      title: "Grammatika",
      subtitle: "Qoida + yechim",
      icon: "book",
      done: Boolean(doneForLesson.grammar || passed),
    },
    {
      key: "test",
      num: "4",
      title: "Test",
      subtitle: passed
        ? `${progress?.bestScore ?? 90}% · O‘tildi`
        : `${LESSON_PASS_THRESHOLD}%+ kerak`,
      icon: "target",
      done: passed,
    },
  ];

  const activeLetter =
    cardsBundle.alphabetLetters[selectedAlphaIdx] ?? cardsBundle.alphabetLetters[0];
  const visibleCombos = showAllCombos
    ? cardsBundle.phoneticCombos
    : cardsBundle.phoneticCombos.slice(0, 6);
  const currentFlashWord = lesson.words[flashIdx] ?? lesson.words[0];
  const germanNumWord = numberToGermanDe(activeNumber);

  return (
    <BottomSheet
      open={Boolean(lesson)}
      onClose={onClose}
      title={modalTitle}
      className="max-w-2xl sm:mb-6 sm:rounded-[24px]"
      footer={
        status === "locked" ? (
          <LummeoButton variant="secondary" fullWidth onClick={onClose}>
            Tushunarli
          </LummeoButton>
        ) : (
          <LummeoButton size="lg" fullWidth onClick={startLessonTest}>
            {passed
              ? `Testni qayta topshirish (${progress?.bestScore}%)`
              : `Testni boshlash (${LESSON_PASS_THRESHOLD}%+ kerak)`}
          </LummeoButton>
        )
      }
    >
      <div className="space-y-3.5">
        {/* Compact Header Badges & Offline Button */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <Badge tone="indigo">{lesson.level}</Badge>
            <Badge tone="neutral">{lesson.wordCount} so‘z</Badge>
            <Badge tone="amber">{LESSON_PASS_THRESHOLD}%+ mezon</Badge>
          </div>
          <button
            type="button"
            onClick={() => onToggleDownload(lesson.id)}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[var(--lm-border)] bg-[var(--lm-surface-muted)] px-3 text-xs font-bold text-[var(--lm-ink-secondary)] hover:text-[var(--lm-primary)] cursor-pointer touch-manipulation"
          >
            <LummeoIcon name={downloaded ? "check" : "download"} className="size-3.5" />
            {downloaded ? "Oflayn yuklangan" : "Oflayn yuklash"}
          </button>
        </div>

        {/* LOCKED VARIANT */}
        {status === "locked" ? (
          <div className="space-y-3">
            <LockedItem
              title={lesson.titleUz}
              reason={`Oldingi bo‘lim testini kamida ${LESSON_PASS_THRESHOLD}% natija bilan tugating`}
              badgeText={`Yopiq · ${LESSON_PASS_THRESHOLD}%+ kerak`}
            />
            <div className="grid grid-cols-2 gap-2 opacity-65">
              {fourCards.map((c) => (
                <div
                  key={c.key}
                  className="rounded-2xl border border-[var(--lm-border)] bg-[var(--lm-surface-muted)] p-3"
                >
                  <p className="text-xs font-extrabold text-[var(--lm-ink)]">
                    {c.num}. {c.title}
                  </p>
                  <p className="mt-0.5 text-[11px] text-[var(--lm-ink-muted)]">
                    {c.subtitle}
                  </p>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <>
            {/* Compact Status Banner when user already attempted this lesson */}
            {progress && (
              <div
                className={`flex items-center justify-between gap-3 rounded-[16px] border px-3 py-2.5 ${
                  passed
                    ? "border-[var(--lm-success)]/35 bg-[var(--lm-success-soft)]"
                    : "border-[var(--lm-amber)]/40 bg-[var(--lm-amber-soft)]"
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <LumiMascot pose={passed ? "trophy" : "think"} size={38} />
                  <div className="min-w-0">
                    <p className="truncate text-xs sm:text-sm font-bold text-[var(--lm-ink)]">
                      {passed
                        ? `O‘tildi · ${progress.bestScore}%`
                        : `Natija: ${progress.bestScore}% (${LESSON_PASS_THRESHOLD}%+ kerak)`}
                    </p>
                    <p className="text-xs tracking-widest text-[#F59E0B]">
                      {"★".repeat(progress.stars)}
                      {"☆".repeat(3 - progress.stars)}
                    </p>
                  </div>
                </div>
                <Badge tone={passed ? "success" : "amber"}>
                  {passed ? "Keyingi ochiq ✓" : "Qayta urining"}
                </Badge>
              </div>
            )}

            {/* 4-CARD STEP NAVIGATION (Ibrat Academy Flow) */}
            <div
              role="tablist"
              aria-label="Bo‘limdagi 4 ta karta"
              className="grid grid-cols-2 gap-2"
            >
              {fourCards.map((c) => {
                const active = activeCard === c.key;
                return (
                  <button
                    key={c.key}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => selectCardTab(c.key)}
                    className={`flex min-h-[64px] items-center justify-between gap-2 rounded-[16px] border px-3 py-2.5 text-left transition-all cursor-pointer touch-manipulation ${
                      active
                        ? "border-2 border-[var(--lm-primary)] bg-[var(--lm-primary-soft)] shadow-xs"
                        : c.done
                          ? "border-[var(--lm-success)]/45 bg-[var(--lm-success-soft)]/60"
                          : "border-[var(--lm-border)] bg-[var(--lm-surface-muted)] hover:border-[var(--lm-primary)]/40"
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span
                          className={`grid size-5 shrink-0 place-items-center rounded-md text-[11px] font-extrabold ${
                            active
                              ? "bg-[var(--lm-primary)] text-white"
                              : "bg-[var(--lm-surface)] text-[var(--lm-ink-secondary)]"
                          }`}
                        >
                          {c.num}
                        </span>
                        <span className="truncate text-sm font-bold text-[var(--lm-ink)]">
                          {c.title}
                        </span>
                      </div>
                      <p className="mt-0.5 truncate text-[11px] font-medium text-[var(--lm-ink-secondary)]">
                        {c.subtitle}
                      </p>
                    </div>
                    {c.done ? (
                      <span className="grid size-5 shrink-0 place-items-center rounded-full bg-[var(--lm-success)] text-[10px] font-extrabold text-white">
                        ✓
                      </span>
                    ) : (
                      <LummeoIcon
                        name={c.icon}
                        className="size-4 shrink-0 text-[var(--lm-primary)]"
                      />
                    )}
                  </button>
                );
              })}
            </div>

            <div ref={workspaceRef} role="tabpanel" className="scroll-mt-2">
              {/* CARD 1: ALIFBO / SONLAR / KURSRAUM / MAVZU DIALOGI */}
              {activeCard === "intro" && (
                <div className="space-y-3 rounded-[18px] border border-[var(--lm-border)] bg-[var(--lm-surface-muted)]/60 p-3.5">
                  <div>
                    <p className="text-xs font-extrabold uppercase tracking-wider text-[var(--lm-primary)]">
                      1-karta · {cardsBundle.introTitleUz}
                    </p>
                    <p className="mt-0.5 text-xs text-[var(--lm-ink-secondary)]">
                      {cardsBundle.introSubtitleUz}
                    </p>
                  </div>

                  {cardsBundle.introMode === "alphabet" && activeLetter && (
                    <div className="space-y-3">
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
                              className={`min-h-[42px] rounded-xl border text-xs font-extrabold cursor-pointer touch-manipulation ${
                                isSel
                                  ? "border-[var(--lm-primary)] bg-[var(--lm-primary)] text-white"
                                  : "border-[var(--lm-border)] bg-[var(--lm-surface)] text-[var(--lm-ink)] hover:border-[var(--lm-primary)]/50"
                              }`}
                            >
                              {item.letter.split(" ")[0]}
                            </button>
                          );
                        })}
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[var(--lm-border)] bg-[var(--lm-surface)] p-3 text-xs">
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-display text-lg font-extrabold text-[var(--lm-primary)]">
                              {activeLetter.letter}
                            </span>
                            <span className="font-mono text-[11px] text-[var(--lm-ink-muted)]">
                              {activeLetter.ipa} · «{activeLetter.uzbekSound}»
                            </span>
                          </div>
                          <p className="mt-1 font-semibold text-[var(--lm-ink)]">
                            Misol: {activeLetter.exampleDe} — {activeLetter.exampleUz}
                          </p>
                          <p className="mt-0.5 text-[11px] text-[var(--lm-ink-secondary)]">
                            {activeLetter.mouthTipUz}
                          </p>
                        </div>
                        <LummeoButton
                          size="sm"
                          variant="secondary"
                          onClick={() => playGermanAudio(activeLetter.exampleDe, "slow")}
                        >
                          🔊 Eshitish
                        </LummeoButton>
                      </div>

                      <div className="space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--lm-ink-muted)]">
                            Fonetik birikmalar ({cardsBundle.phoneticCombos.length})
                          </span>
                          <button
                            type="button"
                            onClick={() => setShowAllCombos((v) => !v)}
                            className="min-h-[32px] text-[11px] font-extrabold text-[var(--lm-primary)] underline cursor-pointer"
                          >
                            {showAllCombos ? "Kamroq" : "Barchasini ko‘rish (14)"}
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
                              className="min-h-[36px] rounded-lg border border-[var(--lm-border)] bg-[var(--lm-surface)] px-2.5 py-1 text-[11px] font-bold text-[var(--lm-ink)] hover:border-[var(--lm-primary)] cursor-pointer touch-manipulation"
                            >
                              {combo.combo} → {combo.uzbekSound} (
                              {combo.examples[0]?.de ?? combo.ipa})
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  {cardsBundle.introMode === "numbers" && (
                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-3 rounded-2xl border border-[var(--lm-primary)]/30 bg-[var(--lm-surface)] p-3">
                        <div className="min-w-0">
                          <span className="font-mono text-2xl font-extrabold text-[var(--lm-primary)]">
                            {activeNumber}
                          </span>
                          <p className="font-display text-base font-bold text-[var(--lm-ink)]">
                            {germanNumWord}
                          </p>
                          <p className="text-[11px] text-[var(--lm-ink-muted)]">
                            21–99 sonlar teskari: birlik + und + o‘nlik
                          </p>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            aria-label="Sonni kamaytirish"
                            onClick={() =>
                              setActiveNumber((n) => Math.max(0, n - 1))
                            }
                            className="grid size-11 place-items-center rounded-xl border border-[var(--lm-border)] bg-[var(--lm-surface-muted)] text-base font-bold cursor-pointer"
                          >
                            −
                          </button>
                          <button
                            type="button"
                            aria-label="Sonni oshirish"
                            onClick={() =>
                              setActiveNumber((n) => Math.min(100, n + 1))
                            }
                            className="grid size-11 place-items-center rounded-xl border border-[var(--lm-border)] bg-[var(--lm-surface-muted)] text-base font-bold cursor-pointer"
                          >
                            +
                          </button>
                          <LummeoButton
                            size="sm"
                            variant="secondary"
                            onClick={() => playGermanAudio(germanNumWord, "slow")}
                          >
                            🔊
                          </LummeoButton>
                        </div>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={100}
                        value={activeNumber}
                        aria-label="0 dan 100 gacha son tanlash"
                        onChange={(e) => setActiveNumber(Number(e.target.value))}
                        className="w-full accent-[var(--lm-primary)]"
                      />
                      <div className="flex flex-wrap gap-1.5">
                        {NUMBER_PRESETS.map((n) => (
                          <button
                            key={n}
                            type="button"
                            onClick={() => {
                              setActiveNumber(n);
                              playGermanAudio(numberToGermanDe(n), "slow");
                            }}
                            className={`min-h-[38px] rounded-xl border px-2.5 text-xs font-extrabold cursor-pointer ${
                              activeNumber === n
                                ? "border-[var(--lm-primary)] bg-[var(--lm-primary)] text-white"
                                : "border-[var(--lm-border)] bg-[var(--lm-surface)] text-[var(--lm-ink)]"
                            }`}
                          >
                            {n} · {numberToGermanDe(n)}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {cardsBundle.introMode === "kursraum" && (
                    <div className="grid gap-2 sm:grid-cols-2">
                      {cardsBundle.tprCommands.map((cmd) => (
                        <button
                          key={cmd.de}
                          type="button"
                          onClick={() => playGermanAudio(cmd.de, "slow")}
                          className="min-h-[52px] rounded-xl border border-[var(--lm-border)] bg-[var(--lm-surface)] p-2.5 text-left hover:border-[var(--lm-primary)] cursor-pointer touch-manipulation"
                        >
                          <p className="text-xs font-extrabold text-[var(--lm-ink)]">
                            {cmd.de}
                          </p>
                          <p className="mt-0.5 text-[11px] text-[var(--lm-primary)]">
                            {cmd.uz}
                          </p>
                        </button>
                      ))}
                    </div>
                  )}

                  {cardsBundle.introMode === "dialog" && (
                    <div className="space-y-2">
                      {cardsBundle.dialog.turnsBefore.map((turn, i) => (
                        <button
                          key={`${turn.name}-${i}`}
                          type="button"
                          onClick={() => playGermanAudio(turn.textDe, "slow")}
                          className="flex min-h-[54px] w-full items-center justify-between gap-2 rounded-xl border border-[var(--lm-border)] bg-[var(--lm-surface)] p-3 text-left hover:border-[var(--lm-primary)] cursor-pointer touch-manipulation"
                        >
                          <div className="min-w-0">
                            <span className="text-[10px] font-extrabold uppercase text-[var(--lm-primary)]">
                              {turn.name}
                            </span>
                            <p className="text-xs font-bold text-[var(--lm-ink)]">
                              {turn.textDe}
                            </p>
                            <p className="text-[11px] text-[var(--lm-ink-secondary)]">
                              {turn.textUz}
                            </p>
                          </div>
                          <LummeoIcon
                            name="volume"
                            className="size-4 shrink-0 text-[var(--lm-primary)]"
                          />
                        </button>
                      ))}
                      <button
                        type="button"
                        onClick={() =>
                          playGermanAudio(
                            cardsBundle.dialog.options[cardsBundle.dialog.correctIndex]
                              ?.textDe ?? "",
                            "slow",
                          )
                        }
                        className="w-full rounded-xl border border-[var(--lm-primary)]/30 bg-[var(--lm-primary-soft)]/40 p-2.5 text-left text-xs cursor-pointer"
                      >
                        <p className="font-bold text-[var(--lm-ink)]">
                          Namuna javob:{" "}
                          {cardsBundle.dialog.options[cardsBundle.dialog.correctIndex]?.textDe}
                        </p>
                        <p className="text-[11px] text-[var(--lm-ink-secondary)]">
                          {cardsBundle.dialog.options[cardsBundle.dialog.correctIndex]?.textUz}
                        </p>
                      </button>
                    </div>
                  )}

                  <LummeoButton
                    size="sm"
                    variant="secondary"
                    fullWidth
                    onClick={() => completeCurrentAndMove("intro", "vocab")}
                  >
                    2-karta: Lug‘atga o‘tish →
                  </LummeoButton>
                </div>
              )}

              {/* CARD 2: LUG'AT (FLASHCARD + LIST + SAVE TO SO'ZLARIM) */}
              {activeCard === "vocab" && (
                <div className="space-y-3 rounded-[18px] border border-[var(--lm-border)] bg-[var(--lm-surface-muted)]/60 p-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="text-xs font-extrabold uppercase tracking-wider text-[var(--lm-primary)]">
                        2-karta · Mavzu lug‘ati ({lesson.words.length} so‘z)
                      </p>
                      <p className="text-[11px] text-[var(--lm-ink-muted)]">
                        der ko‘k · die qizil · das yashil
                      </p>
                    </div>
                    <div className="flex rounded-xl border border-[var(--lm-border)] bg-[var(--lm-surface)] p-0.5 text-xs font-bold">
                      <button
                        type="button"
                        onClick={() => setVocabMode("cards")}
                        className={`min-h-[34px] rounded-lg px-2.5 cursor-pointer ${
                          vocabMode === "cards"
                            ? "bg-[var(--lm-primary)] text-white"
                            : "text-[var(--lm-ink-secondary)]"
                        }`}
                      >
                        Kartochka
                      </button>
                      <button
                        type="button"
                        onClick={() => setVocabMode("list")}
                        className={`min-h-[34px] rounded-lg px-2.5 cursor-pointer ${
                          vocabMode === "list"
                            ? "bg-[var(--lm-primary)] text-white"
                            : "text-[var(--lm-ink-secondary)]"
                        }`}
                      >
                        Ro‘yxat
                      </button>
                    </div>
                  </div>

                  {vocabMode === "cards" && currentFlashWord ? (
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between text-xs font-bold text-[var(--lm-ink-muted)]">
                        <span>Kartochkani bosib tarjimasini ko‘ring</span>
                        <span className="font-mono">
                          {flashIdx + 1} / {lesson.words.length}
                        </span>
                      </div>

                      <div
                        role="button"
                        tabIndex={0}
                        onClick={() => setFlashRevealed((r) => !r)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            setFlashRevealed((r) => !r);
                          }
                        }}
                        className="flex min-h-[164px] w-full flex-col items-center justify-center rounded-2xl border border-[var(--lm-border-strong)] bg-[var(--lm-surface)] p-4 text-center shadow-xs cursor-pointer"
                      >
                        {currentFlashWord.article && (
                          <ArticleChip article={currentFlashWord.article} size="md" />
                        )}
                        <p className="mt-2 font-display text-2xl font-extrabold text-[var(--lm-ink)]">
                          {currentFlashWord.lemma}
                        </p>
                        {currentFlashWord.ipa && (
                          <p className="mt-0.5 font-mono text-xs text-[var(--lm-ink-muted)]">
                            {currentFlashWord.ipa}
                          </p>
                        )}
                        {flashRevealed ? (
                          <div className="mt-3 space-y-1 border-t border-[var(--lm-border)] pt-2.5 text-xs">
                            <p className="text-sm font-extrabold text-[var(--lm-primary)]">
                              {currentFlashWord.translationUz}
                            </p>
                            <p className="text-[var(--lm-ink)]">
                              {currentFlashWord.exampleDe}
                            </p>
                            <p className="text-[var(--lm-ink-muted)]">
                              {currentFlashWord.exampleUz}
                            </p>
                          </div>
                        ) : (
                          <span className="mt-3 rounded-full bg-[var(--lm-primary-soft)] px-3 py-1 text-[11px] font-bold text-[var(--lm-primary)]">
                            Tarjimani ko‘rish
                          </span>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex gap-1.5">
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
                            🐢 Sekin
                          </LummeoButton>
                          <LummeoButton
                            size="sm"
                            variant="secondary"
                            onClick={() => handleToggleSaveWord(currentFlashWord)}
                          >
                            {savedLemmas.has(currentFlashWord.lemma.toLowerCase())
                              ? "★ Saqlangan"
                              : "☆ Saqlash"}
                          </LummeoButton>
                        </div>
                        <div className="flex gap-1.5">
                          <LummeoButton
                            size="sm"
                            variant="secondary"
                            disabled={flashIdx === 0}
                            onClick={() => {
                              setFlashIdx((i) => Math.max(0, i - 1));
                              setFlashRevealed(false);
                            }}
                          >
                            ←
                          </LummeoButton>
                          <LummeoButton
                            size="sm"
                            variant="secondary"
                            disabled={flashIdx + 1 >= lesson.words.length}
                            onClick={() => {
                              setFlashIdx((i) =>
                                Math.min(lesson.words.length - 1, i + 1),
                              );
                              setFlashRevealed(false);
                            }}
                          >
                            Keyingi →
                          </LummeoButton>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {lesson.words.map((w) => {
                        const isSaved = savedLemmas.has(w.lemma.toLowerCase());
                        return (
                          <div
                            key={w.id}
                            className="flex items-start justify-between gap-2 rounded-xl border border-[var(--lm-border)] bg-[var(--lm-surface)] p-2.5 text-xs"
                          >
                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-1.5">
                                {w.article && <ArticleChip article={w.article} size="sm" />}
                                <span className="font-display text-sm font-extrabold text-[var(--lm-ink)]">
                                  {w.lemma}
                                </span>
                                {w.ipa && (
                                  <span className="font-mono text-[10px] text-[var(--lm-ink-muted)]">
                                    {w.ipa}
                                  </span>
                                )}
                              </div>
                              <p className="mt-0.5 font-bold text-[var(--lm-primary)]">
                                {w.translationUz}
                              </p>
                              <p className="mt-0.5 text-[11px] text-[var(--lm-ink-secondary)]">
                                {w.exampleDe} — {w.exampleUz}
                              </p>
                            </div>
                            <div className="flex shrink-0 items-center gap-1">
                              <button
                                type="button"
                                aria-label={`${w.lemma} saqlash`}
                                onClick={() => handleToggleSaveWord(w)}
                                className={`grid size-11 place-items-center rounded-xl border text-sm cursor-pointer touch-manipulation ${
                                  isSaved
                                    ? "border-[var(--lm-amber)] bg-[var(--lm-amber-soft)] text-[var(--lm-amber-edge)]"
                                    : "border-[var(--lm-border)] bg-[var(--lm-surface-muted)] text-[var(--lm-ink-muted)]"
                                }`}
                              >
                                {isSaved ? "★" : "☆"}
                              </button>
                              <button
                                type="button"
                                aria-label={`${w.lemma} talaffuzi`}
                                onClick={() =>
                                  playGermanAudio(
                                    w.article ? `${w.article} ${w.lemma}` : w.lemma,
                                    "slow",
                                  )
                                }
                                className="grid size-11 place-items-center rounded-xl border border-[var(--lm-border)] bg-[var(--lm-surface-muted)] text-[var(--lm-primary)] cursor-pointer touch-manipulation"
                              >
                                <LummeoIcon name="volume" className="size-4" />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  <LummeoButton
                    size="sm"
                    variant="secondary"
                    fullWidth
                    onClick={() => completeCurrentAndMove("vocab", "grammar")}
                  >
                    3-karta: Grammatikaga o‘tish →
                  </LummeoButton>
                </div>
              )}

              {/* CARD 3: GRAMMATIKA + YECHIMNI KO'RISH */}
              {activeCard === "grammar" && (
                <div className="space-y-3 rounded-[18px] border border-[var(--lm-border)] bg-[var(--lm-surface-muted)]/60 p-3.5 text-xs">
                  <div>
                    <p className="font-extrabold uppercase tracking-wider text-[var(--lm-primary)]">
                      3-karta · {cardsBundle.grammar.titleUz}
                    </p>
                    <p className="mt-1.5 leading-relaxed text-[var(--lm-ink)]">
                      {cardsBundle.grammar.ruleUz}
                    </p>
                    <div className="mt-2 rounded-xl border border-[#F59E0B]/35 bg-[var(--lm-amber-soft)] px-3 py-2 font-medium text-[var(--lm-ink)]">
                      Ona tili bilan solishtirish: {cardsBundle.grammar.l1TipUz}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      playGermanAudio(cardsBundle.grammar.exampleDe, "slow")
                    }
                    className="flex min-h-[48px] w-full items-center justify-between gap-2 rounded-xl border border-[var(--lm-primary)]/30 bg-[var(--lm-primary-soft)]/50 px-3 py-2 text-left cursor-pointer touch-manipulation"
                  >
                    <div>
                      <p className="font-extrabold text-[var(--lm-ink)]">
                        {cardsBundle.grammar.exampleDe}
                      </p>
                      <p className="text-[11px] text-[var(--lm-ink-secondary)]">
                        {cardsBundle.grammar.exampleUz}
                      </p>
                    </div>
                    <LummeoIcon
                      name="volume"
                      className="size-4 shrink-0 text-[var(--lm-primary)]"
                    />
                  </button>

                  {/* Quick Grammar Check + Yechimni ko'rish */}
                  <div className="space-y-2 rounded-xl border border-[var(--lm-border)] bg-[var(--lm-surface)] p-3">
                    <div className="flex items-center justify-between gap-2">
                      <Badge tone="indigo">Amaliy misol</Badge>
                      <button
                        type="button"
                        onClick={() => setShowSolution((s) => !s)}
                        className="min-h-[36px] px-1 text-[11px] font-extrabold text-[var(--lm-primary)] underline cursor-pointer"
                      >
                        {showSolution ? "Yechimni yopish" : "📖 Yechimni ko‘rish"}
                      </button>
                    </div>
                    <p className="font-bold text-[var(--lm-ink)]">
                      {cardsBundle.grammar.drill.promptUz}
                    </p>
                    <div className="grid gap-1.5">
                      {cardsBundle.grammar.drill.options.map((opt, idx) => {
                        const picked = drillAnswer === idx;
                        const answered = drillAnswer !== null;
                        const isCorrect = idx === cardsBundle.grammar.drill.correctIndex;
                        const st = !answered
                          ? "default"
                          : isCorrect
                            ? "correct"
                            : picked
                              ? "wrong"
                              : "default";
                        return (
                          <AnswerOption
                            key={`g-opt-${idx}`}
                            indexLabel={String.fromCharCode(65 + idx)}
                            title={opt}
                            state={st}
                            className="min-h-[46px] py-2"
                            onClick={() => {
                              setDrillAnswer(idx);
                              setShowSolution(true);
                            }}
                          />
                        );
                      })}
                    </div>
                    {(showSolution || drillAnswer !== null) && (
                      <div className="rounded-xl border border-[var(--lm-success)]/35 bg-[var(--lm-success-soft)] p-2.5">
                        <p className="font-extrabold text-[var(--lm-success)]">
                          Yechim:{" "}
                          {cardsBundle.grammar.drill.options[cardsBundle.grammar.drill.correctIndex]}
                        </p>
                        <p className="mt-1 text-[var(--lm-ink)]">
                          {cardsBundle.grammar.drill.explanationUz}
                        </p>
                      </div>
                    )}
                  </div>

                  <LummeoButton
                    size="sm"
                    variant="secondary"
                    fullWidth
                    onClick={() => completeCurrentAndMove("grammar", "test")}
                  >
                    4-karta: Test ({LESSON_PASS_THRESHOLD}%+) ga o‘tish →
                  </LummeoButton>
                </div>
              )}

              {/* CARD 4: TEST (90%+ MASTERY GATE) */}
              {activeCard === "test" && (
                <div className="space-y-3 rounded-[18px] border border-[var(--lm-primary)]/35 bg-[var(--lm-primary-soft)]/35 p-3.5 text-xs">
                  <div>
                    <p className="font-extrabold uppercase tracking-wider text-[var(--lm-primary)]">
                      4-karta · Yakuniy nazorat testi
                    </p>
                    <p className="mt-1 text-[var(--lm-ink)]">
                      Keyingi bo‘limga o‘tish uchun{" "}
                      <strong>kamida {LESSON_PASS_THRESHOLD}%</strong> natija kerak.
                    </p>
                  </div>

                  <div className="space-y-1.5 rounded-xl border border-[var(--lm-border)] bg-[var(--lm-surface)] p-3">
                    <div className="flex items-center justify-between font-bold">
                      <span className="text-[var(--lm-ink-secondary)]">
                        Joriy eng yaxshi natija
                      </span>
                      <span
                        className={
                          passed
                            ? "text-[var(--lm-success)]"
                            : "text-[var(--lm-primary)]"
                        }
                      >
                        {progress?.bestScore ?? 0}% / {LESSON_PASS_THRESHOLD}%
                      </span>
                    </div>
                    <ProgressBar
                      value={Math.min(
                        100,
                        Math.round(
                          ((progress?.bestScore ?? 0) / LESSON_PASS_THRESHOLD) *
                            100,
                        ),
                      )}
                      tone={passed ? "success" : "primary"}
                    />
                  </div>

                  {(hasReadingActivity || hasListeningActivity) && (
                    <div>
                      <p className="mb-1.5 text-[11px] font-bold uppercase tracking-wider text-[var(--lm-ink-muted)]">
                        Mashq yo‘nalishlari
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {hasReadingActivity && (
                          <Chip
                            selected={directions.includes("lesen")}
                            onClick={() => toggleDirection("lesen")}
                          >
                            <span className="inline-flex items-center gap-1.5">
                              <LummeoIcon name="book" className="size-3.5" />
                              Lesen (O‘qish)
                            </span>
                          </Chip>
                        )}
                        {hasListeningActivity && (
                          <Chip
                            selected={directions.includes("hoeren")}
                            onClick={() => toggleDirection("hoeren")}
                          >
                            <span className="inline-flex items-center gap-1.5">
                              <LummeoIcon name="headphones" className="size-3.5" />
                              Hören (Tinglash)
                            </span>
                          </Chip>
                        )}
                      </div>
                    </div>
                  )}

                  {hasEssayActivity && (
                    <button
                      type="button"
                      aria-pressed={includeEssay}
                      onClick={() =>
                        setSheetPrefs({
                          lessonId: lesson.id,
                          directions,
                          includeEssay: !includeEssay,
                        })
                      }
                      className={`min-h-[48px] w-full rounded-[14px] border p-3 text-left transition-colors cursor-pointer touch-manipulation ${
                        includeEssay
                          ? "border-[var(--lm-amber)] bg-[var(--lm-amber-soft)]"
                          : "border-[var(--lm-border)] bg-[var(--lm-surface)]"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="inline-flex items-center gap-1.5 font-bold text-[var(--lm-ink)]">
                          <LummeoIcon name="pen" className="size-4 text-[var(--lm-amber)]" />
                          Insho mashqi (ixtiyoriy)
                        </span>
                        <Badge tone={includeEssay ? "amber" : "neutral"}>
                          {includeEssay ? "Yoqilgan" : "Ixtiyoriy"}
                        </Badge>
                      </div>
                    </button>
                  )}
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </BottomSheet>
  );
}
