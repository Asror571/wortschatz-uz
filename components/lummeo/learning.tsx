"use client";

import React from "react";
import { cn } from "@/lib/utils";
import type { GermanArticle } from "@/packages/ui-tokens";
import { ArticleChip, Badge, StreakChip, XpChip } from "./primitives";
import { LummeoIcon } from "./icons";

/* -------------------------------------------------------------------------- */
/* ProgressBar (continuous + segmented)                                       */
/* -------------------------------------------------------------------------- */

export interface ProgressBarProps {
  value: number; // 0..100
  variant?: "continuous" | "segmented";
  segments?: number;
  label?: string;
  tone?: "primary" | "success" | "amber";
  className?: string;
}

const PROGRESS_FILL = {
  primary: "bg-[var(--lm-primary)]",
  success: "bg-[var(--lm-success)]",
  amber: "bg-[var(--lm-amber)]",
};

export function ProgressBar({
  value,
  variant = "continuous",
  segments = 6,
  label = "Jarayon",
  tone = "primary",
  className,
}: ProgressBarProps) {
  const clamped = Math.max(0, Math.min(100, value));

  if (variant === "segmented") {
    const filledCount = Math.round((clamped / 100) * segments);
    return (
      <div
        role="progressbar"
        aria-label={label}
        aria-valuenow={Math.round(clamped)}
        aria-valuemin={0}
        aria-valuemax={100}
        className={cn("flex w-full gap-1.5", className)}
      >
        {Array.from({ length: segments }).map((_, idx) => (
          <div
            key={idx}
            className={cn(
              "h-2.5 flex-1 rounded-full transition-colors duration-200",
              idx < filledCount
                ? PROGRESS_FILL[tone]
                : "bg-[var(--lm-border)]",
            )}
          />
        ))}
      </div>
    );
  }

  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuenow={Math.round(clamped)}
      aria-valuemin={0}
      aria-valuemax={100}
      className={cn(
        "h-3 w-full overflow-hidden rounded-full bg-[var(--lm-border)]",
        className,
      )}
    >
      <div
        className={cn(
          "h-full rounded-full transition-all duration-300",
          PROGRESS_FILL[tone],
        )}
        style={{ width: `${clamped}%` }}
      />
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* AnswerOption (default / selected / correct / wrong / disabled)             */
/* -------------------------------------------------------------------------- */

export type AnswerOptionState =
  | "default"
  | "selected"
  | "correct"
  | "wrong"
  | "disabled";

export interface AnswerOptionProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  state?: AnswerOptionState;
  indexLabel?: string;
  title: string;
  subtitle?: string;
}

const ANSWER_STYLES: Record<AnswerOptionState, string> = {
  default:
    "bg-[var(--lm-surface)] border-[var(--lm-border-strong)] border-b-4 text-[var(--lm-ink)] hover:bg-[var(--lm-surface-muted)] active:translate-y-[2px] active:border-b-2",
  selected:
    "bg-[var(--lm-primary-soft)] border-[var(--lm-primary)] border-b-4 text-[var(--lm-primary)]",
  correct:
    "bg-[var(--lm-success-soft)] border-[var(--lm-success)] border-b-4 text-[var(--lm-success)]",
  wrong:
    "bg-[var(--lm-danger-soft)] border-[var(--lm-danger)] border-b-4 text-[var(--lm-danger)]",
  disabled:
    "bg-[var(--lm-surface-muted)] border-[var(--lm-border)] text-[var(--lm-ink-muted)] opacity-60 cursor-not-allowed",
};

export function AnswerOption({
  state = "default",
  indexLabel,
  title,
  subtitle,
  disabled,
  className,
  ...props
}: AnswerOptionProps) {
  return (
    <button
      type="button"
      disabled={disabled || state === "disabled"}
      aria-pressed={state === "selected"}
      className={cn(
        "flex min-h-[56px] w-full items-center gap-3 rounded-[16px] border px-4 py-3 text-left transition-all duration-100 cursor-pointer",
        ANSWER_STYLES[state],
        className,
      )}
      {...props}
    >
      {indexLabel ? (
        <span className="grid size-8 shrink-0 place-items-center rounded-xl border border-current/25 bg-[var(--lm-surface)]/80 font-mono text-xs font-bold">
          {indexLabel}
        </span>
      ) : null}
      <span className="flex flex-1 flex-col">
        <span className="text-[15px] font-bold leading-snug">{title}</span>
        {subtitle ? (
          <span className="text-xs font-medium opacity-80">{subtitle}</span>
        ) : null}
      </span>
      {state === "correct" ? (
        <span aria-hidden="true" className="text-base font-bold">✓</span>
      ) : state === "wrong" ? (
        <span aria-hidden="true" className="text-base font-bold">✕</span>
      ) : null}
    </button>
  );
}

