"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { Shell } from "@/components/learning/shell";
import {
  ALL_ROADMAP_LESSONS,
  ROADMAP_UNITS,
  type CefrLevelCode,
  type RoadmapLesson,
} from "@/lib/roadmap/curriculum";
import {
  flushPendingLessonEvents,
  loadDownloadedLessonIds,
  loadRoadmapProgress,
  loadRoadmapScroll,
  saveRoadmapScroll,
  toggleDownloadedLesson,
  type LessonProgressRecord,
} from "@/lib/roadmap/progress-store";
import {
  LESSON_PASS_THRESHOLD,
  isLessonPassed,
} from "@/packages/gamification";
import {
  loadLessonCardCompletionMap,
  type LessonCardCompletionMap,
  type LessonCardKey,
} from "@/lib/roadmap/lesson-module-cards";
import {
  Badge,
  LumiMascot,
  LummeoButton,
  LummeoCard,
  LummeoIcon,
  OfflineBanner,
  ProgressBar,
  Toast,
} from "@/components/lummeo";
import { LessonStartSheet } from "./lesson-start-sheet";
import { RoadmapSyllabusDrawer } from "./roadmap-syllabus-drawer";

const LEVELS: CefrLevelCode[] = ["A0", "A1", "A2", "B1", "B2", "C1"];

const LEVEL_COURSE_META: Record<
  CefrLevelCode,
  {
    englishTag: string;
    uzLabel: string;
    hours: string;
    summaryUz: string;
    highlights: [string, string];
  }
> = {
  A0: {
    englishTag: "START",
    uzLabel: "Noldan boshlash",
    hours: "26 soat",
    summaryUz:
      "Nemis alifbosi (30 harf), IPA tovushlar, sonlar 0–100, salomlashish va der/die/das artikl asoslari.",
    highlights: ["Alifbo va IPA", "Sonlar va Im Kursraum"],
  },
  A1: {
    englishTag: "BEGINNER",
    uzLabel: "Boshlang‘ich",
    hours: "106 soat",
    summaryUz:
      "Kundalik hayot, oila, ovqat, shahar, turar joy, ish, bo‘sh vaqt va Start Deutsch 1 imtihoniga tayyorgarlik.",
    highlights: ["Präsens va Akkusativ", "Modal fe’llar"],
  },
  A2: {
    englishTag: "ELEMENTARY",
    uzLabel: "Elementar",
    hours: "120 soat",
    summaryUz:
      "O‘tmishni hikoya qilish (Perfekt), ergash gaplar (weil/dass/obwohl), sifat tuslanishi va Goethe A2.",
    highlights: ["Perfekt va Präteritum", "Nebensatz va Konjunktiv II"],
  },
  B1: {
    englishTag: "INTERMEDIATE",
    uzLabel: "O‘rta daraja",
    hours: "140 soat",
    summaryUz:
      "Fikrni asoslash, yangiliklar va matnlar tahlili, murakkab bog‘lovchilar va Goethe B1 suhbat ko‘nikmalari.",
    highlights: ["Argumentatsiya", "Goethe B1 Lesen/Hören"],
  },
  B2: {
    englishTag: "UPPER-INTERMEDIATE",
    uzLabel: "O‘rtadan yuqori",
    hours: "160 soat",
    summaryUz:
      "Akademik va kasbiy nemis tili, Passiv tuzilmalar, munozara va rasmiy xat yozish.",
    highlights: ["Passiv va Konjunktiv", "Kasbiy munozara"],
  },
  C1: {
    englishTag: "ADVANCED",
    uzLabel: "Yuqori daraja",
    hours: "180 soat",
    summaryUz:
      "Nominalstil, ilmiy-falsafiy matnlar, madaniyat va TestDaF / Goethe C1 darajasidagi erkin nutq.",
    highlights: ["Nominalstil", "Akademik yozuv"],
  },
};

