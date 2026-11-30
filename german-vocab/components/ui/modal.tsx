"use client";
import {
  useEffect,
  useId,
  useRef,
  type ReactNode,
  type RefObject,
} from "react";
import { Button } from "./button";
import { Icon } from "@/components/design/icon";
export function Modal({
  open,
  onOpenChange,
  title,
  description,
  closeLabel,
  children,
  sheet = false,
  initialFocusRef,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  closeLabel: string;
  children: ReactNode;
  sheet?: boolean;
  initialFocusRef?: RefObject<HTMLElement | null>;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();
  const returnFocus = useRef<HTMLElement | null>(null);
  useEffect(() => {
    const dialog = ref.current;
    if (open && dialog && !dialog.open) {
      returnFocus.current =
        document.activeElement instanceof HTMLElement
          ? document.activeElement
          : null;
      dialog.showModal();
      initialFocusRef?.current?.focus();
    } else if (!open && dialog?.open) {
      dialog.close();
      if (returnFocus.current?.isConnected) returnFocus.current.focus();
    }
    return () => {
      // Strict Mode replays effects while the dialog is still mounted. Closing
      // it there emits a stale close event that can dismiss the reopened modal.
      if (dialog && !dialog.isConnected && returnFocus.current?.isConnected)
        returnFocus.current.focus();
    };
  }, [open, initialFocusRef]);
  return (
    <dialog
      ref={ref}
      className={sheet ? "ds-modal ds-sheet" : "ds-modal"}
      aria-labelledby={`${id}-title`}
      aria-describedby={description ? `${id}-description` : undefined}
      onCancel={(event) => {
        event.preventDefault();
        onOpenChange(false);
      }}
      onClose={() => {
        if (open) onOpenChange(false);
      }}
      onKeyDown={(event) => {
        if (event.key !== "Tab") return;
        const focusable = [
          ...event.currentTarget.querySelectorAll<HTMLElement>(
            "button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),a[href],[tabindex]",
          ),
        ].filter(
          (node) =>
            node.tabIndex >= 0 &&
            node.getClientRects().length > 0 &&
            !node.closest("[hidden],[inert],[aria-hidden=true]"),
        );
        const first = focusable[0],
          last = focusable[focusable.length - 1];
        if (!first) {
          event.preventDefault();
          event.currentTarget.focus();
        } else if (event.shiftKey && event.target === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && event.target === last) {
          event.preventDefault();
          first.focus();
        }
      }}
      onClick={(event) => {
        if (event.target !== event.currentTarget) return;
        const r = event.currentTarget.getBoundingClientRect();
        if (
          event.clientX < r.left ||
          event.clientX > r.right ||
          event.clientY < r.top ||
          event.clientY > r.bottom
        )
          onOpenChange(false);
      }}
    >
      <div className="ds-modal-content">
        <header className="ds-modal-header">
          <h2 id={`${id}-title`}>{title}</h2>
          <Button
            type="button"
            variant="ghost"
            aria-label={closeLabel}
            onClick={() => onOpenChange(false)}
          >
            <Icon name="close" className="size-4" />
          </Button>
        </header>
        {description ? (
          <p className="ds-help" id={`${id}-description`}>
            {description}
          </p>
        ) : null}
        {children}
      </div>
    </dialog>
  );
}
export function BottomSheet(props: Omit<Parameters<typeof Modal>[0], "sheet">) {
  return <Modal {...props} sheet />;
}
