"use client";

import { useState } from "react";
import Link from "next/link";
import { BrandMark } from "@/components/design/brand";
import { MockStationRunner } from "./mock-station-runner";
import type { ObjectiveStationSet } from "@/lib/tests/mock-station-store";

export function QuickMock({ sets }: { sets: ObjectiveStationSet[] }) {
  const [attempt, setAttempt] = useState<ObjectiveStationSet | null>(null);

  return (
    <main className="mx-auto w-full max-w-4xl px-4 py-6 sm:px-8 sm:py-10">
      {attempt ? (
        <MockStationRunner
          target={{ kind: "objective", set: attempt, mode: "PRACTICE" }}
          onExit={() => setAttempt(null)}
        />
      ) : (
        <>
          <Link
            href="/"
            className="inline-flex min-h-11 items-center gap-2 font-bold"
          >
            <BrandMark className="size-8" />
            Lummeo
          </Link>
          <section className="mt-7 rounded-3xl border border-[var(--line)] bg-[var(--card)] p-6 sm:p-10">
            <h1 className="font-display text-3xl font-extrabold sm:text-5xl">
              Nemischa matnni qanchalik tushunasiz?
            </h1>
            <p className="mt-4 max-w-lg text-[var(--lm-ink-secondary)]">
              Darajangizga mos bepul o‘qish mashqini tanlang. Javoblaringiz
              izohini va keyingi mashqni natijada ko‘rasiz.
            </p>
            <div className="mt-7 grid gap-3 sm:grid-cols-2">
              {sets.map((set) => (
                <button
                  key={set.id}
                  type="button"
                  onClick={() => setAttempt(set)}
                  className="min-h-16 cursor-pointer rounded-2xl bg-[var(--lm-primary)] px-4 py-3 text-left font-bold text-white focus-visible:outline-2 focus-visible:outline-offset-4"
                >
                  {set.level} mashqini boshlash
                  <span className="block text-sm font-medium">
                    {set.questions.length} savol
                  </span>
                </button>
              ))}
            </div>
            <Link
              href="/a0"
              className="mt-6 inline-flex min-h-11 items-center font-semibold underline underline-offset-4"
            >
              Nemis tilini noldan boshlash
            </Link>
          </section>
        </>
      )}
    </main>
  );
}
