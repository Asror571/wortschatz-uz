"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Shell } from "@/components/learning/shell";
import {
  formatUzs,
  LUMMEO_PLANS,
  type BillingPlanId,
  type PaymentProviderId,
} from "@/lib/billing/payments";
import {
  createDefaultEntitlement,
  isBillingEnabled,
  loadEntitlement,
  saveEntitlement,
  type EntitlementState,
} from "@/lib/billing/entitlements";
import { trackEvent } from "@/lib/analytics/events";

const PROVIDERS: Array<{ id: PaymentProviderId; label: string }> = [
  { id: "payme", label: "Payme" },
  { id: "click", label: "Click" },
  { id: "uzum", label: "Uzum Bank" },
  { id: "test", label: "Test rejimi (Sinov)" },
];

export function PremiumClient() {
  const [entitlement, setEntitlement] = useState<EntitlementState>(() =>
    createDefaultEntitlement(),
  );
  const [planId, setPlanId] = useState<BillingPlanId>("yearly");
  const [provider, setProvider] = useState<PaymentProviderId>("payme");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [copiedRef, setCopiedRef] = useState(false);

  useEffect(() => {
    queueMicrotask(() => {
      setEntitlement(loadEntitlement());
    });
  }, []);

  async function startCheckout() {
    if (busy) return;
    setBusy(true);
    setNotice(null);
    try {
      const res = await fetch("/api/billing/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ planId, provider }),
      });
      const data = (await res.json()) as {
        session?: {
          status: string;
          checkoutUrl?: string;
          expiresAt: string;
          orderId: string;
        };
        error?: string;
      };
      if (!res.ok || !data.session) {
        setNotice(data.error ?? "Xatolik yuz berdi.");
        return;
      }
      if (
        data.session.status === "redirect_required" &&
        data.session.checkoutUrl
      ) {
        window.location.href = data.session.checkoutUrl;
        return;
      }
      const updated: EntitlementState = {
        ...entitlement,
        isPremium: true,
        plan: planId,
        expiresAt: data.session.expiresAt,
      };
      saveEntitlement(updated);
      setEntitlement(updated);
      setNotice(
        `Tabriklaymiz! Lummeo Premium (test rejimi · ${data.session.orderId}) faollashtirildi.`,
      );
    } finally {
      setBusy(false);
    }
  }

  function copyReferral() {
    const url = `${window.location.origin}/onboarding?ref=${entitlement.referralCode}`;
    void navigator.clipboard?.writeText(url);
    setCopiedRef(true);
    trackEvent("referral_shared", { source: "referral_card" });
  }

  const billingOn = isBillingEnabled();

  if (!billingOn) {
    return (
      <Shell>
        <div className="mx-auto max-w-[820px] space-y-6 pb-16">
          <section className="rounded-3xl border border-emerald-200 bg-emerald-50/70 p-6 text-center space-y-3">
            <span className="inline-flex rounded-full bg-emerald-600 px-3.5 py-1 text-xs font-extrabold text-white">
              🎉 100% BEPUL DAVR
            </span>
            <h1 className="text-2xl font-black text-emerald-950 sm:text-3xl">
              Lummeo hozircha hamma uchun to‘liq bepul!
            </h1>
            <p className="mx-auto max-w-xl text-sm text-emerald-900">
              Sinonimlar, Grammatika, Kollokatsiyalar, Farqlar, AI Tarjimon, A0
              → A1 yo‘li, 4 ko‘nikmali daraja testlari va oflayn lug‘at hech
              qanday cheklovsiz hamda reklamasiz ochiq.
            </p>
            <div className="flex flex-wrap justify-center gap-3 pt-2">
              <Link
                href="/words"
                className="inline-flex min-h-12 items-center justify-center rounded-2xl bg-[#4338CA] px-6 text-sm font-extrabold text-white"
              >
                Lug‘atni ochish →
              </Link>
              <Link
                href="/a0"
                className="inline-flex min-h-12 items-center justify-center rounded-2xl border border-[var(--border)] bg-white px-5 text-sm font-bold text-[var(--text)]"
              >
                0 dan boshlash (A0)
              </Link>
            </div>
          </section>

          {/* Community Referral Card (no Premium reward copy) */}
          <section className="flex flex-col gap-4 rounded-3xl border border-[#4338CA]/25 bg-[#F3F2FF] p-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs font-black uppercase tracking-wider text-[#4338CA]">
                🤝 DO‘STINGNI TAKLIF QIL
              </p>
              <h2 className="mt-1 text-lg font-black text-[#17153B]">
                Nemis tilini do‘stlaringiz bilan birga o‘rganing!
              </h2>
              <p className="mt-1 text-xs text-[var(--muted)]">
                Shaxsiy kodingiz: <strong>{entitlement.referralCode}</strong> ·
                Taklif qilinganlar: <strong>{entitlement.referralCount}</strong>{" "}
                · Nishon:{" "}
                <strong>
                  {entitlement.referralCount >= 5
                    ? "🏆 Hamjamiyat elchisi"
                    : entitlement.referralCount >= 1
                      ? "🌟 Faol do‘st"
                      : "🌱 Yangi ishtirokchi"}
                </strong>
              </p>
            </div>
            <button
              type="button"
              onClick={copyReferral}
              className="min-h-12 shrink-0 rounded-2xl bg-[#4338CA] px-5 text-xs font-extrabold text-white"
            >
              {copiedRef
                ? "✅ Havola nusxalandi"
                : "Taklif havolasini nusxalash"}
            </button>
          </section>
        </div>
      </Shell>
    );
  }

  return (
    <Shell>
      <div className="mx-auto max-w-[1000px] space-y-6 pb-16">
        <header className="text-center space-y-2">
          <span className="inline-flex rounded-full bg-[#FEF3C7] px-4 py-1 text-xs font-extrabold text-[#92400E]">
            ⚡ LUMMEO PREMIUM
          </span>
          <h1 className="text-3xl font-black text-[var(--text)] sm:text-4xl">
            Nemis tilini cheklovlarsiz o‘rganing
          </h1>
          <p className="mx-auto max-w-xl text-sm text-[var(--muted)]">
            Cheksiz qidiruv, to‘liq grammatika/kollokatsiya/farqlar, AI tarjimon
            va Goethe/ÖSD/telc to‘plamlari bitta obunada.
          </p>
        </header>

        {entitlement.isPremium && (
          <div className="rounded-3xl border-2 border-emerald-400 bg-emerald-50 p-5 text-center text-emerald-950">
            <p className="text-base font-black">
              ✅ Sizda Lummeo Premium faol ({entitlement.plan})
            </p>
            {entitlement.expiresAt && (
              <p className="mt-1 text-xs font-semibold">
                Amal qilish muddati:{" "}
                {new Date(entitlement.expiresAt).toLocaleDateString("uz-UZ")}
              </p>
            )}
          </div>
        )}

        {notice && (
          <div className="rounded-2xl border border-[#4338CA]/30 bg-[#F3F2FF] p-4 text-center text-sm font-bold text-[#17153B]">
            {notice}
          </div>
        )}

        {/* 3 Plans (Yearly highlighted) */}
        <div className="grid gap-4 md:grid-cols-3">
          {LUMMEO_PLANS.map((plan) => {
            const selected = planId === plan.id;
            return (
              <button
                key={plan.id}
                type="button"
                onClick={() => setPlanId(plan.id)}
                className={`relative flex flex-col justify-between rounded-3xl border-2 p-5 text-left transition ${
                  plan.recommended
                    ? selected
                      ? "border-[#4338CA] bg-[#17153B] text-white shadow-lg"
                      : "border-[#4338CA]/60 bg-[#17153B] text-white"
                    : selected
                      ? "border-[#4338CA] bg-[#F3F2FF] text-[#17153B]"
                      : "border-[var(--border)] bg-[var(--surface)] text-[var(--text)]"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-base font-black">{plan.titleUz}</span>
                    {plan.badgeUz && (
                      <span className="rounded-full bg-[#F59E0B] px-2.5 py-0.5 text-[11px] font-black text-[#17153B]">
                        {plan.badgeUz}
                      </span>
                    )}
                  </div>
                  <p className="mt-3 text-xs line-through opacity-65">
                    {formatUzs(plan.originalPriceUzs)}
                  </p>
                  <p className="text-2xl font-black">
                    {formatUzs(plan.priceUzs)}
                  </p>
                  <p className="mt-1 text-xs opacity-80">
                    Oyiga {formatUzs(plan.monthlyEquivalentUzs)}
                  </p>
                </div>
                <span className="mt-4 inline-flex min-h-10 items-center justify-center rounded-xl bg-white/15 px-3 text-xs font-extrabold">
                  {selected ? "✓ Tanlangan" : "Tanlash"}
                </span>
              </button>
            );
          })}
        </div>

        {/* Payment Method Selector + Checkout CTA */}
        <section className="space-y-4 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm sm:p-6">
          <h2 className="text-base font-black text-[var(--text)]">
            To‘lov usulini tanlang
          </h2>
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {PROVIDERS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setProvider(p.id)}
                className={`min-h-12 rounded-2xl border-2 px-3 text-xs font-extrabold transition ${
                  provider === p.id
                    ? "border-[#4338CA] bg-[#F3F2FF] text-[#17153B]"
                    : "border-[var(--border)] bg-[var(--soft)] text-[var(--text)]"
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            disabled={busy}
            onClick={() => void startCheckout()}
            className="min-h-[54px] w-full rounded-2xl bg-[#4338CA] px-6 text-base font-extrabold text-white hover:bg-[#2A2490] disabled:opacity-50"
          >
            {busy ? "Tayyorlanmoqda..." : "Premium’ni faollashtirish →"}
          </button>
          <p className="text-center text-xs text-[var(--muted)]">
            Istalgan payt bekor qilish mumkin.{" "}
            <Link href="/terms" className="underline">
              Obuna va bekor qilish qoidalari
            </Link>
            .
          </p>
        </section>

        {/* Free vs Premium Comparison */}
        <section className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5">
            <h3 className="text-base font-black text-[var(--text)]">
              Bepul tarif
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-[var(--muted)]">
              <li>✅ A0 va A1 darajalari to‘liq ochiq</li>
              <li>✅ Kuniga 20 ta aqlli lug‘at qidiruvi</li>
              <li>✅ Asosiy so‘z kartochkasi va audio</li>
              <li>✅ Kunlik FSRS takrorlash va streak</li>
            </ul>
          </div>
          <div className="rounded-3xl border-2 border-[#4338CA]/30 bg-[#F3F2FF] p-5">
            <h3 className="text-base font-black text-[#17153B]">
              Lummeo Premium
            </h3>
            <ul className="mt-3 space-y-2 text-sm font-semibold text-[#17153B]">
              <li>✨ Cheksiz qidiruv va oflayn lug‘at</li>
              <li>✨ To‘liq Grammatika, Kollokatsiya, Farqlar va Tezaurus</li>
              <li>
                ✨ AI Tarjimon (Natural / Sie / du / Goethe) va AI Tekshiruvchi
              </li>
              <li>
                ✨ Goethe / ÖSD / telc to‘liq 4-ko‘nikmali imtihon to‘plamlari
              </li>
              <li>✨ Reklamasiz tajriba</li>
            </ul>
          </div>
        </section>

        {/* Referral Card */}
        <section className="flex flex-col gap-4 rounded-3xl border border-[#F59E0B]/40 bg-[#FEF3C7]/60 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-black uppercase tracking-wider text-[#92400E]">
              🎁 REFERAL DASTURI
            </p>
            <h3 className="mt-1 text-lg font-black text-[#17153B]">
              Do‘stingizni taklif qiling — 7 kun bepul Premium oling!
            </h3>
            <p className="text-xs text-[#78350F]">
              Shaxsiy kodingiz: <strong>{entitlement.referralCode}</strong>
            </p>
          </div>
          <button
            type="button"
            onClick={copyReferral}
            className="min-h-12 shrink-0 rounded-2xl bg-[#17153B] px-5 text-xs font-extrabold text-white"
          >
            {copiedRef ? "✅ Havola nusxalandi" : "Taklif havolasini nusxalash"}
          </button>
        </section>
      </div>
    </Shell>
  );
}
