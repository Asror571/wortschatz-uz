"use client";

import React, { useMemo } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";

const ALL_GERMAN_KEYS = ["ä", "ö", "ü", "\u00DF", "Ä", "Ö", "Ü"] as const;
const DISTRACTOR_POOL = ["ä", "ö", "ü", "\u00DF"] as const;
const SPECIAL_GERMAN_RE = /[äöüßÄÖÜ]/g;

/**
 * Extracts unique German special characters ([äöüßÄÖÜ]) from the expected answer.
 * Optionally mixes 1–2 deterministic distractors when `includeDistractors` is true.
 */
export function extractSpecialGermanChars(
  expectedAnswer: string,
  options?: { includeDistractors?: boolean },
): string[] {
  const matches = expectedAnswer.match(SPECIAL_GERMAN_RE) ?? [];
  const unique = Array.from(new Set(matches));
  if (unique.length === 0) return [];

  if (options?.includeDistractors) {
    const extras = DISTRACTOR_POOL.filter(
      (c) => !unique.includes(c) && !unique.includes(c.toUpperCase()),
    ).slice(0, unique.length === 1 ? 2 : 1);
    const combined = [...unique, ...extras];
    // Deterministic stable shuffle based on expectedAnswer length/charCode
    const seed = expectedAnswer.split("").reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
    combined.sort((a, b) => ((a.charCodeAt(0) + seed) % 7) - ((b.charCodeAt(0) + seed) % 7));
    return combined;
  }

  return unique;
}

export function GermanKeyboardBar({
  onInsert,
  expectedAnswer,
  includeDistractors = false,
  className,
}: {
  onInsert: (char: string) => void;
  /** When provided, only special German letters present in expectedAnswer are shown (hidden if none). */
  expectedAnswer?: string;
  /** Optional: mix 1–2 distractor letters with required letters (default: false). */
  includeDistractors?: boolean;
  className?: string;
}) {
  const prefersReduced = useReducedMotion();

  const keys = useMemo<string[]>(() => {
    if (typeof expectedAnswer === "string") {
      return extractSpecialGermanChars(expectedAnswer, { includeDistractors });
    }
    return [...ALL_GERMAN_KEYS];
  }, [expectedAnswer, includeDistractors]);

  return (
    <AnimatePresence initial={false}>
      {keys.length > 0 && (
        <motion.div
          key={keys.join("")}
          initial={prefersReduced ? false : { opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={prefersReduced ? undefined : { opacity: 0, y: -4 }}
          transition={{ duration: 0.16 }}
          role="toolbar"
          aria-label="Nemis harflari klaviaturasi"
          className={cn(
            "flex items-center gap-2 overflow-x-auto py-1 touch-manipulation",
            className,
          )}
        >
          <span className="shrink-0 rounded-lg bg-[var(--lm-primary-soft)] px-2 py-1 text-[11px] font-extrabold uppercase tracking-wider text-[var(--lm-primary)] select-none">
            DE
          </span>
          {keys.map((char) => (
            <button
              key={char}
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => onInsert(char)}
              aria-label={`${char} harfini kiritish`}
              style={{
                fontFamily:
                  '-apple-system, BlinkMacSystemFont, "Segoe UI", "Inter", "Helvetica Neue", Arial, sans-serif',
              }}
              className="grid h-11 min-h-[44px] min-w-[44px] shrink-0 place-items-center rounded-[12px] border border-[var(--lm-border-strong)] border-b-2 bg-[var(--lm-surface)] text-base font-semibold text-[var(--lm-ink)] hover:border-[var(--lm-primary)] hover:bg-[var(--lm-primary-soft)] hover:text-[var(--lm-primary)] active:translate-y-[1px] cursor-pointer touch-manipulation select-none"
            >
              {char}
            </button>
          ))}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
