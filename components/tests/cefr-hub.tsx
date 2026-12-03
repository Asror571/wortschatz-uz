"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Shell } from "@/components/learning/shell";
import {
  CEFR_SKILL_META,
  getAllCefrTestSets,
  isC1TestsEnabled,
} from "@/lib/cefr-tests/bank";
import type { CefrLevel, CefrSkill } from "@/lib/cefr-tests/scoring";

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
        {/* Placement Banner */}
        <section className="rounded-3xl border border-[#4338CA]/25 bg-gradient-to-r from-[#F3F2FF] to-[var(--surface)] p-5 shadow-sm sm:p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1">
              <span className="inline-flex rounded-full bg-[#4338CA] px-3 py-1 text-xs font-extrabold text-white">
                🧭 DARAJAMNI ANIQLASH
              </span>
              <h1 className="text-xl font-black text-[var(--text)] sm:text-2xl">
                Qaysi darajadan boshlashni bilmaysizmi?
              </h1>
              <p className="text-sm text-[var(--muted)]">
                Moslashuvchan test (Lesen + Hören) 10–15 daqiqada taxminiy
                darajangizni aniqlaydi va mos bo‘limni tavsiya qiladi.
              </p>
            </div>
            <Link
              href="/tests/placement"
              className="inline-flex min-h-[52px] shrink-0 items-center justify-center rounded-2xl bg-[#4338CA] px-6 text-sm font-extrabold text-white hover:bg-[#2A2490]"
            >
              Placement testni boshlash →
            </Link>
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
              className={`min-h-12 rounded-2xl border-2 px-5 text-sm font-black transition ${
                selectedLevel === lvl
                  ? "border-[#4338CA] bg-[#4338CA] text-white"
                  : "border-[var(--border)] bg-[var(--surface)] text-[var(--text)] hover:border-[#7C76F0]"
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
              className="flex flex-col justify-between rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-[#F3F2FF] px-3 py-1 text-xs font-extrabold text-[#4338CA]">
                    {set.level} · {set.version}-to‘plam
                  </span>
                  <span className="text-xs font-bold text-[var(--muted)]">
                    O‘tish bali: {set.passThresholdPct}%
                  </span>
                </div>
                <h2 className="text-lg font-black text-[var(--text)]">
                  {set.titleUz}
                </h2>
                <p className="text-sm text-[var(--muted)]">
                  {set.descriptionUz}
                </p>

                {/* Individual Module Launchers */}
                <div className="grid grid-cols-2 gap-2 pt-2">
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
                          className="flex min-h-[54px] flex-col justify-center rounded-2xl border border-[var(--border)] bg-[var(--soft)] px-3 py-2 text-left transition hover:border-[#4338CA] hover:bg-[#F3F2FF]"
                        >
                          <span className="text-xs font-black text-[var(--text)]">
                            {meta.emoji} {meta.labelDe}
                          </span>
                          <span className="text-xs text-[var(--muted)]">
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
                className="mt-5 inline-flex min-h-[52px] w-full items-center justify-center rounded-2xl bg-[#4338CA] px-5 text-sm font-extrabold text-white hover:bg-[#2A2490]"
              >
                To‘liq 4 modulli testni boshlash →
              </Link>
            </article>
          ))}
        </div>

        {/* Attempt History */}
        <section className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm">
          <h2 className="text-lg font-black text-[var(--text)]">
            Oldingi natijalar tarixi
          </h2>
          {history.length === 0 ? (
            <p className="mt-2 text-sm text-[var(--muted)]">
              Hali daraja testi topshirilmagan. Birinchi testni
              yakunlaganingizda rivojlanish tarixingiz shu yerda ko‘rinadi.
            </p>
          ) : (
            <div className="mt-3 divide-y divide-[var(--border)]">
              {history.slice(0, 8).map((item) => (
                <div
                  key={item.id}
                  className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm"
                >
                  <div>
                    <p className="font-extrabold text-[var(--text)]">
                      {item.level} · {item.setSlug}
                    </p>
                    <p className="text-xs text-[var(--muted)]">
                      {new Date(item.completedAt).toLocaleDateString("uz-UZ")}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-extrabold ${
                        item.passed
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-amber-100 text-amber-900"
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
