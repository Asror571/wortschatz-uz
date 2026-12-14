"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { Word } from "@/lib/learning/schema";
import { audioSource, type AudioKind } from "@/lib/audio/client-cache";
import { playAudioUrl, speakGerman } from "@/lib/audio/speak";

type AudioState = "idle" | "loading" | "playing" | "error";

export function SpeakButton({
  text,
  word,
  kind = "word",
  autoPlay = false,
  rate,
  label = "Talaffuzni eshitish",
  className = "",
  onTriggered,
}: {
  text?: string;
  word?: Word;
  kind?: AudioKind;
  autoPlay?: boolean;
  rate?: number;
  label?: string;
  className?: string;
  onTriggered?: () => void;
}) {
  const [state, setState] = useState<AudioState>("idle");
  const [toast, setToast] = useState(false);
  const autoPlayedRef = useRef<string | null>(null);
  const lastClickRef = useRef(0);

  const fallbackText =
    text?.trim() ||
    (word
      ? kind === "word"
        ? `${word.article ? `${word.article} ` : ""}${word.lemma}`
        : word.example_de
      : "");

  const storagePath = word
    ? kind === "word"
      ? word.audio_word_url
      : word.audio_example_url
    : null;

  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => setToast(false), 2500);
    return () => clearTimeout(id);
  }, [toast]);

  const handleTrigger = useCallback(
    async (automatic = false) => {
      if (!fallbackText) return;
      const now = Date.now();
      if (!automatic && now - lastClickRef.current < 150) return;
      lastClickRef.current = now;
      if (!automatic) onTriggered?.();

      const callbacks = {
        rate,
        onLoading: () => setState("loading"),
        onStart: () => setState("playing"),
        onEnd: () => setState("idle"),
        onError: () => {
          setState("error");
          if (!automatic) setToast(true);
        },
      };

      if (storagePath && word) {
        setState("loading");
        try {
          const src = await audioSource(word, kind);
          const ok = await playAudioUrl(src, callbacks);
          if (ok) return;
        } catch {
          // Fall back to TTS
        }
      }

      if (!automatic) {
        const started = speakGerman(fallbackText, callbacks);
        if (!started) {
          setState("error");
          setToast(true);
        }
      } else {
        setState("idle");
      }
    },
    [fallbackText, storagePath, word, kind, rate, onTriggered],
  );

  useEffect(() => {
    if (!autoPlay || !word) return;
    const key = `${word.id}:${kind}`;
    if (autoPlayedRef.current === key) return;
    autoPlayedRef.current = key;
    const id = setTimeout(() => {
      void handleTrigger(true);
    }, 0);
    return () => clearTimeout(id);
  }, [autoPlay, word, kind, handleTrigger]);

  if (!fallbackText) return null;

  return (
    <span className="relative inline-flex items-center">
      <button
        type="button"
        aria-label={label}
        title={label}
        disabled={state === "loading"}
        onClick={(e) => {
          e.stopPropagation();
          void handleTrigger(false);
        }}
        className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)] ${
          state === "playing"
            ? "bg-[var(--primary)] text-white"
            : state === "error"
              ? "bg-[var(--die)]/15 text-[var(--die)] hover:bg-[var(--die)]/25"
              : "bg-[var(--soft)] text-[var(--indigo)] hover:bg-[var(--indigo-soft)]"
        } ${state === "loading" ? "opacity-75" : ""} ${className}`}
      >
        {state === "loading" ? (
          <svg
            viewBox="0 0 24 24"
            className="h-5 w-5 animate-spin motion-reduce:animate-none"
            fill="none"
            aria-hidden="true"
          >
            <circle
              cx="12"
              cy="12"
              r="9"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeOpacity="0.25"
            />
            <path
              d="M21 12a9 9 0 0 0-9-9"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
          </svg>
        ) : (
          <svg
            viewBox="0 0 24 24"
            className={`h-[22px] w-[22px] ${
              state === "playing"
                ? "animate-pulse motion-reduce:animate-none"
                : ""
            }`}
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
            {state !== "error" ? (
              <>
                <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
                <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
              </>
            ) : (
              <line x1="22" y1="9" x2="16" y2="15" />
            )}
          </svg>
        )}
      </button>

      {toast && (
        <span
          role="status"
          className="absolute right-0 top-full z-30 mt-1.5 whitespace-nowrap rounded-xl border border-[var(--die)]/30 bg-[var(--card)] px-3 py-1.5 text-[11px] font-bold text-[var(--die)] shadow-md"
        >
          Audio yuklanmadi, qayta urinib ko‘ring
        </span>
      )}
    </span>
  );
}
