"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Shell } from "@/components/learning/shell";
import {
  Badge,
  LummeoButton,
  LummeoCard,
  LummeoIcon,
} from "@/components/lummeo";
import { HOEREN_LEVELS, HOEREN_TRACKS } from "@/lib/hoeren/tracks";

const FILTER_OPTIONS = ["Barchasi", ...HOEREN_LEVELS] as const;

export function VideoLibraryClient() {
  const [level, setLevel] = useState<string>("Barchasi");

  const tracks = useMemo(
    () =>
      HOEREN_TRACKS.filter((t) => t.lines && t.lines.length > 0).filter(
        (t) => level === "Barchasi" || t.level === level,
      ),
    [level],
  );

  return (
    <Shell>
      <div className="space-y-6">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full bg-[var(--lm-primary-soft)] px-3 py-1 text-xs font-extrabold text-[var(--lm-primary)]">
            <LummeoIcon name="headphones" className="size-3.5" />
            VIDEO DARSLAR · A1–C2
          </span>
          <h1 className="mt-2 font-display text-2xl font-black text-[var(--lm-ink)] sm:text-3xl">
            Real suhbatlarni tinglab, gapirib o‘rganing
          </h1>
          <p className="mt-1 text-sm text-[var(--lm-ink-secondary)]">
            Har bir dars: gap-gap subtitr, kalit so‘zlar va ovoz orqali gapirish
            mashqi — darhol ball bilan.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {FILTER_OPTIONS.map((lvl) => (
            <button
              key={lvl}
              type="button"
              onClick={() => setLevel(lvl)}
              className={`min-h-10 rounded-xl border px-3.5 text-xs font-extrabold transition ${
                level === lvl
                  ? "border-[var(--lm-primary)] bg-[var(--lm-primary)] text-white"
                  : "border-[var(--lm-border)] bg-[var(--lm-surface)] text-[var(--lm-ink-secondary)] hover:border-[var(--lm-primary)]"
              }`}
            >
              {lvl}
            </button>
          ))}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {tracks.map((track) => (
            <LummeoCard
              key={track.id}
              padding="md"
              className="flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <Badge tone="indigo">{track.level}</Badge>
                    {track.videos && track.videos.length > 0 ? (
                      <Badge tone="success">
                        <LummeoIcon name="play" className="size-3" />
                        VIDEO
                      </Badge>
                    ) : null}
                  </div>
                  <span className="text-xs font-bold text-[var(--lm-ink-muted)] tabular-nums">
                    🎧 {track.duration_label} · {track.lines?.length ?? 0} gap
                  </span>
                </div>
                <h2 className="mt-3 font-display text-lg font-black text-[var(--lm-ink)]">
                  {track.title_uz}
                </h2>
                <p className="mt-1 text-xs text-[var(--lm-ink-secondary)]">
                  {track.subtitle_uz}
                </p>
              </div>
              <Link href={`/video/${track.id}`} className="mt-4">
                <LummeoButton fullWidth>
                  Tinglash va gapirish
                  <LummeoIcon name="arrowRight" className="size-4" />
                </LummeoButton>
              </Link>
            </LummeoCard>
          ))}
        </div>

        {tracks.length === 0 && (
          <LummeoCard padding="md">
            <p className="text-sm text-[var(--lm-ink-secondary)]">
              Bu darajada hali video dars yo‘q.
            </p>
          </LummeoCard>
        )}
      </div>
    </Shell>
  );
}