/* -------------------------------------------------------------------------- */
/* WordCard                                                                   */
/* -------------------------------------------------------------------------- */

export interface WordCardProps {
  lemma: string;
  translationUz: string;
  article?: GermanArticle | null;
  ipa?: string | null;
  level?: string;
  pos?: string;
  exampleDe?: string;
  saved?: boolean;
  onSpeak?: () => void;
  onToggleSave?: () => void;
  onClick?: () => void;
  className?: string;
}

export function WordCard({
  lemma,
  translationUz,
  article,
  ipa,
  level,
  pos,
  exampleDe,
  saved = false,
  onSpeak,
  onToggleSave,
  onClick,
  className,
}: WordCardProps) {
  return (
    <div
      onClick={onClick}
      className={cn(
        "flex flex-col gap-3 rounded-[20px] border border-[var(--lm-border)] bg-[var(--lm-surface)] p-4 shadow-[var(--lm-shadow-card)] transition-all duration-150",
        onClick && "cursor-pointer hover:-translate-y-0.5 hover:border-[var(--lm-primary)]/40",
        className,
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex flex-col gap-1">
          <div className="flex flex-wrap items-center gap-2">
            {article ? <ArticleChip article={article} size="sm" /> : null}
            <h3 className="font-display text-lg font-bold tracking-tight text-[var(--lm-ink)]">
              {lemma}
            </h3>
            {level ? <Badge tone="neutral">{level}</Badge> : null}
            {pos ? <Badge tone="indigo">{pos}</Badge> : null}
          </div>
          {ipa ? (
            <span className="font-mono text-xs text-[var(--lm-ink-muted)]">
              {ipa}
            </span>
          ) : null}
        </div>

        <div className="flex items-center gap-1">
          {onSpeak ? (
            <button
              type="button"
              aria-label={`${lemma} talaffuzini eshitish`}
              onClick={(e) => {
                e.stopPropagation();
                onSpeak();
              }}
              className="grid size-10 min-h-[44px] min-w-[44px] place-items-center rounded-xl border border-[var(--lm-border)] bg-[var(--lm-surface-muted)] text-[var(--lm-primary)] hover:bg-[var(--lm-primary-soft)] cursor-pointer"
            >
              <LummeoIcon name="volume" className="size-4" />
            </button>
          ) : null}
          {onToggleSave ? (
            <button
              type="button"
              aria-label={saved ? "Saqlanganlardan olib tashlash" : "So‘zni saqlash"}
              aria-pressed={saved}
              onClick={(e) => {
                e.stopPropagation();
                onToggleSave();
              }}
              className={cn(
                "grid size-10 min-h-[44px] min-w-[44px] place-items-center rounded-xl border transition-colors cursor-pointer",
                saved
                  ? "border-[var(--lm-amber)] bg-[var(--lm-amber-soft)] text-[#B45309]"
                  : "border-[var(--lm-border)] bg-[var(--lm-surface-muted)] text-[var(--lm-ink-muted)] hover:text-[var(--lm-ink)]",
              )}
            >
              <LummeoIcon name={saved ? "starFilled" : "star"} className="size-4" />
            </button>
          ) : null}
        </div>
      </div>

      <p className="text-[15px] font-semibold text-[var(--lm-ink-secondary)]">
        {translationUz}
      </p>

      {exampleDe ? (
        <p className="rounded-xl bg-[var(--lm-surface-muted)] px-3 py-2 text-xs italic text-[var(--lm-ink-secondary)]">
          “{exampleDe}”
        </p>
      ) : null}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* HexNode (Roadmap lesson node)                                              */
/* -------------------------------------------------------------------------- */

export type HexNodeStatus = "completed" | "active" | "locked" | "milestone";

export interface HexNodeProps {
  title: string;
  subtitle?: string;
  status?: HexNodeStatus;
  progress?: number;
  icon?: React.ReactNode;
  onClick?: () => void;
  className?: string;
}

const HEX_COLORS: Record<HexNodeStatus, { bg: string; edge: string; text: string }> = {
  completed: { bg: "#22A06B", edge: "#15803D", text: "#FFFFFF" },
  active: { bg: "#4F46E5", edge: "#3730A3", text: "#FFFFFF" },
  milestone: { bg: "#F59E0B", edge: "#B45309", text: "#100F26" },
  locked: { bg: "#E3E0F4", edge: "#CFCBE8", text: "#6C6890" },
};

export function HexNode({
  title,
  subtitle,
  status = "active",
  progress,
  icon,
  onClick,
  className,
}: HexNodeProps) {
  const palette = HEX_COLORS[status];
  const disabled = status === "locked";

  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      aria-label={`${title}${status === "locked" ? " — Oldingi darsni tugating" : ""}`}
      className={cn(
        "group flex flex-col items-center gap-2 focus:outline-none",
        disabled ? "cursor-not-allowed opacity-75" : "cursor-pointer",
        className,
      )}
    >
      <div className="relative grid size-[78px] place-items-center transition-transform duration-100 group-hover:scale-105 group-active:scale-95">
        <svg width="78" height="78" viewBox="0 0 80 80" aria-hidden="true">
          <polygon
            points="40,6 71,23 71,59 40,76 9,59 9,23"
            fill={palette.edge}
          />
          <polygon
            points="40,2 71,19 71,54 40,71 9,54 9,19"
            fill={palette.bg}
          />
        </svg>
        <span
          className="absolute inset-0 z-10 flex items-center justify-center pb-1 text-lg font-bold"
          style={{ color: palette.text }}
        >
          {icon ?? (
            status === "completed" ? (
              <LummeoIcon name="check" className="size-6" />
            ) : status === "locked" ? (
              <LummeoIcon name="lock" className="size-5" />
            ) : status === "milestone" ? (
              <LummeoIcon name="trophy" className="size-5" />
            ) : (
              <LummeoIcon name="play" className="size-5" />
            )
          )}
        </span>
      </div>
      <div className="flex flex-col items-center text-center">
        <span className="text-sm font-bold text-[var(--lm-ink)]">{title}</span>
        {subtitle ? (
          <span className="text-xs text-[var(--lm-ink-muted)]">{subtitle}</span>
        ) : null}
        {typeof progress === "number" && status === "active" ? (
          <span className="mt-0.5 font-mono text-[11px] font-semibold text-[var(--lm-primary)]">
            {Math.round(progress)}%
          </span>
        ) : null}
      </div>
    </button>
  );
}

/* -------------------------------------------------------------------------- */
/* TopBar                                                                     */
/* -------------------------------------------------------------------------- */

export interface TopBarProps {
  title: string;
  subtitle?: string;
  streak?: number;
  xp?: number;
  onOpenCommandPalette?: () => void;
  rightSlot?: React.ReactNode;
  className?: string;
}

export function TopBar({
  title,
  subtitle,
  streak = 0,
  xp = 0,
  onOpenCommandPalette,
  rightSlot,
  className,
}: TopBarProps) {
  return (
    <header
      className={cn(
        "flex min-h-[64px] items-center justify-between gap-3 border-b border-[var(--lm-border)] bg-[var(--lm-glass)] px-4 py-2.5 backdrop-blur-md",
        className,
      )}
    >
      <div className="min-w-0">
        <h1 className="truncate font-display text-lg font-bold tracking-tight text-[var(--lm-ink)]">
          {title}
        </h1>
        {subtitle ? (
          <p className="truncate text-xs font-medium text-[var(--lm-ink-muted)]">
            {subtitle}
          </p>
        ) : null}
      </div>

      <div className="flex shrink-0 items-center gap-2">
        {onOpenCommandPalette ? (
          <button
            type="button"
            onClick={onOpenCommandPalette}
            aria-label="Tezkor qidiruv (Ctrl+K)"
            className="hidden sm:inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-[var(--lm-border)] bg-[var(--lm-surface)] px-3 text-xs font-semibold text-[var(--lm-ink-muted)] hover:border-[var(--lm-primary)]/40 hover:text-[var(--lm-ink)] cursor-pointer"
          >
            <span>Qidirish...</span>
            <kbd className="rounded-md bg-[var(--lm-surface-muted)] px-1.5 py-0.5 font-mono text-[11px]">
              ⌘K
            </kbd>
          </button>
        ) : null}
        <StreakChip days={streak} />
        <XpChip xp={xp} />
        {rightSlot}
      </div>
    </header>
  );
}
