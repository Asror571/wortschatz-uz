"use client";

import { useEffect, useRef, useState } from "react";
import {
  scorePronunciation,
  type PronunciationResult,
} from "@/lib/audio/pronunciation";
import { playTactileClick, triggerHaptic } from "@/lib/ui/feedback";

type SpeechRecognitionLike = {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: ((event: { error?: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
};

type SpeechRecognitionCtor = new () => SpeechRecognitionLike;

function getSpeechCtor(): SpeechRecognitionCtor | null {
  if (typeof window === "undefined") return null;
  const win = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return win.SpeechRecognition ?? win.webkitSpeechRecognition ?? null;
}

/** Interactive German pronunciation checker using browser Web Speech API (de-DE). */
export function PronounceCheck({
  expected,
  className = "",
}: {
  expected: string;
  className?: string;
}) {
  const [state, setState] = useState<{
    forExpected: string;
    status: "idle" | "listening" | "result" | "unsupported" | "denied" | "no-speech";
    result: PronunciationResult | null;
  }>({ forExpected: expected, status: "idle", result: null });
  const recRef = useRef<SpeechRecognitionLike | null>(null);

  const status = state.forExpected === expected ? state.status : "idle";
  const result = state.forExpected === expected ? state.result : null;

  useEffect(() => {
    return () => {
      recRef.current?.abort();
      recRef.current = null;
    };
  }, []);

  function startListening() {
    playTactileClick();
    triggerHaptic();

    const Ctor = getSpeechCtor();
    if (!Ctor) {
      setState({ forExpected: expected, status: "unsupported", result: null });
      return;
    }

    recRef.current?.abort();
    const rec = new Ctor();
    rec.lang = "de-DE";
    rec.interimResults = false;
    rec.maxAlternatives = 4;
    recRef.current = rec;
    setState({ forExpected: expected, status: "listening", result: null });

    let handled = false;
    rec.onresult = (event) => {
      handled = true;
      const first = event.results[0];
      const alts: string[] = [];
      if (first) {
        for (let i = 0; i < first.length; i++) {
          const t = first[i]?.transcript?.trim();
          if (t) alts.push(t);
        }
      }
      if (!alts.length) {
        setState({ forExpected: expected, status: "no-speech", result: null });
        return;
      }
      const scored = scorePronunciation(expected, alts);
      setState({ forExpected: expected, status: "result", result: scored });
    };

    rec.onerror = (event) => {
      handled = true;
      if (event.error === "not-allowed" || event.error === "service-not-allowed") {
        setState({ forExpected: expected, status: "denied", result: null });
      } else if (event.error === "no-speech") {
        setState({ forExpected: expected, status: "no-speech", result: null });
      } else {
        setState({ forExpected: expected, status: "unsupported", result: null });
      }
    };

    rec.onend = () => {
      if (!handled) {
        setState((prev) =>
          prev.forExpected === expected && prev.status === "listening"
            ? { forExpected: expected, status: "no-speech", result: null }
            : prev,
        );
      }
    };

    try {
      rec.start();
    } catch {
      setState({ forExpected: expected, status: "unsupported", result: null });
    }
  }

  function stopListening() {
    recRef.current?.stop();
    setState({ forExpected: expected, status: "idle", result: null });
  }

  return (
    <div
      className={`rounded-2xl border border-[var(--line)] bg-[var(--soft)] p-3.5 text-left ${className}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="min-w-0">
          <p className="text-xs font-extrabold uppercase tracking-wider text-[var(--muted)]">
            Talaffuzni tekshirish (de-DE)
          </p>
          <p className="text-xs font-semibold text-[var(--text)] truncate">
            Ayting: <span className="font-black text-[var(--indigo)]">{expected}</span>
          </p>
        </div>

        {status === "listening" ? (
          <button
            type="button"
            onClick={stopListening}
            className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-[#F43F5E] bg-[#F43F5E]/10 px-3.5 text-xs font-extrabold text-[#F43F5E] animate-pulse"
          >
            <span className="size-2 rounded-full bg-[#F43F5E]" />
            Eshitilmoqda... To‘xtatish
          </button>
        ) : (
          <button
            type="button"
            onClick={startListening}
            className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-[var(--line)] bg-[var(--card)] px-3.5 text-xs font-extrabold text-[var(--text)] hover:border-[#4338CA] hover:text-[var(--indigo)] transition"
          >
            <svg
              className="size-4 shrink-0"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" />
              <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
              <line x1="12" x2="12" y1="19" y2="22" />
            </svg>
            {status === "result" ? "Qayta aytish" : "Gapirib tekshirish"}
          </button>
        )}
      </div>

      {status === "result" && result ? (
        <div
          className={`mt-3 rounded-xl border px-3 py-2 text-xs ${
            result.feedback === "excellent"
              ? "border-[#22C55E]/40 bg-[#22C55E]/10 text-[#15803D] dark:text-[#4ADE80]"
              : result.feedback === "good"
                ? "border-[#F59E0B]/40 bg-[#F59E0B]/10 text-[#B45309] dark:text-[#FBBF24]"
                : "border-[#F43F5E]/40 bg-[#F43F5E]/10 text-[#BE123C] dark:text-[#FB7185]"
          }`}
        >
          <div className="flex items-center justify-between gap-2 font-extrabold">
            <span>
              {result.feedback === "excellent"
                ? "Ajoyib talaffuz!"
                : result.feedback === "good"
                  ? result.matchedArticle
                    ? "Yaxshi! Biroz aniqroq ayting."
                    : "Yaxshi! Artiklini ham qo‘shib ayting."
                  : "Qayta urinib ko‘ring"}
            </span>
            <span className="tabular-nums">{result.score}%</span>
          </div>
          {result.heard ? (
            <p className="mt-1 text-[11px] font-medium text-[var(--text)]">
              Eshitildi: <span className="font-bold">“{result.heard}”</span>
            </p>
          ) : null}
        </div>
      ) : null}

      {status === "denied" ? (
        <p className="mt-2.5 text-xs font-semibold text-[#F43F5E]">
          Mikrofon ruxsati berilmadi. Brauzer sozlamalaridan mikrofonga ruxsat bering.
        </p>
      ) : null}

      {status === "no-speech" ? (
        <p className="mt-2.5 text-xs font-semibold text-[var(--muted)]">
          Ovoz eshitilmadi — mikrofonga yaqinroq gapirib qayta urinib ko‘ring.
        </p>
      ) : null}

      {status === "unsupported" ? (
        <p className="mt-2.5 text-xs font-semibold text-[var(--muted)]">
          Bu brauzerda ovozni aniqlash qo‘llab-quvvatlanmaydi (Chrome / Safari da ishlaydi).
        </p>
      ) : null}
    </div>
  );
}
