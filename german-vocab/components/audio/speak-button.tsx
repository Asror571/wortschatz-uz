"use client";

import { useState } from "react";
import { Icon } from "@/components/design/icon";
import { speakGerman } from "@/lib/audio/speak";

export function SpeakButton({
  text,
  label = "Talaffuzni tinglash",
  className = "",
  slow = false,
}: {
  text: string;
  label?: string;
  className?: string;
  slow?: boolean;
}) {
  const [playing, setPlaying] = useState(false);

  if (!text.trim()) return null;

  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={(e) => {
        e.stopPropagation();
        speakGerman(text, {
          slow,
          onStart: () => setPlaying(true),
          onEnd: () => setPlaying(false),
          onError: () => setPlaying(false),
        });
      }}
      className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl transition ${
        playing
          ? "bg-[#4338CA] text-white"
          : "bg-[var(--soft)] text-[var(--indigo)] hover:bg-[var(--indigo-soft)]"
      } ${className}`}
    >
      <Icon name="sound" className="size-5" />
    </button>
  );
}
