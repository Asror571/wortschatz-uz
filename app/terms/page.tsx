import { Shell } from "@/components/learning/shell";

export const metadata = {
  title: "Foydalanish shartlari · Lummeo",
  description:
    "Lummeo foydalanish shartlari, Premium obuna va bekor qilish qoidalari.",
};

export default function TermsPage() {
  return (
    <Shell>
      <article className="mx-auto max-w-[780px] space-y-5 pb-16">
        <h1 className="text-3xl font-black text-[var(--text)]">
          Foydalanish shartlari va obuna qoidalari
        </h1>
        <p className="text-sm text-[var(--muted)]">
          Oxirgi yangilanish: 2026-yil 4-dekabr
        </p>
        <section className="space-y-3 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-6 text-sm leading-relaxed text-[var(--text)]">
          <h2 className="text-lg font-black">1. Xizmatdan foydalanish</h2>
          <p>
            Lummeo nemis tilini mustaqil o‘rganish uchun yaratilgan ta’lim
            platformasidir. AI baholash natijalari taxminiy bo‘lib, rasmiy
            Goethe/ÖSD/telc sertifikati o‘rnini bosmaydi.
          </p>
          <h2 className="text-lg font-black">2. Premium obuna va to‘lovlar</h2>
          <p>
            Premium tariflar (Oylik, 6 oylik, Yillik) Payme, Click, Uzum yoki
            mobil do‘konlar orqali to‘lanadi. To‘lov tasdiqlangach barcha
            Premium funksiyalar darhol ochiladi.
          </p>
          <h2 className="text-lg font-black">3. Bekor qilish qoidalari</h2>
          <p>
            Obunani istalgan vaqtda keyingi davr boshlanishidan oldin bekor
            qilishingiz mumkin; joriy to‘langan muddat oxirigacha Premium
            imkoniyatlari faol qoladi.
          </p>
        </section>
      </article>
    </Shell>
  );
}
