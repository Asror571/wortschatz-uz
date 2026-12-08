"use client";

import { useState } from "react";
import { Shell } from "@/components/learning/shell";
import { Icon } from "@/components/design/icon";
import { playGermanAudio } from "@/components/a0/exercises";

type Direction = "uz-de" | "de-uz";
type StyleId = "natural" | "formal_sie" | "informal_du" | "exam_goethe";

const STYLES: Array<{ id: StyleId; label: string; desc: string }> = [
  { id: "natural", label: "Natural", desc: "Tabiiy kundalik nutq" },
  { id: "formal_sie", label: "Formal (Sie)", desc: "Ish va rasmiy xatlar" },
  { id: "informal_du", label: "Informal (du)", desc: "Do‘stlar bilan" },
  { id: "exam_goethe", label: "Goethe / telc", desc: "Imtihon uslubi" },
];

export function AiTranslatorClient() {
  const [direction, setDirection] = useState<Direction>("uz-de");
  const [style, setStyle] = useState<StyleId>("natural");
  const [text, setText] = useState("");
  const [result, setResult] = useState<{
    translation: string;
    noteUz: string;
    alternatives: string[];
  } | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function translate() {
    if (!text.trim() || busy) return;
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: text.trim(), direction, style }),
      });
      const data = (await res.json()) as {
        translation?: string;
        noteUz?: string;
        alternatives?: string[];
        error?: string;
      };
      if (!res.ok || !data.translation) {
        setError(data.error ?? "Tarjima bajarilmadi.");
        return;
      }
      setResult({
        translation: data.translation,
        noteUz: data.noteUz ?? "",
        alternatives: data.alternatives ?? [],
      });
    } catch {
      setError("Tarmoq xatoligi.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Shell>
      <div className="mx-auto max-w-[900px] space-y-6 pb-14">
        <div>
          <span className="inline-flex rounded-full bg-[#F3F2FF] px-3 py-1 text-xs font-extrabold text-[#4338CA]">
            ✨ LUMMEO AI TARJIMON
          </span>
          <h1 className="mt-2 text-2xl font-black text-[var(--text)] sm:text-3xl">
            O‘zbekcha ↔ Nemischa uslubiy tarjimon
          </h1>
          <p className="mt-1 text-sm text-[var(--muted)]">
            Oddiy so‘zma-so‘z tarjima emas — rasmiy (Sie), do‘stona (du) yoki
            Goethe/telc imtihon uslubida tabiiy nemischa tarjima.
          </p>
        </div>

        <section className="space-y-4 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm sm:p-6">
          {/* Direction toggle */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex rounded-2xl bg-[var(--soft)] p-1">
              <button
                type="button"
                onClick={() => {
                  setDirection("uz-de");
                  setResult(null);
                  setError(null);
                }}
                className={`min-h-11 rounded-xl px-4 text-xs font-extrabold ${
                  direction === "uz-de"
                    ? "bg-[#4338CA] text-white"
                    : "text-[var(--muted)]"
                }`}
              >
                O‘zbekcha → Nemischa
              </button>
              <button
                type="button"
                onClick={() => {
                  setDirection("de-uz");
                  setResult(null);
                  setError(null);
                }}
                className={`min-h-11 rounded-xl px-4 text-xs font-extrabold ${
                  direction === "de-uz"
                    ? "bg-[#4338CA] text-white"
                    : "text-[var(--muted)]"
                }`}
              >
                Nemischa → O‘zbekcha
              </button>
            </div>
          </div>

          {/* 4 Style Pills */}
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {STYLES.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setStyle(s.id)}
                className={`min-h-[54px] rounded-2xl border-2 px-3 py-2 text-left transition ${
                  style === s.id
                    ? "border-[#4338CA] bg-[#F3F2FF] text-[#17153B]"
                    : "border-[var(--border)] bg-[var(--soft)] text-[var(--text)]"
                }`}
              >
                <span className="block text-xs font-black">{s.label}</span>
                <span className="block text-[11px] text-[var(--muted)]">
                  {s.desc}
                </span>
              </button>
            ))}
          </div>

          <textarea
            rows={4}
            maxLength={1500}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={
              direction === "uz-de"
                ? "O‘zbekcha gap yozing (masalan: Ertaga soat 10 da qabulga yozilmoqchiman)..."
                : "Nemischa matn kiriting..."
            }
            className="w-full rounded-2xl border-2 border-[var(--border)] bg-[var(--surface)] p-4 text-base text-[var(--text)] focus:border-[#4338CA] focus:outline-none"
          />

          <button
            type="button"
            disabled={busy || !text.trim()}
            onClick={() => void translate()}
            className="min-h-[52px] w-full rounded-2xl bg-[#4338CA] px-6 text-base font-extrabold text-white hover:bg-[#2A2490] disabled:opacity-45"
          >
            {busy ? "Tarjima qilinmoqda..." : "Tarjima qilish →"}
          </button>

          {error && (
            <p className="rounded-xl bg-amber-50 p-3 text-xs font-bold text-amber-900">
              {error}
            </p>
          )}

          {result && (
            <div className="space-y-3 rounded-2xl border border-[#4338CA]/30 bg-[#F3F2FF] p-4">
              <div className="flex items-start justify-between gap-3">
                <p className="text-lg font-black text-[#17153B]">
                  {result.translation}
                </p>
                {direction === "uz-de" && (
                  <button
                    type="button"
                    onClick={() => playGermanAudio(result.translation)}
                    aria-label="Tarjimani tinglash"
                    className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-white text-[#4338CA]"
                  >
                    <Icon name="sound" className="size-5" />
                  </button>
                )}
              </div>
              {result.noteUz && (
                <p className="text-xs font-semibold text-[#4338CA]">
                  💡 {result.noteUz}
                </p>
              )}
              {result.alternatives.length > 0 && (
                <div className="space-y-1 pt-1 text-xs">
                  <p className="font-extrabold text-[#17153B]">
                    Muqobil variantlar:
                  </p>
                  {result.alternatives.map((alt) => (
                    <p key={alt} className="rounded-lg bg-white px-3 py-1.5">
                      {alt}
                    </p>
                  ))}
                </div>
              )}
            </div>
          )}
        </section>
      </div>
    </Shell>
  );
}
