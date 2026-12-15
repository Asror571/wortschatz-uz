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
} from "@/lib/roadmap/lesson-module-cards";
import {
  Badge,
  HexNode,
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

export function RoadmapPath() {
  const [level, setLevel] = useState<CefrLevelCode>("A1");
  const [progressMap, setProgressMap] = useState<
    Record<string, LessonProgressRecord>
  >({});
  const [cardCompletionMap, setCardCompletionMap] =
    useState<LessonCardCompletionMap>({});
  const [downloadedIds, setDownloadedIds] = useState<string[]>([]);
  const [selectedLesson, setSelectedLesson] = useState<{
    lesson: RoadmapLesson;
    status: "locked" | "available" | "current" | "completed";
  } | null>(null);
  const [offline, setOffline] = useState(false);
  const [syncNotice, setSyncNotice] = useState<string | null>(null);

  const currentNodeRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const map = loadRoadmapProgress();
    queueMicrotask(() => {
      setProgressMap(map);
      setCardCompletionMap(loadLessonCardCompletionMap());
      setDownloadedIds(loadDownloadedLessonIds());
      setOffline(typeof navigator !== "undefined" ? !navigator.onLine : false);

      // Deep-link from Home / redirects (?level=... or ?lesson=...)
      if (typeof window !== "undefined") {
        const params = new URLSearchParams(window.location.search);
        const paramLevel = params.get("level");
        if (
          paramLevel &&
          LEVELS.includes(paramLevel as CefrLevelCode)
        ) {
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
            setSelectedLesson({
              lesson: targetLesson,
              status: passed ? "completed" : prevPassed ? "current" : "locked",
            });
          }
        }
      }
    });

    // Scroll restoration
    const savedY = loadRoadmapScroll();
    if (savedY > 0) {
      requestAnimationFrame(() => window.scrollTo({ top: savedY, behavior: "instant" as ScrollBehavior }));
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

    // Flush any queued offline completions if online now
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

      if (prevPassed && !currentAssigned) {
        map[lesson.id] = "current";
        currentAssigned = true;
      } else if (prevPassed) {
        map[lesson.id] = "available";
      } else {
        map[lesson.id] = "locked";
      }
    }
    return map;
  }, [levelLessons, progressMap]);

  const completedCount = levelLessons.filter(
    (l) => lessonStatuses[l.id] === "completed",
  ).length;
  const percentComplete =
    levelLessons.length > 0
      ? Math.round((completedCount / levelLessons.length) * 100)
      : 0;

  function jumpToTodaysLesson() {
    currentNodeRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "center",
    });
    const currentLesson = levelLessons.find(
      (l) => lessonStatuses[l.id] === "current",
    ) ?? levelLessons[0];
    if (currentLesson) {
      setSelectedLesson({
        lesson: currentLesson,
        status: lessonStatuses[currentLesson.id] ?? "available",
      });
    }
  }

  return (
    <Shell>
      <div className="mx-auto max-w-3xl space-y-6 pb-24 sm:pb-10">
        {/* Top Controls: Touch-friendly Level Pills + % complete + Bugungi dars */}
        <LummeoCard padding="md" className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="font-display text-2xl font-bold tracking-tight text-[var(--lm-ink)]">
                Yo‘l xaritasi
              </h1>
              <p className="text-xs font-medium text-[var(--lm-ink-muted)]">
                Keyingi dars {LESSON_PASS_THRESHOLD}%+ natija bilan ochiladi
              </p>
            </div>

            <LummeoButton
              size="sm"
              variant="amber"
              onClick={jumpToTodaysLesson}
            >
              <LummeoIcon name="target" className="size-4" />
              Bugungi dars
            </LummeoButton>
          </div>

          {/* 1-tap Mobile & Desktop CEFR Level Selector (all A0-C1 reachable at 360px) */}
          <div className="space-y-1">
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
                    onClick={() => setLevel(lv)}
                    className={`min-h-[44px] sm:min-w-[54px] shrink-0 rounded-2xl border px-1.5 sm:px-3.5 text-xs sm:text-sm font-bold transition-all active:scale-95 focus-visible:ring-2 focus-visible:ring-[#4338CA] cursor-pointer touch-manipulation ${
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
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs font-bold">
              <span className="text-[var(--lm-ink-secondary)]">
                {level} jarayoni ({completedCount}/{levelLessons.length} dars)
              </span>
              <span className="font-mono text-[var(--lm-primary)]">
                {percentComplete}%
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

        {(level === "A1" || level === "A2") && (
          <RoadmapSyllabusDrawer
            level={level}
            onSelectLessonId={(lessonId) => {
              const target = ALL_ROADMAP_LESSONS.find((l) => l.id === lessonId);
              if (target) {
                setSelectedLesson({
                  lesson: target,
                  status: lessonStatuses[target.id] ?? "available",
                });
              }
            }}
          />
        )}

        {/* Units & Winding Hexagon Path */}
        {units.map((unit) => (
          <section key={unit.id} className="space-y-6">
            {/* Unit Banner */}
            <div className="rounded-[24px] bg-gradient-to-r from-[#4F46E5] to-[#6366F1] p-5 text-white shadow-[var(--lm-shadow-floating)]">
              <div className="flex items-center justify-between gap-2">
                <span className="rounded-full bg-white/20 px-3 py-0.5 text-xs font-bold">
                  {unit.level} · {unit.order}-bo‘lim
                </span>
                <span className="text-xs font-semibold opacity-90">
                  {unit.titleDe}
                </span>
              </div>
              <h2 className="mt-2 font-display text-xl font-bold">
                {unit.titleUz}
              </h2>
              <p className="mt-1 text-sm text-white/90">{unit.descriptionUz}</p>
            </div>

            {/* Winding Hexagon Nodes */}
            <div className="flex flex-col items-center gap-6 py-2">
              {unit.lessons.map((lesson, idx) => {
                const st = lessonStatuses[lesson.id] ?? "locked";
                const rec = progressMap[lesson.id];
                const isDownloaded = downloadedIds.includes(lesson.id);
                const lessonCards = cardCompletionMap[lesson.id];
                const cardsDoneCount =
                  st === "completed"
                    ? 4
                    : (["intro", "vocab", "grammar", "test"] as const).filter(
                        (k) => Boolean(lessonCards?.[k]),
                      ).length;

                // Gentle winding S-curve offset (mobile-safe)
                const offsetClass =
                  idx % 4 === 1
                    ? "translate-x-5 sm:translate-x-12"
                    : idx % 4 === 3
                      ? "-translate-x-5 sm:-translate-x-12"
                      : "";

                const hexStatus =
                  st === "completed"
                    ? "completed"
                    : st === "locked"
                      ? "locked"
                      : lesson.kind === "chest" || lesson.kind === "checkpoint"
                        ? "milestone"
                        : "active";

                const nodeIcon =
                  lesson.kind === "chest" ? (
                    <LummeoIcon name="gift" className="size-6" />
                  ) : lesson.kind === "checkpoint" ? (
                    <LummeoIcon name="trophy" className="size-6" />
                  ) : st === "completed" ? (
                    <LummeoIcon name="check" className="size-6" />
                  ) : st === "locked" ? (
                    <LummeoIcon name="lock" className="size-5" />
                  ) : (
                    String(lesson.number)
                  );

                return (
                  <div
                    key={lesson.id}
                    ref={st === "current" ? currentNodeRef : undefined}
                    className={`relative flex flex-col items-center ${offsetClass}`}
                  >
                    {/* Lumi mascot perched beside the current active node */}
                    {st === "current" && (
                      <div className="mb-1 flex items-center gap-2">
                        <LumiMascot pose="cheer" size={56} />
                        <Badge tone="amber">Hozirgi dars</Badge>
                      </div>
                    )}

                    <HexNode
                      title={lesson.titleUz}
                      subtitle={
                        st === "completed" && rec
                          ? `4/4 karta ✓ · ${"★".repeat(rec.stars)}${"☆".repeat(3 - rec.stars)} · ${rec.bestScore}%`
                          : st === "locked"
                            ? `Yopiq · ${LESSON_PASS_THRESHOLD}%+ kerak`
                            : `${cardsDoneCount}/4 karta · ${lesson.wordCount} so‘z${rec?.bestScore ? ` · ${rec.bestScore}%` : ""}${isDownloaded ? " · Oflayn" : ""}`
                      }
                      status={hexStatus}
                      icon={nodeIcon}
                      onClick={() =>
                        setSelectedLesson({ lesson, status: st })
                      }
                    />
                  </div>
                );
              })}
            </div>
          </section>
        ))}
      </div>

      <LessonStartSheet
        lesson={selectedLesson?.lesson ?? null}
        status={selectedLesson?.status ?? "locked"}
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
