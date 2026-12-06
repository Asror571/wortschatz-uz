"use client";

import React, { useRef, useState } from "react";
import { LummeoIcon } from "@/components/lummeo";
import { cn } from "@/lib/utils";

interface SpeechRecognitionEventLike {
  results: {
    [index: number]: {
      [index: number]: {
        transcript: string;
      };
    };
  };
}

interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  onresult: ((e: SpeechRecognitionEventLike) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
}

type SpeechCtor = new () => SpeechRecognitionLike;

function getSpeechCtor(): SpeechCtor | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as {
    SpeechRecognition?: SpeechCtor;
    webkitSpeechRecognition?: SpeechCtor;
  };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

export function VoiceInputButton({
  locale = "de-DE",
  onTranscript,
  onUnsupported,
  className,
}: {
  locale?: "de-DE" | "uz-UZ";
  onTranscript: (text: string) => void;
  onUnsupported?: (message: string) => void;
  className?: string;
}) {
  const [listening, setListening] = useState(false);
  const recRef = useRef<SpeechRecognitionLike | null>(null);

  function toggle() {
    if (listening && recRef.current) {
      recRef.current.stop();
      setListening(false);
      return;
    }

    const Ctor = getSpeechCtor();
    if (!Ctor) {
      onUnsupported?.(
        "Brauzeringizda ovozli qidiruv qo‘llab-quvvatlanmaydi. Chrome yoki Safari orqali sinab ko‘ring.",
      );
      return;
    }

    const rec = new Ctor();
    rec.lang = locale;
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    rec.onresult = (event) => {
      const text = event.results?.[0]?.[0]?.transcript?.trim();
      if (text) onTranscript(text);
    };
    rec.onerror = () => {
      setListening(false);
      onUnsupported?.("Mikrofonga ruxsat berilmagan yoki ovoz aniqlanmadi.");
    };
    rec.onend = () => {
      setListening(false);
    };
    recRef.current = rec;
    setListening(true);
    try {
      rec.start();
    } catch {
      setListening(false);
    }
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={
        listening
          ? "Ovozli yozishni to‘xtatish"
          : `Ovozli qidiruv (${locale === "de-DE" ? "Nemischa" : "O‘zbekcha"})`
      }
      aria-pressed={listening}
      className={cn(
        "grid size-11 min-h-[44px] min-w-[44px] shrink-0 place-items-center rounded-[14px] border transition-all cursor-pointer",
        listening
          ? "border-[var(--lm-danger)] bg-[var(--lm-danger-soft)] text-[var(--lm-danger)] animate-pulse"
          : "border-[var(--lm-border-strong)] bg-[var(--lm-surface)] text-[var(--lm-primary)] hover:bg-[var(--lm-primary-soft)]",
        className,
      )}
    >
      <LummeoIcon name="mic" className="size-5" />
    </button>
  );
}
