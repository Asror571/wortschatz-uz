"use client";

import React, { useState } from "react";
import { Shell } from "@/components/learning/shell";
import {
  Badge,
  LummeoCard,
  LummeoIcon,
  ProgressBar,
  SegmentedControl,
} from "@/components/lummeo";

type Period = "week" | "month" | "year";

const XP_SERIES: Record<Period, Array<{ label: string; xp: number }>> = {
  week: [
    { label: "Du", xp: 45 },
    { label: "Se", xp: 70 },
    { label: "Ch", xp: 55 },
    { label: "Pa", xp: 90 },
    { label: "Ju", xp: 60 },
    { label: "Sh", xp: 110 },
    { label: "Ya", xp: 80 },
  ],
  month: [
    { label: "1-haf", xp: 320 },
    { label: "2-haf", xp: 410 },
    { label: "3-haf", xp: 390 },
    { label: "4-haf", xp: 510 },
  ],
  year: [
    { label: "Q1", xp: 1800 },
    { label: "Q2", xp: 2450 },
    { label: "Q3", xp: 3100 },
    { label: "Q4", xp: 3950 },
  ],
};

const HEATMAP_28 = [
  1, 2, 0, 1, 3, 2, 1, 2, 2, 3, 1, 0, 1, 2, 3, 2, 1, 2, 3, 3, 2, 1, 2, 3, 2, 1, 2, 3,
];

