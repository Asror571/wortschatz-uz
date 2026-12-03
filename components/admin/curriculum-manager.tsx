"use client";

import { useEffect, useState } from "react";

interface ManagedItem {
  id: string;
  kind: "a0_exercise" | "cefr_test_item";
  level: "A0" | "A1" | "A2" | "B1" | "B2" | "C1";
  skill: string;
  promptUz: string;
  germanText?: string;
  audioUrl?: string;
  correctAnswer?: string;
  status: "draft" | "reviewed" | "published";
  needsTeacherReview: boolean;
}

export function CurriculumAdminManager() {
  const [items, setItems] = useState<ManagedItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [promptUz, setPromptUz] = useState("");
  const [germanText, setGermanText] = useState("");
  const [audioUrl, setAudioUrl] = useState("");
  const [correctAnswer, setCorrectAnswer] = useState("");
  const [level, setLevel] = useState<ManagedItem["level"]>("A0");
  const [kind, setKind] = useState<ManagedItem["kind"]>("a0_exercise");
  const [skill, setSkill] = useState("vocabulary");
  const [bulkJson, setBulkJson] = useState("");
  const [notice, setNotice] = useState<string | null>(null);

  async function refresh() {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/curriculum");
      const data = (await res.json()) as { items?: ManagedItem[] };
      setItems(data.items ?? []);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let active = true;
    fetch("/api/admin/curriculum")
      .then((res) => res.json() as Promise<{ items?: ManagedItem[] }>)
      .then((data) => {
        if (active) {
          setItems(data.items ?? []);
          setLoading(false);
        }
      })
      .catch(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setNotice(null);
    const res = await fetch("/api/admin/curriculum", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        kind,
        level,
        skill,
        promptUz,
        germanText,
        audioUrl,
        correctAnswer,
        status: "draft",
        needsTeacherReview: true,
      }),
    });
    if (res.ok) {
      setPromptUz("");
      setGermanText("");
      setAudioUrl("");
      setCorrectAnswer("");
      setNotice(
        "Yangi element 'draft' (o‘qituvchi tekshiruvi kerak) holatida qo‘shildi.",
      );
      void refresh();
    }
  }

  async function handleBulkImport() {
    setNotice(null);
    try {
      const parsed = JSON.parse(bulkJson);
      const arr = Array.isArray(parsed) ? parsed : [parsed];
      const res = await fetch("/api/admin/curriculum", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items: arr }),
      });
      const data = (await res.json()) as { imported?: number };
      setBulkJson("");
      setNotice(
        `${data.imported ?? 0} ta element import qilindi (status: draft).`,
      );
      void refresh();
    } catch {
      setNotice("JSON formati noto‘g‘ri.");
    }
  }

  async function transitionStatus(
    id: string,
    nextStatus: "draft" | "reviewed" | "published",
  ) {
    await fetch("/api/admin/curriculum", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id,
        status: nextStatus,
        needsTeacherReview: nextStatus === "draft",
      }),
    });
    void refresh();
  }

  return (
    <div className="mx-auto max-w-[1100px] space-y-6 p-4 sm:p-6">
      <div>
        <h1 className="text-2xl font-black text-[var(--text)]">
          A0 Mashqlar & CEFR Test Kontent Boshqaruvi
        </h1>
        <p className="mt-1 text-sm text-[var(--muted)]">
          Faqat <strong>published</strong> holatidagi kontent foydalanuvchilarga
          ko‘rinadi. AI generatsiya qilgan barcha elementlar avval{" "}
          <code>draft</code> holatida o‘qituvchi tekshiruvidan o‘tadi.
        </p>
      </div>

      {notice && (
        <div className="rounded-2xl border border-emerald-300 bg-emerald-50 p-3 text-sm font-bold text-emerald-900">
          {notice}
        </div>
      )}

      {/* Create Form */}
      <form
        onSubmit={handleCreate}
        className="grid gap-3 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:grid-cols-2"
      >
        <h2 className="sm:col-span-2 text-base font-black text-[var(--text)]">
          Yangi mashq / test savoli qo‘shish
        </h2>
        <select
          value={kind}
          onChange={(e) => setKind(e.target.value as ManagedItem["kind"])}
          className="min-h-11 rounded-xl border border-[var(--border)] bg-[var(--soft)] px-3 text-sm font-bold"
        >
          <option value="a0_exercise">A0 Mashq</option>
          <option value="cefr_test_item">CEFR Test savoli</option>
        </select>
        <div className="grid grid-cols-2 gap-2">
          <select
            value={level}
            onChange={(e) => setLevel(e.target.value as ManagedItem["level"])}
            className="min-h-11 rounded-xl border border-[var(--border)] bg-[var(--soft)] px-3 text-sm font-bold"
          >
            {["A0", "A1", "A2", "B1", "B2", "C1"].map((l) => (
              <option key={l} value={l}>
                {l}
              </option>
            ))}
          </select>
          <select
            value={skill}
            onChange={(e) => setSkill(e.target.value)}
            className="min-h-11 rounded-xl border border-[var(--border)] bg-[var(--soft)] px-3 text-sm font-bold"
          >
            {[
              "vocabulary",
              "pronunciation",
              "grammar",
              "lesen",
              "hoeren",
              "schreiben",
              "sprechen",
            ].map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
        <input
          required
          value={promptUz}
          onChange={(e) => setPromptUz(e.target.value)}
          placeholder="Savol / ko‘rsatma (O‘zbekcha)"
          className="min-h-11 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 text-sm sm:col-span-2"
        />
        <input
          value={germanText}
          onChange={(e) => setGermanText(e.target.value)}
          placeholder="Nemischa matn / dialog"
          className="min-h-11 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 text-sm"
        />
        <input
          value={correctAnswer}
          onChange={(e) => setCorrectAnswer(e.target.value)}
          placeholder="To‘g‘ri javob"
          className="min-h-11 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 text-sm"
        />
        <input
          value={audioUrl}
          onChange={(e) => setAudioUrl(e.target.value)}
          placeholder="Audio URL (ixtiyoriy, yoki /api/tts?text=...)"
          className="min-h-11 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 text-sm sm:col-span-2"
        />
        <button
          type="submit"
          className="min-h-12 rounded-2xl bg-[#4338CA] px-5 text-sm font-extrabold text-white sm:col-span-2"
        >
          Draft sifatida saqlash
        </button>
      </form>

      {/* Bulk JSON import */}
      <div className="space-y-3 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5">
        <h2 className="text-base font-black text-[var(--text)]">
          Ommaviy JSON import
        </h2>
        <textarea
          rows={4}
          value={bulkJson}
          onChange={(e) => setBulkJson(e.target.value)}
          placeholder='[{"kind":"a0_exercise","level":"A0","skill":"vocabulary","promptUz":"...","correctAnswer":"..."}]'
          className="w-full rounded-xl border border-[var(--border)] bg-[var(--soft)] p-3 font-mono text-xs"
        />
        <button
          type="button"
          onClick={() => void handleBulkImport()}
          className="min-h-11 rounded-xl border border-[#4338CA] px-4 text-sm font-extrabold text-[#4338CA]"
        >
          JSON import qilish
        </button>
      </div>

      {/* Items table */}
      <div className="space-y-2 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5">
        <h2 className="text-base font-black text-[var(--text)]">
          Kontent ro‘yxati ({items.length})
        </h2>
        {loading ? (
          <p className="text-sm text-[var(--muted)]">Yuklanmoqda...</p>
        ) : (
          <div className="divide-y divide-[var(--border)]">
            {items.map((item) => (
              <div
                key={item.id}
                className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs font-extrabold">
                    <span className="rounded-lg bg-[#F3F2FF] px-2 py-0.5 text-[#4338CA]">
                      {item.level} · {item.skill}
                    </span>
                    <span
                      className={`rounded-lg px-2 py-0.5 ${
                        item.status === "published"
                          ? "bg-emerald-100 text-emerald-800"
                          : item.status === "reviewed"
                            ? "bg-blue-100 text-blue-800"
                            : "bg-amber-100 text-amber-900"
                      }`}
                    >
                      {item.status}
                    </span>
                    {item.needsTeacherReview && (
                      <span className="text-amber-700">
                        ⚠️ O‘qituvchi tekshiruvi kerak
                      </span>
                    )}
                  </div>
                  <p className="mt-1 font-bold text-[var(--text)]">
                    {item.promptUz}
                  </p>
                </div>
                <div className="flex gap-1.5">
                  {(["draft", "reviewed", "published"] as const).map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => void transitionStatus(item.id, st)}
                      className={`min-h-10 rounded-xl border px-3 text-xs font-bold ${
                        item.status === st
                          ? "border-[#4338CA] bg-[#4338CA] text-white"
                          : "border-[var(--border)] bg-[var(--soft)] text-[var(--text)]"
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
