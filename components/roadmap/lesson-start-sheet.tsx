"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import type { RoadmapLesson } from "@/lib/roadmap/curriculum";
import type { LessonProgressRecord } from "@/lib/roadmap/progress-store";
import {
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

  if (!lesson) return null;

  const directions: Array<"lesen" | "hoeren"> =
    sheetPrefs?.lessonId === lesson.id ? sheetPrefs.directions : ["lesen", "hoeren"];
  const includeEssay =
    sheetPrefs?.lessonId === lesson.id ? sheetPrefs.includeEssay : false;

  const hasEssayActivity = lesson.activities.some((a) => a.type === "essay");
  const hasReadingActivity = lesson.activities.some((a) => a.type === "reading");
  const hasListeningActivity = lesson.activities.some((a) => a.type === "listening");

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

  function startLesson() {
    if (!lesson) return;
    const params = new URLSearchParams();
    params.set("dirs", directions.join(","));
    if (includeEssay) params.set("essay", "1");
    onClose();
    router.push(`/lesson/${lesson.id}?${params.toString()}`);
  }

  const modalTitle = lesson.titleUz.startsWith("Dars ")
    ? lesson.titleUz
    : `Dars ${lesson.number}: ${lesson.titleUz}`;

  return (
    <BottomSheet
      open={Boolean(lesson)}
      onClose={onClose}
      title={modalTitle}
      footer={
        status === "locked" ? (
          <LummeoButton variant="secondary" fullWidth onClick={onClose}>
            Tushunarli
          </LummeoButton>
        ) : (
          <LummeoButton size="lg" fullWidth onClick={startLesson}>
            {status === "completed" ? "Qayta boshlash" : "Boshlash"}
          </LummeoButton>
        )
      }
    >
      <div className="space-y-4">
        {/* Header badges */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="indigo">{lesson.level}</Badge>
            <Badge tone="neutral">{lesson.wordCount} ta so‘z</Badge>
            <Badge tone="neutral">~{lesson.estimatedMinutes} daqiqa</Badge>
          </div>
          <button
            type="button"
            onClick={() => onToggleDownload(lesson.id)}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-[var(--lm-border)] bg-[var(--lm-surface-muted)] px-3 text-xs font-bold text-[var(--lm-ink-secondary)] hover:text-[var(--lm-primary)] cursor-pointer"
          >
            <LummeoIcon name={downloaded ? "check" : "download"} className="size-3.5" />
            {downloaded ? "Oflayn yuklangan" : "Oflayn yuklash"}
          </button>
        </div>

        {/* Vocabulary preview pills (color-coded by der/die/das article) */}
        {lesson.words.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {lesson.words.slice(0, 6).map((w) => {
              const articleStyle =
                w.article === "der"
                  ? "border-[var(--lm-der)]/35 bg-[var(--lm-der-bg)] text-[var(--lm-der-text)]"
                  : w.article === "die"
                    ? "border-[var(--lm-die)]/35 bg-[var(--lm-die-bg)] text-[var(--lm-die-text)]"
                    : w.article === "das"
                      ? "border-[var(--lm-das)]/35 bg-[var(--lm-das-bg)] text-[var(--lm-das-text)]"
                      : "border-[var(--lm-border)] bg-[var(--lm-surface-muted)] text-[var(--lm-ink)]";
              return (
                <span
                  key={w.id}
                  className={`rounded-xl border px-2.5 py-1 text-xs font-semibold ${articleStyle}`}
                >
                  {w.article ? `${w.article} ` : ""}
                  {w.lemma}
                </span>
              );
            })}
            {lesson.words.length > 6 && (
              <span className="rounded-xl bg-[var(--lm-primary-soft)] px-2.5 py-1 text-xs font-bold text-[var(--lm-primary)]">
                +{lesson.words.length - 6} so‘z
              </span>
            )}
          </div>
        )}

        {/* LOCKED VARIANT */}
        {status === "locked" ? (
          <LockedItem
            title={lesson.titleUz}
            reason="Oldingi darsni kamida 60% natija bilan tugating"
            badgeText="Yopiq"
          />
        ) : (
          <>
            {/* COMPLETED VARIANT BANNER */}
            {status === "completed" && progress && (
              <div className="flex items-center justify-between gap-3 rounded-[16px] border border-[var(--lm-success)]/35 bg-[var(--lm-success-soft)] p-3.5">
                <div className="flex items-center gap-3">
                  <LumiMascot pose="trophy" size={52} />
                  <div>
                    <p className="text-sm font-bold text-[var(--lm-ink)]">
                      Yakunlangan · {progress.bestScore}%
                    </p>
                    <p className="text-base tracking-widest text-[#F59E0B]">
                      {"★".repeat(progress.stars)}
                      {"☆".repeat(3 - progress.stars)}
                    </p>
                  </div>
                </div>
                <Badge tone="success">Takrorlash mumkin</Badge>
              </div>
            )}

            {/* Step Cards: O'ynash (required) + AI Insho (optional) */}
            <div className="grid gap-2.5 sm:grid-cols-2">
              <div className="rounded-[16px] border-2 border-[var(--lm-primary)] bg-[var(--lm-primary-soft)] p-3.5">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-sm font-bold text-[var(--lm-ink)]">
                    <LummeoIcon name="play" className="size-4 text-[var(--lm-primary)]" />
                    O‘ynash
                  </span>
                  <Badge tone="indigo">Majburiy</Badge>
                </div>
                <p className="mt-1 text-xs text-[var(--lm-ink-secondary)]">
                  Kartochkalar, juftlashtirish, viktorina, artikl va yozish.
                </p>
              </div>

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
                  className={`rounded-[16px] border p-3.5 text-left transition-colors cursor-pointer ${
                    includeEssay
                      ? "border-[var(--lm-amber)] bg-[var(--lm-amber-soft)]"
                      : "border-[var(--lm-border)] bg-[var(--lm-surface-muted)]"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 text-sm font-bold text-[var(--lm-ink)]">
                      <LummeoIcon name="pen" className="size-4 text-[var(--lm-amber)]" />
                      Insho mashqi
                    </span>
                    <Badge tone="neutral">Ixtiyoriy</Badge>
                  </div>
                  <p className="mt-1 text-xs text-[var(--lm-ink-secondary)]">
                    {includeEssay
                      ? "Dars oxirida qisqa nemischa insho qo‘shiladi"
                      : "Qo‘shimcha yozma mashqni yoqish uchun bosing"}
                  </p>
                </button>
              )}
            </div>

            {/* Direction multi-select (Lesen / Hören) */}
            {(hasReadingActivity || hasListeningActivity) && (
              <div>
                <p className="mb-2 text-xs font-bold uppercase tracking-wider text-[var(--lm-ink-muted)]">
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
          </>
        )}
      </div>
    </BottomSheet>
  );
}
