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
  onresult:
    | ((event: {
        results: ArrayLike<ArrayLike<{ transcript: string }>>;
      }) => void)
    | null;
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

/** Sleek circular German pronunciation checker (de-DE) inspired by modern language apps. */
export function PronounceCheck({
  expected,
  className = "",
}: {
  expected: string;
  className?: string;
}) {
  const [state, setState] = useState<{
    forExpected: string;
    status:
      "idle" | "listening" | "result" | "unsupported" | "denied" | "no-speech";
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
      if (
        event.error === "not-allowed" ||
        event.error === "service-not-allowed"
      ) {
        setState({ forExpected: expected, status: "denied", result: null });
      } else if (event.error === "no-speech") {
        setState({ forExpected: expected, status: "no-speech", result: null });
      } else {
        setState({
          forExpected: expected,
          status: "unsupported",
          result: null,
        });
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
    <div className={`flex flex-col items-center gap-2.5 pt-2 ${className}`}>
      {status === "listening" ? (
        <button
          type="button"
          onClick={stopListening}
          aria-label="Ovoz yozishni to‘xtatish"
          className="grid size-14 place-items-center rounded-full bg-[#F43F5E] text-white shadow-[0_0_0_8px_rgba(244,63,94,0.18)] animate-pulse transition active:scale-95"
        >
          <span className="size-4 rounded-sm bg-white" />
        </button>
      ) : (
        <button
          type="button"
          onClick={startListening}
          aria-label="Ovoz chiqarib talaffuzni tekshirish"
          className="grid size-14 place-items-center rounded-full bg-[#4F46E5] text-white shadow-[0_0_0_6px_rgba(79,70,229,0.14)] hover:bg-[#4338CA] hover:shadow-[0_0_0_8px_rgba(79,70,229,0.2)] transition active:scale-95"
        >
          <svg
            className="size-6"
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
        </button>
      )}

      <p className="text-xs font-bold text-[var(--muted)]">
        {status === "listening"
          ? `Eshitilmoqda... “${expected}” deng`
          : "Ovoz chiqarib ayting (de-DE)"}
      </p>

      {status === "result" && result ? (
        <div
          className={`w-full max-w-sm rounded-2xl border px-4 py-2.5 text-center text-xs ${
            result.feedback === "excellent"
              ? "border-[#22C55E]/40 bg-[#22C55E]/10 text-[#15803D] dark:text-[#4ADE80]"
              : result.feedback === "good"
                ? "border-[#F59E0B]/40 bg-[#F59E0B]/10 text-[#B45309] dark:text-[#FBBF24]"
                : "border-[#F43F5E]/40 bg-[#F43F5E]/10 text-[#BE123C] dark:text-[#FB7185]"
          }`}
        >
          <p className="font-black">
            {result.feedback === "excellent"
              ? `✅ Ajoyib talaffuz! (${result.score}%)`
              : result.feedback === "good"
                ? result.matchedArticle
                  ? `👍 Yaxshi! (${result.score}%)`
                  : `👍 Yaxshi! Artiklini ham ayting (${result.score}%)`
                : `🔄 Qayta urinib ko‘ring (${result.score}%)`}
          </p>
          {result.heard ? (
            <p className="mt-1 text-[11px] font-semibold text-[var(--text)]">
              Eshitildi: “{result.heard}”
            </p>
          ) : null}
        </div>
      ) : null}

      {status === "denied" ? (
        <p className="text-xs font-semibold text-[#F43F5E]">
          Mikrofon ruxsati berilmadi — brauzer sozlamasidan ruxsat bering.
        </p>
      ) : null}

      {status === "no-speech" ? (
        <p className="text-xs font-semibold text-[var(--muted)]">
          Ovoz eshitilmadi — qayta bosib gapiring.
        </p>
      ) : null}

      {status === "unsupported" ? (
        <p className="text-xs font-semibold text-[var(--muted)]">
          Bu brauzerda ovoz tekshiruvi qo‘llab-quvvatlanmaydi (Chrome /
          Safari’da oching).
        </p>
      ) : null}
    </div>
  );
}
