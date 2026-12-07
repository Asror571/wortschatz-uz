"use client";

import { useEffect, useState } from "react";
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
import type { CefrSkill } from "@/lib/cefr-tests/scoring";

type MockHubTab = "tracks" | "cefr" | "placement";

const LEVELS: MockExamLevel[] = ["A1", "A2", "B1", "B2"];

export function UnifiedMockHub() {
  const [activeTab, setActiveTab] = useState<MockHubTab>("tracks");
  const [filterLevel, setFilterLevel] = useState<"ALL" | MockExamLevel>("ALL");
  const [history, setHistory] = useState<SavedAttemptSummary[]>([]);

  const c1Enabled = isC1TestsEnabled();
  const cefrSets = getAllCefrTestSets(c1Enabled).filter(
    (s) => filterLevel === "ALL" || s.level === filterLevel,
  );

  useEffect(() => {
    queueMicrotask(() => {
      setHistory(loadAttemptHistory());
    });
  }, []);

  const visibleLevels = filterLevel === "ALL" ? LEVELS : [filterLevel];

  return (
    <Shell>
      <div className="mx-auto max-w-5xl space-y-6 pb-20">
        {/* Hero Banner */}
        <section className="rounded-[28px] border border-[var(--line)] bg-[var(--card)] p-6 shadow-xs sm:p-7">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="max-w-2xl space-y-2">
              <div className="inline-flex items-center gap-2 rounded-full bg-[var(--lm-primary-soft)] px-3 py-1 text-xs font-extrabold text-[var(--lm-primary)]">
                <LummeoIcon name="target" className="size-3.5" />
                <span>MOCK BO‘LIMI · GOETHE · ÖSD · TELC</span>
              </div>
              <h1 className="font-display text-2xl font-extrabold tracking-tight text-[var(--lm-ink)] sm:text-3xl">
                Barcha Nemis Tili Mock Imtihonlari Bitta Joyda
              </h1>
              <p className="text-sm leading-6 text-[var(--lm-ink-secondary)]">
                {ALL_MOCK_OBJECTIVE_QUESTIONS.length} ta O‘zbek segmentiga mos
                (Ausbildung, Pflege, IT, Viza, Hayot) savol, 8 ta to‘liq
                4-ko‘nikmali CEFR imtihoni hamda tezkor daraja aniqlash testi —
                barchasi bepul va AI tekshiruvli.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <Link
                href="/tests"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-2xl bg-[var(--lm-primary)] px-5 text-xs font-extrabold text-white shadow-sm hover:opacity-95 transition-opacity sm:text-sm"
              >
                Tezkor Mock Boshlash
                <LummeoIcon name="arrowRight" className="size-4" />
              </Link>
              <Link
                href="/tests/placement"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-2xl border border-[var(--line)] bg-[var(--bg)] px-4 text-xs font-bold text-[var(--lm-ink)] hover:border-[var(--lm-primary)]/40 sm:text-sm"
              >
                <LummeoIcon name="compass" className="size-4" />
                Darajani aniqlash
              </Link>
            </div>
          </div>

          {/* Summary Pills */}
          <div className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {[
              { label: "Yo‘nalish Mocklari", value: "16 ta to‘plam" },
              { label: "To‘liq CEFR Simulyator", value: `${getAllCefrTestSets(c1Enabled).length} ta imtihon` },
              { label: "Asl Savollar Bazasi", value: `${ALL_MOCK_OBJECTIVE_QUESTIONS.length}+ savol` },
              { label: "AI Tekshiruv", value: "Schreiben & Sprechen" },
            ].map((stat) => (
              <div
                key={stat.label}
                className="rounded-2xl border border-[var(--line)] bg-[var(--bg)] px-3.5 py-2.5"
              >
                <p className="text-[11px] font-bold text-[var(--lm-ink-muted)]">
                  {stat.label}
                </p>
                <p className="mt-0.5 font-display text-sm font-extrabold text-[var(--lm-ink)]">
                  {stat.value}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Sub-Tabs & Level Filter */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {(
              [
                { id: "tracks", label: "Yo‘nalish Mocklari (16 ta)" },
                { id: "cefr", label: "To‘liq CEFR 4-ko‘nikma (8 ta)" },
                { id: "placement", label: "Daraja aniqlash & Formatlar" },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                className={`min-h-[42px] rounded-2xl px-4 text-xs font-extrabold transition-all cursor-pointer sm:text-sm ${
                  activeTab === t.id
                    ? "bg-[var(--lm-primary)] text-white shadow-sm"
                    : "border border-[var(--line)] bg-[var(--card)] text-[var(--lm-ink-secondary)] hover:text-[var(--lm-ink)]"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {activeTab !== "placement" ? (
            <div className="flex flex-wrap gap-1.5">
              {(["ALL", ...LEVELS] as const).map((lv) => (
                <button
                  key={lv}
                  type="button"
                  onClick={() => setFilterLevel(lv)}
                  className={`min-h-[36px] rounded-full border px-3.5 text-xs font-extrabold transition-colors cursor-pointer ${
                    filterLevel === lv
                      ? "border-[var(--lm-primary)] bg-[var(--lm-primary-soft)] text-[var(--lm-primary)]"
                      : "border-[var(--line)] bg-[var(--card)] text-[var(--lm-ink-muted)] hover:text-[var(--lm-ink)]"
                  }`}
                >
                  {lv === "ALL" ? "Barchasi" : lv}
                </button>
              ))}
            </div>
          ) : null}
        </div>

        {/* TAB 1: UZBEK SCENARIO PACKS (16 SETS A1–B2) */}
        {activeTab === "tracks" && (
          <section className="space-y-6">
            {visibleLevels.map((lv) => {
              const guide = OFFICIAL_LEVEL_FORMAT_GUIDE[lv];
              return (
                <div key={lv} className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--line)] pb-2.5">
                    <div>
                      <div className="flex items-center gap-2">
                        <Badge tone="indigo">{lv} DARAJA</Badge>
                        <h2 className="font-display text-lg font-extrabold text-[var(--lm-ink)]">
                          {guide.examsUz}
                        </h2>
                      </div>
                      <p className="mt-1 text-xs text-[var(--lm-ink-secondary)]">
                        {guide.timingUz} · {guide.passRuleUz}
                      </p>
                    </div>
                  </div>

                  <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
                    {MOCK_PACK_LIST.map((pack) => {
                      const isMarathon = pack.id === "all";
                      return (
                        <LummeoCard
                          key={`${lv}-${pack.id}`}
                          padding="md"
                          className={`flex flex-col justify-between gap-4 ${
                            pack.id === "ausbildung_ish"
                              ? "border-[var(--lm-primary)]/40"
                              : ""
                          }`}
                        >
                          <div className="space-y-2">
                            <div className="flex items-center justify-between gap-2">
                              <span className="grid size-9 place-items-center rounded-xl bg-[var(--lm-primary-soft)] text-[var(--lm-primary)]">
                                <LummeoIcon name={pack.icon} className="size-4" />
                              </span>
                              <Badge tone={isMarathon ? "amber" : "indigo"}>
                                {pack.objectivePerLevel} savol + 2 ko‘nikma
                              </Badge>
                            </div>
                            <div>
                              <p className="text-[11px] font-bold text-[var(--lm-primary)]">
                                {pack.badgeUz}
                              </p>
                              <h3 className="mt-0.5 font-display text-sm font-extrabold text-[var(--lm-ink)]">
                                {pack.titleUz}
                              </h3>
                            </div>
                            <p className="text-xs leading-5 text-[var(--lm-ink-secondary)]">
                              {pack.subtitleUz}
                            </p>
                            <p className="text-[11px] font-medium text-[var(--lm-ink-muted)]">
                              {pack.targetAudienceUz}
                            </p>
                          </div>

                          <Link
                            href={`/tests?level=${lv}&pack=${pack.id}`}
                            className={`inline-flex min-h-[40px] w-full items-center justify-center gap-1.5 rounded-xl px-3 text-xs font-extrabold transition-colors ${
                              isMarathon
                                ? "bg-[var(--lm-primary)] text-white hover:opacity-95"
                                : "border border-[var(--line)] bg-[var(--bg)] text-[var(--lm-ink)] hover:border-[var(--lm-primary)]/50"
                            }`}
                          >
                            {lv} Mockni ochish
                            <LummeoIcon name="arrowRight" className="size-3.5" />
                          </Link>
                        </LummeoCard>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </section>
        )}

        {/* TAB 2: FULL 4-SKILL CEFR SETS (15 Lesen + 10 Hören + Schreiben + Sprechen) */}
        {activeTab === "cefr" && (
          <section className="space-y-5">
            <div className="grid gap-4 md:grid-cols-2">
              {cefrSets.map((set) => {
                const lastAttempt = history.find((h) => h.setSlug === set.slug);
                return (
                  <LummeoCard
                    key={set.slug}
                    padding="md"
                    className="flex flex-col justify-between gap-4"
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <Badge tone="indigo">
                          {set.level} · To‘plam {set.version}
                        </Badge>
                        {lastAttempt ? (
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                              lastAttempt.passed
                                ? "bg-emerald-500/15 text-emerald-500"
                                : "bg-amber-500/15 text-amber-500"
                            }`}
                          >
                            Oxirgi: {lastAttempt.overallPct}%
                          </span>
                        ) : (
                          <span className="text-xs font-bold text-[var(--lm-ink-muted)]">
                            {Math.round(set.lesenTimeSeconds / 60)} daq
                          </span>
                        )}
                      </div>

                      <h2 className="font-display text-lg font-extrabold text-[var(--lm-ink)]">
                        {set.titleUz}
                      </h2>
                      <p className="text-xs leading-5 text-[var(--lm-ink-secondary)]">
                        {set.descriptionUz}
                      </p>

                      <div className="grid grid-cols-4 gap-1.5 text-center">
                        {(["lesen", "hoeren", "schreiben", "sprechen"] as CefrSkill[]).map(
                          (skill) => {
                            const meta = CEFR_SKILL_META[skill];
                            const count =
                              skill === "lesen"
                                ? set.lesen.length
                                : skill === "hoeren"
                                  ? set.hoeren.length
                                  : skill === "schreiben"
                                    ? set.schreiben.length
                                    : set.sprechen.length;
                            return (
                              <div
                                key={skill}
                                className="rounded-xl border border-[var(--line)] bg-[var(--bg)] p-2"
                              >
                                <div className="text-[10px] font-bold text-[var(--lm-ink-muted)]">
                                  {meta.labelDe}
                                </div>
                                <div className="text-xs font-extrabold text-[var(--lm-ink)]">
                                  {count} ta
                                </div>
                              </div>
                            );
                          },
                        )}
                      </div>
                    </div>

                    <Link
                      href={`/tests/cefr/${set.slug}`}
                      className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[var(--lm-primary)] px-4 text-xs font-extrabold text-white hover:opacity-95 transition-opacity"
                    >
                      {lastAttempt
                        ? "Qayta topshirish"
                        : "4-ko‘nikmali imtihonni boshlash"}
                      <LummeoIcon name="arrowRight" className="size-4" />
                    </Link>
                  </LummeoCard>
                );
              })}
            </div>
          </section>
        )}

        {/* TAB 3: PLACEMENT + OFFICIAL FORMAT GUIDE + AI STUDIOS */}
        {activeTab === "placement" && (
          <section className="space-y-6">
            <LummeoCard padding="lg" className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="max-w-xl space-y-1.5">
                <Badge tone="amber">MOSLASHUVCHAN TEST (A0 → B2)</Badge>
                <h2 className="font-display text-xl font-extrabold text-[var(--lm-ink)]">
                  Qaysi darajadan boshlashni bilmayapsizmi?
                </h2>
                <p className="text-xs leading-5 text-[var(--lm-ink-secondary)] sm:text-sm">
                  12–20 ta savoldan iborat aqlli Placement testi javoblaringizga
                  qarab qiyinlikni avtomatik moslashtiradi va taxminiy CEFR
                  darajangizni chiqarib beradi.
                </p>
              </div>
              <Link
                href="/tests/placement"
                className="inline-flex min-h-[48px] shrink-0 items-center justify-center gap-2 rounded-2xl bg-[var(--lm-primary)] px-5 text-sm font-extrabold text-white hover:opacity-95"
              >
                Placement testni boshlash
                <LummeoIcon name="arrowRight" className="size-4" />
              </Link>
            </LummeoCard>

            <div className="grid gap-4 sm:grid-cols-2">
              {LEVELS.map((lv) => {
                const guide = OFFICIAL_LEVEL_FORMAT_GUIDE[lv];
                return (
                  <LummeoCard key={lv} padding="md" className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Badge tone="indigo">{lv} Standarti</Badge>
                      <Link
                        href={`/tests?level=${lv}`}
                        className="text-xs font-extrabold text-[var(--lm-primary)] hover:underline"
                      >
                        {lv} Mock →
                      </Link>
                    </div>
                    <h3 className="font-display text-base font-extrabold text-[var(--lm-ink)]">
                      {guide.examsUz}
                    </h3>
                    <p className="text-xs font-bold text-[var(--lm-ink-muted)]">
                      {guide.timingUz}
                    </p>
                    <p className="text-xs leading-5 text-[var(--lm-ink-secondary)]">
                      {guide.focusUz}
                    </p>
                    <p className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
                      {guide.passRuleUz}
                    </p>
                  </LummeoCard>
                );
              })}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <Link href="/ai-essay" className="block">
                <LummeoCard variant="interactive" padding="md" className="flex items-center justify-between gap-3">
                  <div>
                    <h3 className="font-display text-base font-bold text-[var(--lm-ink)]">
                      AI Insho mashqi (Schreiben)
                    </h3>
                    <p className="mt-0.5 text-xs text-[var(--lm-ink-secondary)]">
                      Xat va insholaringizni alohida AI tekshiruvda mashq qiling.
                    </p>
                  </div>
                  <LummeoIcon name="pen" className="size-5 text-[var(--lm-primary)] shrink-0" />
                </LummeoCard>
              </Link>

              <Link href="/speaking" className="block">
                <LummeoCard variant="interactive" padding="md" className="flex items-center justify-between gap-3">
                  <div>
                    <h3 className="font-display text-base font-bold text-[var(--lm-ink)]">
                      Sprechen talaffuz studiyasi
                    </h3>
                    <p className="mt-0.5 text-xs text-[var(--lm-ink-secondary)]">
                      Og‘zaki imtihon gaplarini ovoz bilan mashq qilib ko‘ring.
                    </p>
                  </div>
                  <LummeoIcon name="mic" className="size-5 text-[var(--lm-primary)] shrink-0" />
                </LummeoCard>
              </Link>
            </div>
          </section>
        )}
      </div>
    </Shell>
  );
}
