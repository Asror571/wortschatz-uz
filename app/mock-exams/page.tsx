"use client";

import { useState } from "react";
import Link from "next/link";
import { Shell } from "@/components/learning/shell";
import { Badge, LummeoCard, LummeoIcon } from "@/components/lummeo";
import {
  ALL_MOCK_OBJECTIVE_QUESTIONS,
  MOCK_PACK_LIST,
  OFFICIAL_LEVEL_FORMAT_GUIDE,
  type MockExamLevel,
} from "@/lib/tests/mock-exam-bank";
import { getAllCefrTestSets } from "@/lib/cefr-tests/bank";

const LEVELS: MockExamLevel[] = ["A1", "A2", "B1", "B2"];

export default function MockExamsPage() {
  const [filterLevel, setFilterLevel] = useState<"ALL" | MockExamLevel>("ALL");

  const visibleLevels = filterLevel === "ALL" ? LEVELS : [filterLevel];
  const cefrSets = getAllCefrTestSets(false).filter(
    (s) => filterLevel === "ALL" || s.level === filterLevel,
  );

  return (
    <Shell>
      <div className="mx-auto max-w-5xl space-y-8 pb-20">
        {/* Header */}
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full bg-[var(--lm-primary-soft)] px-3 py-1 text-xs font-extrabold text-[var(--lm-primary)]">
              <LummeoIcon name="sparkles" className="size-3.5" />
              <span>GOETHE · ÖSD · TELC FORMATLARI · 100% BEPUL</span>
            </div>
            <h1 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-[var(--lm-ink)] sm:text-4xl">
              O‘zbekistonliklar uchun Mock Imtihonlar Markazi
            </h1>
            <p className="mt-2 text-sm leading-6 text-[var(--lm-ink-secondary)] sm:text-base">
              Viza, Ausbildung (Pflege, IT), universitet va kundalik hayot
              ssenariylariga moslashtirilgan {ALL_MOCK_OBJECTIVE_QUESTIONS.length} ta
              asl tinglash/o‘qish topshirig‘i, 12 ta yozish va 12 ta og‘zaki
              sinov hamda 8 ta to‘liq CEFR to‘plami.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <Link
              href="/tests"
              className="inline-flex min-h-[46px] items-center gap-2 rounded-2xl bg-[var(--lm-primary)] px-5 text-sm font-extrabold text-white shadow-sm hover:opacity-95 transition-opacity"
            >
              Tezkor Mock Boshlash
              <LummeoIcon name="arrowRight" className="size-4" />
            </Link>
            <Link
              href="/tests/placement"
              className="inline-flex min-h-[46px] items-center gap-2 rounded-2xl border border-[var(--line)] bg-[var(--card)] px-4 text-sm font-bold text-[var(--lm-ink)] hover:border-[var(--lm-primary)]/40"
            >
              <LummeoIcon name="compass" className="size-4" />
              Darajani aniqlash
            </Link>
          </div>
        </div>

        {/* Level Filter Bar */}
        <div className="flex flex-wrap items-center gap-2">
          {(["ALL", ...LEVELS] as const).map((lv) => {
            const active = filterLevel === lv;
            return (
              <button
                key={lv}
                type="button"
                onClick={() => setFilterLevel(lv)}
                className={`min-h-[40px] rounded-full border px-4 text-xs font-extrabold transition-all cursor-pointer ${
                  active
                    ? "border-[var(--lm-primary)] bg-[var(--lm-primary)] text-white shadow-xs"
                    : "border-[var(--line)] bg-[var(--card)] text-[var(--lm-ink-secondary)] hover:text-[var(--lm-ink)]"
                }`}
              >
                {lv === "ALL" ? "Barcha darajalar (A1–B2)" : `${lv} daraja`}
              </button>
            );
          })}
        </div>

        {/* Uzbek-Tailored Scenario Mock Packs per Level */}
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
                            <Badge
                              tone={isMarathon ? "amber" : "indigo"}
                            >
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
                          {lv} Mockni boshlash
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

        {/* Full 4-Skill 25+ Item CEFR Simulation Sets */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--lm-primary)]">
                TO‘LIQ 4 KO‘NIKMALI CEFR SIMULYATSIYALAR
              </span>
              <h2 className="mt-1 font-display text-xl font-extrabold text-[var(--lm-ink)]">
                Kengaytirilgan CEFR Imtihon To‘plamlari ({cefrSets.length} ta to‘plam)
              </h2>
              <p className="text-xs text-[var(--lm-ink-secondary)]">
                Har bir to‘plamda 15 ta Lesen, 10 ta Hören, Schreiben va
                Sprechen topshiriqlari mavjud.
              </p>
            </div>
            <Link
              href="/tests/cefr"
              className="text-xs font-extrabold text-[var(--lm-primary)] hover:underline"
            >
              CEFR markaziga o‘tish →
            </Link>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {cefrSets.map((set) => (
              <LummeoCard
                key={set.slug}
                padding="sm"
                className="flex flex-col justify-between gap-3"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <Badge tone="indigo">{set.level}</Badge>
                    <span className="text-[11px] font-bold text-[var(--lm-ink-muted)]">
                      15L · 10H · W · S
                    </span>
                  </div>
                  <h3 className="mt-2 font-display text-sm font-bold text-[var(--lm-ink)]">
                    {set.titleUz}
                  </h3>
                  <p className="mt-1 text-xs text-[var(--lm-ink-secondary)]">
                    O‘tish bali: {set.passThresholdPct}%
                  </p>
                </div>
                <Link
                  href={`/tests/cefr/${set.slug}`}
                  className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3 text-xs font-extrabold text-[var(--lm-ink)] hover:border-[var(--lm-primary)]/40"
                >
                  To‘liq testni ochish
                  <LummeoIcon name="arrowRight" className="size-3.5" />
                </Link>
              </LummeoCard>
            ))}
          </div>
        </section>
      </div>
    </Shell>
  );
}
