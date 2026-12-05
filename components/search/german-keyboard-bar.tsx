"use client";

import React from "react";
import { cn } from "@/lib/utils";

const GERMAN_KEYS = ["ä", "ö", "ü", "ß", "Ä", "Ö", "Ü"] as const;

export function GermanKeyboardBar({
  onInsert,
  className,
}: {
  onInsert: (char: string) => void;
  className?: string;
}) {
  return (
    <div
      role="toolbar"
      aria-label="Nemis harflari klaviaturasi"
      className={cn(
        "flex items-center gap-1.5 overflow-x-auto py-1",
        className,
      )}
    >
      <span className="shrink-0 pr-1 text-[11px] font-bold uppercase tracking-wider text-[var(--lm-ink-muted)]">
        DE:
      </span>
      {GERMAN_KEYS.map((char) => (
        <button
          key={char}
          type="button"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => onInsert(char)}
          aria-label={`${char} harfini kiritish`}
          className="grid h-11 min-w-[44px] shrink-0 place-items-center rounded-[12px] border border-[var(--lm-border-strong)] border-b-2 bg-[var(--lm-surface)] font-display text-base font-bold text-[var(--lm-ink)] hover:bg-[var(--lm-primary-soft)] hover:text-[var(--lm-primary)] active:translate-y-[1px] cursor-pointer"
        >
          {char}
        </button>
      ))}
    </div>
  );
}
