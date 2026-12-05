"use client";

import { useState } from "react";
import { Shell } from "@/components/learning/shell";
import { Button } from "@/components/ui/button";
import { BrandLogo, BrandMark } from "@/components/design/brand";
import { LummeoShowcase } from "@/stories/lummeo.stories";

const SWATCHES = [
  { name: "Indigo", hex: "#4338CA", bg: "bg-[#4338CA]" },
  { name: "Amber", hex: "#F59E0B", bg: "bg-[#F59E0B]" },
  { name: "Light", hex: "#F8F8FD", bg: "bg-[#F8F8FD] border border-[var(--line)]" },
  { name: "Dark", hex: "#100F26", bg: "bg-[#100F26]" },
];

export default function DevComponentsPage() {
  const [progress, setProgress] = useState(55);
  const [shake, setShake] = useState(false);

  return (
    <Shell>
      <div className="space-y-6 max-w-5xl">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-[var(--text)]">
              Lummeo · Brend qo‘llanmasi
            </h1>
            <p className="mt-1.5 text-sm text-[var(--muted)]">
              01 Foundations / 02 Components / 03 Interaction notes / 04 System states
            </p>
          </div>
          <BrandLogo />
        </div>

        {/* 01 / Ranglar va tipografiya */}
        <section className="surface p-6 sm:p-8 space-y-6">
          <h2 className="text-lg font-bold text-[var(--text)]">
            01 / Ranglar va tipografiya
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {SWATCHES.map((swatch) => (
              <div key={swatch.name} className="space-y-2">
                <div className={`h-24 rounded-2xl ${swatch.bg}`} />
                <div>
                  <p className="text-sm font-bold text-[var(--text)]">
                    {swatch.name}
                  </p>
                  <p className="text-xs text-[var(--muted)]">{swatch.hex}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2.5 pt-2">
            <span className="inline-flex items-center justify-center rounded-lg px-2.5 py-1 text-sm font-bold bg-blue-100 text-blue-700">
              der
            </span>
            <span className="inline-flex items-center justify-center rounded-lg px-2.5 py-1 text-sm font-bold bg-rose-100 text-rose-700">
              die
            </span>
            <span className="inline-flex items-center justify-center rounded-lg px-2.5 py-1 text-sm font-bold bg-green-100 text-green-800">
              das
            </span>
          </div>

          <div className="pt-2">
            <p className="text-3xl font-bold tracking-tight text-[var(--text)]">
              Aa · Har kuni bir qadam.
            </p>
            <p className="mt-1.5 text-xs text-[var(--muted)]">
              Plus Jakarta Sans · 400 / 700 · 8px spacing · 16px buttons · 24px cards
            </p>
          </div>
        </section>

        {/* 02 / Tugmalar va holatlar */}
        <section className="surface p-6 sm:p-8 space-y-5">
          <h2 className="text-lg font-bold text-[var(--text)]">
            02 / Tugmalar va holatlar
          </h2>
          <div className="flex flex-wrap items-center gap-3">
            <Button variant="primary3d">Boshlash</Button>
            <Button variant="accent3d">Davom etish</Button>
            <Button variant="success3d">Bilaman</Button>
            <Button variant="danger3d">Bilmayman</Button>
            <Button variant="ghost">Bekor qilish</Button>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Button variant="primary3d">Default</Button>
            <Button variant="primary3d" className="brightness-105">
              Hover
            </Button>
            <Button
              variant="primary3d"
              className="translate-y-1 border-b-0"
            >
              Pressed
            </Button>
            <Button variant="primary3d" disabled>
              Disabled
            </Button>
          </div>

          <div className="space-y-2 pt-2">
            <div className="h-2 overflow-hidden rounded-full bg-[var(--track)]">
              <div
                className="h-full rounded-full bg-[#8075ec] transition-all"
                style={{ width: `${progress}%` }}
              />
            </div>
            <div className="flex items-center gap-2">
              <Button
                size="sm"
                variant="ghost"
                onClick={() => setProgress((p) => Math.max(10, p - 15))}
              >
                -15%
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => setProgress((p) => Math.min(100, p + 15))}
              >
                +15%
              </Button>
              <span className="rounded-full bg-[var(--amber-soft)] px-3 py-1 text-xs font-bold text-[var(--amber-text)]">
                🔥 7 kun
              </span>
              <span className="rounded-full bg-[var(--indigo-soft)] px-3 py-1 text-xs font-bold text-[var(--indigo)]">
                ⚡ +15 XP
              </span>
            </div>
          </div>
        </section>

        {/* 03 / Harakat va qayta aloqa */}
        <section className="surface p-6 sm:p-8 space-y-4">
          <h2 className="text-lg font-bold text-[var(--text)]">
            03 / Harakat va qayta aloqa
          </h2>
          <p className="text-sm text-[var(--muted)]">
            Reduced motion sozlamasi hurmat qilinadi. Barcha ekranlar 390px dan desktopgacha moslashadi.
          </p>
          <div className="flex flex-wrap items-center gap-6">
            <BrandMark className="w-24 h-24" />
            <Button
              variant="danger3d"
              className={shake ? "animate-shake" : ""}
              onClick={() => {
                setShake(false);
                setTimeout(() => setShake(true), 10);
              }}
            >
              Shake animatsiyasini sinash
            </Button>
          </div>
        </section>

        {/* 04 / Tizim holatlari */}
        <section className="surface p-6 sm:p-8 space-y-4">
          <h2 className="text-lg font-bold text-[var(--text)]">
            04 / Tizim holatlari
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="rounded-2xl border border-[var(--line)] bg-[var(--soft)] p-5 text-center space-y-2">
              <p className="text-2xl">📭</p>
              <p className="text-sm font-bold text-[var(--text)]">Hozircha bo‘sh</p>
              <p className="text-xs text-[var(--muted)]">
                Yangi so‘zlar shu yerda paydo bo‘ladi.
              </p>
            </div>
            <div className="rounded-2xl border border-[var(--line)] bg-[var(--soft)] p-5 space-y-3">
              <div className="h-4 w-2/3 animate-pulse rounded-full bg-[var(--track)]" />
              <div className="h-3 w-full animate-pulse rounded-full bg-[var(--track)]" />
              <p className="text-xs font-semibold text-[var(--muted)]">
                Yuklanmoqda...
              </p>
            </div>
            <div className="rounded-2xl border border-[var(--line)] bg-[var(--soft)] p-5 text-center space-y-2">
              <p className="text-sm font-bold text-[var(--text)]">
                Ulanishda xatolik
              </p>
              <p className="text-xs text-[var(--muted)]">
                Internetni tekshirib qayta urinib ko‘ring.
              </p>
              <Button size="sm" variant="primary3d">
                Qayta urinish
              </Button>
            </div>
          </div>
        </section>

        {/* 05 / Phase 1 Figma Soft 3D UI Kit */}
        <section className="pt-4">
          <LummeoShowcase />
        </section>
      </div>
    </Shell>
  );
}
