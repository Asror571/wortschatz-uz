"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Shell } from "@/components/learning/shell";
import { Badge, LumiMascot, LummeoCard, LummeoIcon } from "@/components/lummeo";
import { BrandMark } from "@/components/design/brand";
import {
  MOCK_PACK_LIST,
  OFFICIAL_LEVEL_FORMAT_GUIDE,
  type MockExamLevel,
} from "@/lib/tests/mock-exam-bank";
import {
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
      if (typeof window !== "undefined") {
        const params = new URLSearchParams(window.location.search);
        const qLevel = params.get("level");
        if (qLevel === "A1" || qLevel === "A2" || qLevel === "B1" || qLevel === "B2") {
          setLevelFilter(qLevel);
        }
        const qTab = params.get("tab");
        if (
          qTab === "lesen" ||
          qTab === "hoeren" ||
          qTab === "schreiben" ||
          qTab === "sprechen" ||
          qTab === "full_mock"
        ) {
          setActiveTab(qTab);
        }
      }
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
        {/* 1. Ustozation Editorial Mock Hero + Target Card */}
        <section className="rounded-[28px] border border-[var(--line)] bg-[var(--card)] p-5 shadow-[var(--lm-shadow-card)] sm:p-7">
          <div className="grid items-center gap-6 lg:grid-cols-12">
            <div className="min-w-0 space-y-4 lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full bg-[var(--lm-primary-soft)] px-3 py-1 text-xs font-extrabold text-[var(--lm-primary)]">
                <BrandMark className="size-4 shrink-0" />
                <span>MOCK IMTIHON · GOETHE / ÖSD / TELC</span>
                <span className="size-1.5 rounded-full bg-[var(--lm-amber)]" />
              </div>

              <h1 className="font-display text-2xl font-extrabold tracking-tight text-[var(--lm-ink)] sm:text-4xl">
                Imtihon{" "}
                <span className="relative inline-block">
                  <span className="relative z-10">ritmida</span>
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0.5 h-2.5 sm:h-3 rounded-sm bg-[#FFB648]/60 dark:bg-[#FFB648]/35"
                  />
                </span>{" "}
                tayyorlaning
              </h1>

              <p className="max-w-lg text-sm font-normal leading-6 text-[var(--lm-ink-secondary)]">
                Goethe, ÖSD va telc A1–B2 formatidagi bepul mock testlar va
                batafsil xato tahlili.
              </p>

              <div className="flex flex-wrap gap-2.5 pt-1">
                <Link
                  href="/tests"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[var(--lm-primary)] px-6 text-sm font-extrabold text-[var(--lm-on-primary)] shadow-xs hover:bg-[var(--lm-primary-hover)] transition-colors"
                >
                  Tezkor Mock
                  <LummeoIcon name="arrowRight" className="size-4" />
                </Link>
                <Link
                  href="/tests/placement"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[var(--lm-border-strong)] bg-[var(--bg)] px-5 text-sm font-bold text-[var(--lm-ink)] hover:border-[var(--lm-primary)] transition-colors"
                >
                  <LummeoIcon
                    name="compass"
                    className="size-4 text-[var(--lm-primary)]"
                  />
                  Daraja aniqlash
                </Link>
              </div>
            </div>

            {/* Right Target Card */}
            <div className="min-w-0 lg:col-span-5">
              <div className="rounded-3xl border border-[var(--line)] bg-[var(--bg)] p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--lm-amber-soft)] px-2.5 py-0.5 text-[11px] font-bold text-[var(--lm-amber-edge)] dark:text-[#FFE29A]">
                    <LummeoIcon name="sparkles" className="size-3" />
                    Maqsad
                  </span>
                  <div className="flex flex-wrap justify-end gap-1 rounded-xl border border-[var(--line)] bg-[var(--card)] p-1">
                    {LEVELS.map((lv) => (
                      <button
                        key={lv}
                        type="button"
                        onClick={() => handleTargetLevelChange(lv)}
                        className={`rounded-lg px-2.5 py-1 text-xs font-bold cursor-pointer transition-colors ${
                          stationState.targetLevel === lv
                            ? "bg-[var(--lm-primary)] text-[var(--lm-on-primary)] shadow-xs"
                            : "text-[var(--lm-ink-muted)] hover:text-[var(--lm-ink)]"
                        }`}
                      >
                        {lv}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="mt-3 flex items-center justify-between gap-3">
                  <div className="flex items-baseline gap-2.5">
                    <span className="font-display text-4xl font-extrabold tracking-tight text-[var(--lm-ink)]">
                      {stationState.targetLevel}
                    </span>
                    <span className="text-xs font-bold text-[var(--lm-primary)] tabular-nums">
                      {metrics.overallReadiness > 0
                        ? `${metrics.overallReadiness}%`
                        : "Tayyor"}
                    </span>
                  </div>
                  <LumiMascot pose="trophy" size={48} />
                </div>

                <div className="mt-2 h-2 overflow-hidden rounded-full bg-[var(--card)] border border-[var(--line)]/70">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[var(--lm-primary)] to-[var(--lm-amber)] transition-all duration-300"
                    style={{
                      width: `${Math.max(10, metrics.overallReadiness)}%`,
                    }}
                  />
                </div>

                <div className="mt-3.5 grid grid-cols-2 gap-2 text-xs">
                  {(
                    ["hoeren", "lesen", "schreiben", "sprechen"] as const
                  ).map((sk) => {
                    const score = metrics.skillLatest[sk];
                    return (
                      <div
                        key={sk}
                        className="flex items-center justify-between rounded-xl border border-[var(--line)] bg-[var(--card)] px-3 py-2"
                      >
                        <span className="font-medium text-[var(--lm-ink-secondary)]">
                          {SKILL_TITLE_UZ[sk]}
                        </span>
                        <span className="font-bold tabular-nums text-[var(--lm-ink)]">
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

        {/* 2. STATION TABS + FILTERS */}
        <section className="min-w-0 rounded-[26px] border border-[var(--line)] bg-[var(--card)] p-3.5 shadow-[var(--lm-shadow-card)] sm:p-6 space-y-4 sm:space-y-5">
          <div className="grid grid-cols-2 gap-1.5 rounded-2xl border border-[var(--line)] bg-[var(--bg)] p-1.5 sm:grid-cols-3 md:flex md:flex-wrap">
            {(
              [
                { id: "lesen", label: "Lesen", icon: "book" as const },
                { id: "hoeren", label: "Hören", icon: "headphones" as const },
                { id: "schreiben", label: "Schreiben", icon: "pen" as const },
                { id: "sprechen", label: "Sprechen", icon: "mic" as const },
                { id: "full_mock", label: "To‘liq Mock", icon: "target" as const },
              ] as const
            ).map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(tab.id);
                    if (
                      (tab.id === "schreiben" || tab.id === "sprechen") &&
                      partFilter === "full_set"
                    ) {
                      setPartFilter("all");
                    }
                  }}
                  className={`inline-flex min-h-[40px] min-w-0 whitespace-nowrap items-center justify-center gap-2 rounded-xl px-3 py-2 text-xs font-bold transition-all cursor-pointer md:flex-1 sm:px-3.5 sm:text-sm ${
                    tab.id === "full_mock" ? "col-span-2 sm:col-span-1 " : ""
                  }${
                    active
                      ? "bg-[var(--lm-primary)] text-[var(--lm-on-primary)] shadow-xs"
                      : "text-[var(--lm-ink-muted)] hover:bg-[var(--card)] hover:text-[var(--lm-ink)]"
                  }`}
                >
                  <LummeoIcon
                    name={tab.icon}
                    className={`size-4 ${active ? "text-[var(--lm-amber)]" : ""}`}
                  />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {activeTab !== "full_mock" ? (
            <div className="space-y-3">
              <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
                <div className="relative flex-1 min-w-0">
                  <LummeoIcon
                    name="search"
                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-[var(--lm-ink-muted)]"
                  />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Qidirish..."
                    className="min-h-[42px] w-full rounded-xl border border-[var(--line)] bg-[var(--bg)] pl-10 pr-4 text-xs font-medium text-[var(--lm-ink)] outline-none focus:border-[var(--lm-primary)] sm:text-sm"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2 sm:flex sm:shrink-0">
                  <select
                    aria-label="Rejim tanlash"
                    value={mode}
                    onChange={(e) => setMode(e.target.value as StationMode)}
                    className="min-h-[42px] rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3 text-xs font-semibold text-[var(--lm-ink)]"
                  >
                    <option value="PRACTICE">Mashq (Izohli)</option>
                    <option value="EXAM">Imtihon (Taymerli)</option>
                  </select>

                  <select
                    aria-label="Daraja filtri"
                    value={levelFilter}
                    onChange={(e) =>
                      setLevelFilter(e.target.value as "ALL" | MockExamLevel)
                    }
                    className="min-h-[42px] rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3 text-xs font-semibold text-[var(--lm-ink)]"
                  >
                    <option value="ALL">Barcha daraja</option>
                    <option value="A1">A1</option>
                    <option value="A2">A2</option>
                    <option value="B1">B1</option>
                    <option value="B2">B2</option>
                  </select>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                {(
                  [
                    { id: "all", label: "Barchasi" },
                    ...(activeTab === "lesen" || activeTab === "hoeren"
                      ? [{ id: "full_set" as const, label: "Full (9)" }]
                      : []),
                    { id: "core", label: "Part 1" },
                    { id: "ausbildung_ish", label: "Part 2 · Ish" },
                    { id: "hayot_viza", label: "Part 3 · Viza" },
                  ] as const
                ).map((pill) => {
                  const active = partFilter === pill.id;
                  return (
                    <button
                      key={pill.id}
                      type="button"
                      onClick={() => setPartFilter(pill.id)}
                      className={`min-h-[36px] shrink-0 whitespace-nowrap rounded-full border px-3.5 text-xs font-semibold transition-colors cursor-pointer ${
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

          {/* TAB 1: LESEN */}
          {activeTab === "lesen" && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-base font-bold text-[var(--lm-ink)]">
                  Lesen ({filteredReading.length})
                </h2>
              </div>

              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {filteredReading.map((set) => (
                  <button
                    key={set.id}
                    type="button"
                    onClick={() =>
                      setRunnerTarget({ kind: "objective", set, mode })
                    }
                    className="group flex flex-col justify-between gap-3 rounded-2xl border border-[var(--line)] bg-[var(--bg)] p-4 text-left hover:-translate-y-0.5 hover:border-[#4338CA]/60 hover:shadow-md transition-all cursor-pointer"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-semibold text-[var(--lm-ink)] group-hover:text-[var(--lm-primary)] transition-colors">
                          {set.titleUz.replace(/^[AB][12] Lesen · /, "")}
                        </p>
                        <p className="mt-1 text-xs text-[var(--lm-ink-muted)]">
                          {set.questions.length} savol
                        </p>
                      </div>
                      <span className="shrink-0 rounded-md border border-[#F59E0B]/30 bg-[var(--amber-soft)] px-2 py-0.5 text-[11px] font-bold text-[var(--amber-text)]">
                        {set.level}
                      </span>
                    </div>
                    <div className="flex items-center justify-end text-xs font-semibold text-[var(--lm-primary)]">
                      <span className="inline-flex items-center gap-1">
                        Boshlash
                        <LummeoIcon name="arrowRight" className="size-3" />
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* TAB 2: HÖREN */}
          {activeTab === "hoeren" && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-base font-bold text-[var(--lm-ink)]">
                  Hören ({filteredListening.length})
                </h2>
              </div>

              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {filteredListening.map((set) => (
                  <button
                    key={set.id}
                    type="button"
                    onClick={() =>
                      setRunnerTarget({ kind: "objective", set, mode })
                    }
                    className="group flex flex-col justify-between gap-3 rounded-2xl border border-[var(--line)] bg-[var(--bg)] p-4 text-left hover:-translate-y-0.5 hover:border-[#4338CA]/60 hover:shadow-md transition-all cursor-pointer"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-semibold text-[var(--lm-ink)] group-hover:text-[var(--lm-primary)] transition-colors">
                          {set.titleUz.replace(/^[AB][12] Hören · /, "")}
                        </p>
                        <p className="mt-1 text-xs text-[var(--lm-ink-muted)]">
                          {set.questions.length} audio
                        </p>
                      </div>
                      <span className="shrink-0 rounded-md border border-[#F59E0B]/30 bg-[var(--amber-soft)] px-2 py-0.5 text-[11px] font-bold text-[var(--amber-text)]">
                        {set.level}
                      </span>
                    </div>
                    <div className="flex items-center justify-end text-xs font-semibold text-[var(--lm-primary)]">
                      <span className="inline-flex items-center gap-1">
                        Tinglash
                        <LummeoIcon name="arrowRight" className="size-3" />
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* TAB 3: SCHREIBEN */}
          {activeTab === "schreiben" && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-base font-bold text-[var(--lm-ink)]">
                  Schreiben ({filteredWriting.length})
                </h2>
                <Link
                  href="/ai-essay"
                  className="text-xs font-semibold text-[var(--lm-primary)] hover:underline"
                >
                  Insho studiyasi →
                </Link>
              </div>

              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {filteredWriting.map((card) => (
                  <div
                    key={card.id}
                    className="flex flex-col justify-between gap-4 rounded-2xl border border-[var(--line)] bg-[var(--bg)] p-5"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="rounded-md bg-emerald-500/15 px-2 py-0.5 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                          {card.taskType}
                        </span>
                        <span className="rounded-md border border-[var(--line)] bg-[var(--card)] px-2 py-0.5 text-[11px] font-semibold text-[var(--lm-ink-muted)]">
                          {card.level}
                        </span>
                      </div>

                      <h3 className="font-display text-base font-bold text-[var(--lm-ink)]">
                        {card.topic.titleUz}
                      </h3>
                      <p className="line-clamp-2 text-xs leading-5 text-[var(--lm-ink-secondary)]">
                        {card.topic.promptUz}
                      </p>
                    </div>

                    <div className="space-y-3">
                      <div className="flex items-center gap-2 text-xs font-medium text-[var(--lm-ink-muted)]">
                        <span className="inline-flex items-center gap-1">
                          <LummeoIcon name="clock" className="size-3.5" />
                          {card.durationMinutes} min
                        </span>
                        <span>·</span>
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
                        className="flex min-h-[42px] w-full items-center justify-center rounded-full bg-[var(--lm-primary)] px-4 text-xs font-bold text-[var(--lm-on-primary)] hover:bg-[var(--lm-primary-hover)] transition-colors cursor-pointer"
                      >
                        Boshlash
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 4: SPRECHEN */}
          {activeTab === "sprechen" && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-base font-bold text-[var(--lm-ink)]">
                  Sprechen ({filteredSpeaking.length})
                </h2>
                <Link
                  href="/speaking"
                  className="text-xs font-semibold text-[var(--lm-primary)] hover:underline"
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
                        <span className="rounded-md bg-sky-500/15 px-2 py-0.5 text-[11px] font-semibold text-sky-500">
                          {card.partLabel}
                        </span>
                        <span className="rounded-md border border-[var(--line)] bg-[var(--card)] px-2 py-0.5 text-[11px] font-semibold text-[var(--lm-ink-muted)]">
                          {card.level}
                        </span>
                      </div>
                      <h3 className="font-display text-base font-bold text-[var(--lm-ink)]">
                        {card.titleUz}
                      </h3>
                      <p className="line-clamp-2 text-xs leading-5 text-[var(--lm-ink-secondary)]">
                        {card.situationUz}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        setRunnerTarget({ kind: "speaking", card, mode })
                      }
                      className="flex min-h-[42px] w-full items-center justify-center gap-1.5 rounded-full bg-[var(--lm-primary)] px-4 text-xs font-bold text-[var(--lm-on-primary)] hover:bg-[var(--lm-primary-hover)] transition-colors cursor-pointer"
                    >
                      <LummeoIcon name="mic" className="size-3.5" />
                      Boshlash
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 5: FULL 4-SKILL MOCKS + CEFR SETS + HISTORY TIMELINE */}
          {activeTab === "full_mock" && (
            <div className="space-y-6">
              {/* Full Level Scenarios (A1–B2) */}
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="font-display text-base font-bold text-[var(--lm-ink)]">
                    To‘liq Mocklar (A1–B2)
                  </h2>
                  <div className="flex flex-wrap gap-1.5">
                    {(["ALL", ...LEVELS] as const).map((lv) => (
                      <button
                        key={lv}
                        type="button"
                        onClick={() => setLevelFilter(lv)}
                        className={`rounded-full border px-3 py-1 text-xs font-semibold cursor-pointer ${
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
                          <Badge tone="amber">{lv} · 18 savol</Badge>
                          <h3 className="font-display text-sm font-bold">
                            {lv} {marathon.titleUz}
                          </h3>
                          <p className="text-xs text-[var(--lm-ink-muted)]">
                            {guide.examsUz}
                          </p>
                        </div>
                        <Link
                          href={`/tests?level=${lv}&pack=all`}
                          className="inline-flex min-h-[40px] items-center justify-center rounded-full bg-[var(--lm-primary)] px-4 text-xs font-bold text-[var(--lm-on-primary)] hover:bg-[var(--lm-primary-hover)] transition-colors"
                        >
                          Boshlash →
                        </Link>
                      </LummeoCard>
                    );
                  })}
                </div>
              </div>

              {/* 8 CEFR Simulators */}
              <div className="space-y-3">
                <h2 className="font-display text-base font-bold text-[var(--lm-ink)]">
                  CEFR To‘plamlari ({cefrSets.length})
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
                              <span className="text-xs font-semibold text-emerald-500">
                                {last.overallPct}%
                              </span>
                            ) : (
                              <span className="text-xs text-[var(--lm-ink-muted)]">
                                4 ko‘nikma
                              </span>
                            )}
                          </div>
                          <h3 className="mt-2 font-display text-sm font-bold">
                            {set.titleUz}
                          </h3>
                        </div>
                        <Link
                          href={`/tests/cefr/${set.slug}`}
                          className="inline-flex min-h-[38px] items-center justify-center rounded-xl border border-[var(--line)] bg-[var(--card)] text-xs font-semibold hover:border-[var(--lm-primary)]/40"
                        >
                          Ochish →
                        </Link>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* History */}
              <div className="space-y-3">
                <h2 className="font-display text-base font-bold text-[var(--lm-ink)]">
                  Natijalar ({stationState.attempts.length})
                </h2>
                {stationState.attempts.length === 0 ? (
                  <p className="rounded-2xl border border-[var(--line)] bg-[var(--bg)] p-4 text-xs text-[var(--lm-ink-muted)]">
                    Hali yakunlangan test yo‘q.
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
