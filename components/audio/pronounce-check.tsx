"use client";

import { useEffect, useRef, useState } from "react";
import {
  scorePronunciation,
  type PronunciationResult,
} from "@/lib/audio/pronunciation";
import { speakGerman } from "@/lib/audio/speak";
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

/**
 * Dual-mode German pronunciation checker:
 * 1) Uses Web Speech API (de-DE) when supported (Chrome/Android/Desktop).
 * 2) Falls back to MediaRecorder voice-capture + native comparison on iOS WKWebView / Telegram Mini App.
 */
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
      | "idle"
      | "listening"
      | "recording"
      | "result"
      | "recorded"
      | "unsupported"
      | "denied"
      | "no-speech";
    result: PronunciationResult | null;
    audioUrl: string | null;
  }>({ forExpected: expected, status: "idle", result: null, audioUrl: null });

  const recRef = useRef<SpeechRecognitionLike | null>(null);
  const mediaRecRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const autoStopRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const audioUrlRef = useRef<string | null>(null);

  const active = state.forExpected === expected;
  const status = active ? state.status : "idle";
  const result = active ? state.result : null;
  const audioUrl = active ? state.audioUrl : null;

  useEffect(() => {
    return () => {
      recRef.current?.abort();
      recRef.current = null;
      if (autoStopRef.current) clearTimeout(autoStopRef.current);
      if (mediaRecRef.current && mediaRecRef.current.state !== "inactive") {
        mediaRecRef.current.stop();
      }
      streamRef.current?.getTracks().forEach((t) => t.stop());
      if (audioUrlRef.current) URL.revokeObjectURL(audioUrlRef.current);
    };
  }, []);

  async function startRecorderFallback() {
    if (
      typeof navigator === "undefined" ||
      !navigator.mediaDevices?.getUserMedia ||
      typeof MediaRecorder === "undefined"
    ) {
      setState({
        forExpected: expected,
        status: "unsupported",
        result: null,
        audioUrl: null,
      });
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const chunks: BlobPart[] = [];
      const mr = new MediaRecorder(stream);
      mediaRecRef.current = mr;

      mr.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.push(e.data);
      };

      mr.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
        if (autoStopRef.current) {
          clearTimeout(autoStopRef.current);
          autoStopRef.current = null;
        }
        const blob = new Blob(chunks, { type: mr.mimeType || "audio/mp4" });
        if (blob.size < 400) {
          setState({
            forExpected: expected,
            status: "no-speech",
            result: null,
            audioUrl: null,
          });
          return;
        }
        if (audioUrlRef.current) URL.revokeObjectURL(audioUrlRef.current);
        const url = URL.createObjectURL(blob);
        audioUrlRef.current = url;
        setState({
          forExpected: expected,
          status: "recorded",
          result: null,
          audioUrl: url,
        });
      };

      mr.start();
      setState({
        forExpected: expected,
        status: "recording",
        result: null,
        audioUrl: null,
      });
      autoStopRef.current = setTimeout(() => {
        if (mr.state === "recording") mr.stop();
      }, 3500);
    } catch {
      setState({
        forExpected: expected,
        status: "denied",
        result: null,
        audioUrl: null,
      });
    }
  }

  function startListening() {
    playTactileClick();
    triggerHaptic();

    const Ctor = getSpeechCtor();
    if (!Ctor) {
      void startRecorderFallback();
      return;
    }

    recRef.current?.abort();
    const rec = new Ctor();
    rec.lang = "de-DE";
    rec.interimResults = false;
    rec.maxAlternatives = 4;
    recRef.current = rec;
    setState({
      forExpected: expected,
      status: "listening",
      result: null,
      audioUrl: null,
    });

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
        setState({
          forExpected: expected,
          status: "no-speech",
          result: null,
          audioUrl: null,
        });
        return;
      }
      const scored = scorePronunciation(expected, alts);
      setState({
        forExpected: expected,
        status: "result",
        result: scored,
        audioUrl: null,
      });
    };

    rec.onerror = (event) => {
      handled = true;
      if (
        event.error === "not-allowed" ||
        event.error === "service-not-allowed"
      ) {
        setState({
          forExpected: expected,
          status: "denied",
          result: null,
          audioUrl: null,
        });
      } else if (event.error === "no-speech") {
        setState({
          forExpected: expected,
          status: "no-speech",
          result: null,
          audioUrl: null,
        });
      } else {
        void startRecorderFallback();
      }
    };

    rec.onend = () => {
      if (!handled) {
        setState((prev) =>
          prev.forExpected === expected && prev.status === "listening"
            ? {
                forExpected: expected,
                status: "no-speech",
                result: null,
                audioUrl: null,
              }
            : prev,
        );
      }
    };

    try {
      rec.start();
    } catch {
      void startRecorderFallback();
    }
  }

  function stopListening() {
    recRef.current?.stop();
    if (mediaRecRef.current && mediaRecRef.current.state === "recording") {
      mediaRecRef.current.stop();
      return;
    }
    setState({
      forExpected: expected,
      status: "idle",
      result: null,
      audioUrl: null,
    });
  }

  const isBusy = status === "listening" || status === "recording";

  return (
    <div className={`flex flex-col items-center gap-2.5 pt-2 ${className}`}>
      {isBusy ? (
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
        {isBusy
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

      {status === "recorded" && audioUrl ? (
        <div className="w-full max-w-sm rounded-2xl border border-[#4F46E5]/30 bg-[var(--indigo-soft)] px-4 py-3 text-center">
          <p className="text-xs font-extrabold text-[var(--indigo)]">
            ✅ Ovoz yozib olindi! Asl talaffuz bilan solishtiring:
          </p>
          <div className="mt-2.5 flex flex-wrap items-center justify-center gap-2">
            <button
              type="button"
              onClick={() => {
                const a = new Audio(audioUrl);
                void a.play().catch(() => undefined);
              }}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-[#4F46E5] px-3.5 text-xs font-extrabold text-white"
            >
              🔊 O‘z ovozingiz
            </button>
            <button
              type="button"
              onClick={() => void speakGerman(expected)}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-[var(--line)] bg-[var(--card)] px-3.5 text-xs font-extrabold text-[var(--text)]"
            >
              🇩🇪 Asl talaffuz
            </button>
          </div>
        </div>
      ) : null}

      {status === "denied" ? (
        <p className="text-xs font-semibold text-[#F43F5E]">
          Mikrofon ruxsati berilmadi — sozlamalardan mikrofonga ruxsat bering.
        </p>
      ) : null}

      {status === "no-speech" ? (
        <p className="text-xs font-semibold text-[var(--muted)]">
          Ovoz eshitilmadi — qayta bosib gapiring.
        </p>
      ) : null}

      {status === "unsupported" ? (
        <p className="text-xs font-semibold text-[var(--muted)]">
          Ushbu qurilmada mikrofon yozuvi bloklangan.
        </p>
      ) : null}
    </div>
  );
}