export function StatsHub() {
  const [period, setPeriod] = useState<Period>("week");
  const series = XP_SERIES[period];
  const maxXp = Math.max(...series.map((s) => s.xp), 1);

  return (
    <Shell>
      <div className="mx-auto max-w-5xl space-y-6 pb-12">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="inline-flex items-center gap-2.5 font-display text-2xl font-bold tracking-tight text-[var(--lm-ink)] sm:text-3xl">
              <span className="grid size-9 place-items-center rounded-xl bg-[var(--lm-primary-soft)] text-[var(--lm-primary)]">
                <LummeoIcon name="chart" className="size-5" />
              </span>
              Statistika va tahlil
            </h1>
            <p className="mt-1 text-sm text-[var(--lm-ink-secondary)]">
              XP dinamikasi, o‘rganilgan so‘zlar, ko‘nikmalar aniqligi va seriya
              xaritasi
            </p>
          </div>
          <SegmentedControl<Period>
            value={period}
            onChange={setPeriod}
            options={[
              { value: "week", label: "Hafta" },
              { value: "month", label: "Oy" },
              { value: "year", label: "Yil" },
            ]}
          />
        </div>

        {/* KPI Summary Cards */}
        <div className="grid gap-3 sm:grid-cols-4">
          {[
            { label: "Jami XP", value: "1,240", tone: "text-[var(--lm-primary)]" },
            { label: "O‘rganilgan so‘zlar", value: "148", tone: "text-[var(--lm-success)]" },
            { label: "Sarflangan vaqt", value: "6 s 20 d", tone: "text-[var(--lm-ink)]" },
            { label: "O‘rtacha aniqlik", value: "86%", tone: "text-[#B45309] dark:text-[#FBBF24]" },
          ].map((kpi) => (
            <LummeoCard key={kpi.label} padding="md">
              <p className="text-xs font-semibold text-[var(--lm-ink-muted)]">
                {kpi.label}
              </p>
              <p className={`mt-1 font-mono text-2xl font-bold ${kpi.tone}`}>
                {kpi.value}
              </p>
            </LummeoCard>
          ))}
        </div>

        {/* XP Bar Chart + Learned Words Curve */}
        <div className="grid gap-4 lg:grid-cols-2">
          <LummeoCard padding="md" className="space-y-4">
            <h2 className="inline-flex items-center gap-2 font-display text-base font-bold text-[var(--lm-ink)]">
              <LummeoIcon name="bolt" className="size-4 text-[#F59E0B]" />
              XP grafigi
            </h2>
            <div className="flex h-44 items-end justify-between gap-2 pt-2">
              {series.map((pt) => {
                const hPct = Math.max(10, Math.round((pt.xp / maxXp) * 100));
                return (
                  <div key={pt.label} className="flex flex-1 flex-col items-center gap-1.5">
                    <span className="font-mono text-[10px] font-bold text-[var(--lm-ink-muted)]">
                      {pt.xp}
                    </span>
                    <div
                      className="w-full max-w-[36px] rounded-t-xl bg-[#4F46E5] transition-all"
                      style={{ height: `${hPct}%` }}
                    />
                    <span className="text-xs font-bold text-[var(--lm-ink-secondary)]">
                      {pt.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </LummeoCard>

          <LummeoCard padding="md" className="space-y-4">
            <h2 className="inline-flex items-center gap-2 font-display text-base font-bold text-[var(--lm-ink)]">
              <LummeoIcon name="trending" className="size-4 text-[var(--lm-success)]" />
              O‘rganilgan so‘zlar o‘sishi
            </h2>
            <svg viewBox="0 0 320 140" className="h-44 w-full" role="img" aria-label="O‘rganilgan so‘zlar o‘sishi">
              <defs>
                <linearGradient id="words-fill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#22A06B" stopOpacity="0.35" />
                  <stop offset="100%" stopColor="#22A06B" stopOpacity="0.02" />
                </linearGradient>
              </defs>
              <path
                d="M10,125 L60,110 L110,95 L160,72 L210,55 L260,34 L310,18 L310,130 L10,130 Z"
                fill="url(#words-fill)"
              />
              <polyline
                fill="none"
                stroke="#22A06B"
                strokeWidth="3.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                points="10,125 60,110 110,95 160,72 210,55 260,34 310,18"
              />
            </svg>
          </LummeoCard>
        </div>

        {/* Accuracy by Skill + 28-Day Streak Heatmap */}
        <div className="grid gap-4 lg:grid-cols-2">
          <LummeoCard padding="md" className="space-y-3">
            <h2 className="inline-flex items-center gap-2 font-display text-base font-bold text-[var(--lm-ink)]">
              <LummeoIcon name="target" className="size-4 text-[var(--lm-primary)]" />
              Ko‘nikmalar bo‘yicha aniqlik
            </h2>
            {[
              { name: "Lesen (O‘qish)", pct: 91 },
              { name: "Hören (Tinglash)", pct: 84 },
              { name: "Schreiben (Yozish)", pct: 78 },
              { name: "Sprechen (Gapirish)", pct: 82 },
            ].map((s) => (
              <div key={s.name} className="space-y-1">
                <div className="flex justify-between text-xs font-bold">
                  <span className="text-[var(--lm-ink-secondary)]">{s.name}</span>
                  <span className="font-mono text-[var(--lm-ink)]">{s.pct}%</span>
                </div>
                <ProgressBar value={s.pct} tone={s.pct >= 85 ? "success" : "primary"} />
              </div>
            ))}
          </LummeoCard>

          <LummeoCard padding="md" className="space-y-3">
            <h2 className="inline-flex items-center gap-2 font-display text-base font-bold text-[var(--lm-ink)]">
              <LummeoIcon name="flame" className="size-4 text-[#F59E0B]" />
              28 kunlik seriya xaritasi
            </h2>
            <div className="grid grid-cols-7 gap-2">
              {HEATMAP_28.map((intensity, idx) => (
                <div
                  key={idx}
                  title={`${idx + 1}-kun: faollik ${intensity}`}
                  className={`h-8 rounded-lg ${
                    intensity === 0
                      ? "bg-[var(--lm-surface-muted)]"
                      : intensity === 1
                        ? "bg-[#4F46E5]/30"
                        : intensity === 2
                          ? "bg-[#4F46E5]/65"
                          : "bg-[#4F46E5]"
                  }`}
                />
              ))}
            </div>
          </LummeoCard>
        </div>

        {/* Weak Words + Level Milestones */}
        <div className="grid gap-4 lg:grid-cols-2">
          <LummeoCard padding="md" className="space-y-3">
            <h2 className="inline-flex items-center gap-2 font-display text-base font-bold text-[var(--lm-ink)]">
              <LummeoIcon name="alert" className="size-4 text-[var(--lm-danger)]" />
              Qiyin so‘zlar (takrorlash tavsiya etiladi)
            </h2>
            <div className="flex flex-wrap gap-2">
              {["die Zeitung", "das Mädchen", "der Bahnhof", "obwohl", "entscheiden"].map(
                (w) => (
                  <Badge key={w} tone="danger">
                    {w}
                  </Badge>
                ),
              )}
            </div>
          </LummeoCard>

          <LummeoCard padding="md" className="space-y-3">
            <h2 className="inline-flex items-center gap-2 font-display text-base font-bold text-[var(--lm-ink)]">
              <LummeoIcon name="flag" className="size-4 text-[var(--lm-primary)]" />
              Daraja bosqichlari
            </h2>
            <div className="flex flex-wrap gap-2">
              <Badge tone="success">A0 · Yakunlandi</Badge>
              <Badge tone="indigo">A1 · 45% jarayonda</Badge>
              <Badge tone="neutral">A2 · Keyingi</Badge>
              <Badge tone="neutral">B1 · Keyingi</Badge>
              <Badge tone="neutral">B2 · Keyingi</Badge>
            </div>
          </LummeoCard>
        </div>
      </div>
    </Shell>
  );
}
