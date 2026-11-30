"use client";
import { useId, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { design, progressFraction, type Article } from "@/lib/design/tokens";

export function Card({ className, ...props }: ComponentProps<"div">) {
  return <div {...props} className={cn("ds-card", className)} />;
}
export function Input({
  label,
  hint,
  error,
  className,
  id,
  ...props
}: ComponentProps<"input"> & { label: string; hint?: string; error?: string }) {
  const generated = useId();
  const fieldId = id ?? generated;
  const description =
    [
      props["aria-describedby"],
      hint ? `${fieldId}-hint` : "",
      error ? `${fieldId}-error` : "",
    ]
      .filter(Boolean)
      .join(" ") || undefined;
  return (
    <div className={cn("ds-field", className)}>
      <label htmlFor={fieldId}>{label}</label>
      <input
        {...props}
        id={fieldId}
        className="ds-input"
        aria-invalid={error ? true : props["aria-invalid"]}
        aria-describedby={description}
      />
      {hint ? (
        <p id={`${fieldId}-hint`} className="ds-help">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={`${fieldId}-error`} className="ds-error" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}
export function Badge({
  tone = "neutral",
  className,
  ...props
}: ComponentProps<"span"> & {
  tone?: "neutral" | "success" | "danger" | "accent";
}) {
  return (
    <span {...props} data-tone={tone} className={cn("ds-badge", className)} />
  );
}
export function ArticleBadge({ article }: { article: Article }) {
  return (
    <span className="ds-article" data-article={article}>
      <span aria-hidden="true">{design.articles[article]}</span>
      {article}
    </span>
  );
}
export function Avatar({
  label,
  initials,
}: {
  label: string;
  initials: string;
}) {
  return (
    <span role="img" aria-label={label} className="ds-avatar">
      {initials.slice(0, 2)}
    </span>
  );
}
export function ProgressBar({
  value,
  total,
  label,
}: {
  value: number;
  total: number;
  label: string;
}) {
  const percent = Math.round(progressFraction(value, total) * 100);
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={percent}
      className="ds-progress"
    >
      <span style={{ width: `${percent}%` }} />
    </div>
  );
}
export function ProgressRing({
  value,
  total,
  label,
}: {
  value: number;
  total: number;
  label: string;
}) {
  const percent = Math.round(progressFraction(value, total) * 100);
  return (
    <div
      className="ds-ring"
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={percent}
    >
      <svg viewBox="0 0 80 80" aria-hidden="true">
        <circle className="ds-ring-track" cx="40" cy="40" r="33" />
        <circle
          className="ds-ring-value"
          cx="40"
          cy="40"
          r="33"
          pathLength="100"
          strokeDasharray="100"
          strokeDashoffset={100 - percent}
        />
      </svg>
      <span aria-hidden="true">{percent}%</span>
    </div>
  );
}
export function Skeleton({ className }: { className?: string }) {
  return <div className={cn("ds-skeleton", className)} aria-hidden="true" />;
}
export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="ds-empty">
      <h3>{title}</h3>
      <p>{description}</p>
      {action}
    </div>
  );
}
export function ListItem({
  title,
  description,
  leading,
  trailing,
  onClick,
  disabled,
}: {
  title: string;
  description?: string;
  leading?: ReactNode;
  trailing?: ReactNode;
  onClick?: () => void;
  disabled?: boolean;
}) {
  const content = (
    <>
      {leading ? <span aria-hidden="true">{leading}</span> : null}
      <span className="ds-list-copy">
        <span className="ds-list-title">{title}</span>
        {description ? <span className="ds-help">{description}</span> : null}
      </span>
      {trailing ? <span aria-hidden="true">{trailing}</span> : null}
    </>
  );
  return onClick ? (
    <button
      type="button"
      className="ds-list-item"
      onClick={onClick}
      disabled={disabled}
    >
      {content}
    </button>
  ) : (
    <div className="ds-list-item">{content}</div>
  );
}
export function Toast({
  message,
  onDismiss,
  closeLabel,
}: {
  message: string | null;
  onDismiss?: () => void;
  closeLabel?: string;
}) {
  return (
    <div role="status" aria-live="polite" aria-atomic="true">
      {message ? (
        <div className="ds-toast">
          <span>{message}</span>
          {onDismiss && closeLabel ? (
            <button
              type="button"
              className="ds-icon-button"
              onClick={onDismiss}
              aria-label={closeLabel}
            >
              ×
            </button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
