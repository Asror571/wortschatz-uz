"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Shell } from "@/components/learning/shell";
import type { ReviewQueueItem } from "@/app/api/admin/review-queue/route";
import {
  ArticleChip,
  Badge,
  Chip,
  Input,
  LummeoButton,
  LummeoCard,
  LummeoIcon,
  Toast,
} from "@/components/lummeo";
import { playGermanAudio } from "@/components/search/word-detail-sheet";

type FilterStatus = "all" | "draft" | "verified" | "rejected";

export function ReviewQueueClient() {
  const [items, setItems] = useState<ReviewQueueItem[]>([]);
  const [counts, setCounts] = useState({
    total: 0,
    draft: 0,
    verified: 0,
    rejected: 0,
    mismatches: 0,
  });
  const [filter, setFilter] = useState<FilterStatus>("draft");
  const [onlyMismatches, setOnlyMismatches] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState<{
    article: "der" | "die" | "das" | "";
    translation_uz: string;
    example_de: string;
    example_uz: string;
  }>({ article: "", translation_uz: "", example_de: "", example_uz: "" });
  const [toast, setToast] = useState<string | null>(null);

  const loadQueue = useCallback(async () => {
    const params = new URLSearchParams();
    if (filter !== "all") params.set("status", filter);
    if (onlyMismatches) params.set("mismatches", "1");
    const res = await fetch(`/api/admin/review-queue?${params.toString()}`);
    if (!res.ok) return;
    const data = (await res.json()) as {
      items: ReviewQueueItem[];
      counts: typeof counts;
    };
    setItems(data.items ?? []);
    if (data.counts) setCounts(data.counts);
  }, [filter, onlyMismatches]);

  useEffect(() => {
    let active = true;
    const params = new URLSearchParams();
    if (filter !== "all") params.set("status", filter);
    if (onlyMismatches) params.set("mismatches", "1");
    fetch(`/api/admin/review-queue?${params.toString()}`)
      .then((res) => (res.ok ? res.json() : null))
      .then(
        (
          data: {
            items?: ReviewQueueItem[];
            counts?: typeof counts;
          } | null,
        ) => {
          if (!active || !data) return;
          setItems(data.items ?? []);
          if (data.counts) setCounts(data.counts);
        },
      )
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [filter, onlyMismatches]);

  async function submitAction(
    id: string,
    action: "approve" | "reject" | "edit",
    overrides?: Record<string, unknown>,
  ) {
    const res = await fetch("/api/admin/review-queue", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, action, ...overrides }),
    });
    if (res.ok) {
      setEditingId(null);
      setToast(
        action === "approve"
          ? "So‘z tasdiqlandi (status: verified)"
          : action === "reject"
            ? "So‘z rad etildi"
            : "O‘zgarishlar saqlandi",
      );
      await loadQueue();
    }
  }

  return (
    <Shell>
      <div className="mx-auto max-w-4xl space-y-5 pb-28">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <Link
              href="/admin"
              className="inline-flex items-center gap-1 text-xs font-bold text-[var(--lm-ink-muted)] hover:text-[var(--lm-primary)]"
            >
              <LummeoIcon name="arrowLeft" className="size-3.5" />
              Admin panel
            </Link>
            <h1 className="mt-1 font-display text-2xl font-bold text-[var(--lm-ink)]">
              Kontent tekshiruv navbati (review_queue)
            </h1>
            <p className="text-sm text-[var(--lm-ink-secondary)]">
              Wiktionary/Tatoeba importi va o‘zbekcha draft tarjimalarni
              tasdiqlash
            </p>
          </div>
          <Badge tone="indigo">
            Jami: {counts.total} · Tasdiqlangan: {counts.verified}
          </Badge>
        </div>

        {toast && (
          <Toast tone="success" title={toast} onDismiss={() => setToast(null)} />
        )}

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              ["draft", `Tekshirilmoqda (${counts.draft})`],
              ["verified", `Tasdiqlangan (${counts.verified})`],
              ["rejected", `Rad etilgan (${counts.rejected})`],
              ["all", `Barchasi (${counts.total})`],
            ] as const
          ).map(([key, label]) => (
            <Chip
              key={key}
              selected={filter === key}
              onClick={() => setFilter(key)}
            >
              {label}
            </Chip>
          ))}
          <Chip
            selected={onlyMismatches}
            onClick={() => setOnlyMismatches((v) => !v)}
          >
            <span className="inline-flex items-center gap-1">
              <LummeoIcon name="alert" className="size-3.5 text-[var(--lm-danger)]" />
              Wiktionary nomuvofiqlik ({counts.mismatches})
            </span>
          </Chip>
        </div>

        {/* Queue List */}
        {items.length === 0 ? (
          <LummeoCard padding="lg" className="text-center">
            <p className="text-sm font-bold text-[var(--lm-ink)]">
              Bu filtrda tekshiruv yozuvlari yo‘q
            </p>
          </LummeoCard>
        ) : (
          <div className="space-y-3">
            {items.map((item) => {
              const isEditing = editingId === item.id;
              return (
                <LummeoCard key={item.id} padding="md" className="space-y-3">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        {item.article && (
                          <ArticleChip article={item.article} size="sm" />
                        )}
                        <span className="font-display text-lg font-bold text-[var(--lm-ink)]">
                          {item.lemma}
                        </span>
                        {item.plural && (
                          <span className="text-xs text-[var(--lm-ink-muted)]">
                            Pl: {item.plural}
                          </span>
                        )}
                        <Badge tone="neutral">{item.cefr}</Badge>
                        <Badge
                          tone={
                            item.status === "verified"
                              ? "success"
                              : item.status === "rejected"
                                ? "danger"
                                : "amber"
                          }
                        >
                          {item.status}
                        </Badge>
                      </div>
                      <p className="text-sm font-semibold text-[var(--lm-primary)]">
                        {item.translation_uz}
                      </p>
                      {item.example_de && (
                        <p className="text-xs text-[var(--lm-ink-secondary)]">
                          “{item.example_de}” — {item.example_uz}
                        </p>
                      )}
                      <p className="text-[11px] text-[var(--lm-ink-muted)]">
                        Manba: {item.source} · Litsenziya: {item.license}
                      </p>
                    </div>

                    <button
                      type="button"
                      aria-label="Audioni tinglash"
                      onClick={() =>
                        playGermanAudio(
                          item.article
                            ? `${item.article} ${item.lemma}`
                            : item.lemma,
                          "normal",
                        )
                      }
                      className="grid size-11 shrink-0 place-items-center rounded-xl border border-[var(--lm-border)] bg-[var(--lm-surface-muted)] text-[var(--lm-primary)] cursor-pointer"
                    >
                      <LummeoIcon name="volume" className="size-4" />
                    </button>
                  </div>

                  {item.wiktionary_mismatch_reason && (
                    <div className="flex items-center gap-2 rounded-xl border border-[var(--lm-danger)]/35 bg-[var(--lm-danger-soft)] px-3 py-2 text-xs font-bold text-[var(--lm-danger)]">
                      <LummeoIcon name="alert" className="size-4 shrink-0" />
                      <span>{item.wiktionary_mismatch_reason}</span>
                    </div>
                  )}

                  {isEditing ? (
                    <div className="space-y-3 border-t border-[var(--lm-border)] pt-3">
                      <div className="grid gap-3 sm:grid-cols-2">
                        <label className="flex flex-col gap-1 text-xs font-bold text-[var(--lm-ink-secondary)]">
                          Artikl
                          <select
                            value={editDraft.article}
                            onChange={(e) =>
                              setEditDraft((d) => ({
                                ...d,
                                article: e.target.value as
                                  | "der"
                                  | "die"
                                  | "das"
                                  | "",
                              }))
                            }
                            className="min-h-[44px] rounded-xl border border-[var(--lm-border-strong)] bg-[var(--lm-surface)] px-3 text-sm font-bold text-[var(--lm-ink)]"
                          >
                            <option value="">Artiklsiz</option>
                            <option value="der">der</option>
                            <option value="die">die</option>
                            <option value="das">das</option>
                          </select>
                        </label>
                        <Input
                          label="O‘zbekcha tarjima"
                          value={editDraft.translation_uz}
                          onChange={(e) =>
                            setEditDraft((d) => ({
                              ...d,
                              translation_uz: e.target.value,
                            }))
                          }
                        />
                      </div>
                      <Input
                        label="Misol gap (DE)"
                        value={editDraft.example_de}
                        onChange={(e) =>
                          setEditDraft((d) => ({
                            ...d,
                            example_de: e.target.value,
                          }))
                        }
                      />
                      <Input
                        label="Misol gap (UZ)"
                        value={editDraft.example_uz}
                        onChange={(e) =>
                          setEditDraft((d) => ({
                            ...d,
                            example_uz: e.target.value,
                          }))
                        }
                      />
                      <div className="flex flex-wrap gap-2">
                        <LummeoButton
                          size="sm"
                          onClick={() =>
                            void submitAction(item.id, "edit", {
                              article: editDraft.article || null,
                              translation_uz: editDraft.translation_uz,
                              example_de: editDraft.example_de,
                              example_uz: editDraft.example_uz,
                            })
                          }
                        >
                          <LummeoIcon name="check" className="size-4" />
                          Saqlash
                        </LummeoButton>
                        <LummeoButton
                          size="sm"
                          variant="ghost"
                          onClick={() => setEditingId(null)}
                        >
                          Bekor
                        </LummeoButton>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-wrap gap-2 border-t border-[var(--lm-border)] pt-3">
                      <LummeoButton
                        size="sm"
                        variant="primary"
                        onClick={() => void submitAction(item.id, "approve")}
                      >
                        <LummeoIcon name="check" className="size-4" />
                        Tasdiqlash
                      </LummeoButton>
                      <LummeoButton
                        size="sm"
                        variant="secondary"
                        onClick={() => {
                          setEditingId(item.id);
                          setEditDraft({
                            article: item.article ?? "",
                            translation_uz: item.translation_uz,
                            example_de: item.example_de ?? "",
                            example_uz: item.example_uz ?? "",
                          });
                        }}
                      >
                        <LummeoIcon name="edit" className="size-4" />
                        Tahrirlash
                      </LummeoButton>
                      <LummeoButton
                        size="sm"
                        variant="destructive"
                        onClick={() => void submitAction(item.id, "reject")}
                      >
                        <LummeoIcon name="x" className="size-4" />
                        Rad etish
                      </LummeoButton>
                    </div>
                  )}
                </LummeoCard>
              );
            })}
          </div>
        )}
      </div>
    </Shell>
  );
}
