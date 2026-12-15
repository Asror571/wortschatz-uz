"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import type { RoadmapLesson } from "@/lib/roadmap/curriculum";
import type { LessonProgressRecord } from "@/lib/roadmap/progress-store";
import { LESSON_PASS_THRESHOLD, isLessonPassed } from "@/packages/gamification";
import {
  getLessonModuleCards,
  loadLessonCardCompletionMap,
  markLessonCardDone,
  type LessonCardCompletionMap,
  type LessonCardKey,
} from "@/lib/roadmap/lesson-module-cards";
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
} from "@/components/lummeo";

export interface LessonStartSheetProps {
  lesson: RoadmapLesson | null;
  status: "locked" | "available" | "current" | "completed";
  progress?: LessonProgressRecord;
  downloaded: boolean;
  onToggleDownload: (lessonId: string) => void;
  onClose: () => void;
}

const NUMBER_CARD_SAMPLES = [
  { num: "0", de: "null", tip: "nol" },
  { num: "7", de: "sieben", tip: "yetti" },
  { num: "12", de: "zwölf", tip: "o‘n ikki" },
  { num: "17", de: "siebzehn", tip: "o‘n yetti (qisqaradi)" },
  { num: "21", de: "einundzwanzig", tip: "bir + va + yigirma" },
  { num: "50", de: "fünfzig", tip: "ellik" },
  { num: "84", de: "vierundachtzig", tip: "to‘rt + va + sakson" },
  { num: "100", de: "hundert", tip: "yuz" },
] as const;

