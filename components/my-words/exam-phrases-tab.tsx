"use client";

import React, { useState } from "react";
import { REDEMITTEL_SECTIONS } from "@/lib/vocabulary/redemittel";
import { playGermanAudio } from "@/components/search/word-detail-sheet";
import { Badge, LummeoCard, LummeoIcon } from "@/components/lummeo";

export function ExamPhrasesTab() {
  const [revealedUz, setRevealedUz] = useState<Record<string, boolean>>({});

  return (
    <div className="space-y-4">
      <div>
        <h2 className="font-display text-lg font-bold text-[var(--lm-ink)]">
          Imtihon so‘zlari
        </h2>
        <p className="text-sm text-[var(--lm-ink-secondary)]">
          Goethe, ÖSD va telc imtihonlari uchun tayyor iboralar (Redemittel)
        </p>
      </div>

      {REDEMITTEL_SECTIONS.map((sec) => (
        <LummeoCard key={sec.id} padding="md" className="space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <h3 className="font-display text-lg font-bold text-[var(--lm-ink)]">
                {sec.titleDe} — {sec.titleUz}
              </h3>
              <p className="mt-1 text-xs leading-5 text-[var(--lm-ink-secondary)]">
                {sec.theoryUz}
              </p>
            </div>
            <div className="flex gap-1">
              {sec.examTags.map((tag) => (
                <Badge key={tag} tone="amber">
                  {tag}
                </Badge>
              ))}
            </div>
          </div>

          <div className="space-y-2.5">
            {sec.phrases.map((p, idx) => {
              const key = `${sec.id}-${idx}`;
              const shown = Boolean(revealedUz[key]);
              return (
                <div
                  key={key}
                  className="space-y-2 rounded-[16px] border border-[var(--lm-border)] bg-[var(--lm-surface-muted)] p-3.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-display text-sm font-bold text-[var(--lm-primary)]">
                          {p.de}
                        </span>
                        <Badge tone="neutral">{p.level}</Badge>
                      </div>
                      <p className="mt-1 text-sm font-semibold text-[var(--lm-ink)]">
                        “{p.exampleDe}”
                      </p>
                    </div>
                    <button
                      type="button"
                      aria-label="Misolni eshitish"
                      onClick={() => playGermanAudio(p.exampleDe, "normal")}
                      className="grid size-10 min-h-[44px] min-w-[44px] shrink-0 place-items-center rounded-xl border border-[var(--lm-border)] bg-[var(--lm-surface)] cursor-pointer"
                    >
                      <LummeoIcon name="volume" className="size-4" />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      setRevealedUz((prev) => ({ ...prev, [key]: !prev[key] }))
                    }
                    className="cursor-pointer text-xs font-bold text-[var(--lm-primary)] hover:underline"
                  >
                    {shown
                      ? "Tarjimani yashirish ▲"
                      : "O‘zbekcha tarjimani ko‘rish ▼"}
                  </button>

                  {shown && (
                    <div className="rounded-xl bg-[var(--lm-surface)] p-2.5 text-xs text-[var(--lm-ink-secondary)]">
                      <p className="font-bold text-[var(--lm-ink)]">{p.uz}</p>
                      <p className="mt-0.5 italic">{p.exampleUz}</p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </LummeoCard>
      ))}
    </div>
  );
}
