"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";

interface CommandItem {
  id: string;
  title: string;
  subtitle: string;
  href: string;
  keywords: string;
  icon: string;
}

const COMMAND_ITEMS: CommandItem[] = [
  { id: "home", title: "Asosiy", subtitle: "Bosh sahifa va kunlik reja", href: "/", keywords: "asosiy home bosh sahifa", icon: "🏠" },
  { id: "search", title: "Lug‘at va Qidiruv", subtitle: "Nemischa ↔ O‘zbekcha aqlli qidiruv", href: "/search", keywords: "search qidirish lugat soz dictionary", icon: "🔎" },
  { id: "words", title: "So‘zlarim", subtitle: "Saqlangan so‘zlar va guruhlar", href: "/words", keywords: "my words sozlarim saved", icon: "📚" },
  { id: "roadmap", title: "Yo‘l xaritasi", subtitle: "A0 → B2 darslar xaritasi", href: "/roadmap", keywords: "roadmap yol xaritasi dars", icon: "🗺️" },
  { id: "a0", title: "0 dan boshlash (A0)", subtitle: "Alifbo, talaffuz va ilk 150 so‘z", href: "/a0", keywords: "a0 alifbo nol boshlangich", icon: "🌱" },
  { id: "games", title: "O‘yinlar", subtitle: "Artikl, imlo va rasmli mashqlar", href: "/games", keywords: "games oyinlar artikl sprint", icon: "🎮" },
  { id: "tests", title: "Daraja testlari", subtitle: "A1–B2 4 ko‘nikma va placement test", href: "/tests", keywords: "tests imtihon cefr placement", icon: "📝" },
  { id: "listening", title: "Tinglash (Hören)", subtitle: "Dialoglar va audio mashqlar", href: "/listening", keywords: "listening horen tinglash audio", icon: "🎧" },
  { id: "ai-translate", title: "AI Tarjimon", subtitle: "Kontekstli tarjima va grammatika tahlili", href: "/ai-translate", keywords: "ai translate tarjima", icon: "✨" },
  { id: "top-words", title: "Top so‘zlar", subtitle: "Eng ko‘p ishlatiladigan nemis so‘zlari", href: "/top-words", keywords: "top words eng kop", icon: "🏆" },
  { id: "articles", title: "Artikllar (der / die / das)", subtitle: "Jins qoidalari va mashqlar", href: "/articles", keywords: "articles der die das artikl", icon: "🔷" },
  { id: "vocabulary", title: "Mavzuli lug‘at", subtitle: "Kategoriyalar bo‘yicha so‘z to‘plamlari", href: "/vocabulary", keywords: "vocabulary mavzu kategoriyalar", icon: "🗂️" },
  { id: "stats", title: "Statistika", subtitle: "Seriya, XP va o‘sish grafigi", href: "/stats", keywords: "stats statistika progress", icon: "📊" },
  { id: "profile", title: "Profil", subtitle: "Shaxsiy kabinet va yutuqlar", href: "/profile", keywords: "profile profil hisob", icon: "👤" },
  { id: "settings", title: "Sozlamalar", subtitle: "Mavzu, til va eslatmalar", href: "/settings", keywords: "settings sozlamalar theme dark", icon: "⚙️" },
  { id: "roadmap-vote", title: "Takliflar va ovoz berish", subtitle: "Yangi funksiyalar uchun ovoz bering", href: "/roadmap-vote", keywords: "vote roadmap taklif", icon: "🗳️" },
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
          <span aria-hidden="true" className="text-base">🔎</span>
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
                <span aria-hidden="true" className="text-lg">{item.icon}</span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-bold">{item.title}</p>
                  <p className="truncate text-xs text-[var(--lm-ink-muted)]">
                    {item.subtitle}
                  </p>
                </div>
                <span className="font-mono text-xs text-[var(--lm-ink-muted)]">
                  {item.href}
                </span>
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
              <span>🔎</span>
              <span>“{query.trim()}” so‘zini lug‘atdan qidirish</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