export function LessonStartSheet({
  lesson,
  status,
  progress,
  downloaded,
  onToggleDownload,
  onClose,
}: LessonStartSheetProps) {
  const router = useRouter();
  const [sheetPrefs, setSheetPrefs] = useState<{
    lessonId: string;
    directions: Array<"lesen" | "hoeren">;
    includeEssay: boolean;
  } | null>(null);
  const [activeCard, setActiveCard] = useState<LessonCardKey>("intro");
  const [cardDoneMap, setCardDoneMap] = useState<LessonCardCompletionMap>({});
  const [selectedAlphaIdx, setSelectedAlphaIdx] = useState(0);
  const [drillAnswer, setDrillAnswer] = useState<number | null>(null);
  const [showSolution, setShowSolution] = useState(false);

  useEffect(() => {
    queueMicrotask(() => setCardDoneMap(loadLessonCardCompletionMap()));
  }, []);

  useEffect(() => {
    if (!lesson) return;
    queueMicrotask(() => {
      setActiveCard("intro");
      setSelectedAlphaIdx(0);
      setDrillAnswer(null);
      setShowSolution(false);
    });
  }, [lesson]);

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

  function openCard(card: LessonCardKey) {
    setActiveCard(card);
    if (lesson && card !== "test") {
      setCardDoneMap(markLessonCardDone(lesson.id, card));
    }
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

  const modalTitle = lesson.titleUz.startsWith("Dars ") || /^\d+-dars/.test(lesson.titleUz)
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
          ? "30 harf va IPA"
          : cardsBundle.introMode === "numbers"
            ? "Sonlar 0–100"
            : "Dialog va kirish",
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

  return (
    <BottomSheet
      open={Boolean(lesson)}
      onClose={onClose}
      title={modalTitle}
      className="max-w-2xl"
      footer={
        status === "locked" ? (
          <LummeoButton variant="secondary" fullWidth onClick={onClose}>
            Tushunarli
          </LummeoButton>
        ) : (
          <LummeoButton size="lg" fullWidth onClick={startLessonTest}>
            {passed
              ? `Testni qayta topshirish (${progress?.bestScore}%)`
              : `4-karta: Testni boshlash (${LESSON_PASS_THRESHOLD}%+ kerak)`}
          </LummeoButton>
        )
      }
    >
      <div className="space-y-4">
        {/* Header badges & offline toggle */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <Badge tone="indigo">{lesson.level}</Badge>
            <Badge tone="neutral">{lesson.wordCount} ta so‘z</Badge>
            <Badge tone="amber">{LESSON_PASS_THRESHOLD}%+ o‘tish mezoni</Badge>
          </div>
          <button
            type="button"
            onClick={() => onToggleDownload(lesson.id)}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[var(--lm-border)] bg-[var(--lm-surface-muted)] px-3 text-xs font-bold text-[var(--lm-ink-secondary)] hover:text-[var(--lm-primary)] cursor-pointer touch-manipulation"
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
            {/* Progress / Status Banner */}
            {progress && (
              <div
                className={`flex items-center justify-between gap-3 rounded-[16px] border p-3 ${
                  passed
                    ? "border-[var(--lm-success)]/35 bg-[var(--lm-success-soft)]"
                    : "border-[var(--lm-amber)]/40 bg-[var(--lm-amber-soft)]"
                }`}
              >
                <div className="flex items-center gap-3">
                  <LumiMascot pose={passed ? "trophy" : "think"} size={44} />
                  <div>
                    <p className="text-sm font-bold text-[var(--lm-ink)]">
                      {passed
                        ? `Bo‘lim yakunlangan · ${progress.bestScore}%`
                        : `Eng yaxshi natija: ${progress.bestScore}% (${LESSON_PASS_THRESHOLD}%+ kerak)`}
                    </p>
                    <p className="text-sm tracking-widest text-[#F59E0B]">
                      {"★".repeat(progress.stars)}
                      {"☆".repeat(3 - progress.stars)}
                    </p>
                  </div>
                </div>
                <Badge tone={passed ? "success" : "amber"}>
                  {passed ? "Keyingi dars ochiq ✓" : "Qayta urining"}
                </Badge>
              </div>
            )}

            {/* 4-CARD MODULE SELECTOR (Ibrat Academy Flow) */}
            <div>
              <p className="mb-2 text-[11px] font-extrabold uppercase tracking-wider text-[var(--lm-ink-muted)]">
                Bo‘limdagi 4 ta qadam ({LESSON_PASS_THRESHOLD}%+ bilan keyingi dars ochiladi)
              </p>
              <div className="grid grid-cols-2 gap-2">
                {fourCards.map((c) => {
                  const active = activeCard === c.key;
                  return (
                    <button
                      key={c.key}
                      type="button"
                      onClick={() => openCard(c.key)}
                      className={`flex min-h-[72px] items-start justify-between gap-2 rounded-[16px] border p-3 text-left transition-all cursor-pointer touch-manipulation ${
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
                        <p className="mt-1 truncate text-[11px] font-medium text-[var(--lm-ink-secondary)]">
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
            </div>

            {/* CARD 1 WORKSPACE: ALIFBO / NUMBERS / KURSRAUM / DIALOG */}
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
                    <div className="grid grid-cols-6 gap-1.5 sm:grid-cols-10">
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
                            className={`min-h-[40px] rounded-xl border text-xs font-extrabold cursor-pointer touch-manipulation ${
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

                    <div className="flex flex-wrap gap-1.5">
                      {cardsBundle.phoneticCombos.slice(0, 7).map((combo) => (
                        <button
                          key={combo.id}
                          type="button"
                          onClick={() =>
                            playGermanAudio(
                              combo.examples[0]?.de ?? combo.combo,
                              "slow",
                            )
                          }
                          className="rounded-lg border border-[var(--lm-border)] bg-[var(--lm-surface)] px-2.5 py-1 text-[11px] font-bold text-[var(--lm-ink)] hover:border-[var(--lm-primary)] cursor-pointer"
                        >
                          {combo.combo} → {combo.uzbekSound} (
                          {combo.examples[0]?.de ?? combo.ipa})
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {cardsBundle.introMode === "numbers" && (
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                    {NUMBER_CARD_SAMPLES.map((n) => (
                      <button
                        key={n.num}
                        type="button"
                        onClick={() => playGermanAudio(n.de, "slow")}
                        className="rounded-xl border border-[var(--lm-border)] bg-[var(--lm-surface)] p-2.5 text-left hover:border-[var(--lm-primary)] cursor-pointer"
                      >
                        <span className="font-mono text-sm font-extrabold text-[var(--lm-primary)]">
                          {n.num} · {n.de}
                        </span>
                        <p className="mt-0.5 text-[11px] text-[var(--lm-ink-muted)]">
                          {n.tip}
                        </p>
                      </button>
                    ))}
                  </div>
                )}

                {cardsBundle.introMode === "kursraum" && (
                  <div className="grid gap-2 sm:grid-cols-2">
                    {cardsBundle.tprCommands.map((cmd) => (
                      <button
                        key={cmd.de}
                        type="button"
                        onClick={() => playGermanAudio(cmd.de, "slow")}
                        className="rounded-xl border border-[var(--lm-border)] bg-[var(--lm-surface)] p-2.5 text-left hover:border-[var(--lm-primary)] cursor-pointer"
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
                        className="flex w-full items-center justify-between gap-2 rounded-xl border border-[var(--lm-border)] bg-[var(--lm-surface)] p-3 text-left hover:border-[var(--lm-primary)] cursor-pointer"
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
                    <div className="rounded-xl border border-[var(--lm-primary)]/30 bg-[var(--lm-primary-soft)]/40 p-2.5 text-xs">
                      <p className="font-bold text-[var(--lm-ink)]">
                        Namuna javob: {cardsBundle.dialog.options[cardsBundle.dialog.correctIndex]?.textDe}
                      </p>
                      <p className="text-[11px] text-[var(--lm-ink-secondary)]">
                        {cardsBundle.dialog.options[cardsBundle.dialog.correctIndex]?.textUz}
                      </p>
                    </div>
                  </div>
                )}

                <LummeoButton
                  size="sm"
                  variant="secondary"
                  fullWidth
                  onClick={() => openCard("vocab")}
                >
                  2-karta: Lug‘atga o‘tish →
                </LummeoButton>
              </div>
            )}

            {/* CARD 2 WORKSPACE: LUG'AT */}
            {activeCard === "vocab" && (
              <div className="space-y-3 rounded-[18px] border border-[var(--lm-border)] bg-[var(--lm-surface-muted)]/60 p-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs font-extrabold uppercase tracking-wider text-[var(--lm-primary)]">
                    2-karta · Mavzu lug‘ati ({lesson.words.length} so‘z)
                  </p>
                  <span className="text-[11px] font-semibold text-[var(--lm-ink-muted)]">
                    der ko‘k · die qizil · das yashil
                  </span>
                </div>

                <div className="space-y-2">
                  {lesson.words.map((w) => (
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
                      <button
                        type="button"
                        aria-label={`${w.lemma} talaffuzi`}
                        onClick={() =>
                          playGermanAudio(
                            w.article ? `${w.article} ${w.lemma}` : w.lemma,
                            "slow",
                          )
                        }
                        className="grid size-9 shrink-0 place-items-center rounded-xl border border-[var(--lm-border)] bg-[var(--lm-surface-muted)] text-[var(--lm-primary)] cursor-pointer"
                      >
                        <LummeoIcon name="volume" className="size-4" />
                      </button>
                    </div>
                  ))}
                </div>

                <LummeoButton
                  size="sm"
                  variant="secondary"
                  fullWidth
                  onClick={() => openCard("grammar")}
                >
                  3-karta: Grammatikaga o‘tish →
                </LummeoButton>
              </div>
            )}

            {/* CARD 3 WORKSPACE: GRAMMATIKA + YECHIMNI KO'RISH */}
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
                  className="flex w-full items-center justify-between gap-2 rounded-xl border border-[var(--lm-primary)]/30 bg-[var(--lm-primary-soft)]/50 px-3 py-2 text-left cursor-pointer"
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
                      className="text-[11px] font-extrabold text-[var(--lm-primary)] underline cursor-pointer"
                    >
                      {showSolution ? "Yechimni yopish" : "Yechimni ko‘rish"}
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
                          className="min-h-[44px] py-2"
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
                        Yechim: {cardsBundle.grammar.drill.options[cardsBundle.grammar.drill.correctIndex]}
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
                  onClick={() => openCard("test")}
                >
                  4-karta: Test (90%+) ga o‘tish →
                </LummeoButton>
              </div>
            )}

            {/* CARD 4 WORKSPACE: TEST SETTINGS (90%+) */}
            {activeCard === "test" && (
              <div className="space-y-3 rounded-[18px] border border-[var(--lm-primary)]/35 bg-[var(--lm-primary-soft)]/35 p-3.5 text-xs">
                <div>
                  <p className="font-extrabold uppercase tracking-wider text-[var(--lm-primary)]">
                    4-karta · Yakuniy nazorat testi
                  </p>
                  <p className="mt-1 text-[var(--lm-ink)]">
                    Kartochkalar, juftlashtirish, gap tuzish, artikl va yozish mashqlarini
                    bajaring. Keyingi bo‘limga o‘tish uchun{" "}
                    <strong>kamida {LESSON_PASS_THRESHOLD}%</strong> aniqlik kerak.
                  </p>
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
                    className={`w-full rounded-[14px] border p-3 text-left transition-colors cursor-pointer ${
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
          </>
        )}
      </div>
    </BottomSheet>
  );
}
