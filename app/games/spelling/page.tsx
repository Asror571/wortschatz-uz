"use client";

import { useState } from "react";
import Link from "next/link";
import { Shell } from "@/components/learning/shell";
import { Icon } from "@/components/design/icon";
import { playGermanAudio } from "@/components/a0/exercises";
import { GERMAN_ENRICHMENT } from "@/lib/search/german-search";

export default function SpellingGamePage() {
  const words = GERMAN_ENRICHMENT;
  const [idx, setIdx] = useState(0);
  const [typed, setTyped] = useState("");
  const [checked, setChecked] = useState<null | boolean>(null);
  const [score, setScore] = useState(0);

  const current = words[idx % words.length];

  function check() {
    const ok =
      typed.trim().toLowerCase().replace(/ß/g, "ss") ===
      current.lemma.toLowerCase().replace(/ß/g, "ss");
    setChecked(ok);
    if (ok) setScore((s) => s + 1);
    playGermanAudio(current.lemma);
  }

  function next() {
    setIdx((i) => (i + 1) % words.length);
    setTyped("");
    setChecked(null);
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
            ✍️ Imlo o‘yini (Spelling)
          </span>
          <span className="rounded-full bg-[#F3F2FF] px-3 py-1 text-xs font-extrabold text-[#4338CA]">
            Ball: {score}
          </span>
        </div>

        <section className="space-y-5 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-sm">
          <p className="text-xs font-extrabold uppercase tracking-wider text-[#4338CA]">
            Audioni tinglang va to‘g‘ri yozing
          </p>
          <p className="text-xl font-black text-[var(--text)]">
            {current.uzbek}
          </p>

          <button
            type="button"
            onClick={() => playGermanAudio(current.lemma)}
            className="inline-flex min-h-12 items-center gap-2 rounded-2xl bg-[#F3F2FF] px-5 text-sm font-extrabold text-[#4338CA]"
          >
            <Icon name="sound" className="size-5" /> Audioni tinglash
          </button>

          <input
            type="text"
            value={typed}
            disabled={checked !== null}
            onChange={(e) => setTyped(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && typed.trim() && checked === null)
                check();
            }}
            placeholder="Nemischa imlosini yozing..."
            className="min-h-12 w-full rounded-2xl border-2 border-[var(--border)] bg-[var(--surface)] px-4 text-base font-bold text-[var(--text)] focus:border-[#4338CA] focus:outline-none"
          />

          <div className="flex gap-2">
            {["ä", "ö", "ü", "ß"].map((ch) => (
              <button
                key={ch}
                type="button"
                disabled={checked !== null}
                onClick={() => setTyped((t) => t + ch)}
                className="min-h-11 min-w-11 rounded-xl border border-[var(--border)] bg-[var(--soft)] text-sm font-black"
              >
                {ch}
              </button>
            ))}
          </div>

          {checked !== null && (
            <div
              className={`rounded-2xl p-4 text-sm font-bold ${
                checked
                  ? "bg-emerald-50 text-emerald-900"
                  : "bg-amber-50 text-amber-950"
              }`}
            >
              {checked
                ? "✅ To‘g‘ri yozdingiz!"
                : `To‘g‘ri imlo: ${current.article ? `${current.article} ` : ""}${current.lemma}`}
            </div>
          )}

          <button
            type="button"
            onClick={checked === null ? check : next}
            disabled={checked === null && !typed.trim()}
            className="min-h-[52px] w-full rounded-2xl bg-[#4338CA] px-6 text-base font-extrabold text-white disabled:opacity-45"
          >
            {checked === null ? "Tekshirish" : "Keyingi so‘z →"}
          </button>
        </section>
      </div>
    </Shell>
  );
}
