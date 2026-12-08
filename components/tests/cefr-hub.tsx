"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Shell } from "@/components/learning/shell";
import { BrandMark } from "@/components/design/brand";
import { LumiMascot, LummeoIcon } from "@/components/lummeo";
import {
  CEFR_SKILL_META,
  getAllCefrTestSets,
  isC1TestsEnabled,
} from "@/lib/cefr-tests/bank";
import type { CefrLevel, CefrSkill } from "@/lib/cefr-tests/scoring";

const CEFR_SKILL_ICON: Record<CefrSkill, "book" | "headphones" | "pen" | "mic"> = {
  lesen: "book",
  hoeren: "headphones",
  schreiben: "pen",
  sprechen: "mic",
};

export interface SavedAttemptSummary {
  id: string;
  setSlug: string;
  level: CefrLevel;
  completedAt: string;
  overallPct: number;
  passed: boolean;
  scores: Partial<Record<CefrSkill, number>>;
}

const HISTORY_KEY = "lummeo_cefr_attempts_v1";

export function loadAttemptHistory(): SavedAttemptSummary[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(HISTORY_KEY);
    return raw ? (JSON.parse(raw) as SavedAttemptSummary[]) : [];
  } catch {
    return [];
  }
}

export function saveAttemptHistory(entry: SavedAttemptSummary): void {
  if (typeof window === "undefined") return;
  try {
    const prev = loadAttemptHistory();
    const next = [entry, ...prev].slice(0, 30);
    window.localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
  } catch {
    // ignore
  }
}

