"use client";

import React from "react";
import { cn } from "@/lib/utils";
import { getArticleMeta, type GermanArticle } from "@/packages/ui-tokens";
import { LummeoIcon } from "./icons";

/* -------------------------------------------------------------------------- */
/* Button (Primary 3D / Secondary / Amber / Ghost / Destructive)              */
/* -------------------------------------------------------------------------- */

export type LummeoButtonVariant =
  "primary" | "secondary" | "amber" | "ghost" | "destructive";

export type LummeoButtonSize = "sm" | "md" | "lg";

export interface LummeoButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: LummeoButtonVariant;
  size?: LummeoButtonSize;
  loading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  fullWidth?: boolean;
}

const BUTTON_VARIANTS: Record<LummeoButtonVariant, string> = {
  primary:
    "bg-[var(--lm-primary)] text-[var(--lm-on-primary)] shadow-[var(--lm-glow-primary)] hover:bg-[var(--lm-primary-hover)] hover:brightness-105 active:scale-[0.97] active:brightness-95",
  secondary:
    "bg-[var(--lm-surface)] text-[var(--lm-ink)] border border-[var(--lm-border-strong)] shadow-[var(--lm-shadow-card)] hover:border-[var(--lm-primary)] active:scale-[0.97]",
  amber:
    "bg-[var(--lm-amber)] text-[var(--lm-on-amber)] shadow-[var(--lm-glow-amber)] hover:brightness-105 active:scale-[0.97] active:brightness-95",
  ghost:
    "bg-transparent text-[var(--lm-ink)] hover:bg-[var(--lm-surface-muted)] active:scale-[0.98]",
  destructive:
    "bg-[var(--lm-danger)] text-white shadow-[var(--lm-shadow-card)] hover:brightness-105 active:scale-[0.97] active:brightness-95",
};

const BUTTON_SIZES: Record<LummeoButtonSize, string> = {
  sm: "min-h-[44px] px-3.5 text-sm rounded-[14px]",
  md: "min-h-[48px] px-5 text-[15px] rounded-[18px]",
  lg: "min-h-[54px] px-6 text-base rounded-[20px]",
};

export const LummeoButton = React.forwardRef<
  HTMLButtonElement,
  LummeoButtonProps
>(function LummeoButton(
  {
    variant = "primary",
    size = "md",
    loading = false,
    leftIcon,
    rightIcon,
    fullWidth = false,
    disabled,
    className,
    children,
    type = "button",
    ...props
  },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={cn(
        "inline-flex items-center justify-center gap-2 font-bold select-none transition-all duration-100 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed disabled:active:translate-y-0",
        BUTTON_VARIANTS[variant],
        BUTTON_SIZES[size],
        fullWidth && "w-full",
        className,
      )}
      {...props}
    >
      {loading ? (
        <span
          aria-hidden="true"
          className="inline-block size-4 animate-spin rounded-full border-2 border-current border-t-transparent"
        />
      ) : (
        leftIcon
      )}
      <span className="inline-flex items-center justify-center gap-2">
        {children}
      </span>
      {!loading && rightIcon}
    </button>
  );
});

/* -------------------------------------------------------------------------- */
/* Card                                                                       */
/* -------------------------------------------------------------------------- */

export interface LummeoCardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "default" | "elevated" | "interactive" | "tinted";
  padding?: "none" | "sm" | "md" | "lg";
}

const CARD_VARIANTS = {
  default:
    "bg-[var(--lm-surface)] border border-[var(--lm-border)] shadow-[var(--lm-shadow-card)]",
  elevated:
    "bg-[var(--lm-surface-elevated)] border border-[var(--lm-border)] shadow-[var(--lm-shadow-floating)]",
  interactive:
    "bg-[var(--lm-surface)] border border-[var(--lm-border)] shadow-[var(--lm-shadow-card)] transition-all duration-150 hover:-translate-y-1 hover:border-[var(--lm-primary)]/40 hover:shadow-[var(--lm-glow-primary)] active:translate-y-0 active:scale-[0.99] cursor-pointer",
  tinted: "bg-[var(--lm-primary-soft)] border border-[var(--lm-border)]",
};

const CARD_PADDING = {
  none: "",
  sm: "p-3.5",
  md: "p-5",
  lg: "p-6",
};

