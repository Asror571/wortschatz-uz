"use client";

import { useState } from "react";
import { Shell } from "@/components/learning/shell";
import { trackEvent } from "@/lib/analytics/events";

const ROADMAP_ITEMS = [
  {
    status: "done",
    badge: "✅ Tayyor",
    title: "0 dan boshlash (A0 → A1) va Alifbo/Talaffuz",
    desc: "8 ta bo‘lim, o‘zbek o‘quvchilari uchun xato nuqtalari va FSRS takrorlash.",
  },
  {
    status: "done",
    badge: "✅ Tayyor",
    title: "Nemischa-O‘zbekcha Aqlli Lug‘at (Fuzzy + Ovozli)",
    desc: "Rangli artikllar, Grammatika (❌/✅), Kollokatsiyalar, Tezaurus, Farqlar va AI Tarjimon.",
  },
  {
    status: "done",
    badge: "✅ Tayyor",
    title: "4 ko‘nikmali CEFR daraja testlari (A1–B2)",
    desc: "Lesen, Hören, Schreiben, Sprechen + adaptiv Placement test.",
  },
  {
    status: "progress",
    badge: "🚧 Jarayonda",
    title: "Oflayn lug‘at to‘plami va mobil widgetlar",
    desc: "Internetsiz qidiruv, SQLite yuklash indikatori va iOS/Android ekran widgeti.",
  },
  {
    status: "planned",
    badge: "🧭 Rejada",
    title: "O‘qituvchi tekshirgan 10 000+ so‘z bazasi & C1 imtihon",
    desc: "Goethe/ÖSD/telc C1 darajasi va video-dialoglar bo‘limi.",
  },
];

export function RoadmapClient() {
  const [topFeature, setTopFeature] = useState("Lug‘at va kollokatsiyalar");
  const [targetLevel, setTargetLevel] = useState("B1");
  const [comment, setComment] = useState("");
  const [submitted, setSubmitted] = useState(false);

  function submitSurvey(e: React.FormEvent) {
    e.preventDefault();
    trackEvent("survey_submitted", {
      top_feature: topFeature,
      target_level: targetLevel,
    });
    setSubmitted(true);
  }

  return (
    <Shell>
      <div className="mx-auto max-w-[900px] space-y-6 pb-16">
        <header className="space-y-2">
          <span className="inline-flex rounded-full bg-[#F3F2FF] px-3 py-1 text-xs font-extrabold text-[#4338CA]">
            🗺️ LUMMEO ROADMAP &amp; SO‘ROV
          </span>
          <h1 className="text-2xl font-black text-[var(--text)] sm:text-3xl">
            Lummeo qayerga qarab rivojlanmoqda?
          </h1>
          <p className="text-sm text-[var(--muted)]">
            Hozircha barcha imkoniyatlar 100% bepul va reklamasiz. Fikringiz
            keyingi yangilanishlarni belgilaydi!
          </p>
        </header>

        {/* Roadmap list */}
        <section className="space-y-3">
          {ROADMAP_ITEMS.map((item) => (
            <article
              key={item.title}
              className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-xs"
            >
              <span
                className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-extrabold ${
                  item.status === "done"
                    ? "bg-emerald-100 text-emerald-800"
                    : item.status === "progress"
                      ? "bg-amber-100 text-amber-900"
                      : "bg-[#F3F2FF] text-[#4338CA]"
                }`}
              >
                {item.badge}
              </span>
              <h2 className="mt-2 text-base font-black text-[var(--text)]">
                {item.title}
              </h2>
              <p className="mt-0.5 text-sm text-[var(--muted)]">{item.desc}</p>
            </article>
          ))}
        </section>

        {/* Quick User Survey */}
        <section className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-sm">
          <h2 className="text-lg font-black text-[var(--text)]">
            Qisqa foydalanuvchi so‘rovi (30 soniya)
          </h2>
          {submitted ? (
            <div className="mt-4 rounded-2xl bg-emerald-50 p-4 text-sm font-bold text-emerald-900">
              ✅ Rahmat! Fikringiz qabul qilindi — Lummeo’ni yanada yaxshilashda
              hisobga olamiz.
            </div>
          ) : (
            <form onSubmit={submitSurvey} className="mt-4 space-y-4">
              <div>
                <p className="text-xs font-extrabold text-[var(--text)]">
                  1. Siz uchun eng foydali bo‘lim qaysi?
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {[
                    "Lug‘at va kollokatsiyalar",
                    "0 dan boshlash (A0)",
                    "4 ko‘nikmali CEFR testlar",
                    "AI Tarjimon",
                    "O‘yinlar va Shorts",
                  ].map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setTopFeature(opt)}
                      className={`min-h-10 rounded-xl border px-3 text-xs font-bold ${
                        topFeature === opt
                          ? "border-[#4338CA] bg-[#4338CA] text-white"
                          : "border-[var(--border)] bg-[var(--soft)] text-[var(--text)]"
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-xs font-extrabold text-[var(--text)]">
                  2. Qaysi CEFR darajasini maqsad qilgansiz?
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {["A1", "A2", "B1", "B2", "C1"].map((lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => setTargetLevel(lvl)}
                      className={`min-h-10 rounded-xl border px-4 text-xs font-black ${
                        targetLevel === lvl
                          ? "border-[#4338CA] bg-[#4338CA] text-white"
                          : "border-[var(--border)] bg-[var(--soft)] text-[var(--text)]"
                      }`}
                    >
                      {lvl}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label
                  htmlFor="survey-comment"
                  className="text-xs font-extrabold text-[var(--text)]"
                >
                  3. Lummeo’ga yana nima qo‘shilishini xohlaysiz?
                </label>
                <textarea
                  id="survey-comment"
                  rows={3}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Taklifingizni yozing..."
                  className="mt-1.5 w-full rounded-2xl border border-[var(--border)] bg-[var(--soft)] p-3 text-sm text-[var(--text)]"
                />
              </div>

              <button
                type="submit"
                className="min-h-12 w-full rounded-2xl bg-[#4338CA] px-6 text-sm font-extrabold text-white hover:bg-[#2A2490]"
              >
                So‘rovni yuborish →
              </button>
            </form>
          )}
        </section>
      </div>
    </Shell>
  );
}
