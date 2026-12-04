"use client";

import { useState } from "react";
import Link from "next/link";
import { Shell } from "@/components/learning/shell";
import { Icon } from "@/components/design/icon";
import { playGermanAudio } from "@/components/a0/exercises";
import { A0_UNITS } from "@/lib/a0/curriculum";

const PICTURE_WORDS = A0_UNITS[1].lessons.flatMap((l) =>
  l.items.filter((it) => it.emoji),
);

export default function PictureVocabularyPage() {
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [score, setScore] = useState(0);

  const current = PICTURE_WORDS[idx % PICTURE_WORDS.length];
  const options = [
    current.german,
    PICTURE_WORDS[(idx + 3) % PICTURE_WORDS.length].german,
    PICTURE_WORDS[(idx + 7) % PICTURE_WORDS.length].german,
    PICTURE_WORDS[(idx + 11) % PICTURE_WORDS.length].german,
  ].sort((a, b) => a.localeCompare(b));

  function choose(opt: string) {
    if (picked) return;
    setPicked(opt);
    playGermanAudio(current.german);
    if (opt === current.german) setScore((s) => s + 1);
  }

  function next() {
    setIdx((i) => (i + 1) % PICTURE_WORDS.length);
    setPicked(null);
  }

  return (
    <Shell immersive>
      <div className="mx-auto max-w-[600px] space-y-5 pb-12">
        <div className="flex items-center justify-between">
          <Link
            href="/games"
            aria-label="O‘yinlarga qaytish"
            className="flex size-11 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface)]"
          >
            <Icon name="close" className="size-5" />
          </Link>
          <span className="text-sm font-black text-[var(--text)]">
            🖼️ Rasmli lug‘at (Picture Vocabulary)
          </span>
          <span className="rounded-full bg-[#F3F2FF] px-3 py-1 text-xs font-extrabold text-[#4338CA]">
            Ball: {score}
          </span>
        </div>

        <section className="space-y-5 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-sm">
          <div className="flex flex-col items-center justify-center rounded-3xl bg-[var(--soft)] py-10">
            <span className="text-7xl">{current.emoji}</span>
            <p className="mt-3 text-sm font-bold text-[var(--muted)]">
              {current.uzbek}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            {options.map((opt) => {
              const isCorrect = picked && opt === current.german;
              const isWrong = picked === opt && opt !== current.german;
              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() => choose(opt)}
                  className={`min-h-[54px] rounded-2xl border-2 px-4 text-sm font-extrabold transition ${
                    isCorrect
                      ? "border-emerald-500 bg-emerald-50 text-emerald-900"
                      : isWrong
                        ? "border-amber-400 bg-amber-50 text-amber-950"
                        : "border-[var(--border)] bg-[var(--surface)] text-[var(--text)] hover:border-[#4338CA]"
                  }`}
                >
                  {opt}
                </button>
              );
            })}
          </div>

          {picked && (
            <button
              type="button"
              onClick={next}
              className="min-h-[52px] w-full rounded-2xl bg-[#4338CA] px-6 text-base font-extrabold text-white"
            >
              Keyingi rasm →
            </button>
          )}
        </section>
      </div>
    </Shell>
  );
}
