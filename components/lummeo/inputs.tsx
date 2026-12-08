"use client";

import React, { useId } from "react";
import { cn } from "@/lib/utils";
import type { ThemeMode } from "@/packages/ui-tokens";
import { usePreferences } from "@/lib/preferences/store";
import { LummeoIcon } from "./icons";

/* -------------------------------------------------------------------------- */
/* Input                                                                      */
/* -------------------------------------------------------------------------- */

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  hint?: string;
  error?: string;
  leftSlot?: React.ReactNode;
  rightSlot?: React.ReactNode;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  function Input(
    { label, hint, error, leftSlot, rightSlot, className, id, ...props },
    ref,
  ) {
    const autoId = useId();
    const inputId = id ?? autoId;

    return (
      <div className="flex flex-col gap-1.5">
        {label ? (
          <label
            htmlFor={inputId}
            className="text-sm font-semibold text-[var(--lm-ink)]"
          >
            {label}
          </label>
        ) : null}
        <div
          className={cn(
            "flex min-h-[48px] items-center gap-2 rounded-[16px] border bg-[var(--lm-surface)] px-3.5 transition-all focus-within:border-[var(--lm-primary)] focus-within:ring-2 focus-within:ring-[var(--lm-primary)]/20",
            error
              ? "border-[var(--lm-danger)] focus-within:border-[var(--lm-danger)] focus-within:ring-[var(--lm-danger)]/20"
              : "border-[var(--lm-border-strong)]",
            className,
          )}
        >
          {leftSlot}
          <input
            ref={ref}
            id={inputId}
            aria-invalid={Boolean(error) || undefined}
            className="w-full min-h-[44px] bg-transparent text-[15px] text-[var(--lm-ink)] placeholder:text-[var(--lm-ink-muted)] !outline-none focus:!outline-none focus-visible:!outline-none"
            {...props}
          />
          {rightSlot}
        </div>
        {error ? (
          <p role="alert" className="text-xs font-medium text-[var(--lm-danger)]">
            {error}
          </p>
        ) : hint ? (
          <p className="text-xs text-[var(--lm-ink-muted)]">{hint}</p>
        ) : null}
      </div>
    );
  },
);

/* -------------------------------------------------------------------------- */
/* SearchField                                                                */
/* -------------------------------------------------------------------------- */

export interface SearchFieldProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "onChange"> {
  value: string;
  onChange: (value: string) => void;
  onClear?: () => void;
  shortcutHint?: string;
}

export const SearchField = React.forwardRef<HTMLInputElement, SearchFieldProps>(
  function SearchField(
    {
      value,
      onChange,
      onClear,
      shortcutHint,
      placeholder = "Nemischa yoki o‘zbekcha qidiring...",
      className,
      ...props
    },
    ref,
  ) {
    return (
      <div
        className={cn(
          "flex min-h-[48px] items-center gap-2.5 rounded-[16px] border border-[var(--lm-border-strong)] bg-[var(--lm-surface)] px-3.5 shadow-[var(--lm-shadow-card)] transition-all focus-within:border-[var(--lm-primary)] focus-within:ring-2 focus-within:ring-[var(--lm-primary)]/20",
          className,
        )}
      >
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className="shrink-0 text-[var(--lm-ink-muted)]"
        >
          <circle cx="11" cy="11" r="8" />
          <path d="m21 21-4.3-4.3" />
        </svg>
        <input
          ref={ref}
          type="search"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="w-full min-h-[44px] bg-transparent text-[15px] text-[var(--lm-ink)] placeholder:text-[var(--lm-ink-muted)] !outline-none focus:!outline-none focus-visible:!outline-none"
          {...props}
        />
        {value ? (
          <button
            type="button"
            aria-label="Qidiruvni tozalash"
            onClick={() => {
              onChange("");
              onClear?.();
            }}
            className="grid size-8 min-h-[32px] place-items-center rounded-full text-[var(--lm-ink-muted)] hover:bg-[var(--lm-surface-muted)] hover:text-[var(--lm-ink)] cursor-pointer"
          >
            <LummeoIcon name="x" className="size-4" />
          </button>
        ) : shortcutHint ? (
          <kbd className="hidden sm:inline-flex items-center rounded-lg border border-[var(--lm-border)] bg-[var(--lm-surface-muted)] px-2 py-0.5 font-mono text-[11px] font-semibold text-[var(--lm-ink-muted)]">
            {shortcutHint}
          </kbd>
        ) : null}
      </div>
    );
  },
);

/* -------------------------------------------------------------------------- */
/* Textarea with live counter                                                 */
/* -------------------------------------------------------------------------- */

