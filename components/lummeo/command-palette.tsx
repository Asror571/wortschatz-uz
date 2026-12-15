"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { LummeoIcon, type LummeoIconName } from "./icons";

interface CommandItem {
  id: string;
  title: string;
  subtitle: string;
  href: string;
  keywords: string;
  icon: LummeoIconName;
}

const COMMAND_ITEMS: CommandItem[] = [
  {
    id: "home",
    title: "Asosiy",
    subtitle: "Bosh sahifa",
    href: "/",
    keywords: "asosiy home bosh sahifa",
    icon: "home",
  },
  {
    id: "search",
    title: "Qidirish",
    subtitle: "Nemischa ↔ O‘zbekcha lug‘at",
    href: "/search",
    keywords: "search qidirish lugat soz dictionary",
    icon: "search",
  },
  {
    id: "roadmap",
    title: "Yo‘l xaritasi",
    subtitle: "A0 → C1 darslar",
    href: "/roadmap",
    keywords: "roadmap yol xaritasi dars",
    icon: "map",
  },
  {
    id: "words",
    title: "So‘zlarim",
    subtitle: "Saqlangan so‘zlar, kategoriyalar va kartochkalar",
    href: "/words",
    keywords:
      "my words sozlarim saved flashcards vocabulary lugat mavzu kategoriyalar artikl",
    icon: "cards",
  },
  {
    id: "a0",
    title: "0 dan boshlash (A0)",
    subtitle: "Alifbo va ilk so‘zlar (Yo‘l xaritasida)",
    href: "/roadmap?level=A0",
    keywords: "a0 alifbo nol boshlangich",
    icon: "graduation",
  },
  {
    id: "video",
    title: "Video darslar",
    subtitle: "Real suhbatlar, subtitr, gapirish va test",
    href: "/video",
    keywords: "video darslar subtitr hoeren tinglash dw nicos weg",
    icon: "play",
  },
  {
    id: "mock",
    title: "MOCK",
    subtitle: "Goethe, telc, CEFR va daraja aniqlash",
    href: "/mock",
    keywords: "mock tests imtihon cefr placement ausbildung viza",
    icon: "target",
  },
  {
    id: "tutor",
    title: "AI Repetitor",
    subtitle: "Grammatika savollari va rolli suhbat",
    href: "/tutor",
    keywords: "ai tutor repetitor ustoz grammatika suhbat",
    icon: "sparkles",
  },
  {
    id: "ai-essay",
    title: "AI Insho",
    subtitle: "Yozish mashqi va tekshiruv",
    href: "/ai-essay",
    keywords: "ai essay insho schreiben",
    icon: "pen",
  },
  {
    id: "speaking",
    title: "Sprechen",
    subtitle: "Talaffuz va gapirish",
    href: "/speaking",
    keywords: "speaking sprechen talaffuz",
    icon: "mic",
  },
  {
    id: "profile",
    title: "Profil",
    subtitle: "Yutuqlar va reyting",
    href: "/profile",
    keywords: "profile profil hisob",
    icon: "user",
  },
  {
    id: "stats",
    title: "Statistika",
    subtitle: "XP va o‘sish grafigi",
    href: "/stats",
    keywords: "stats statistika progress",
    icon: "chart",
  },
  {
    id: "settings",
    title: "Sozlamalar",
    subtitle: "Mavzu, til va eslatmalar",
    href: "/settings",
    keywords: "settings sozlamalar theme dark",
    icon: "settings",
  },
];

export function CommandPalette({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return COMMAND_ITEMS;
    return COMMAND_ITEMS.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.subtitle.toLowerCase().includes(q) ||
        item.keywords.toLowerCase().includes(q),
    );
  }, [query]);

  useEffect(() => {
    if (open) {
      queueMicrotask(() => {
        setQuery("");
        setActiveIndex(0);
        inputRef.current?.focus();
      });
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        setActiveIndex((i) => Math.min(filtered.length - 1, i + 1));
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setActiveIndex((i) => Math.max(0, i - 1));
      } else if (e.key === "Enter") {
        e.preventDefault();
        const chosen = filtered[activeIndex];
        if (chosen) {
          onClose();
          router.push(chosen.href);
        } else if (query.trim()) {
          onClose();
          router.push(`/search?q=${encodeURIComponent(query.trim())}`);
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, filtered, activeIndex, onClose, router, query]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Tezkor navigatsiya"
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/50 px-4 pt-[12vh] backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg overflow-hidden rounded-[24px] border border-[var(--lm-border)] bg-[var(--lm-surface)] shadow-[var(--lm-shadow-overlay)]"
      >
        <div className="flex items-center gap-3 border-b border-[var(--lm-border)] px-4 py-3">
          <LummeoIcon
            name="search"
            className="size-4 text-[var(--lm-ink-muted)]"
          />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIndex(0);
            }}
            placeholder="Bo‘lim yoki nemischa so‘z qidiring..."
            className="w-full min-h-[40px] bg-transparent text-[15px] text-[var(--lm-ink)] placeholder:text-[var(--lm-ink-muted)] focus:outline-none"
          />
          <kbd className="rounded-lg border border-[var(--lm-border)] bg-[var(--lm-surface-muted)] px-2 py-0.5 font-mono text-[11px] text-[var(--lm-ink-muted)]">
            ESC
          </kbd>
        </div>

        <div className="max-h-[360px] overflow-y-auto p-2">
          {filtered.length > 0 ? (
            filtered.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onMouseEnter={() => setActiveIndex(idx)}
                onClick={() => {
                  onClose();
                  router.push(item.href);
                }}
                className={cn(
                  "flex min-h-[48px] w-full items-center gap-3 rounded-[14px] px-3 py-2 text-left transition-colors cursor-pointer",
                  idx === activeIndex
                    ? "bg-[var(--lm-primary-soft)] text-[var(--lm-primary)]"
                    : "text-[var(--lm-ink)] hover:bg-[var(--lm-surface-muted)]",
                )}
              >
                <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-[var(--lm-surface-muted)]">
                  <LummeoIcon name={item.icon} className="size-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-bold">{item.title}</p>
                  <p className="truncate text-xs text-[var(--lm-ink-muted)]">
                    {item.subtitle}
                  </p>
                </div>
              </button>
            ))
          ) : (
            <button
              type="button"
              onClick={() => {
                onClose();
                router.push(`/search?q=${encodeURIComponent(query.trim())}`);
              }}
              className="flex min-h-[48px] w-full items-center gap-3 rounded-[14px] bg-[var(--lm-primary-soft)] px-3.5 py-2.5 text-left text-sm font-bold text-[var(--lm-primary)] cursor-pointer"
            >
              <LummeoIcon name="search" className="size-4" />
              <span>“{query.trim()}” so‘zini lug‘atdan qidirish</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
