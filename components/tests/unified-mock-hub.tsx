"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Shell } from "@/components/learning/shell";
import { Badge, LummeoCard, LummeoIcon } from "@/components/lummeo";
import {
  ALL_MOCK_OBJECTIVE_QUESTIONS,
  MOCK_PACK_LIST,
  OFFICIAL_LEVEL_FORMAT_GUIDE,
  type MockExamLevel,
} from "@/lib/tests/mock-exam-bank";
import {
  CEFR_SKILL_META,
  getAllCefrTestSets,
  isC1TestsEnabled,
} from "@/lib/cefr-tests/bank";
import {
  loadAttemptHistory,
  type SavedAttemptSummary,
} from "@/components/tests/cefr-hub";
import {
  buildObjectiveStationSets,
  buildSpeakingStationCards,
  buildWritingStationCards,
  computeStationMetrics,
  loadMockStationState,
  saveTargetLevel,
  type MockStationState,
  type StationMode,
  type StationPartFilter,
} from "@/lib/tests/mock-station-store";
import {
  MockStationRunner,
  type StationRunnerTarget,
} from "@/components/tests/mock-station-runner";
import type { CefrSkill } from "@/lib/cefr-tests/scoring";

type StationTab = "lesen" | "hoeren" | "schreiben" | "sprechen" | "full_mock";

const LEVELS: MockExamLevel[] = ["A1", "A2", "B1", "B2"];

const SKILL_TITLE_UZ: Record<"lesen" | "hoeren" | "schreiben" | "sprechen", string> = {
  lesen: "Lesen",
  hoeren: "Hören",
  schreiben: "Schreiben",
  sprechen: "Sprechen",
};