export function CefrTestsHub() {
  const c1Enabled = isC1TestsEnabled();
  const levels: Array<Exclude<CefrLevel, "A0">> = c1Enabled
    ? ["A1", "A2", "B1", "B2", "C1"]
    : ["A1", "A2", "B1", "B2"];

  const [selectedLevel, setSelectedLevel] =
    useState<Exclude<CefrLevel, "A0">>("A1");
  const [history, setHistory] = useState<SavedAttemptSummary[]>([]);

  useEffect(() => {
    queueMicrotask(() => {
      setHistory(loadAttemptHistory());
    });
  }, []);

  const sets = getAllCefrTestSets(c1Enabled).filter(
    (s) => s.level === selectedLevel,
  );

  return (
    <Shell>
      <div className="mx-auto max-w-[1040px] space-y-6 pb-16">
        {/* Placement & MOCK Hero Banner */}
        <section className="relative overflow-hidden rounded-3xl border border-[#7C76F0]/35 bg-gradient-to-br from-[#171449] via-[#2A2490] to-[#4338CA] p-5 text-white shadow-lg sm:p-7">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-10 -top-10 size-44 rounded-full bg-[#F59E0B]/15 blur-3xl"
          />
          <div className="relative z-10 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center gap-2">
                <Link
                  href="/mock"
                  className="inline-flex min-h-[32px] items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 text-[11px] font-extrabold text-white hover:bg-white/20 transition-colors"
                >
                  <LummeoIcon name="arrowLeft" className="size-3.5" />
                  MOCK bo‘limiga
                </Link>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#F59E0B]/40 bg-[#F59E0B]/15 px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-[#FFE29A]">
                  <BrandMark className="size-4 shrink-0" />
                  DARAJAMNI ANIQLASH
                </span>
              </div>
              <h1 className="font-display text-xl font-black text-white sm:text-2xl">
                Qaysi darajadan boshlashni bilmaysizmi?
              </h1>
              <p className="max-w-xl text-sm text-white/80">
                Moslashuvchan test (Lesen + Hören) 10–15 daqiqada taxminiy
                darajangizni aniqlaydi va mos to‘plamni tavsiya qiladi.
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-3">
              <div className="hidden sm:block">
                <LumiMascot pose="cheer" size={58} />
              </div>
              <Link
                href="/tests/placement"
                className="inline-flex min-h-[48px] shrink-0 items-center justify-center gap-2 rounded-2xl bg-[#F59E0B] px-5 text-sm font-extrabold text-[#171449] shadow-md hover:bg-[#FFE29A] transition-colors"
              >
                <LummeoIcon name="compass" className="size-4" />
                Placement testni boshlash
              </Link>
            </div>
          </div>
        </section>

        {/* Level Tabs */}
        <div
          className="flex flex-wrap gap-2"
          role="tablist"
          aria-label="CEFR darajalari"
        >
          {levels.map((lvl) => (
            <button
              key={lvl}
              type="button"
              role="tab"
              aria-selected={selectedLevel === lvl}
              onClick={() => setSelectedLevel(lvl)}
              className={`min-h-11 rounded-2xl border-2 px-5 text-sm font-black transition cursor-pointer ${
                selectedLevel === lvl
                  ? "border-[#4338CA] bg-[#4338CA] text-white shadow-sm dark:border-[#7C76F0] dark:bg-[#5B52EE]"
                  : "border-[var(--line)] bg-[var(--card)] text-[var(--lm-ink)] hover:border-[#7C76F0]"
              }`}
            >
              {lvl} darajasi
            </button>
          ))}
        </div>

        {/* Test Sets (2 per level) */}
        <div className="grid gap-5 md:grid-cols-2">
          {sets.map((set) => (
            <article
              key={set.slug}
              className="flex flex-col justify-between rounded-3xl border border-[var(--line)] bg-[var(--card)] p-5 shadow-sm transition-shadow hover:shadow-md"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-[var(--lm-primary-soft)] px-3 py-1 text-xs font-extrabold text-[var(--lm-primary)]">
                    {set.level} · {set.version}-to‘plam
                  </span>
                  <span className="rounded-full border border-[#F59E0B]/30 bg-[var(--amber-soft)] px-2.5 py-0.5 text-[11px] font-extrabold text-[var(--amber-text)]">
                    O‘tish bali: {set.passThresholdPct}%
                  </span>
                </div>
                <h2 className="font-display text-lg font-black text-[var(--lm-ink)]">
                  {set.titleUz}
                </h2>
                <p className="text-sm text-[var(--lm-ink-secondary)]">
                  {set.descriptionUz}
                </p>

                {/* Individual Module Launchers */}
                <div className="grid grid-cols-2 gap-2.5 pt-2">
                  {(["lesen", "hoeren", "schreiben", "sprechen"] as const).map(
                    (skill) => {
                      const meta = CEFR_SKILL_META[skill];
                      const count =
                        skill === "lesen"
                          ? `${set.lesen.length} savol`
                          : skill === "hoeren"
                            ? `${set.hoeren.length} savol`
                            : skill === "schreiben"
                              ? `${set.schreiben.length} topshiriq`
                              : `${set.sprechen.length} topshiriq`;
                      return (
                        <Link
                          key={skill}
                          href={`/tests/cefr/${set.slug}?module=${skill}`}
                          className="group flex min-h-[56px] flex-col justify-center rounded-2xl border border-[var(--line)] bg-[var(--bg)] px-3.5 py-2 text-left transition hover:border-[#4338CA] hover:bg-[var(--lm-primary-soft)]"
                        >
                          <span className="inline-flex items-center gap-1.5 text-xs font-black text-[var(--lm-ink)] group-hover:text-[var(--lm-primary)]">
                            <LummeoIcon
                              name={CEFR_SKILL_ICON[skill]}
                              className="size-3.5 text-[var(--lm-primary)]"
                            />
                            {meta.labelDe}
                          </span>
                          <span className="text-[11px] font-semibold text-[var(--lm-ink-muted)]">
                            {count}
                          </span>
                        </Link>
                      );
                    },
                  )}
                </div>
              </div>

              <Link
                href={`/tests/cefr/${set.slug}`}
                className="mt-5 inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl bg-[#4338CA] px-5 text-sm font-extrabold text-white hover:bg-[#2A2490] dark:bg-[#5B52EE] dark:hover:bg-[#4338CA] transition-colors"
              >
                To‘liq 4 modulli testni boshlash
                <LummeoIcon name="arrowRight" className="size-4" />
              </Link>
            </article>
          ))}
        </div>

        {/* Attempt History */}
        <section className="rounded-3xl border border-[var(--line)] bg-[var(--card)] p-5 shadow-sm">
          <h2 className="font-display text-lg font-black text-[var(--lm-ink)]">
            Oldingi natijalar tarixi
          </h2>
          {history.length === 0 ? (
            <p className="mt-2 text-sm text-[var(--lm-ink-muted)]">
              Hali daraja testi topshirilmagan. Birinchi testni
              yakunlaganingizda rivojlanish tarixingiz shu yerda ko‘rinadi.
            </p>
          ) : (
            <div className="mt-3 divide-y divide-[var(--line)]">
              {history.slice(0, 8).map((item) => (
                <div
                  key={item.id}
                  className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm"
                >
                  <div>
                    <p className="font-extrabold text-[var(--lm-ink)]">
                      {item.level} · {item.setSlug}
                    </p>
                    <p className="text-xs text-[var(--lm-ink-muted)]">
                      {new Date(item.completedAt).toLocaleDateString("uz-UZ")}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-extrabold ${
                        item.passed
                          ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                          : "bg-[var(--amber-soft)] text-[var(--amber-text)]"
                      }`}
                    >
                      {item.overallPct}% ·{" "}
                      {item.passed ? "O‘tdi" : "Reja bilan davom"}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </Shell>
  );
}
