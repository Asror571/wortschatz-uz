"use client";

import React, { useEffect, useId, useRef } from "react";
import { cn } from "@/lib/utils";
import { LumiMascot, type LumiPose } from "./lumi-mascot";
import { LummeoButton } from "./primitives";
import { LummeoIcon } from "./icons";

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

const openDialogStack: symbol[] = [];

function useDialogA11y(
  open: boolean,
  onClose: () => void,
  containerRef: React.RefObject<HTMLDivElement | null>,
  initialFocusRef?: React.RefObject<HTMLElement | null>,
) {
  const onCloseRef = React.useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!open || typeof document === "undefined") return;

    const dialogToken = Symbol("dialog");
    openDialogStack.push(dialogToken);

    const previousActive = document.activeElement as HTMLElement | null;
    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";

    const focusTimer = window.setTimeout(() => {
      const target =
        initialFocusRef?.current ??
        containerRef.current?.querySelector<HTMLElement>(FOCUSABLE_SELECTOR) ??
        containerRef.current;
      target?.focus();
    }, 10);

    const onKeyDown = (e: KeyboardEvent) => {
      const isTopmost = openDialogStack[openDialogStack.length - 1] === dialogToken;
      if (!isTopmost) return;

      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation?.();
        onCloseRef.current();
        return;
      }
      if (e.key === "Tab" && containerRef.current) {
        const focusables = Array.from(
          containerRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
        ).filter((el) => el.offsetParent !== null || el === document.activeElement);
        if (focusables.length === 0) {
          e.preventDefault();
          return;
        }
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey) {
          if (
            document.activeElement === first ||
            !containerRef.current.contains(document.activeElement)
          ) {
            e.preventDefault();
            last.focus();
          }
        } else if (
          document.activeElement === last ||
          !containerRef.current.contains(document.activeElement)
        ) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener("keydown", onKeyDown, true);
    return () => {
      const idx = openDialogStack.lastIndexOf(dialogToken);
      if (idx >= 0) openDialogStack.splice(idx, 1);
      window.clearTimeout(focusTimer);
      document.removeEventListener("keydown", onKeyDown, true);
      if (openDialogStack.length === 0) {
        document.body.style.overflow = prevBodyOverflow;
        document.documentElement.style.overflow = prevHtmlOverflow;
      }
      if (previousActive && typeof previousActive.focus === "function") {
        previousActive.focus();
      }
    };
  }, [open, containerRef, initialFocusRef]);
}

/* -------------------------------------------------------------------------- */
/* BottomSheet                                                                */
/* -------------------------------------------------------------------------- */

export interface BottomSheetProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  ariaLabel?: string;
  footer?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}

export function BottomSheet({
  open,
  onClose,
  title,
  ariaLabel,
  footer,
  children,
  className,
}: BottomSheetProps) {
  const titleId = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  useDialogA11y(open, onClose, panelRef, closeBtnRef);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby={title ? titleId : undefined}
      aria-label={!title ? ariaLabel ?? "Tafsilotlar" : undefined}
      className="fixed inset-0 z-50 flex items-end justify-center overflow-hidden bg-black/45 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        ref={panelRef}
        tabIndex={-1}
        onClick={(e) => e.stopPropagation()}
        className={cn(
          "flex w-full max-w-lg max-h-[min(88dvh,calc(100dvh-16px))] flex-col overflow-hidden rounded-t-[24px] border border-[var(--lm-border)] bg-[var(--lm-surface)] shadow-[var(--lm-shadow-overlay)] outline-none",
          className,
        )}
      >
        <div className="shrink-0 px-5 pt-4 pb-2">
          <div className="mx-auto mb-3 h-1.5 w-12 rounded-full bg-[var(--lm-border-strong)]" />
          <div className="flex items-center justify-between gap-2">
            {title ? (
              <h2
                id={titleId}
                className="font-display text-lg font-bold text-[var(--lm-ink)]"
              >
                {title}
              </h2>
            ) : (
              <span className="sr-only">{ariaLabel ?? "Tafsilotlar"}</span>
            )}
            <button
              ref={closeBtnRef}
              type="button"
              aria-label="Yopish"
              onClick={onClose}
              className="ml-auto grid size-11 min-h-[44px] min-w-[44px] shrink-0 place-items-center rounded-xl text-[var(--lm-ink-muted)] hover:bg-[var(--lm-surface-muted)] cursor-pointer"
            >
              ✕
            </button>
          </div>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-5">
          {children}
        </div>
        {footer ? (
          <div className="shrink-0 border-t border-[var(--lm-border)] bg-[var(--lm-surface)] px-5 py-3 pb-[max(14px,var(--tma-safe-bottom,env(safe-area-inset-bottom)))]">
            {footer}
          </div>
        ) : (
          <div className="h-[max(8px,var(--tma-safe-bottom,env(safe-area-inset-bottom)))] shrink-0" />
        )}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Modal                                                                      */
/* -------------------------------------------------------------------------- */

export interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children?: React.ReactNode;
  footer?: React.ReactNode;
  className?: string;
}