export function UnifiedMockHub() {
  const [activeTab, setActiveTab] = useState<StationTab>("lesen");
  const [stationState, setStationState] = useState<MockStationState>({
    targetLevel: "B1",
    attempts: [],
  });
  const [cefrHistory, setCefrHistory] = useState<SavedAttemptSummary[]>([]);

  // Filter controls matching IELTStation UX
  const [searchQuery, setSearchQuery] = useState("");
  const [mode, setMode] = useState<StationMode>("PRACTICE");
  const [levelFilter, setLevelFilter] = useState<"ALL" | MockExamLevel>("ALL");
  const [partFilter, setPartFilter] = useState<"full_set" | StationPartFilter>(
    "all",
  );
  const [runnerTarget, setRunnerTarget] =
    useState<StationRunnerTarget | null>(null);

  const c1Enabled = isC1TestsEnabled();

  const refreshStation = () => {
    setStationState(loadMockStationState());
    setCefrHistory(loadAttemptHistory());
  };

  useEffect(() => {
    queueMicrotask(() => {
      refreshStation();
    });
  }, []);

  const readingSets = useMemo(() => buildObjectiveStationSets("lesen"), []);
  const listeningSets = useMemo(() => buildObjectiveStationSets("hoeren"), []);
  const writingCards = useMemo(() => buildWritingStationCards(), []);
  const speakingCards = useMemo(() => buildSpeakingStationCards(), []);
  const cefrSets = useMemo(
    () =>
      getAllCefrTestSets(c1Enabled).filter(
        (s) => levelFilter === "ALL" || s.level === levelFilter,
      ),
    [c1Enabled, levelFilter],
  );

  const metrics = useMemo(
    () => computeStationMetrics(stationState.attempts),
    [stationState.attempts],
  );

  const filterObjectiveSets = (sets: typeof readingSets) => {
    const q = searchQuery.trim().toLowerCase();
    return sets.filter((s) => {
      if (levelFilter !== "ALL" && s.level !== levelFilter) return false;
      if (partFilter === "full_set" && !s.id.endsWith("-full")) return false;
      if (
        partFilter !== "all" &&
        partFilter !== "full_set" &&
        (s.id.endsWith("-full") || s.partKey !== partFilter)
      ) {
        return false;
      }
      if (!q) return true;
      return `${s.titleUz} ${s.subtitleUz} ${s.level} ${s.partsLabel}`
        .toLowerCase()
        .includes(q);
    });
  };

  const filteredReading = filterObjectiveSets(readingSets);
  const filteredListening = filterObjectiveSets(listeningSets);

  const filteredWriting = writingCards.filter((c) => {
    if (levelFilter !== "ALL" && c.level !== levelFilter) return false;
    if (
      partFilter !== "all" &&
      partFilter !== "full_set" &&
      c.partKey !== partFilter
    ) {
      return false;
    }
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return `${c.topic.titleUz} ${c.topic.promptUz} ${c.level}`
      .toLowerCase()
      .includes(q);
  });

  const filteredSpeaking = speakingCards.filter((c) => {
    if (levelFilter !== "ALL" && c.level !== levelFilter) return false;
    if (
      partFilter !== "all" &&
      partFilter !== "full_set" &&
      c.partKey !== partFilter
    ) {
      return false;
    }
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return `${c.titleUz} ${c.situationUz} ${c.partLabel} ${c.level}`
      .toLowerCase()
      .includes(q);
  });

  const handleTargetLevelChange = (lv: MockExamLevel) => {
    setStationState(saveTargetLevel(lv));
  };

  if (runnerTarget) {
    return (
      <Shell>
        <div className="mx-auto max-w-5xl pt-1">
          <MockStationRunner
            target={runnerTarget}
            onExit={() => setRunnerTarget(null)}
            onCompleted={refreshStation}
          />
        </div>
      </Shell>
    );
  }

  return (
    <Shell>
      <div className="mx-auto max-w-6xl space-y-6 pb-20">
        {/* 1. IELTStation-Style Hero + Target Score Card */}
        <section className="relative overflow-hidden rounded-[28px] border border-[var(--line)] bg-gradient-to-br from-[#EEF2FF]/90 via-[var(--card)] to-[var(--card)] p-6 shadow-xs sm:p-8 dark:from-[#1B1842] dark:via-[var(--card)] dark:to-[var(--card)]">
          <div className="grid items-center gap-6 lg:grid-cols-12">
            <div className="space-y-3 lg:col-span-7">
              <p className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-[var(--lm-primary)]">
                LUMMEO MOCK STATION
              </p>
              <h1 className="font-display text-2xl font-extrabold tracking-tight text-[var(--lm-ink)] sm:text-4xl">
                Haqiqiy imtihon ritmida tayyorlaning
              </h1>
              <ul className="space-y-1.5 text-xs font-semibold text-[var(--lm-ink-secondary)] sm:text-sm">
                <li className="flex items-center gap-2">
                  <LummeoIcon
                    name="check"
                    className="size-4 shrink-0 text-emerald-500"
                  />
                  Rasmiy Goethe / ÖSD / telc A1–B2 ritmi (PRACTICE &amp; EXAM rejimi)
                </li>
                <li className="flex items-center gap-2">
                  <LummeoIcon
                    name="check"
                    className="size-4 shrink-0 text-emerald-500"
                  />
                  O‘zbek nomzodlar uchun Ausbildung, Pflege, IT va Viza to‘plamlari
                </li>
                <li className="flex items-center gap-2">
                  <LummeoIcon
                    name="check"
                    className="size-4 shrink-0 text-emerald-500"
                  />
                  Batafsil xatolar xaritasi, zaif mavzular va AI Rubric baholash
                </li>
              </ul>

              <div className="flex flex-wrap gap-2.5 pt-2">
                <Link
                  href="/tests"
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-[var(--lm-primary)] px-4 text-xs font-extrabold text-white shadow-xs hover:opacity-95 sm:text-sm"
                >
                  4-ko‘nikmali Tezkor Mock
                  <LummeoIcon name="arrowRight" className="size-4" />
                </Link>
                <Link
                  href="/tests/placement"
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-[var(--line)] bg-[var(--card)] px-4 text-xs font-bold text-[var(--lm-ink)] hover:border-[var(--lm-primary)]/40 sm:text-sm"
                >
                  <LummeoIcon name="compass" className="size-4" />
                  Daraja aniqlash (Placement)
                </Link>
              </div>
            </div>

            {/* Right Floating Target Level Widget (exact IELTStation Target Card equivalent) */}
            <div className="lg:col-span-5">
              <div className="rounded-3xl border border-[var(--line)] bg-[var(--card)] p-5 shadow-md">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--lm-ink-muted)]">
                    MAQSAD DARAJA
                  </span>
                  <div className="flex gap-1">
                    {LEVELS.map((lv) => (
                      <button
                        key={lv}
                        type="button"
                        onClick={() => handleTargetLevelChange(lv)}
                        className={`rounded-lg px-2 py-0.5 text-[11px] font-extrabold cursor-pointer transition-colors ${
                          stationState.targetLevel === lv
                            ? "bg-[var(--lm-primary)] text-white"
                            : "bg-[var(--bg)] text-[var(--lm-ink-muted)] hover:text-[var(--lm-ink)]"
                        }`}
                      >
                        {lv}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="mt-2 flex items-baseline justify-center gap-2">
                  <span className="font-display text-4xl font-extrabold tracking-tight text-[var(--lm-ink)]">
                    {stationState.targetLevel}
                  </span>
                  <span className="text-xs font-bold text-[var(--lm-primary)] tabular-nums">
                    {metrics.overallReadiness > 0
                      ? `${metrics.overallReadiness}% tayyor`
                      : `${ALL_MOCK_OBJECTIVE_QUESTIONS.length} savol tayyor`}
                  </span>
                </div>

                {/* Progress Bar */}
                <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-[var(--bg)]">
                  <div
                    className="h-full rounded-full bg-[var(--lm-primary)] transition-all duration-300"
                    style={{
                      width: `${Math.max(8, metrics.overallReadiness)}%`,
                    }}
                  />
                </div>

                {/* 2x2 Per-Skill Breakdown */}
                <div className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2 text-xs">
                  {(
                    ["hoeren", "lesen", "schreiben", "sprechen"] as const
                  ).map((sk) => {
                    const score = metrics.skillLatest[sk];
                    return (
                      <div
                        key={sk}
                        className="flex items-center justify-between border-b border-[var(--line)]/60 pb-1"
                      >
                        <span className="font-semibold text-[var(--lm-ink-secondary)]">
                          {SKILL_TITLE_UZ[sk]}
                        </span>
                        <span className="font-extrabold tabular-nums text-[var(--lm-ink)]">
                          {typeof score === "number" ? `${score}%` : "—"}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 2. STATION NAVIGATION TABS + FILTERS CONTAINER */}
        <section className="rounded-[26px] border border-[var(--line)] bg-[var(--card)] p-4 shadow-xs sm:p-6 space-y-5">
          {/* 5 Skill Tabs (Reading / Listening / Writing / Speaking / Full Mocks) */}
          <div className="flex flex-wrap items-center gap-1 border-b border-[var(--line)] pb-1">
            {(
              [
                { id: "lesen", label: "Lesen (O‘qish)", icon: "book" as const },
                { id: "hoeren", label: "Hören (Tinglash)", icon: "headphones" as const },
                { id: "schreiben", label: "Schreiben (Yozish)", icon: "pen" as const },
                { id: "sprechen", label: "Sprechen (Gapirish)", icon: "mic" as const },
                { id: "full_mock", label: "To‘liq Mock & Tarix", icon: "target" as const },
              ] as const
            ).map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex min-h-[42px] items-center gap-2 border-b-2 px-3.5 py-2 text-xs font-extrabold transition-colors cursor-pointer sm:text-sm ${
                    active
                      ? "border-[var(--lm-primary)] text-[var(--lm-primary)]"
                      : "border-transparent text-[var(--lm-ink-muted)] hover:text-[var(--lm-ink)]"
                  }`}
                >
                  <LummeoIcon name={tab.icon} className="size-4" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Search + PRACTICE/EXAM Mode + Level Filter + Part Pills (for Skill Tabs) */}
          {activeTab !== "full_mock" ? (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2.5">
                <div className="relative flex-1 min-w-[220px]">
                  <LummeoIcon
                    name="search"
                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-[var(--lm-ink-muted)]"
                  />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Mavzu, daraja yoki kalit so‘z bo‘yicha qidirish..."
                    className="min-h-[42px] w-full rounded-xl border border-[var(--line)] bg-[var(--bg)] pl-10 pr-4 text-xs font-medium text-[var(--lm-ink)] outline-none focus:border-[var(--lm-primary)] sm:text-sm"
                  />
                </div>

                <select
                  aria-label="Rejim tanlash"
                  value={mode}
                  onChange={(e) => setMode(e.target.value as StationMode)}
                  className="min-h-[42px] rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3 text-xs font-extrabold text-[var(--lm-ink)]"
                >
                  <option value="PRACTICE">PRACTICE (Mashq)</option>
                  <option value="EXAM">EXAM (Imtihon ritmi)</option>
                </select>

                <select
                  aria-label="Daraja filtri"
                  value={levelFilter}
                  onChange={(e) =>
                    setLevelFilter(e.target.value as "ALL" | MockExamLevel)
                  }
                  className="min-h-[42px] rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3 text-xs font-extrabold text-[var(--lm-ink)]"
                >
                  <option value="ALL">Daraja: Barchasi</option>
                  <option value="A1">A1 (EASY)</option>
                  <option value="A2">A2 (MEDIUM)</option>
                  <option value="B1">B1 (MEDIUM)</option>
                  <option value="B2">B2 (HARD)</option>
                </select>
              </div>

              {/* Part Filter Pills */}
              <div className="flex flex-wrap gap-2">
                {(
                  [
                    { id: "all", label: "Barcha qismlar" },
                    ...(activeTab === "lesen" || activeTab === "hoeren"
                      ? [{ id: "full_set" as const, label: "Full Test (9 savol)" }]
                      : []),
                    { id: "core", label: "Part 1 · Umumiy" },
                    { id: "ausbildung_ish", label: "Part 2 · Ausbildung & Ish" },
                    { id: "hayot_viza", label: "Part 3 · Viza & Hayot" },
                  ] as const
                ).map((pill) => {
                  const active = partFilter === pill.id;
                  return (
                    <button
                      key={pill.id}
                      type="button"
                      onClick={() => setPartFilter(pill.id)}
                      className={`min-h-[34px] rounded-full border px-3.5 text-xs font-bold transition-colors cursor-pointer ${
                        active
                          ? "border-[var(--lm-primary)] bg-[var(--lm-primary-soft)] text-[var(--lm-primary)]"
                          : "border-[var(--line)] bg-[var(--bg)] text-[var(--lm-ink-secondary)] hover:text-[var(--lm-ink)]"
                      }`}
                    >
                      {pill.label}
                    </button>
                  );
                })}
              </div>
            </div>
          ) : null}

          {/* TAB 1: LESEN (4-column dense question set grid) */}
          {activeTab === "lesen" && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-base font-extrabold text-[var(--lm-ink)]">
                  Lesen Question Sets ({filteredReading.length} ta to‘plam)
                </h2>
                <span className="text-xs font-bold text-emerald-500">
                  100% Bepul
                </span>
              </div>

              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {filteredReading.map((set) => (
                  <button
                    key={set.id}
                    type="button"
                    onClick={() =>
                      setRunnerTarget({ kind: "objective", set, mode })
                    }
                    className="flex flex-col justify-between gap-3 rounded-2xl border border-[var(--line)] bg-[var(--bg)] p-4 text-left hover:border-[var(--lm-primary)]/50 hover:shadow-xs transition-all cursor-pointer"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-xs font-extrabold text-[var(--lm-ink)]">
                          {set.titleUz}
                        </p>
                        <p className="mt-1 text-[11px] text-[var(--lm-ink-muted)]">
                          {set.partsLabel} · {set.questions.length} savol
                        </p>
                      </div>
                      <span className="shrink-0 rounded-md bg-[var(--amber-soft)] px-2 py-0.5 text-[10px] font-extrabold text-[var(--amber-text)]">
                        {set.level}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-[11px] font-bold text-[var(--lm-primary)]">
                      <span>{set.difficulty}</span>
                      <span>Boshlash →</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* TAB 2: HÖREN (4-column dense listening set grid) */}
          {activeTab === "hoeren" && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-base font-extrabold text-[var(--lm-ink)]">
                  Hören Question Sets ({filteredListening.length} ta to‘plam)
                </h2>
                <span className="text-xs font-bold text-emerald-500">
                  Audio + Transkript
                </span>
              </div>

              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {filteredListening.map((set) => (
                  <button
                    key={set.id}
                    type="button"
                    onClick={() =>
                      setRunnerTarget({ kind: "objective", set, mode })
                    }
                    className="flex flex-col justify-between gap-3 rounded-2xl border border-[var(--line)] bg-[var(--bg)] p-4 text-left hover:border-[var(--lm-primary)]/50 hover:shadow-xs transition-all cursor-pointer"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-xs font-extrabold text-[var(--lm-ink)]">
                          {set.titleUz}
                        </p>
                        <p className="mt-1 text-[11px] text-[var(--lm-ink-muted)]">
                          {set.partsLabel} · {set.questions.length} audio
                        </p>
                      </div>
                      <span className="shrink-0 rounded-md bg-[var(--amber-soft)] px-2 py-0.5 text-[10px] font-extrabold text-[var(--amber-text)]">
                        {set.level}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-[11px] font-bold text-[var(--lm-primary)]">
                      <span>{set.difficulty}</span>
                      <span>Tinglash →</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* TAB 3: SCHREIBEN (3-column task cards matching otaboyev_writing.png) */}
          {activeTab === "schreiben" && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-base font-extrabold text-[var(--lm-ink)]">
                  Yozish vazifalari ({filteredWriting.length} ta)
                </h2>
                <Link
                  href="/ai-essay"
                  className="text-xs font-extrabold text-[var(--lm-primary)] hover:underline"
                >
                  Katta Insho studiyasi →
                </Link>
              </div>

              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {filteredWriting.map((card) => (
                  <div
                    key={card.id}
                    className="flex flex-col justify-between gap-4 rounded-2xl border border-[var(--line)] bg-[var(--bg)] p-5"
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5">
                          <span className="grid size-6 place-items-center rounded-md bg-emerald-500/15 text-emerald-500">
                            <LummeoIcon name="pen" className="size-3.5" />
                          </span>
                          <span className="rounded-md bg-emerald-500/15 px-2 py-0.5 text-[11px] font-extrabold text-emerald-600 dark:text-emerald-400">
                            {card.taskType}
                          </span>
                        </div>
                        <span className="rounded-md border border-[var(--line)] bg-[var(--card)] px-2 py-0.5 text-[11px] font-bold text-[var(--lm-ink-muted)]">
                          {card.level} · Bepul
                        </span>
                      </div>

                      <h3 className="font-display text-base font-extrabold text-[var(--lm-ink)]">
                        {card.topic.titleUz}
                      </h3>
                      <p className="text-xs leading-5 text-[var(--lm-ink-secondary)]">
                        {card.topic.promptUz}
                      </p>
                    </div>

                    <div className="space-y-3">
                      <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold text-[var(--lm-ink-muted)]">
                        <span
                          className={
                            card.difficulty === "EASY"
                              ? "text-emerald-500"
                              : card.difficulty === "MEDIUM"
                                ? "text-amber-500"
                                : "text-rose-500"
                          }
                        >
                          {card.difficulty}
                        </span>
                        <span>|</span>
                        <span className="inline-flex items-center gap-1">
                          <LummeoIcon name="clock" className="size-3" />
                          {card.durationMinutes} min
                        </span>
                        <span>|</span>
                        <span>
                          {card.topic.targetMinWords}–{card.topic.targetMaxWords}{" "}
                          so‘z
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          setRunnerTarget({ kind: "writing", card, mode })
                        }
                        className="flex min-h-[42px] w-full items-center justify-center rounded-xl bg-[var(--lm-primary)] px-4 text-xs font-extrabold text-white hover:opacity-95 transition-opacity cursor-pointer"
                      >
                        Testni boshlash
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 4: SPRECHEN (3-column speaking task grid) */}
          {activeTab === "sprechen" && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-base font-extrabold text-[var(--lm-ink)]">
                  Og‘zaki nutq vazifalari ({filteredSpeaking.length} ta)
                </h2>
                <Link
                  href="/speaking"
                  className="text-xs font-extrabold text-[var(--lm-primary)] hover:underline"
                >
                  Sprechen studiyasi →
                </Link>
              </div>

              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {filteredSpeaking.map((card) => (
                  <div
                    key={card.id}
                    className="flex flex-col justify-between gap-4 rounded-2xl border border-[var(--line)] bg-[var(--bg)] p-5"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="rounded-md bg-sky-500/15 px-2 py-0.5 text-[11px] font-extrabold text-sky-500">
                          {card.partLabel}
                        </span>
                        <span className="rounded-md border border-[var(--line)] bg-[var(--card)] px-2 py-0.5 text-[11px] font-bold text-[var(--lm-ink-muted)]">
                          {card.level}
                        </span>
                      </div>
                      <h3 className="font-display text-base font-extrabold text-[var(--lm-ink)]">
                        {card.titleUz}
                      </h3>
                      <p className="text-xs leading-5 text-[var(--lm-ink-secondary)]">
                        {card.situationUz}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        setRunnerTarget({ kind: "speaking", card, mode })
                      }
                      className="flex min-h-[42px] w-full items-center justify-center gap-1.5 rounded-xl bg-[var(--lm-primary)] px-4 text-xs font-extrabold text-white hover:opacity-95 transition-opacity cursor-pointer"
                    >
                      <LummeoIcon name="mic" className="size-3.5" />
                      Talaffuzni boshlash
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 5: FULL 4-SKILL MOCKS + CEFR SETS + HISTORY TIMELINE */}
          {activeTab === "full_mock" && (
            <div className="space-y-6">
              {/* Full Level Scenarios (A1–B2 x 4 packs) */}
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="font-display text-base font-extrabold text-[var(--lm-ink)]">
                    To‘liq 4-ko‘nikmali Imtihon Marafonlari (A1–B2)
                  </h2>
                  <div className="flex gap-1.5">
                    {(["ALL", ...LEVELS] as const).map((lv) => (
                      <button
                        key={lv}
                        type="button"
                        onClick={() => setLevelFilter(lv)}
                        className={`rounded-full border px-3 py-1 text-xs font-bold cursor-pointer ${
                          levelFilter === lv
                            ? "border-[var(--lm-primary)] bg-[var(--lm-primary-soft)] text-[var(--lm-primary)]"
                            : "border-[var(--line)] bg-[var(--bg)] text-[var(--lm-ink-muted)]"
                        }`}
                      >
                        {lv === "ALL" ? "Barchasi" : lv}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  {(levelFilter === "ALL" ? LEVELS : [levelFilter]).map((lv) => {
                    const guide = OFFICIAL_LEVEL_FORMAT_GUIDE[lv];
                    const marathon = MOCK_PACK_LIST[3];
                    return (
                      <LummeoCard
                        key={lv}
                        padding="md"
                        className="flex flex-col justify-between gap-3"
                      >
                        <div className="space-y-1.5">
                          <Badge tone="amber">{lv} · 18 savol + W + S</Badge>
                          <h3 className="font-display text-sm font-extrabold">
                            {lv} {marathon.titleUz}
                          </h3>
                          <p className="text-[11px] text-[var(--lm-ink-secondary)]">
                            {guide.examsUz}
                          </p>
                        </div>
                        <Link
                          href={`/tests?level=${lv}&pack=all`}
                          className="inline-flex min-h-[38px] items-center justify-center rounded-xl bg-[var(--lm-primary)] px-3 text-xs font-extrabold text-white"
                        >
                          {lv} To‘liq Mock →
                        </Link>
                      </LummeoCard>
                    );
                  })}
                </div>
              </div>

              {/* 8 Official CEFR 25+ Question Simulators */}
              <div className="space-y-3">
                <h2 className="font-display text-base font-extrabold text-[var(--lm-ink)]">
                  CEFR 25+ Savolli Katta Simulyatorlar ({cefrSets.length} ta)
                </h2>
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  {cefrSets.map((set) => {
                    const last = cefrHistory.find((h) => h.setSlug === set.slug);
                    return (
                      <div
                        key={set.slug}
                        className="flex flex-col justify-between gap-3 rounded-2xl border border-[var(--line)] bg-[var(--bg)] p-4"
                      >
                        <div>
                          <div className="flex items-center justify-between">
                            <Badge tone="indigo">{set.level}</Badge>
                            {last ? (
                              <span className="text-[11px] font-bold text-emerald-500">
                                {last.overallPct}%
                              </span>
                            ) : (
                              <span className="text-[11px] text-[var(--lm-ink-muted)]">
                                15L · 10H · W · S
                              </span>
                            )}
                          </div>
                          <h3 className="mt-2 font-display text-sm font-bold">
                            {set.titleUz}
                          </h3>
                          <div className="mt-2 flex flex-wrap gap-1 text-[10px] text-[var(--lm-ink-muted)]">
                            {(
                              ["lesen", "hoeren", "schreiben", "sprechen"] as CefrSkill[]
                            ).map((s) => (
                              <span
                                key={s}
                                className="rounded bg-[var(--card)] px-1.5 py-0.5"
                              >
                                {CEFR_SKILL_META[s].labelDe}
                              </span>
                            ))}
                          </div>
                        </div>
                        <Link
                          href={`/tests/cefr/${set.slug}`}
                          className="inline-flex min-h-[38px] items-center justify-center rounded-xl border border-[var(--line)] bg-[var(--card)] text-xs font-extrabold hover:border-[var(--lm-primary)]/40"
                        >
                          Ochish →
                        </Link>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* History Timeline ("Watch your level move") */}
              <div className="space-y-3">
                <h2 className="font-display text-base font-extrabold text-[var(--lm-ink)]">
                  Oxirgi Mock Natijalari Tarixi ({stationState.attempts.length})
                </h2>
                {stationState.attempts.length === 0 ? (
                  <p className="rounded-2xl border border-[var(--line)] bg-[var(--bg)] p-4 text-xs text-[var(--lm-ink-muted)]">
                    Hali yakunlangan mock mashqlar yo‘q. Lesen, Hören, Schreiben
                    yoki Sprechen bo‘limidan istalgan testni ishlang — tarixingiz
                    va xarita shu yerda chiqadi.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {stationState.attempts.slice(0, 10).map((att) => (
                      <div
                        key={att.id}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[var(--line)] bg-[var(--bg)] px-4 py-3 text-xs"
                      >
                        <div>
                          <span className="font-extrabold text-[var(--lm-ink)]">
                            {att.titleUz}
                          </span>
                          <div className="text-[11px] text-[var(--lm-ink-muted)]">
                            {att.level} · {att.mode} ·{" "}
                            {new Date(att.completedAt).toLocaleDateString("uz-UZ")}
                          </div>
                        </div>
                        <Badge tone={att.scorePct >= 60 ? "indigo" : "amber"}>
                          {att.scorePct}% ({att.correctCount}/{att.totalCount})
                        </Badge>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </section>
      </div>
    </Shell>
  );
}
