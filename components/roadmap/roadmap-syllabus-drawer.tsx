"use client";

import React, { useEffect, useState } from "react";
import {
  A1_SYLLABUS_DETAILS,
  A2_SYLLABUS_DETAILS,
  CEFR_FEHLERANALYSE_ITEMS,
} from "@/lib/roadmap/a1-a2-syllabus-data";
import { playGermanAudio } from "@/components/search/word-detail-sheet";
import {
  Badge,
  LummeoButton,
  LummeoCard,
  LummeoIcon,
} from "@/components/lummeo";

const CEFR_CANDO_KEY = "lummeo_cefr_a1_a2_cando_v1";

function loadCanDo(): Record<string, boolean[]> {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(CEFR_CANDO_KEY);
    return raw ? (JSON.parse(raw) as Record<string, boolean[]>) : {};
  } catch {
    return {};
  }
}

function saveCanDo(data: Record<string, boolean[]>) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(CEFR_CANDO_KEY, JSON.stringify(data));
  } catch {
    // ignore storage errors
  }
}

export function RoadmapSyllabusDrawer({
  level,
  onSelectLessonId,
}: {
  level: "A1" | "A2";
  onSelectLessonId: (lessonId: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [selectedCode, setSelectedCode] = useState(
    level === "A1" ? "A1.1" : "A2.1",
  );
  const [canDoMap, setCanDoMap] = useState<Record<string, boolean[]>>({});

  useEffect(() => {
    queueMicrotask(() => setCanDoMap(loadCanDo()));
  }, []);

  useEffect(() => {
    queueMicrotask(() => setSelectedCode(level === "A1" ? "A1.1" : "A2.1"));
  }, [level]);

  const modules = level === "A1" ? A1_SYLLABUS_DETAILS : A2_SYLLABUS_DETAILS;
  const activeMod =
    modules.find((m) => m.code === selectedCode) ?? modules[0];
  const fehlerItems = CEFR_FEHLERANALYSE_ITEMS.filter(
    (f) => f.level === level,
  );
  const checks = canDoMap[activeMod.code] ?? activeMod.canDoChecksUz.map(() => false);

  function toggleCanDo(idx: number) {
    const cur =
      canDoMap[activeMod.code] ?? activeMod.canDoChecksUz.map(() => false);
    const next = cur.map((v, i) => (i === idx ? !v : v));
    const updated = { ...canDoMap, [activeMod.code]: next };
    setCanDoMap(updated);
    saveCanDo(updated);
  }

  return (
    <LummeoCard padding="none" className="overflow-hidden">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className="flex min-h-[64px] w-full items-center justify-between gap-3 px-4 py-3.5 text-left hover:bg-[var(--lm-surface-muted)]/60 transition-colors cursor-pointer touch-manipulation"
      >
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-1.5">
            <Badge tone="amber">
              Deutsch von Null bis A2 · {level} ({modules.length} modul)
            </Badge>
            <span className="text-[11px] font-bold text-[var(--lm-primary)]">
              {level === "A1" ? "≈ 106 soat · 650–800 so‘z" : "≈ 120 soat · 1300–1500 so‘z"}
            </span>
          </div>
          <p className="mt-1 font-display text-sm font-bold text-[var(--lm-ink)]">
            {level} dastur modullari ({modules[0].code}–{modules[modules.length - 1].code}), grammatika va Fehleranalyse
          </p>
        </div>
        <LummeoIcon
          name={open ? "chevronUp" : "chevronDown"}
          className="size-5 shrink-0 text-[var(--lm-ink-muted)]"
        />
      </button>

      {open && (
        <div className="space-y-5 border-t border-[var(--lm-border)] p-4">
          {/* Module Selector Pills */}
          <div className="flex flex-wrap gap-1.5">
            {modules.map((m) => {
              const active = m.code === activeMod.code;
              const modDone =
                (canDoMap[m.code]?.filter(Boolean).length ?? 0) ===
                m.canDoChecksUz.length;
              return (
                <button
                  key={m.code}
                  type="button"
                  onClick={() => setSelectedCode(m.code)}
                  className={`min-h-[38px] rounded-xl border px-2.5 text-xs font-extrabold transition-colors cursor-pointer touch-manipulation ${
                    active
                      ? "border-[var(--lm-primary)] bg-[var(--lm-primary)] text-white"
                      : modDone
                        ? "border-[var(--lm-success)]/50 bg-[var(--lm-success-soft)] text-[var(--lm-success)]"
                        : "border-[var(--lm-border)] bg-[var(--lm-surface-muted)] text-[var(--lm-ink-secondary)] hover:text-[var(--lm-ink)]"
                  }`}
                >
                  {m.code} {modDone ? "✓" : ""}
                </button>
              );
            })}
          </div>

          {/* Active Module Card */}
          <div className="space-y-3 rounded-2xl border border-[var(--lm-border)] bg-[var(--lm-surface-muted)]/60 p-4">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge tone="indigo">
                    {activeMod.code} · {activeMod.hours}
                  </Badge>
                  <span className="font-mono text-xs font-semibold text-[var(--lm-ink-muted)]">
                    {activeMod.titleDe}
                  </span>
                </div>
                <h3 className="mt-1 font-display text-lg font-bold text-[var(--lm-ink)]">
                  {activeMod.titleUz}
                </h3>
              </div>
              <LummeoButton
                size="sm"
                onClick={() => onSelectLessonId(activeMod.linkedLessonId)}
              >
                <LummeoIcon name="play" className="size-4" />
                Darsni boshlash
              </LummeoButton>
            </div>

            <div className="grid gap-2.5 sm:grid-cols-2 text-xs">
              <div className="rounded-xl border border-[var(--lm-border)] bg-[var(--lm-surface)] p-3">
                <p className="font-extrabold uppercase tracking-wider text-[var(--lm-primary)]">
                  Nutq vazifalari
                </p>
                <p className="mt-1 leading-relaxed text-[var(--lm-ink)]">
                  {activeMod.nutqVazifalariUz}
                </p>
              </div>
              <div className="rounded-xl border border-[var(--lm-border)] bg-[var(--lm-surface)] p-3">
                <p className="font-extrabold uppercase tracking-wider text-[var(--lm-primary)]">
                  Grammatika va Amaliy ish
                </p>
                <p className="mt-1 leading-relaxed text-[var(--lm-ink)]">
                  {activeMod.grammatikaUz}
                </p>
                <p className="mt-1.5 font-semibold text-[var(--lm-ink-secondary)]">
                  Amaliy ish: {activeMod.amaliyIshUz}
                </p>
              </div>
            </div>

            {activeMod.culturalTipUz && (
              <div className="rounded-xl border border-[#F59E0B]/40 bg-[var(--lm-amber-soft)] px-3 py-2 text-xs font-medium text-[var(--lm-ink)]">
                {activeMod.culturalTipUz}
              </div>
            )}

            <div className="flex flex-wrap gap-1.5">
              {activeMod.leksikaKeywords.map((kw) => (
                <button
                  key={kw}
                  type="button"
                  onClick={() => playGermanAudio(kw, "normal")}
                  className="inline-flex min-h-[32px] items-center gap-1 rounded-lg border border-[var(--lm-border)] bg-[var(--lm-surface)] px-2.5 text-xs font-bold text-[var(--lm-ink)] hover:border-[var(--lm-primary)] cursor-pointer"
                >
                  <span>{kw}</span>
                </button>
              ))}
            </div>

            {/* Audio Example */}
            <button
              type="button"
              onClick={() => playGermanAudio(activeMod.audioExampleDe, "slow")}
              className="flex min-h-[46px] w-full items-center justify-between gap-2 rounded-xl border border-[var(--lm-primary)]/30 bg-[var(--lm-primary-soft)]/50 px-3.5 py-2 text-left cursor-pointer"
            >
              <div className="min-w-0">
                <p className="text-xs font-extrabold text-[var(--lm-ink)]">
                  {activeMod.audioExampleDe}
                </p>
                <p className="text-[11px] text-[var(--lm-ink-secondary)]">
                  {activeMod.audioExampleUz}
                </p>
              </div>
              <LummeoIcon
                name="volume"
                className="size-4 shrink-0 text-[var(--lm-primary)]"
              />
            </button>

            {/* Can-Do Checklist */}
            <div className="space-y-1.5 pt-1">
              <p className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--lm-ink-muted)]">
                “Ich kann …” o‘z-o‘zini baholash (80% mezon)
              </p>
              {activeMod.canDoChecksUz.map((txt, idx) => {
                const done = Boolean(checks[idx]);
                return (
                  <button
                    key={`${activeMod.code}-${idx}`}
                    type="button"
                    onClick={() => toggleCanDo(idx)}
                    className={`flex min-h-[40px] w-full items-center gap-2.5 rounded-xl border px-3 py-1.5 text-left text-xs font-semibold cursor-pointer ${
                      done
                        ? "border-[var(--lm-success)] bg-[var(--lm-success-soft)] text-[var(--lm-ink)]"
                        : "border-[var(--lm-border)] bg-[var(--lm-surface)] text-[var(--lm-ink-secondary)]"
                    }`}
                  >
                    <span
                      className={`grid size-5 shrink-0 place-items-center rounded-md border text-[11px] font-extrabold ${
                        done
                          ? "border-[var(--lm-success)] bg-[var(--lm-success)] text-white"
                          : "border-[var(--lm-border-strong)]"
                      }`}
                    >
                      {done ? "✓" : ""}
                    </span>
                    <span>{txt}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Fehleranalyse Section for this Level */}
          <div className="space-y-2.5">
            <Badge tone="amber">
              {level} Fehleranalyse · Real xatolar tahlili
            </Badge>
            <div className="grid gap-2.5 sm:grid-cols-2">
              {fehlerItems.map((item) => (
                <div
                  key={item.id}
                  className="space-y-1.5 rounded-2xl border border-[var(--lm-border)] bg-[var(--lm-surface-muted)] p-3 text-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-extrabold text-[var(--lm-ink-muted)]">
                      {item.checkpointLabel}
                    </span>
                    <button
                      type="button"
                      aria-label={`${item.correctDe} talaffuzi`}
                      onClick={() => playGermanAudio(item.correctDe, "slow")}
                      className="grid size-7 place-items-center rounded-lg border border-[var(--lm-border)] bg-[var(--lm-surface)] text-[var(--lm-primary)] cursor-pointer"
                    >
                      <LummeoIcon name="volume" className="size-3.5" />
                    </button>
                  </div>
                  <p className="font-bold text-[var(--lm-danger)]">
                    Xato: {item.wrongDe}
                  </p>
                  <p className="font-extrabold text-[var(--lm-success)]">
                    To‘g‘ri: {item.correctDe}
                  </p>
                  <p className="text-[var(--lm-ink-secondary)]">
                    {item.reasonUz}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </LummeoCard>
  );
}
