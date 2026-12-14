"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  A1_SYLLABUS_DETAILS,
  A2_SYLLABUS_DETAILS,
} from "@/lib/roadmap/a1-a2-syllabus-data";
import {
  A1_A2_COLOR_NOUNS,
  A1_A2_MODULE_MINI_DRILLS,
  CEFR_FEHLERANALYSE_QUIZ,
} from "@/lib/roadmap/a1-a2-practice-drills";
import {
  GRAMMAR_MAP_A0_TO_A2,
  LESSON_FIVE_STAGE_BLUEPRINT,
} from "@/lib/a0/syllabus-a0-a2";
import { playGermanAudio } from "@/components/search/word-detail-sheet";
import {
  AnswerOption,
  ArticleChip,
  Badge,
  LummeoButton,
  LummeoCard,
  LummeoIcon,
  ProgressBar,
} from "@/components/lummeo";

const CEFR_CANDO_KEY = "lummeo_cefr_a1_a2_cando_v1";
const STAGE_MINUTES = ["10′", "20′", "25′", "25′", "10′"] as const;

type DrawerTab = "modules" | "fehler" | "map";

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
  const [tab, setTab] = useState<DrawerTab>("modules");
  const [selectedCode, setSelectedCode] = useState(
    level === "A1" ? "A1.1" : "A2.1",
  );
  const [canDoMap, setCanDoMap] = useState<Record<string, boolean[]>>({});
  const [drillAnswers, setDrillAnswers] = useState<Record<string, number>>({});
  const [fehlerAnswers, setFehlerAnswers] = useState<Record<string, number>>({});

  useEffect(() => {
    queueMicrotask(() => setCanDoMap(loadCanDo()));
  }, []);

  useEffect(() => {
    queueMicrotask(() => setSelectedCode(level === "A1" ? "A1.1" : "A2.1"));
  }, [level]);

  const modules = level === "A1" ? A1_SYLLABUS_DETAILS : A2_SYLLABUS_DETAILS;
  const activeMod =
    modules.find((m) => m.code === selectedCode) ?? modules[0];
  const fehlerQuiz = CEFR_FEHLERANALYSE_QUIZ.filter(
    (f) => f.level === level,
  );

  // Level-wide 80% Can-Do readiness computation
  const totalChecks = modules.reduce((acc, m) => acc + m.canDoChecksUz.length, 0);
  const completedChecks = modules.reduce((acc, m) => {
    const arr = canDoMap[m.code] ?? [];
    return acc + m.canDoChecksUz.filter((_, i) => Boolean(arr[i])).length;
  }, 0);
  const levelReadinessPct =
    totalChecks > 0 ? Math.round((completedChecks / totalChecks) * 100) : 0;

  const checks =
    canDoMap[activeMod.code] ?? activeMod.canDoChecksUz.map(() => false);
  const activeChecksDone = checks.filter(Boolean).length;
  const activeModPct =
    activeMod.canDoChecksUz.length > 0
      ? Math.round((activeChecksDone / activeMod.canDoChecksUz.length) * 100)
      : 0;

  const activeDrill = A1_A2_MODULE_MINI_DRILLS[activeMod.code];
  const activeDrillPick = drillAnswers[activeMod.code];
  const activeNouns = A1_A2_COLOR_NOUNS[activeMod.code] ?? [];

  const solvedDrillsCount = modules.filter(
    (m) => drillAnswers[m.code] === A1_A2_MODULE_MINI_DRILLS[m.code]?.correctIndex,
  ).length;
  const solvedFehlerCount = fehlerQuiz.filter(
    (item) => fehlerAnswers[item.id] === item.correctIndex,
  ).length;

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
        className="flex min-h-[68px] w-full items-center justify-between gap-3 px-4 py-3.5 text-left transition-colors hover:bg-[var(--lm-surface-muted)]/60 cursor-pointer touch-manipulation"
      >
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <Badge tone="amber">
              Deutsch von Null bis A2 · {level} ({modules.length} modul)
            </Badge>
            <span className="text-[11px] font-bold text-[var(--lm-primary)]">
              {level === "A1"
                ? "≈ 106 soat · 650–800 so‘z"
                : "≈ 120 soat · 1300–1500 so‘z"}
            </span>
            <Badge tone={levelReadinessPct >= 80 ? "success" : "neutral"}>
              Tayyorlik: {levelReadinessPct}% (80% mezon)
            </Badge>
          </div>
          <p className="mt-1 font-display text-sm font-bold text-[var(--lm-ink)]">
            {level} modullar ({modules[0].code}–{modules[modules.length - 1].code}),
            interaktiv mini-test va Fehleranalyse
          </p>
        </div>
        <LummeoIcon
          name={open ? "chevronUp" : "chevronDown"}
          className="size-5 shrink-0 text-[var(--lm-ink-muted)]"
        />
      </button>

      {open && (
        <div className="space-y-4 border-t border-[var(--lm-border)] p-4">
          {/* Sub-navigation Tabs inside Drawer */}
          <div
            role="tablist"
            aria-label={`${level} dastur bo‘limlari`}
            className="grid grid-cols-3 gap-1.5"
          >
            {[
              {
                id: "modules" as const,
                label: `Modullar (${modules.length})`,
                badge: solvedDrillsCount > 0 ? `${solvedDrillsCount}/${modules.length}` : null,
              },
              {
                id: "fehler" as const,
                label: `Fehleranalyse (${fehlerQuiz.length})`,
                badge:
                  solvedFehlerCount > 0
                    ? `${solvedFehlerCount}/${fehlerQuiz.length}`
                    : null,
              },
              {
                id: "map" as const,
                label: "Xarita & 90′",
                badge: null,
              },
            ].map((item) => {
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setTab(item.id)}
                  className={`flex min-h-[44px] items-center justify-center gap-1.5 rounded-2xl border px-2 text-xs font-extrabold transition-colors cursor-pointer touch-manipulation ${
                    active
                      ? "border-[var(--lm-primary)] bg-[var(--lm-primary)] text-white"
                      : "border-[var(--lm-border)] bg-[var(--lm-surface-muted)] text-[var(--lm-ink-secondary)] hover:text-[var(--lm-ink)]"
                  }`}
                >
                  <span className="truncate">{item.label}</span>
                  {item.badge && (
                    <span
                      className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                        active
                          ? "bg-white/20 text-white"
                          : "bg-[var(--lm-surface)] text-[var(--lm-primary)]"
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* TAB 1: Modules & Interactive Mini-Drills */}
          {tab === "modules" && (
            <div className="space-y-4">
              {/* Module Selector Pills */}
              <div className="flex flex-wrap gap-1.5">
                {modules.map((m) => {
                  const active = m.code === activeMod.code;
                  const modDone =
                    (canDoMap[m.code]?.filter(Boolean).length ?? 0) ===
                    m.canDoChecksUz.length;
                  const drillDone =
                    drillAnswers[m.code] ===
                    A1_A2_MODULE_MINI_DRILLS[m.code]?.correctIndex;
                  return (
                    <button
                      key={m.code}
                      type="button"
                      onClick={() => setSelectedCode(m.code)}
                      className={`min-h-[40px] rounded-xl border px-2.5 text-xs font-extrabold transition-colors cursor-pointer touch-manipulation ${
                        active
                          ? "border-[var(--lm-primary)] bg-[var(--lm-primary)] text-white"
                          : modDone || drillDone
                            ? "border-[var(--lm-success)]/50 bg-[var(--lm-success-soft)] text-[var(--lm-success)]"
                            : "border-[var(--lm-border)] bg-[var(--lm-surface-muted)] text-[var(--lm-ink-secondary)] hover:text-[var(--lm-ink)]"
                      }`}
                    >
                      {m.code} {modDone ? "✓" : drillDone ? "•" : ""}
                    </button>
                  );
                })}
              </div>

              {/* Active Module Card */}
              <div className="space-y-3.5 rounded-2xl border border-[var(--lm-border)] bg-[var(--lm-surface-muted)]/60 p-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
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
                  <div className="flex flex-wrap items-center gap-2">
                    <LummeoButton
                      size="sm"
                      onClick={() => onSelectLessonId(activeMod.linkedLessonId)}
                    >
                      <LummeoIcon name="play" className="size-4" />
                      Darsni boshlash
                    </LummeoButton>
                    {activeMod.code.endsWith(".R") && (
                      <Link
                        href={`/mock?level=${level}&tab=full_mock`}
                        className="inline-flex min-h-[38px] items-center justify-center rounded-xl border border-[var(--lm-border-strong)] bg-[var(--lm-surface)] px-3 text-xs font-extrabold text-[var(--lm-ink)] hover:border-[var(--lm-primary)]"
                      >
                        Mock imtihon →
                      </Link>
                    )}
                  </div>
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

                {/* Color-coded Articles (der ■ blue / die ▲ red / das ● green) */}
                {activeNouns.length > 0 && (
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--lm-ink-muted)]">
                        Artikl bilan yodlash (der ko‘k · die qizil · das yashil)
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {activeNouns.map((item) => (
                        <button
                          key={`${activeMod.code}-${item.noun}`}
                          type="button"
                          onClick={() =>
                            playGermanAudio(`${item.article} ${item.noun}`, "slow")
                          }
                          className="inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-[var(--lm-border)] bg-[var(--lm-surface)] px-2.5 py-1 text-left transition-colors hover:border-[var(--lm-primary)] cursor-pointer touch-manipulation"
                        >
                          <ArticleChip article={item.article} size="sm" />
                          <span className="text-xs font-extrabold text-[var(--lm-ink)]">
                            {item.noun}
                          </span>
                          <span className="text-[11px] font-medium text-[var(--lm-ink-muted)]">
                            — {item.uz}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Keywords */}
                <div className="flex flex-wrap gap-1.5">
                  {activeMod.leksikaKeywords.map((kw) => (
                    <button
                      key={kw}
                      type="button"
                      onClick={() => playGermanAudio(kw, "normal")}
                      className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-[var(--lm-border)] bg-[var(--lm-surface)] px-2.5 text-xs font-bold text-[var(--lm-ink)] hover:border-[var(--lm-primary)] cursor-pointer touch-manipulation"
                    >
                      <LummeoIcon
                        name="volume"
                        className="size-3 text-[var(--lm-ink-muted)]"
                      />
                      <span>{kw}</span>
                    </button>
                  ))}
                </div>

                {/* Audio Example */}
                <button
                  type="button"
                  onClick={() =>
                    playGermanAudio(activeMod.audioExampleDe, "slow")
                  }
                  className="flex min-h-[48px] w-full items-center justify-between gap-2 rounded-xl border border-[var(--lm-primary)]/30 bg-[var(--lm-primary-soft)]/50 px-3.5 py-2 text-left cursor-pointer touch-manipulation"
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

                {/* Interactive Module Mini-Test */}
                {activeDrill && (
                  <div className="space-y-2.5 rounded-2xl border border-[var(--lm-border)] bg-[var(--lm-surface)] p-3.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <Badge tone="indigo">
                        {activeMod.code} Tezkor mini-test
                      </Badge>
                      {typeof activeDrillPick === "number" && (
                        <button
                          type="button"
                          onClick={() =>
                            playGermanAudio(activeDrill.audioDe, "slow")
                          }
                          className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-[var(--lm-border)] px-2 text-[11px] font-bold text-[var(--lm-primary)] cursor-pointer"
                        >
                          <LummeoIcon name="volume" className="size-3.5" />
                          Tinglash
                        </button>
                      )}
                    </div>
                    <p className="text-xs font-bold text-[var(--lm-ink)]">
                      {activeDrill.promptUz}
                    </p>
                    <div className="grid gap-2">
                      {activeDrill.options.map((opt, idx) => {
                        const picked = activeDrillPick === idx;
                        const answered = typeof activeDrillPick === "number";
                        const isCorrect = idx === activeDrill.correctIndex;
                        const state = !answered
                          ? "default"
                          : isCorrect
                            ? "correct"
                            : picked
                              ? "wrong"
                              : "default";
                        return (
                          <AnswerOption
                            key={`${activeMod.code}-opt-${idx}`}
                            state={state}
                            indexLabel={String.fromCharCode(65 + idx)}
                            title={opt}
                            className="min-h-[46px] py-2"
                            onClick={() =>
                              setDrillAnswers((prev) => ({
                                ...prev,
                                [activeMod.code]: idx,
                              }))
                            }
                          />
                        );
                      })}
                    </div>
                    {typeof activeDrillPick === "number" && (
                      <div
                        className={`rounded-xl px-3 py-2 text-xs font-semibold ${
                          activeDrillPick === activeDrill.correctIndex
                            ? "bg-[var(--lm-success-soft)] text-[var(--lm-success)]"
                            : "bg-[var(--lm-amber-soft)] text-[var(--lm-ink)]"
                        }`}
                      >
                        {activeDrillPick === activeDrill.correctIndex
                          ? "To‘g‘ri! "
                          : "Eslab qoling: "}
                        {activeDrill.explanationUz}
                      </div>
                    )}
                  </div>
                )}

                {/* Can-Do 80% Checklist */}
                <div className="space-y-2 pt-1">
                  <div className="flex items-center justify-between gap-2 text-[11px] font-extrabold uppercase tracking-wider">
                    <span className="text-[var(--lm-ink-muted)]">
                      “Ich kann …” o‘z-o‘zini baholash (80% mezon)
                    </span>
                    <span
                      className={
                        activeModPct >= 80
                          ? "text-[var(--lm-success)]"
                          : "text-[var(--lm-primary)]"
                      }
                    >
                      {activeModPct}% {activeModPct >= 80 ? "· Tayyor ✓" : ""}
                    </span>
                  </div>
                  <ProgressBar
                    value={activeModPct}
                    tone={activeModPct >= 80 ? "success" : "primary"}
                  />
                  {activeMod.canDoChecksUz.map((txt, idx) => {
                    const done = Boolean(checks[idx]);
                    return (
                      <button
                        key={`${activeMod.code}-${idx}`}
                        type="button"
                        onClick={() => toggleCanDo(idx)}
                        className={`flex min-h-[44px] w-full items-center gap-2.5 rounded-xl border px-3 py-2 text-left text-xs font-semibold cursor-pointer touch-manipulation ${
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
            </div>
          )}

          {/* TAB 2: Interactive Fehleranalyse Quiz */}
          {tab === "fehler" && (
            <div className="space-y-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <Badge tone="amber">
                    {level} Fehleranalyse · Xatolarni tuzatish testi
                  </Badge>
                  <p className="mt-1 text-xs text-[var(--lm-ink-secondary)]">
                    O‘zbek tilidan tarjima qilishda eng ko‘p uchraydigan {level} xatolarini
                    interaktiv tarzda tekshiring ({solvedFehlerCount}/{fehlerQuiz.length} to‘g‘ri).
                  </p>
                </div>
                {Object.keys(fehlerAnswers).length > 0 && (
                  <LummeoButton
                    size="sm"
                    variant="secondary"
                    onClick={() => setFehlerAnswers({})}
                  >
                    Qayta yechish
                  </LummeoButton>
                )}
              </div>

              <div className="space-y-3">
                {fehlerQuiz.map((item) => {
                  const picked = fehlerAnswers[item.id];
                  const answered = typeof picked === "number";
                  const solved = picked === item.correctIndex;
                  return (
                    <div
                      key={item.id}
                      className="space-y-2.5 rounded-2xl border border-[var(--lm-border)] bg-[var(--lm-surface-muted)]/60 p-3.5 text-xs"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-extrabold uppercase tracking-wider text-[var(--lm-primary)]">
                          {item.checkpointLabel}
                        </span>
                        <button
                          type="button"
                          aria-label={`${item.correctDe} talaffuzi`}
                          onClick={() => playGermanAudio(item.correctDe, "slow")}
                          className="grid size-8 place-items-center rounded-lg border border-[var(--lm-border)] bg-[var(--lm-surface)] text-[var(--lm-primary)] cursor-pointer touch-manipulation"
                        >
                          <LummeoIcon name="volume" className="size-3.5" />
                        </button>
                      </div>

                      <p className="text-[13px] font-bold text-[var(--lm-ink)]">
                        {item.quizPromptUz}
                      </p>

                      <div className="grid gap-1.5">
                        {item.options.map((opt, idx) => {
                          const optPicked = picked === idx;
                          const isCorrect = idx === item.correctIndex;
                          const state = !answered
                            ? "default"
                            : isCorrect
                              ? "correct"
                              : optPicked
                                ? "wrong"
                                : "default";
                          return (
                            <AnswerOption
                              key={`${item.id}-opt-${idx}`}
                              state={state}
                              indexLabel={String.fromCharCode(65 + idx)}
                              title={opt}
                              className="min-h-[44px] py-2"
                              onClick={() =>
                                setFehlerAnswers((prev) => ({
                                  ...prev,
                                  [item.id]: idx,
                                }))
                              }
                            />
                          );
                        })}
                      </div>

                      {answered && (
                        <div className="space-y-1 rounded-xl border border-[var(--lm-border)] bg-[var(--lm-surface)] p-2.5">
                          <p
                            className={`font-extrabold ${
                              solved
                                ? "text-[var(--lm-success)]"
                                : "text-[var(--lm-danger)]"
                            }`}
                          >
                            {solved ? "Barakalla! To‘g‘ri:" : "Ko‘p uchraydigan xato:"}{" "}
                            {solved ? item.correctDe : item.wrongDe}
                          </p>
                          <p className="text-[var(--lm-ink-secondary)]">
                            {item.reasonUz}
                          </p>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 3: A0->A2 Spiral Grammar Map & 90-Minute 5-Stage Lesson Structure */}
          {tab === "map" && (
            <div className="space-y-4">
              <div className="space-y-2">
                <Badge tone="indigo">
                  Grammatika xaritasi: A0 → A1 → A2 ({level} faol)
                </Badge>
                <div className="space-y-2">
                  {GRAMMAR_MAP_A0_TO_A2.map((row) => (
                    <div
                      key={row.areaUz}
                      className="rounded-2xl border border-[var(--lm-border)] bg-[var(--lm-surface-muted)]/50 p-3 text-xs"
                    >
                      <p className="font-display text-sm font-bold text-[var(--lm-ink)]">
                        {row.areaUz}
                      </p>
                      <div className="mt-2 grid gap-2 sm:grid-cols-3">
                        <div className="rounded-xl border border-[var(--lm-border)] bg-[var(--lm-surface)] p-2">
                          <span className="text-[10px] font-extrabold uppercase text-[var(--lm-ink-muted)]">
                            A0
                          </span>
                          <p className="mt-0.5 text-[var(--lm-ink-secondary)]">
                            {row.a0Uz}
                          </p>
                        </div>
                        <div
                          className={`rounded-xl border p-2 ${
                            level === "A1"
                              ? "border-[var(--lm-primary)] bg-[var(--lm-primary-soft)]/50"
                              : "border-[var(--lm-border)] bg-[var(--lm-surface)]"
                          }`}
                        >
                          <span className="text-[10px] font-extrabold uppercase text-[var(--lm-primary)]">
                            A1 {level === "A1" ? "· Joriy" : ""}
                          </span>
                          <p className="mt-0.5 font-semibold text-[var(--lm-ink)]">
                            {row.a1Uz}
                          </p>
                        </div>
                        <div
                          className={`rounded-xl border p-2 ${
                            level === "A2"
                              ? "border-[var(--lm-primary)] bg-[var(--lm-primary-soft)]/50"
                              : "border-[var(--lm-border)] bg-[var(--lm-surface)]"
                          }`}
                        >
                          <span className="text-[10px] font-extrabold uppercase text-[var(--lm-primary)]">
                            A2 {level === "A2" ? "· Joriy" : ""}
                          </span>
                          <p className="mt-0.5 font-semibold text-[var(--lm-ink)]">
                            {row.a2Uz}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* 5-Stage 90-Minute Lesson Structure */}
              <div className="space-y-2">
                <Badge tone="amber">
                  Namunaviy dars tuzilmasi (90 daqiqa · 5 bosqich)
                </Badge>
                <div className="grid gap-2 sm:grid-cols-5">
                  {LESSON_FIVE_STAGE_BLUEPRINT.map((stage, idx) => (
                    <div
                      key={stage.num}
                      className="rounded-xl border border-[var(--lm-border)] bg-[var(--lm-surface-muted)]/60 p-2.5 text-xs"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-extrabold text-[var(--lm-primary)]">
                          {stage.num}. {stage.nameDe}
                        </span>
                        <span className="font-mono text-[10px] font-bold text-[var(--lm-ink-muted)]">
                          {STAGE_MINUTES[idx]}
                        </span>
                      </div>
                      <p className="mt-1 text-[11px] leading-snug text-[var(--lm-ink-secondary)]">
                        {stage.uz}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Exam Readiness Link */}
              <div className="flex flex-col gap-2.5 rounded-2xl border border-[var(--lm-primary)]/30 bg-[var(--lm-primary-soft)]/40 p-3.5 sm:flex-row sm:items-center sm:justify-between text-xs">
                <div>
                  <p className="font-extrabold text-[var(--lm-ink)]">
                    {level === "A1"
                      ? "Goethe-Zertifikat A1: Start Deutsch 1 · ÖSD A1 · telc A1"
                      : "Goethe-Zertifikat A2 · telc A2 · ÖSD A2"}
                  </p>
                  <p className="mt-0.5 text-[var(--lm-ink-secondary)]">
                    {level === "A1"
                      ? "Taxminiy leksika: 650–800 so‘z · Har 4 moduldan keyin nazorat"
                      : "Taxminiy leksika: 1300–1500 so‘z · Har modul oxirida mini-test va 2 ta mock-test"}
                  </p>
                </div>
                <Link
                  href={`/mock?level=${level}&tab=full_mock`}
                  className="inline-flex min-h-[44px] shrink-0 items-center justify-center rounded-2xl bg-[var(--lm-primary)] px-4 text-xs font-extrabold text-white shadow-xs hover:bg-[var(--lm-primary-hover)]"
                >
                  {level} Mock imtihoni →
                </Link>
              </div>
            </div>
          )}
        </div>
      )}
    </LummeoCard>
  );
}