export function Modal({
  open,
  onClose,
  title,
  description,
  children,
  footer,
  className,
}: ModalProps) {
  const titleId = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  useDialogA11y(open, onClose, panelRef, closeBtnRef);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden bg-black/50 p-4 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        ref={panelRef}
        tabIndex={-1}
        onClick={(e) => e.stopPropagation()}
        className={cn(
          "flex w-full max-w-md max-h-[min(88dvh,calc(100dvh-24px))] flex-col overflow-hidden rounded-[24px] border border-[var(--lm-border)] bg-[var(--lm-surface)] p-5 shadow-[var(--lm-shadow-overlay)] outline-none sm:p-6",
          className,
        )}
      >
        <div className="flex shrink-0 items-start justify-between gap-3">
          <div>
            <h2
              id={titleId}
              className="font-display text-xl font-bold text-[var(--lm-ink)]"
            >
              {title}
            </h2>
            {description ? (
              <p className="mt-1 text-sm text-[var(--lm-ink-secondary)]">
                {description}
              </p>
            ) : null}
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            aria-label="Yopish"
            onClick={onClose}
            className="grid size-11 min-h-[44px] min-w-[44px] shrink-0 place-items-center rounded-xl text-[var(--lm-ink-muted)] hover:bg-[var(--lm-surface-muted)] cursor-pointer"
          >
            ✕
          </button>
        </div>
        {children ? (
          <div className="mt-4 min-h-0 flex-1 overflow-y-auto overscroll-contain">
            {children}
          </div>
        ) : null}
        {footer ? <div className="mt-4 flex shrink-0 justify-end gap-2">{footer}</div> : null}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Toast                                                                      */
/* -------------------------------------------------------------------------- */

export type ToastTone = "info" | "success" | "warning" | "error";

export interface ToastProps {
  tone?: ToastTone;
  title: string;
  description?: string;
  onDismiss?: () => void;
  className?: string;
}

const TOAST_STYLES: Record<ToastTone, string> = {
  info: "border-[var(--lm-primary)]/30 bg-[var(--lm-surface)] text-[var(--lm-ink)]",
  success: "border-[var(--lm-success)]/40 bg-[var(--lm-success-soft)] text-[var(--lm-success)]",
  warning: "border-[var(--lm-amber)]/40 bg-[var(--lm-amber-soft)] text-[#B45309] dark:text-[#FBBF24]",
  error: "border-[var(--lm-danger)]/40 bg-[var(--lm-danger-soft)] text-[var(--lm-danger)]",
};

export function Toast({
  tone = "info",
  title,
  description,
  onDismiss,
  className,
}: ToastProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        "flex items-start justify-between gap-3 rounded-[16px] border px-4 py-3 shadow-[var(--lm-shadow-floating)]",
        TOAST_STYLES[tone],
        className,
      )}
    >
      <div className="min-w-0">
        <p className="text-sm font-bold">{title}</p>
        {description ? (
          <p className="mt-0.5 text-xs opacity-90">{description}</p>
        ) : null}
      </div>
      {onDismiss ? (
        <button
          type="button"
          aria-label="Xabarni yopish"
          onClick={onDismiss}
          className="grid size-8 min-h-[32px] min-w-[32px] place-items-center rounded-lg opacity-75 hover:opacity-100 cursor-pointer"
        >
          ✕
        </button>
      ) : null}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Skeleton                                                                   */
/* -------------------------------------------------------------------------- */

export function Skeleton({
  className,
}: {
  className?: string;
}) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "animate-pulse rounded-[14px] bg-[var(--lm-skeleton)]",
        className,
      )}
    />
  );
}

/* -------------------------------------------------------------------------- */
/* EmptyState (with Lumi)                                                     */
/* -------------------------------------------------------------------------- */

export interface EmptyStateProps {
  title: string;
  description?: string;
  pose?: LumiPose;
  actionLabel?: string;
  onAction?: () => void;
  className?: string;
}

