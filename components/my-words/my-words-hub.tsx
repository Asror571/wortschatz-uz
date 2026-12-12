"use client";

import React, { useState } from "react";
import { Shell } from "@/components/learning/shell";
import { SegmentedControl } from "@/components/lummeo";
import { SavedWordsTab } from "./saved-words-tab";
import { CategoriesTab } from "./categories-tab";
import { ArticlesTab } from "./articles-tab";
import { ExamPhrasesTab } from "./exam-phrases-tab";

type MyWordsTab = "saved" | "categories" | "articles" | "exam";

export function MyWordsHub() {
  const [tab, setTab] = useState<MyWordsTab>("saved");

  return (
    <Shell>
      <div className="space-y-6 pb-10">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[var(--lm-ink)] sm:text-3xl">
            So‘zlarim
          </h1>
          <p className="text-sm text-[var(--lm-ink-secondary)]">
            Saqlangan so‘zlar, kategoriyalar, artikllar va imtihon iboralari —
            bitta joyda
          </p>
        </div>

        <div className="overflow-x-auto pb-1">
          <SegmentedControl<MyWordsTab>
            ariaLabel="So‘zlarim bo‘limlari"
            value={tab}
            onChange={setTab}
            options={[
              { value: "saved", label: "Saqlanganlarim" },
              { value: "categories", label: "Kategoriyalar" },
              { value: "articles", label: "Artikllar" },
              { value: "exam", label: "Imtihon so‘zlari" },
            ]}
          />
        </div>

        {tab === "saved" ? <SavedWordsTab /> : null}
        {tab === "categories" ? <CategoriesTab /> : null}
        {tab === "articles" ? <ArticlesTab /> : null}
        {tab === "exam" ? <ExamPhrasesTab /> : null}
      </div>
    </Shell>
  );
}
