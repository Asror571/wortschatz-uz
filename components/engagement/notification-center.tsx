"use client";

import React, { useState } from "react";
import { Shell } from "@/components/learning/shell";
import { buildDueReminderPayload } from "@/packages/srs";
import { Badge, LummeoButton, LummeoCard, LummeoIcon } from "@/components/lummeo";

interface NotificationItem {
  id: string;
  titleUz: string;
  bodyUz: string;
  kind: "reminder" | "achievement" | "streak" | "system";
  timeLabel: string;
  read: boolean;
}

const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: "n1",
    titleUz: "Takrorlash vaqti!",
    bodyUz: "Bugun 6 ta nemischa so‘z sizni kutmoqda. 3 daqiqa ajrating!",
    kind: "reminder",
    timeLabel: "Bugun, 19:00",
    read: false,
  },
  {
    id: "n2",
    titleUz: "Seriyangizni saqlab qoling",
    bodyUz: "4 kunlik seriyangiz davom etmoqda. Bugungi 10 daqiqalik maqsadga yaqinsiz!",
    kind: "streak",
    timeLabel: "Kecha",
    read: false,
  },
  {
    id: "n3",
    titleUz: "Yangi yutuq: Birinchi qadam",
    bodyUz: "Ilk darsingizni yakunlab +25 XP oldingiz!",
    kind: "achievement",
    timeLabel: "2 kun oldin",
    read: true,
  },
];

export function NotificationCenter() {
  const [items, setItems] = useState<NotificationItem[]>(INITIAL_NOTIFICATIONS);
  const pushPreview = buildDueReminderPayload(6);

  return (
    <Shell>
      <div className="mx-auto max-w-3xl space-y-6 pb-12">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="inline-flex items-center gap-2.5 font-display text-2xl font-bold text-[var(--lm-ink)]">
              <span className="grid size-9 place-items-center rounded-xl bg-[var(--lm-primary-soft)] text-[var(--lm-primary)]">
                <LummeoIcon name="bell" className="size-5" />
              </span>
              Bildirishnomalar markazi
            </h1>
            <p className="mt-1 text-sm text-[var(--lm-ink-secondary)]">
              Eslatmalar, seriya ogohlantirishlari va yutuq xabarlari
            </p>
          </div>
          <LummeoButton
            size="sm"
            variant="secondary"
            onClick={() =>
              setItems((prev) => prev.map((n) => ({ ...n, read: true })))
            }
          >
            Barchasini o‘qilgan deb belgilash
          </LummeoButton>
        </div>

        {/* Live Push Notification Preview */}
        <LummeoCard padding="md" variant="tinted" className="space-y-2">
          <p className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[var(--lm-primary)]">
            <LummeoIcon name="smartphone" className="size-3.5" />
            Push bildirishnoma ko‘rinishi
          </p>
          <div className="flex items-start gap-3 rounded-[16px] border border-[var(--lm-border)] bg-[var(--lm-surface)] p-3.5 shadow-[var(--lm-shadow-card)]">
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#4F46E5] font-display text-base font-extrabold text-white">
              L
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-bold text-[var(--lm-ink)]">
                  {pushPreview.title}
                </p>
                <span className="text-[10px] text-[var(--lm-ink-muted)]">hozir</span>
              </div>
              <p className="mt-0.5 text-xs text-[var(--lm-ink-secondary)]">
                {pushPreview.body}
              </p>
            </div>
          </div>
        </LummeoCard>

        {/* Notification List */}
        <div className="space-y-2.5">
          {items.map((n) => (
            <LummeoCard
              key={n.id}
              padding="md"
              className={`flex items-start justify-between gap-3 ${
                !n.read ? "border-l-4 border-l-[#4F46E5]" : "opacity-80"
              }`}
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <p className="text-sm font-bold text-[var(--lm-ink)]">
                    {n.titleUz}
                  </p>
                  {!n.read && <Badge tone="indigo">Yangi</Badge>}
                </div>
                <p className="text-xs text-[var(--lm-ink-secondary)]">
                  {n.bodyUz}
                </p>
                <p className="text-[11px] text-[var(--lm-ink-muted)]">
                  {n.timeLabel}
                </p>
              </div>
              {!n.read && (
                <button
                  type="button"
                  onClick={() =>
                    setItems((prev) =>
                      prev.map((x) => (x.id === n.id ? { ...x, read: true } : x)),
                    )
                  }
                  className="shrink-0 text-xs font-bold text-[var(--lm-primary)] hover:underline cursor-pointer"
                >
                  O‘qildi ✓
                </button>
              )}
            </LummeoCard>
          ))}
        </div>
      </div>
    </Shell>
  );
}