export function EmptyState({
  title,
  description,
  pose = "think",
  actionLabel,
  onAction,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-[24px] border border-dashed border-[var(--lm-border-strong)] bg-[var(--lm-surface)] px-6 py-10 text-center",
        className,
      )}
    >
      <LumiMascot pose={pose} size={96} />
      <h3 className="mt-4 font-display text-lg font-bold text-[var(--lm-ink)]">
        {title}
      </h3>
      {description ? (
        <p className="mt-1.5 max-w-sm text-sm text-[var(--lm-ink-secondary)]">
          {description}
        </p>
      ) : null}
      {actionLabel && onAction ? (
        <LummeoButton onClick={onAction} className="mt-5">
          {actionLabel}
        </LummeoButton>
      ) : null}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* ErrorState                                                                 */
/* -------------------------------------------------------------------------- */

export interface ErrorStateProps {
  title?: string;
  description?: string;
  retryLabel?: string;
  onRetry?: () => void;
  className?: string;
}

export function ErrorState({
  title = "Kutilmagan xatolik yuz berdi",
  description = "Iltimos, qayta urinib ko‘ring. Ma’lumotlaringiz xavfsiz saqlangan.",
  retryLabel = "Qayta urinish",
  onRetry,
  className,
}: ErrorStateProps) {
  return (
    <div
      role="alert"
      className={cn(
        "flex flex-col items-center justify-center rounded-[24px] border border-[var(--lm-danger)]/35 bg-[var(--lm-danger-soft)] px-6 py-8 text-center",
        className,
      )}
    >
      <LumiMascot pose="sleep" size={84} />
      <h3 className="mt-3 font-display text-lg font-bold text-[var(--lm-ink)]">
        {title}
      </h3>
      <p className="mt-1 max-w-sm text-sm text-[var(--lm-ink-secondary)]">
        {description}
      </p>
      {onRetry ? (
        <LummeoButton variant="secondary" onClick={onRetry} className="mt-4">
          {retryLabel}
        </LummeoButton>
      ) : null}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* OfflineBanner                                                              */
/* -------------------------------------------------------------------------- */

export function OfflineBanner({
  message = "Internet aloqasi yo‘q. Saqlangan so‘zlar bilan oflayn davom etishingiz mumkin.",
  onRetry,
  className,
}: {
  message?: string;
  onRetry?: () => void;
  className?: string;
}) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        "flex flex-wrap items-center justify-between gap-3 rounded-[16px] border border-[var(--lm-amber)]/40 bg-[var(--lm-amber-soft)] px-4 py-3 text-sm font-semibold text-[#92400E] dark:text-[#FCD34D]",
        className,
      )}
    >
      <span className="flex items-center gap-2">
        <LummeoIcon name="wifiOff" className="size-4 shrink-0" />
        <span>{message}</span>
      </span>
      {onRetry ? (
        <button
          type="button"
          onClick={onRetry}
          className="min-h-[36px] rounded-xl bg-white/80 px-3 text-xs font-bold text-[#92400E] hover:bg-white cursor-pointer"
        >
          Yangilash
        </button>
      ) : null}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* LockedItem (progression / upcoming only — never paywall)                   */
/* -------------------------------------------------------------------------- */

export interface LockedItemProps {
  title: string;
  reason?: string;
  badgeText?: string;
  className?: string;
}

export function LockedItem({
  title,
  reason = "Oldingi darsni tugating",
  badgeText = "Keyingi bosqich",
  className,
}: LockedItemProps) {
  return (
    <div
      aria-disabled="true"
      className={cn(
        "flex items-center justify-between gap-3 rounded-[20px] border border-[var(--lm-border)] bg-[var(--lm-surface-muted)] px-4 py-3.5 opacity-80",
        className,
      )}
    >
      <div className="flex items-center gap-3 min-w-0">
        <span
          aria-hidden="true"
          className="grid size-10 shrink-0 place-items-center rounded-xl bg-[var(--lm-border)] text-[var(--lm-ink-muted)]"
        >
          <LummeoIcon name="lock" className="size-4" />
        </span>
        <div className="min-w-0">
          <p className="truncate text-sm font-bold text-[var(--lm-ink)]">
            {title}
          </p>
          <p className="truncate text-xs text-[var(--lm-ink-muted)]">{reason}</p>
        </div>
      </div>
      <span className="shrink-0 rounded-full bg-[var(--lm-surface)] px-2.5 py-1 text-[11px] font-bold text-[var(--lm-ink-secondary)] border border-[var(--lm-border)]">
        {badgeText}
      </span>
    </div>
  );
}