export function LummeoCard({
  variant = "default",
  padding = "md",
  className,
  children,
  ...props
}: LummeoCardProps) {
  return (
    <div
      className={cn(
        "rounded-[var(--lm-radius-xl)] text-[var(--lm-ink)]",
        CARD_VARIANTS[variant],
        CARD_PADDING[padding],
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Chip & Badge                                                               */
/* -------------------------------------------------------------------------- */

export interface ChipProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  selected?: boolean;
  icon?: React.ReactNode;
}

export function Chip({
  selected = false,
  icon,
  className,
  children,
  type = "button",
  ...props
}: ChipProps) {
  return (
    <button
      type={type}
      aria-pressed={selected}
      className={cn(
        "inline-flex min-h-[44px] items-center gap-2 rounded-full px-4 text-sm font-semibold transition-all duration-100 cursor-pointer border",
        selected
          ? "bg-[var(--lm-primary)] text-[var(--lm-on-primary)] border-[var(--lm-primary)] shadow-sm"
          : "bg-[var(--lm-surface)] text-[var(--lm-ink-secondary)] border-[var(--lm-border)] hover:bg-[var(--lm-surface-muted)]",
        className,
      )}
      {...props}
    >
      {icon}
      <span className="inline-flex items-center justify-center gap-2">
        {children}
      </span>
    </button>
  );
}

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  tone?: "indigo" | "amber" | "success" | "danger" | "neutral";
}

const BADGE_TONES = {
  indigo: "bg-[var(--lm-primary-soft)] text-[var(--lm-primary)]",
  amber:
    "bg-[var(--lm-amber-soft)] text-[var(--lm-amber-edge)] dark:text-[var(--lm-amber)]",
  success: "bg-[var(--lm-success-soft)] text-[var(--lm-success)]",
  danger: "bg-[var(--lm-danger-soft)] text-[var(--lm-danger)]",
  neutral: "bg-[var(--lm-surface-muted)] text-[var(--lm-ink-secondary)]",
};

export function Badge({
  tone = "indigo",
  className,
  children,
  ...props
}: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold tracking-wide",
        BADGE_TONES[tone],
        className,
      )}
      {...props}
    >
      {children}
    </span>
  );
}

/* -------------------------------------------------------------------------- */
/* ArticleChip (der ■ / die ▲ / das ● — dual-coded color + shape + SR label)  */
/* -------------------------------------------------------------------------- */

export interface ArticleChipProps {
  article: GermanArticle;
  size?: "sm" | "md" | "lg";
  className?: string;
}

const ARTICLE_STYLES: Record<GermanArticle, string> = {
  der: "bg-[var(--lm-der-bg)] text-[var(--lm-der-text)] border-[var(--lm-der)]/30",
  die: "bg-[var(--lm-die-bg)] text-[var(--lm-die-text)] border-[var(--lm-die)]/30",
  das: "bg-[var(--lm-das-bg)] text-[var(--lm-das-text)] border-[var(--lm-das)]/30",
};

const ARTICLE_SIZES = {
  sm: "px-2 py-0.5 text-xs gap-1",
  md: "px-2.5 py-1 text-xs gap-1.5",
  lg: "px-3.5 py-1.5 text-sm gap-2",
};

function ArticleShapeIcon({ article }: { article: GermanArticle }) {
  if (article === "der") {
    return (
      <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true">
        <rect x="1" y="1" width="8" height="8" rx="1.5" fill="currentColor" />
      </svg>
    );
  }
  if (article === "die") {
    return (
      <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true">
        <polygon points="5,1 9.5,9 0.5,9" fill="currentColor" />
      </svg>
    );
  }
  return (
    <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true">
      <circle cx="5" cy="5" r="4" fill="currentColor" />
    </svg>
  );
}

export function ArticleChip({
  article,
  size = "md",
  className,
}: ArticleChipProps) {
  const meta = getArticleMeta(article);
  return (
    <span
      aria-label={meta.srLabel}
      title={meta.srLabel}
      className={cn(
        "inline-flex items-center rounded-full border font-bold tracking-wide",
        ARTICLE_STYLES[article],
        ARTICLE_SIZES[size],
        className,
      )}
    >
      <ArticleShapeIcon article={article} />
      <span>{meta.label}</span>
    </span>
  );
}

/* -------------------------------------------------------------------------- */
/* StreakChip & XpChip                                                        */
/* -------------------------------------------------------------------------- */

export function StreakChip({
  days,
  className,
}: {
  days: number;
  className?: string;
}) {
  return (
    <span
      aria-label={`${days} kunlik seriya`}
      className={cn(
        "inline-flex min-h-[36px] items-center gap-1.5 rounded-full bg-[var(--lm-amber-soft)] px-3 py-1 text-sm font-bold text-[var(--lm-amber-edge)] border border-[var(--lm-amber)]/30",
        className,
      )}
    >
      <LummeoIcon name="flame" className="size-4 text-[var(--lm-amber)]" />
      <span className="font-mono">{days}</span>
    </span>
  );
}

export function XpChip({ xp, className }: { xp: number; className?: string }) {
  return (
    <span
      aria-label={`${xp} tajriba balli`}
      className={cn(
        "inline-flex min-h-[36px] items-center gap-1.5 rounded-full bg-[var(--lm-primary-soft)] px-3 py-1 text-sm font-bold text-[var(--lm-primary)] border border-[var(--lm-primary)]/20",
        className,
      )}
    >
      <LummeoIcon name="bolt" className="size-4 text-[var(--lm-primary)]" />
      <span className="font-mono">{xp.toLocaleString("en-US")} XP</span>
    </span>
  );
}
