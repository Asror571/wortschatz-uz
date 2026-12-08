"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";

export type XpGainEventDetail = {
  amount: number;
  leveledUp?: boolean;
  newLevel?: number;
  capped?: boolean;
};

type FloatingXp = {
  id: number;
  amount: number;
};

const XP_EVENT_NAME = "lummeo:xp-gain";

export function emitXpGain(detail: XpGainEventDetail) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent<XpGainEventDetail>(XP_EVENT_NAME, { detail }));
}

export function XpFeedbackOverlay() {
  const [items, setItems] = useState<FloatingXp[]>([]);
  const [levelUpModal, setLevelUpModal] = useState<number | null>(null);
  const [capToast, setCapToast] = useState(false);
  const lastCelebratedLevel = useRef<number>(0);
  const nextId = useRef(1);

  useEffect(() => {
    const handler = (event: Event) => {
      const detail = (event as CustomEvent<XpGainEventDetail>).detail;
      if (!detail) return;

      if (detail.amount > 0) {
        const id = nextId.current++;
        setItems((prev) => [...prev.slice(-3), { id, amount: detail.amount }]);
        setTimeout(() => {
          setItems((prev) => prev.filter((item) => item.id !== id));
        }, 1400);
      }

      if (detail.capped) {
        setCapToast(true);
        setTimeout(() => setCapToast(false), 3500);
      }

      if (
        detail.leveledUp &&
        detail.newLevel &&
        detail.newLevel > lastCelebratedLevel.current
      ) {
        lastCelebratedLevel.current = detail.newLevel;
        setLevelUpModal(detail.newLevel);
      }
    };

    window.addEventListener(XP_EVENT_NAME, handler);
    return () => window.removeEventListener(XP_EVENT_NAME, handler);
  }, []);

  useEffect(() => {
    if (levelUpModal === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLevelUpModal(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [levelUpModal]);

  return (
    <>
      {/* Floating +XP stack (non-overlapping) */}
      <div
        aria-live="polite"
        aria-atomic="true"
        className="pointer-events-none fixed right-4 top-20 z-50 flex flex-col items-end gap-2"
      >
        {items.map((item) => (
          <div
            key={item.id}
            className="animate-bounce motion-reduce:animate-none rounded-full border border-[#B45309]/40 bg-[#F59E0B] px-4 py-1.5 text-sm font-black text-[#17153B] shadow-md"
          >
            +{item.amount} XP
            <span className="sr-only">{item.amount} XP qo‘lga kiritildi</span>
          </div>
        ))}
        {capToast && (
          <div className="rounded-2xl border border-[var(--line)] bg-[var(--card)] px-4 py-2 text-xs font-bold text-[var(--muted)] shadow-md">
            Bugungi XP chegarasiga yetdingiz
          </div>
        )}
      </div>

      {/* Single-trigger Level Up Modal */}
      {levelUpModal !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Daraja ${levelUpModal}`}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
        >
          <div className="w-full max-w-sm rounded-[24px] border border-[var(--line)] bg-[var(--card)] p-7 text-center shadow-xl">
            <div className="mx-auto grid h-20 w-20 place-items-center rounded-3xl bg-[var(--indigo-soft)] text-4xl">
              🏆
            </div>
            <p className="mt-4 text-xs font-extrabold uppercase tracking-wider text-[var(--indigo)]">
              Yangi daraja!
            </p>
            <h2 className="mt-1 text-3xl font-black text-[var(--text)]">
              Daraja {levelUpModal}
            </h2>
            <p className="mt-2 text-sm text-[var(--muted)]">
              Ajoyib natija! O‘sishda davom eting.
            </p>
            <Button
              variant="primary3d"
              className="mt-6 w-full"
              onClick={() => setLevelUpModal(null)}
            >
              Davom etish
            </Button>
          </div>
        </div>
      )}
    </>
  );
}