export function RoadmapPath() {
  const [level, setLevel] = useState<CefrLevelCode>("A0");
  const [progressMap, setProgressMap] = useState<
    Record<string, LessonProgressRecord>
  >({});
  const [cardCompletionMap, setCardCompletionMap] =
    useState<LessonCardCompletionMap>({});
  const [downloadedIds, setDownloadedIds] = useState<string[]>([]);
  const [selectedLesson, setSelectedLesson] = useState<{
    lesson: RoadmapLesson;
    status: "locked" | "available" | "current" | "completed";
    initialCard: LessonCardKey;
  } | null>(null);
  const [offline, setOffline] = useState(false);
  const [syncNotice, setSyncNotice] = useState<string | null>(null);

  // Ustozation DASTUR accordion & search states
  const [searchQuery, setSearchQuery] = useState("");
  const [openUnitIds, setOpenUnitIds] = useState<Record<string, boolean>>({});

  const currentNodeRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const map = loadRoadmapProgress();
    queueMicrotask(() => {
      setProgressMap(map);
      setCardCompletionMap(loadLessonCardCompletionMap());
      setDownloadedIds(loadDownloadedLessonIds());
      setOffline(typeof navigator !== "undefined" ? !navigator.onLine : false);

      if (typeof window !== "undefined") {
        const params = new URLSearchParams(window.location.search);
        const paramLevel = params.get("level");
        if (paramLevel && LEVELS.includes(paramLevel as CefrLevelCode)) {
          setLevel(paramLevel as CefrLevelCode);
        }
        const paramId = params.get("lesson");
        if (paramId) {
          const targetLesson = ALL_ROADMAP_LESSONS.find((l) => l.id === paramId);
          if (targetLesson) {
            setLevel(targetLesson.level);
            const unitLessons = ROADMAP_UNITS.filter(
              (u) => u.level === targetLesson.level,
            ).flatMap((u) => u.lessons);
            const idx = unitLessons.findIndex((l) => l.id === targetLesson.id);
            const passed = isLessonPassed(map[targetLesson.id]?.bestScore ?? 0);
            const prevPassed =
              idx <= 0 ||
              isLessonPassed(map[unitLessons[idx - 1]?.id ?? ""]?.bestScore ?? 0);
            setOpenUnitIds((prev) => ({ ...prev, [targetLesson.unitId]: true }));
            setSelectedLesson({
              lesson: targetLesson,
              status: passed ? "completed" : prevPassed ? "current" : "locked",
              initialCard: "intro",
            });
          }
        }
      }
    });

    const savedY = loadRoadmapScroll();
    if (savedY > 0) {
      requestAnimationFrame(() =>
        window.scrollTo({ top: savedY, behavior: "instant" as ScrollBehavior }),
      );
    }

    const onScroll = () => saveRoadmapScroll(window.scrollY);
    const onOnline = async () => {
      setOffline(false);
      const synced = await flushPendingLessonEvents();
      if (synced > 0) {
        setSyncNotice(`${synced} ta oflayn dars natijasi sinxronlandi ✓`);
      }
    };
    const onOffline = () => setOffline(true);

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("online", onOnline);
    window.addEventListener("offline", onOffline);

    if (typeof navigator !== "undefined" && navigator.onLine) {
      void flushPendingLessonEvents();
    }

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("online", onOnline);
      window.removeEventListener("offline", onOffline);
    };
  }, []);

  const units = useMemo(
    () => ROADMAP_UNITS.filter((u) => u.level === level),
    [level],
  );

  const levelLessons = useMemo(
    () => units.flatMap((u) => u.lessons),
    [units],
  );

  // Compute node status with unlock rule: next lesson unlocks when previous score >= 90%
  const lessonStatuses = useMemo(() => {
    const map: Record<string, "locked" | "available" | "current" | "completed"> = {};
    let currentAssigned = false;

    for (let i = 0; i < levelLessons.length; i++) {
      const lesson = levelLessons[i];
      const rec = progressMap[lesson.id];
      const passed = rec ? isLessonPassed(rec.bestScore) : false;

      if (passed) {
        map[lesson.id] = "completed";
        continue;
      }

      const prevPassed =
        i === 0 ||
        isLessonPassed(progressMap[levelLessons[i - 1].id]?.bestScore ?? 0);

      if (prevPassed) {
        map[lesson.id] = currentAssigned ? "available" : "current";
        currentAssigned = true;
      } else {
        map[lesson.id] = "locked";
      }
    }
    return map;
  }, [levelLessons, progressMap]);

  const currentUnitId = useMemo(() => {
    const activeLesson =
      levelLessons.find((l) => lessonStatuses[l.id] === "current") ??
      levelLessons[0];
    return activeLesson?.unitId ?? units[0]?.id ?? "";
  }, [levelLessons, lessonStatuses, units]);

  const completedCount = levelLessons.filter(
    (l) => lessonStatuses[l.id] === "completed",
  ).length;
  const percentComplete =
    levelLessons.length > 0
      ? Math.round((completedCount / levelLessons.length) * 100)
      : 0;
  const levelTotalWords = levelLessons.reduce((acc, l) => acc + l.wordCount, 0);

  const filteredUnits = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return units;
    return units.filter(
      (u) =>
        u.titleUz.toLowerCase().includes(q) ||
        u.titleDe.toLowerCase().includes(q) ||
        u.descriptionUz.toLowerCase().includes(q) ||
        u.lessons.some(
          (l) =>
            l.titleUz.toLowerCase().includes(q) ||
            l.titleDe.toLowerCase().includes(q) ||
            l.words.some(
              (w) =>
                w.lemma.toLowerCase().includes(q) ||
                w.translationUz.toLowerCase().includes(q),
            ),
        ),
    );
  }, [units, searchQuery]);

  const isUnitOpen = (unitId: string): boolean => {
    if (searchQuery.trim().length > 0) return true;
    if (unitId in openUnitIds) return Boolean(openUnitIds[unitId]);
    return unitId === currentUnitId;
  };

  const allExpanded =
    filteredUnits.length > 0 && filteredUnits.every((u) => isUnitOpen(u.id));

  function toggleAllUnits() {
    const nextState = !allExpanded;
    const patch: Record<string, boolean> = {};
    for (const u of units) {
      patch[u.id] = nextState;
    }
    setOpenUnitIds((prev) => ({ ...prev, ...patch }));
  }

  function jumpToTodaysLesson() {
    const targetLesson =
      levelLessons.find((l) => lessonStatuses[l.id] === "current") ??
      levelLessons[0];
    if (!targetLesson) return;
    setOpenUnitIds((prev) => ({ ...prev, [targetLesson.unitId]: true }));
    requestAnimationFrame(() => {
      currentNodeRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
    });
    setSelectedLesson({
      lesson: targetLesson,
      status: lessonStatuses[targetLesson.id] ?? "current",
      initialCard: "intro",
    });
  }

  const levelMeta = LEVEL_COURSE_META[level];

  return (
    <Shell>
      <div className="mx-auto max-w-5xl space-y-6 pb-24 sm:pb-10">
        {/* Top Ustozation-style Course Hero & CEFR Level Switcher */}
        <LummeoCard padding="md" className="space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone="indigo">{level}</Badge>
                <Badge tone="amber">{levelMeta.englishTag}</Badge>
                <span className="text-xs font-bold text-[var(--lm-ink-muted)]">
                  Umumiy nemis tili · {levelMeta.uzLabel}
                </span>
              </div>
              <h1 className="mt-2 font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[var(--lm-ink)]">
                Kurs dasturi ({level} · {levelMeta.englishTag})
              </h1>
              <p className="mt-1 max-w-2xl text-xs sm:text-sm leading-relaxed text-[var(--lm-ink-secondary)]">
                {levelMeta.summaryUz}
              </p>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <LumiMascot pose="cheer" size={52} className="hidden sm:block" />
              <LummeoButton
                size="sm"
                variant="amber"
                onClick={jumpToTodaysLesson}
              >
                <LummeoIcon name="target" className="size-4" />
                Bugungi dars
              </LummeoButton>
            </div>
          </div>

          {/* 6-Level CEFR Selector Tabs (A0..C1) */}
          <div
            role="tablist"
            aria-label="Daraja tanlash"
            className="grid grid-cols-6 gap-1 sm:flex sm:gap-1.5 sm:overflow-x-auto pb-0.5"
          >
            {LEVELS.map((lv) => {
              const active = level === lv;
              return (
                <button
                  key={lv}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setLevel(lv);
                    setSearchQuery("");
                  }}
                  className={`min-h-[44px] sm:min-w-[60px] shrink-0 rounded-2xl border px-1.5 sm:px-3.5 text-xs sm:text-sm font-bold transition-all active:scale-95 focus-visible:ring-2 focus-visible:ring-[#4338CA] cursor-pointer touch-manipulation ${
                    active
                      ? "border-[#4338CA] bg-[#4338CA] text-white shadow-xs dark:bg-[#5B52EE]"
                      : "border-[var(--lm-border-strong)] bg-[var(--lm-surface-muted)] text-[var(--lm-ink-secondary)] hover:border-[var(--lm-primary)]/50"
                  }`}
                >
                  {lv}
                </button>
              );
            })}
          </div>

          {/* Course Metrics Strip & Progress */}
          <div className="space-y-2 border-t border-[var(--lm-border)] pt-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold">
              <span className="text-[var(--lm-ink-secondary)]">
                {units.length} ta bo‘lim · {levelLessons.length} ta dars ·{" "}
                {levelTotalWords} ta so‘z · {levelMeta.hours} ·{" "}
                <span className="text-[var(--lm-primary)]">
                  {LESSON_PASS_THRESHOLD}%+ mezon
                </span>
              </span>
              <span className="font-mono text-[var(--lm-primary)]">
                {completedCount}/{levelLessons.length} dars ({percentComplete}%)
              </span>
            </div>
            <ProgressBar value={percentComplete} tone="primary" />
            {levelLessons.length > 0 && completedCount === levelLessons.length && (
              <div className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--lm-success)]/35 bg-[var(--lm-success-soft)] px-3 py-2 text-xs">
                <span className="font-bold text-[var(--lm-ink)]">
                  🎉 {level} darajasi 100% yakunlandi!
                </span>
                <div className="flex items-center gap-3">
                  <Link
                    href="/tests"
                    className="font-extrabold text-[var(--lm-primary)] underline"
                  >
                    Sertifikat testi →
                  </Link>
                  <Link
                    href="/games"
                    className="font-extrabold text-[var(--lm-primary)] underline"
                  >
                    O‘yinlar ligasi →
                  </Link>
                </div>
              </div>
            )}
          </div>
        </LummeoCard>

        {offline && (
          <OfflineBanner message="Oflayn rejim: yuklab olingan darslarni internetsiz tugatishingiz mumkin, natija keyin avtomatik sinxronlanadi." />
        )}
        {syncNotice && (
          <Toast
            tone="success"
            title={syncNotice}
            onDismiss={() => setSyncNotice(null)}
          />
        )}

        {/* DASTUR: 2-Column Ustozation-Style Accordion Syllabus + Course Details Sidebar */}
        <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_280px] lg:items-start">
          {/* Left Main Syllabus Column */}
          <div className="space-y-4 min-w-0">
            {/* Search & Expand-All Bar (exact Ustozation DASTUR header) */}
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-[var(--lm-primary)]">
                    DASTUR
                  </p>
                  <h2 className="font-display text-lg font-bold text-[var(--lm-ink)]">
                    Kurs ichida nima bor
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={toggleAllUnits}
                  className="min-h-[40px] rounded-xl border border-[var(--lm-border-strong)] bg-[var(--lm-surface)] px-3.5 text-xs font-bold text-[var(--lm-ink)] hover:border-[var(--lm-primary)] cursor-pointer touch-manipulation"
                >
                  {allExpanded ? "Hammasini yopish" : "Hammasini ochish"}
                </button>
              </div>

              <div className="relative">
                <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--lm-ink-muted)]">
                  <LummeoIcon name="search" className="size-4" />
                </span>
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Mavzu yoki so‘z bo‘yicha qidirish..."
                  aria-label="Mavzu yoki so‘z bo‘yicha qidirish"
                  className="min-h-[44px] w-full rounded-2xl border border-[var(--lm-border-strong)] bg-[var(--lm-surface)] pl-10 pr-4 text-sm text-[var(--lm-ink)] placeholder:text-[var(--lm-ink-muted)] focus:border-[var(--lm-primary)] focus:outline-none"
                />
              </div>

              <p className="text-xs font-medium text-[var(--lm-ink-muted)]">
                Jami {units.length} ta bo‘lim · {filteredUnits.length} tasi ko‘rsatilmoqda
              </p>
            </div>

            {filteredUnits.length === 0 ? (
              <LummeoCard padding="lg" className="text-center space-y-2">
                <p className="text-sm font-bold text-[var(--lm-ink)]">
                  «{searchQuery}» bo‘yicha bo‘lim topilmadi
                </p>
                <LummeoButton
                  size="sm"
                  variant="secondary"
                  onClick={() => setSearchQuery("")}
                >
                  Qidiruvni tozalash
                </LummeoButton>
              </LummeoCard>
            ) : (
              <div className="space-y-3">
                {filteredUnits.map((unit) => {
                  const open = isUnitOpen(unit.id);
                  const unitPassed = unit.lessons.filter(
                    (l) => lessonStatuses[l.id] === "completed",
                  ).length;
                  const unitComplete =
                    unit.lessons.length > 0 && unitPassed === unit.lessons.length;
                  const unitHasCurrent = unit.lessons.some(
                    (l) => lessonStatuses[l.id] === "current",
                  );
                  const unitNumLabel = String(unit.order).padStart(2, "0");

                  return (
                    <div
                      key={unit.id}
                      className={`overflow-hidden rounded-[20px] border bg-[var(--lm-surface)] transition-colors ${
                        unitHasCurrent
                          ? "border-[var(--lm-primary)]/50 shadow-xs"
                          : "border-[var(--lm-border)]"
                      }`}
                    >
                      {/* Numbered Ustozation Accordion Header */}
                      <button
                        type="button"
                        aria-expanded={open}
                        onClick={() =>
                          setOpenUnitIds((prev) => ({
                            ...prev,
                            [unit.id]: !open,
                          }))
                        }
                        className="flex min-h-[72px] w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors hover:bg-[var(--lm-surface-muted)]/60 cursor-pointer touch-manipulation"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <span
                            className={`grid size-10 shrink-0 place-items-center rounded-xl font-mono text-xs font-extrabold ${
                              unitComplete
                                ? "bg-[var(--lm-success)] text-white"
                                : unitHasCurrent
                                  ? "bg-[var(--lm-primary)] text-white"
                                  : "bg-[var(--lm-ink)] text-[var(--lm-surface)]"
                            }`}
                          >
                            {unitComplete ? "✓" : unitNumLabel}
                          </span>
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <h3 className="truncate font-display text-sm sm:text-base font-bold text-[var(--lm-ink)]">
                                {unit.titleUz}
                              </h3>
                              {unitHasCurrent && (
                                <Badge tone="amber">Joriy</Badge>
                              )}
                            </div>
                            <p className="mt-0.5 truncate text-xs text-[var(--lm-ink-muted)]">
                              {unit.lessons.length} ta dars · {unitPassed}/
                              {unit.lessons.length} o‘tildi · {unit.titleDe}
                            </p>
                          </div>
                        </div>
                        <LummeoIcon
                          name={open ? "chevronUp" : "chevronDown"}
                          className="size-5 shrink-0 text-[var(--lm-ink-muted)]"
                        />
                      </button>

                      {/* Expanded Module Rows (Each Lesson = 4 Ustozation Steps) */}
                      {open && (
                        <div className="divide-y divide-[var(--lm-border)] border-t border-[var(--lm-border)] bg-[var(--lm-surface-muted)]/35">
                          {unit.lessons.map((lesson) => {
                            const st = lessonStatuses[lesson.id] ?? "locked";
                            const rec = progressMap[lesson.id];
                            const isDownloaded = downloadedIds.includes(lesson.id);
                            const lessonCards = cardCompletionMap[lesson.id];
                            const passed = st === "completed";
                            const locked = st === "locked";
                            const cardsDoneCount = passed
                              ? 4
                              : (
                                  ["intro", "vocab", "grammar", "test"] as const
                                ).filter((k) => Boolean(lessonCards?.[k])).length;

                            const stepRows: Array<{
                              cardKey: LessonCardKey;
                              label: string;
                              meta: string;
                              icon: "play" | "cards" | "book" | "target";
                              done: boolean;
                            }> = [
                              {
                                cardKey: "intro",
                                label:
                                  lesson.id === "a0-u1-l1"
                                    ? "1-QADAM: ALIFBO VA TALAFUZ"
                                    : lesson.id === "a0-u2-l1"
                                      ? "1-QADAM: SONLAR (0–100)"
                                      : "1-QADAM: MAVZU VA DIALOG",
                                meta:
                                  lesson.id === "a0-u1-l1"
                                    ? "Alifbo · 30 harf & IPA"
                                    : `Mavzu · ~${lesson.estimatedMinutes} daq`,
                                icon: "play",
                                done: Boolean(lessonCards?.intro || passed),
                              },
                              {
                                cardKey: "vocab",
                                label: "2-QADAM: LUG‘AT (DER / DIE / DAS)",
                                meta: `Lug‘at · ${lesson.wordCount} so‘z`,
                                icon: "cards",
                                done: Boolean(lessonCards?.vocab || passed),
                              },
                              {
                                cardKey: "grammar",
                                label: "3-QADAM: GRAMMATIKA VA YECHIM",
                                meta: "Qoida · «Yechimni ko‘rish»",
                                icon: "book",
                                done: Boolean(lessonCards?.grammar || passed),
                              },
                              {
                                cardKey: "test",
                                label: "4-QADAM: YAKUNIY TEST",
                                meta: rec?.bestScore
                                  ? `Test · Eng yaxshi: ${rec.bestScore}%`
                                  : `Test · ${LESSON_PASS_THRESHOLD}%+ kerak`,
                                icon: "target",
                                done: passed,
                              },
                            ];

                            return (
                              <div
                                key={lesson.id}
                                ref={
                                  st === "current" ? currentNodeRef : undefined
                                }
                                className="space-y-2.5 p-3.5 sm:p-4"
                              >
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                  <div className="min-w-0">
                                    <div className="flex flex-wrap items-center gap-1.5">
                                      <span className="font-display text-sm font-bold text-[var(--lm-ink)]">
                                        {lesson.titleUz}
                                      </span>
                                      {st === "current" && (
                                        <Badge tone="indigo">Hozirgi</Badge>
                                      )}
                                      {passed && rec && (
                                        <Badge tone="success">
                                          ✓ {rec.bestScore}%
                                        </Badge>
                                      )}
                                      {locked && (
                                        <Badge tone="neutral">
                                          🔒 {LESSON_PASS_THRESHOLD}%+ kerak
                                        </Badge>
                                      )}
                                    </div>
                                    <p className="mt-0.5 text-[11px] font-semibold text-[var(--lm-ink-muted)]">
                                      {cardsDoneCount}/4 karta · {lesson.titleDe}
                                      {isDownloaded ? " · Oflayn" : ""}
                                    </p>
                                  </div>

                                  <button
                                    type="button"
                                    onClick={() =>
                                      setSelectedLesson({
                                        lesson,
                                        status: st,
                                        initialCard: "intro",
                                      })
                                    }
                                    className={`inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-xl border px-3 text-xs font-extrabold cursor-pointer touch-manipulation ${
                                      locked
                                        ? "border-[var(--lm-border)] bg-[var(--lm-surface)] text-[var(--lm-ink-muted)]"
                                        : passed
                                          ? "border-[var(--lm-success)]/40 bg-[var(--lm-success-soft)] text-[var(--lm-success)]"
                                          : "border-[var(--lm-primary)] bg-[var(--lm-primary)] text-white"
                                    }`}
                                  >
                                    {locked
                                      ? "Yopiq"
                                      : passed
                                        ? "Takrorlash"
                                        : "Bo‘limni ochish"}
                                  </button>
                                </div>

                                {/* 4 Ustozation Item Rows inside each Lesson */}
                                <div className="space-y-1.5">
                                  {stepRows.map((row) => (
                                    <button
                                      key={`${lesson.id}-${row.cardKey}`}
                                      type="button"
                                      onClick={() =>
                                        setSelectedLesson({
                                          lesson,
                                          status: st,
                                          initialCard: row.cardKey,
                                        })
                                      }
                                      className={`flex min-h-[50px] w-full items-center justify-between gap-2.5 rounded-xl border px-3 py-2 text-left transition-colors cursor-pointer touch-manipulation ${
                                        locked
                                          ? "border-[var(--lm-border)] bg-[var(--lm-surface)]/70 opacity-75"
                                          : row.done
                                            ? "border-[var(--lm-success)]/35 bg-[var(--lm-surface)] hover:border-[var(--lm-success)]"
                                            : "border-[var(--lm-border)] bg-[var(--lm-surface)] hover:border-[var(--lm-primary)]"
                                      }`}
                                    >
                                      <div className="flex min-w-0 items-center gap-2.5">
                                        <span
                                          className={`grid size-8 shrink-0 place-items-center rounded-lg ${
                                            locked
                                              ? "bg-[var(--lm-surface-muted)] text-[var(--lm-ink-muted)]"
                                              : row.done
                                                ? "bg-[var(--lm-success-soft)] text-[var(--lm-success)]"
                                                : "bg-[var(--lm-primary-soft)] text-[var(--lm-primary)]"
                                          }`}
                                        >
                                          <LummeoIcon
                                            name={locked ? "lock" : row.icon}
                                            className="size-4"
                                          />
                                        </span>
                                        <div className="min-w-0">
                                          <p className="truncate text-xs font-extrabold text-[var(--lm-ink)]">
                                            {row.label}
                                          </p>
                                          <p className="truncate text-[11px] font-medium text-[var(--lm-ink-muted)]">
                                            {row.meta}
                                          </p>
                                        </div>
                                      </div>
                                      <span
                                        className={`shrink-0 rounded-lg px-2.5 py-1 text-[11px] font-extrabold ${
                                          locked
                                            ? "bg-[var(--lm-surface-muted)] text-[var(--lm-ink-muted)]"
                                            : row.done
                                              ? "bg-[var(--lm-success-soft)] text-[var(--lm-success)]"
                                              : "bg-[var(--lm-success-soft)] text-[var(--lm-success)]"
                                        }`}
                                      >
                                        {locked
                                          ? "Yopiq"
                                          : row.done
                                            ? "✓ Ko‘rildi"
                                            : "Ochish"}
                                      </span>
                                    </button>
                                  ))}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {(level === "A1" || level === "A2") && (
              <RoadmapSyllabusDrawer
                level={level}
                onSelectLessonId={(lessonId) => {
                  const target = ALL_ROADMAP_LESSONS.find(
                    (l) => l.id === lessonId,
                  );
                  if (target) {
                    setOpenUnitIds((prev) => ({
                      ...prev,
                      [target.unitId]: true,
                    }));
                    setSelectedLesson({
                      lesson: target,
                      status: lessonStatuses[target.id] ?? "available",
                      initialCard: "intro",
                    });
                  }
                }}
              />
            )}
          </div>

          {/* Right Ustozation-Style Summary Card ("Kursga nimalar kiradi") */}
          <aside className="space-y-3 lg:sticky lg:top-6">
            <LummeoCard padding="md" className="space-y-3.5">
              <h3 className="font-display text-base font-bold text-[var(--lm-ink)]">
                Kursga nimalar kiradi
              </h3>
              <ul className="space-y-2.5 text-xs font-medium text-[var(--lm-ink-secondary)]">
                <li className="flex items-center gap-2.5">
                  <LummeoIcon
                    name="play"
                    className="size-4 shrink-0 text-[var(--lm-primary)]"
                  />
                  <span>{levelLessons.length} ta bosqichli dars</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <LummeoIcon
                    name="cards"
                    className="size-4 shrink-0 text-[var(--lm-primary)]"
                  />
                  <span>
                    {levelTotalWords} ta so‘z (IPA va der/die/das rang-kodlash)
                  </span>
                </li>
                <li className="flex items-center gap-2.5">
                  <LummeoIcon
                    name="book"
                    className="size-4 shrink-0 text-[var(--lm-primary)]"
                  />
                  <span>O‘zbekcha qoidalar + «Yechimni ko‘rish»</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <LummeoIcon
                    name="target"
                    className="size-4 shrink-0 text-[var(--lm-primary)]"
                  />
                  <span>{LESSON_PASS_THRESHOLD}%+ nazorat testlari</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <LummeoIcon
                    name="trophy"
                    className="size-4 shrink-0 text-[var(--lm-amber)]"
                  />
                  <span>Sertifikat testi va O‘yinlar ligasi</span>
                </li>
              </ul>

              <div className="grid grid-cols-2 gap-2 border-t border-[var(--lm-border)] pt-3 text-xs">
                <Link
                  href="/video"
                  className="inline-flex min-h-[40px] items-center justify-center rounded-xl border border-[var(--lm-border-strong)] bg-[var(--lm-surface-muted)] px-2.5 font-bold text-[var(--lm-ink)] hover:border-[var(--lm-primary)]"
                >
                  Video darslar
                </Link>
                <Link
                  href="/tutor"
                  className="inline-flex min-h-[40px] items-center justify-center rounded-xl border border-[var(--lm-border-strong)] bg-[var(--lm-surface-muted)] px-2.5 font-bold text-[var(--lm-ink)] hover:border-[var(--lm-primary)]"
                >
                  AI Repetitor
                </Link>
                <Link
                  href={`/mock?level=${level === "A0" || level === "C1" ? "A1" : level}&tab=full_mock`}
                  className="inline-flex min-h-[40px] items-center justify-center rounded-xl border border-[var(--lm-border-strong)] bg-[var(--lm-surface-muted)] px-2.5 font-bold text-[var(--lm-ink)] hover:border-[var(--lm-primary)]"
                >
                  Mock imtihon
                </Link>
                <Link
                  href="/tests"
                  className="inline-flex min-h-[40px] items-center justify-center rounded-xl border border-[var(--lm-border-strong)] bg-[var(--lm-surface-muted)] px-2.5 font-bold text-[var(--lm-ink)] hover:border-[var(--lm-primary)]"
                >
                  Sertifikat
                </Link>
              </div>
            </LummeoCard>
          </aside>
        </div>
      </div>

      <LessonStartSheet
        lesson={selectedLesson?.lesson ?? null}
        status={selectedLesson?.status ?? "locked"}
        initialCard={selectedLesson?.initialCard ?? "intro"}
        progress={
          selectedLesson ? progressMap[selectedLesson.lesson.id] : undefined
        }
        downloaded={
          selectedLesson
            ? downloadedIds.includes(selectedLesson.lesson.id)
            : false
        }
        onToggleDownload={(id) => setDownloadedIds(toggleDownloadedLesson(id))}
        onClose={() => {
          setSelectedLesson(null);
          setCardCompletionMap(loadLessonCardCompletionMap());
        }}
      />
    </Shell>
  );
}