export interface TextareaProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  maxChars?: number;
  error?: string;
  hint?: string;
}

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  function Textarea(
    { label, maxChars, error, hint, value, className, id, ...props },
    ref,
  ) {
    const autoId = useId();
    const textareaId = id ?? autoId;
    const count = typeof value === "string" ? value.length : 0;
    const overLimit = typeof maxChars === "number" && count > maxChars;

    return (
      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between gap-2">
          {label ? (
            <label
              htmlFor={textareaId}
              className="text-sm font-semibold text-[var(--lm-ink)]"
            >
              {label}
            </label>
          ) : (
            <span />
          )}
          {typeof maxChars === "number" ? (
            <span
              className={cn(
                "font-mono text-xs font-semibold",
                overLimit
                  ? "text-[var(--lm-danger)]"
                  : "text-[var(--lm-ink-muted)]",
              )}
            >
              {count}/{maxChars}
            </span>
          ) : null}
        </div>
        <textarea
          ref={ref}
          id={textareaId}
          value={value}
          aria-invalid={Boolean(error) || overLimit || undefined}
          className={cn(
            "min-h-[120px] w-full rounded-[16px] border bg-[var(--lm-surface)] p-3.5 text-[15px] leading-6 text-[var(--lm-ink)] placeholder:text-[var(--lm-ink-muted)] !outline-none focus:!outline-none focus-visible:!outline-none focus:border-[var(--lm-primary)] focus:ring-2 focus:ring-[var(--lm-primary)]/20",
            error || overLimit
              ? "border-[var(--lm-danger)]"
              : "border-[var(--lm-border-strong)]",
            className,
          )}
          {...props}
        />
        {error ? (
          <p role="alert" className="text-xs font-medium text-[var(--lm-danger)]">
            {error}
          </p>
        ) : hint ? (
          <p className="text-xs text-[var(--lm-ink-muted)]">{hint}</p>
        ) : null}
      </div>
    );
  },
);

/* -------------------------------------------------------------------------- */
/* SegmentedControl                                                           */
/* -------------------------------------------------------------------------- */

export interface SegmentedOption<T extends string> {
  value: T;
  label: string;
  icon?: React.ReactNode;
}

export interface SegmentedControlProps<T extends string> {
  options: SegmentedOption<T>[];
  value: T;
  onChange: (value: T) => void;
  ariaLabel?: string;
  className?: string;
}

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  ariaLabel = "Tanlov",
  className,
}: SegmentedControlProps<T>) {
  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={cn(
        "inline-flex rounded-[16px] border border-[var(--lm-border)] bg-[var(--lm-surface-muted)] p-1 gap-1",
        className,
      )}
    >
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <button
            key={opt.value}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(opt.value)}
            className={cn(
              "inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-[12px] px-3.5 text-sm font-bold transition-all duration-150 cursor-pointer",
              active
                ? "bg-[var(--lm-surface)] text-[var(--lm-primary)] shadow-sm"
                : "text-[var(--lm-ink-secondary)] hover:text-[var(--lm-ink)]",
            )}
          >
            {opt.icon}
            <span>{opt.label}</span>
          </button>
        );
      })}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* ThemeSwitcher (Light / Dark / System)                                      */
/* -------------------------------------------------------------------------- */

export function applyThemeMode(mode: ThemeMode) {
  if (typeof document === "undefined") return;
  const resolved =
    mode === "system"
      ? window.matchMedia?.("(prefers-color-scheme: dark)").matches
        ? "dark"
        : "light"
      : mode;
  document.documentElement.dataset.theme = resolved;
  document.cookie = `wortschatz_theme=${resolved}; Path=/; Max-Age=31536000; SameSite=Lax`;
  try {
    window.localStorage.setItem("lummeo_theme_mode", mode);
  } catch {
    // ignore storage quota errors
  }
  const prevGuest = usePreferences.getState().guest;
  usePreferences.getState().setGuest({
    theme: resolved,
    effects: prevGuest?.effects ?? true,
    session_length: prevGuest?.session_length ?? 10,
    daily_goal: prevGuest?.daily_goal ?? 10,
    typing_mode: prevGuest?.typing_mode ?? "lenient",
    autoplay: prevGuest?.autoplay ?? true,
    dark_mode: resolved === "dark",
  });
}

export function ThemeSwitcher({
  value,
  onChange,
  className,
}: {
  value: ThemeMode;
  onChange: (mode: ThemeMode) => void;
  className?: string;
}) {
  return (
    <SegmentedControl<ThemeMode>
      ariaLabel="Mavzu tanlash"
      value={value}
      onChange={(next) => {
        applyThemeMode(next);
        onChange(next);
      }}
      className={className}
      options={[
        { value: "light", label: "Yorug‘", icon: <LummeoIcon name="sun" className="size-4" /> },
        { value: "dark", label: "Qorong‘i", icon: <LummeoIcon name="moon" className="size-4" /> },
        { value: "system", label: "Avto", icon: <LummeoIcon name="monitor" className="size-4" /> },
      ]}
    />
  );
}
