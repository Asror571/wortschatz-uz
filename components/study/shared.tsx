"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { Icon, type IconName } from "@/components/design/icon";
import { useLearning } from "@/components/learning/provider";
import { useJourney } from "@/lib/navigation/store";
import type { Word } from "@/lib/learning/schema";
import {
  GermanWord,
  WordCard,
  AudioButton,
} from "@/components/learning/word-card";
import { WordPicture } from "@/components/learning/word-picture";
import {
  emptySelection,
  sessionHref,
  collectionHref,
} from "@/lib/navigation/core";
import { ProgressBar } from "@/components/ui/primitives";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
export function useFilterURL() {
  const path = usePathname(),
    params = useSearchParams();
  function update(values: Record<string, string | null>, push = false) {
    const q = new URLSearchParams(window.location.search);
    for (const [k, v] of Object.entries(values))
      if (v && v !== "all") q.set(k, v);
      else q.delete(k);
    const url = path + (q.size ? "?" + q : "");
    if (push) window.history.pushState(null, "", url);
    else window.history.replaceState(null, "", url);
  }
  return {
    params,
    path,
    href: path + (params.size ? "?" + params : ""),
    update,
  };
}
export function useScrollRestore(ready: boolean) {
  const path = usePathname();
  useEffect(() => {
    if (!ready) return;
    let frame = 0;
    let lastY = window.scrollY;
    const remember = () => {
      lastY = window.scrollY;
    };
    window.addEventListener("scroll", remember, { passive: true });
    try {
      const y = Number(
        sessionStorage.getItem("wortschatz.scroll:" + path) ?? 0,
      );
      frame = requestAnimationFrame(() => {
        window.scrollTo(0, y);
        lastY = window.scrollY;
      });
    } catch {}
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", remember);
      try {
        sessionStorage.setItem("wortschatz.scroll:" + path, String(lastY));
      } catch {}
    };
  }, [path, ready]);
}
export function CollectionHeader({
  title,
  parent = "/study",
  parentLabel,
  detail,
}: {
  title: string;
  parent?: string;
  parentLabel?: string;
  detail?: string;
}) {
  const t = useTranslations("Nav");
  const rootHref = parent.startsWith("/study") ? "/study" : "/";
  return (
    <>
      <nav
        aria-label={t("breadcrumb")}
        className="mb-5 hidden flex-wrap items-center gap-2 text-sm text-[var(--ds-muted)] sm:flex"
      >
        <Link
          href={rootHref}
          className="inline-flex items-center hover:text-primary transition-colors"
        >
          {t(rootHref === "/study" ? "study" : "home")}
        </Link>
        {parent !== rootHref ? (
          <>
            <Icon name="chevron" className="size-3" />
            <Link
              href={parent}
              className="inline-flex items-center hover:text-primary transition-colors"
            >
              {parentLabel ?? t("back")}
            </Link>
          </>
        ) : null}
        <Icon name="chevron" className="size-3" />
        <span
          aria-current="page"
          className="font-semibold text-[var(--ds-ink)]"
        >
          {title}
        </span>
      </nav>
      <div className="flex items-start gap-3">
        <Link
          href={parent}
          scroll={false}
          aria-label={t("backTo", { name: parentLabel ?? t("study") })}
          className="btn-press flex size-11 shrink-0 items-center justify-center rounded-full border border-border bg-[var(--ds-surface)] text-primary hover:border-primary transition-all shadow-xs"
        >
          <Icon name="chevron" className="size-5 rotate-180" />
        </Link>
        <div className="min-w-0 flex-1">
          <h1 className="break-words text-3xl font-extrabold tracking-tight sm:text-4xl">
            {title}
          </h1>
        </div>
        <Link
          href="/words"
          aria-label={t("search")}
          className="btn-press flex size-11 shrink-0 items-center justify-center rounded-full border border-border bg-[var(--ds-surface)] text-primary hover:border-primary transition-all shadow-xs"
        >
          <Icon name="search" />
        </Link>
      </div>
      {detail ? (
        <p className="mt-3 max-w-2xl text-base leading-7 text-[var(--ds-muted)] sm:ml-14">
          {detail}
        </p>
      ) : null}
    </>
  );
}
export function HubCard({
  href,
  title,
  detail,
  icon,
  seen,
  total,
  badge,
  selected = false,
}: {
  href: string;
  title: string;
  detail: string;
  icon: IconName;
  seen: number;
  total: number;
  badge?: string;
  selected?: boolean;
}) {
  return (
    <Link
      href={href}
      className={`card-3d card-3d-interactive flex flex-wrap items-center gap-4 p-5 sm:p-6 ${selected ? "border-primary ring-2 ring-primary/20" : ""}`}
    >
      <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-[var(--surface-blue)] text-primary shadow-xs">
        <Icon name={icon} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-lg font-bold tracking-tight">{title}</span>
        <span className="mt-1 block text-sm leading-6 text-[var(--ds-muted)]">
          {detail}
        </span>
        {badge ? (
          <span className="mt-2 inline-block rounded-full bg-[var(--surface-blue)] px-3 py-1 text-xs font-bold text-primary tabular-nums">
            {badge}
          </span>
        ) : null}
      </span>
      <Icon name="chevron" className="size-4 shrink-0 text-primary" />
      {total > 0 ? (
        <div className="basis-full mt-1">
          <ProgressBar value={seen} total={total} label={title} />
        </div>
      ) : null}
    </Link>
  );
}
export function useSaved() {
  const { catalog, refresh } = useLearning();
  const guest = useJourney((s) => s.stars.guest);
  const ids = catalog?.user ? catalog.saved_ids : (guest ?? []);
  async function set(idsToSave: readonly string[], saved: boolean) {
    if (!catalog?.user) {
      for (const id of idsToSave)
        useJourney.getState().star("guest", id, saved);
      return;
    }
    const r = await fetch("/api/learn/saved", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ word_ids: idsToSave, saved }),
    });
    if (!r.ok) throw new Error("save");
    await refresh();
  }
  return { ids, set };
}
export function StarButton({ word }: { word: Word }) {
  const t = useTranslations("Nav");
  const { ids, set } = useSaved();
  const [busy, setBusy] = useState(false),
    [error, setError] = useState(false);
  const on = ids.includes(word.id);
  return (
    <span className="relative shrink-0">
      <button
        disabled={busy}
        aria-label={t(on ? "unsaveWord" : "saveWord", { word: word.lemma })}
        aria-pressed={on}
        className={`btn-press flex size-11 items-center justify-center rounded-full border shadow-xs transition-colors ${on ? "border-primary bg-[var(--surface-blue)] text-primary" : "border-border bg-[var(--ds-surface)] text-[var(--ds-muted)] hover:border-primary"}`}
        onClick={async () => {
          setBusy(true);
          setError(false);
          try {
            await set([word.id], !on);
          } catch {
            setError(true);
          } finally {
            setBusy(false);
          }
        }}
      >
        <span aria-hidden="true" className="text-2xl">
          {on ? "★" : "☆"}
        </span>
      </button>
      {error ? (
        <span
          role="alert"
          className="absolute right-0 z-10 w-40 rounded-lg bg-red-50 p-2 text-xs text-red-800"
        >
          {t("saveError")}
        </span>
      ) : null}
    </span>
  );
}
export function WordRow({
  word,
  onOpen,
  state,
}: {
  word: Word;
  onOpen: () => void;
  state?: { box: number; mastered: boolean };
}) {
  const t = useTranslations("Nav");
  const mastery = !state
    ? "new"
    : state.mastered
      ? "mastered"
      : state.box >= 4
        ? "strong"
        : state.box >= 2
          ? "familiar"
          : "learning";
  return (
    <div className="flex min-w-0 items-center justify-between gap-3 rounded-2xl border border-[var(--line)] bg-[var(--card)] p-3.5 sm:p-4 transition hover:border-[var(--line-strong)]">
      <button
        onClick={onOpen}
        className="flex min-w-0 flex-1 items-center gap-3.5 text-left"
      >
        <WordPicture word={word} compact concealLabel />
        <span className="min-w-0 flex-1">
          <span className="block break-words text-base sm:text-lg font-extrabold text-[var(--text)]">
            <GermanWord word={word} />
          </span>
          {word.plural ? (
            <span className="mt-0.5 block text-xs font-medium text-[var(--muted)]">
              {word.plural_notation ? t("pluralSymbol") : t("plural")}:{" "}
              {word.plural}
            </span>
          ) : word.verb_forms ? (
            <span className="mt-0.5 block text-xs font-medium text-[var(--muted)]">
              {word.verb_forms}
            </span>
          ) : null}
          <span className="mt-1 block break-words text-sm sm:text-base font-medium text-[var(--muted)]">
            {word.translation_uz}
          </span>
          <span className="mt-2 inline-block rounded-full bg-[var(--indigo-soft)] px-2.5 py-0.5 text-[10px] font-extrabold text-[var(--indigo)]">
            {t(`mastery.${mastery}`)}
          </span>
        </span>
      </button>
      <div className="flex shrink-0 items-center gap-1.5">
        <AudioButton word={word} />
        <StarButton word={word} />
      </div>
    </div>
  );
}
export function WordDrawer({
  word,
  onClose,
}: {
  word: Word;
  onClose: () => void;
}) {
  const t = useTranslations("Nav");
  const { catalog } = useLearning();
  const { path, params } = useFilterURL();
  const q = new URLSearchParams(params.toString());
  q.delete("word");
  const from = path + (q.size ? "?" + q : "");
  const collection = catalog?.categories.find((c) =>
    word.lektion !== null
      ? c.slug === `lektion-${word.lektion}`
      : catalog.links.some(
          (l) => l.word_id === word.id && l.category_id === c.id,
        ),
  );
  const dismissed = useRef(false);
  const dismiss = useCallback(() => {
    if (dismissed.current) return;
    dismissed.current = true;
    onClose();
  }, [onClose]);
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      dialog?.close();
      document.body.style.overflow = overflow;
    };
  }, []);
  return (
    <dialog
      ref={ref}
      aria-label={`${t("wordDetail")}: ${word.lemma}`}
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          event.preventDefault();
          dismiss();
        }
      }}
      onCancel={(e) => {
        e.preventDefault();
        dismiss();
      }}
      className="fixed inset-x-0 top-auto bottom-0 m-0 max-h-[90dvh] w-full max-w-none rounded-t-3xl border border-border bg-white p-4 text-foreground shadow-xl backdrop:bg-slate-950/40 sm:inset-y-0 sm:left-auto sm:right-0 sm:max-h-dvh sm:w-[520px] sm:rounded-none sm:p-6"
    >
      <div className="mb-3 flex items-center justify-between gap-3">
        <button
          autoFocus
          onClick={dismiss}
          aria-label={t("closeWord")}
          className="flex size-11 items-center justify-center rounded-full border border-border"
        >
          <Icon name="close" />
        </button>
        <StarButton word={word} />
      </div>
      <WordCard word={word} />
      <Link
        href={sessionHref(
          { ...emptySelection, categoryIds: collection ? [collection.id] : [] },
          {
            start: "1",
            size: "5",
            back: collection ? collectionHref(collection) : from,
          },
        )}
        className="primary-link mt-4 w-full"
      >
        {t("startLearning")}
      </Link>
      <Link
        href={`/words/${word.id}?from=${encodeURIComponent(from)}`}
        className="mt-3 inline-flex min-h-11 w-full items-center justify-center text-sm font-semibold text-primary"
      >
        {t("wordDetail")}
      </Link>
    </dialog>
  );
}
export function ExitPrompt({
  href,
  pending,
  onClose,
  practiceOnly = false,
}: {
  href: string;
  pending: boolean;
  onClose: () => void;
  practiceOnly?: boolean;
}) {
  const t = useTranslations("Nav");
  const continueRef = useRef<HTMLButtonElement>(null);
  return (
    <Modal
      open
      initialFocusRef={continueRef}
      title={t("exitSession")}
      description={t(
        pending
          ? "exitPending"
          : practiceOnly
            ? "exitPractice"
            : "progressSaved",
      )}
      closeLabel={t("cancel")}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <Button ref={continueRef} onClick={onClose} className="w-full">
        {t("keepLearning")}
      </Button>
      <Button asChild variant="outline" className="w-full">
        <Link href={href}>{t("exit")}</Link>
      </Button>
    </Modal>
  );
}
