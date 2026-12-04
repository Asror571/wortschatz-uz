import { Shell } from "@/components/learning/shell";

export const metadata = {
  title: "Maxfiylik siyosati · Lummeo",
  description:
    "Lummeo platformasining foydalanuvchi ma’lumotlarini himoya qilish va maxfiylik siyosati.",
};

export default function PrivacyPage() {
  return (
    <Shell>
      <article className="mx-auto max-w-[780px] space-y-5 pb-16">
        <h1 className="text-3xl font-black text-[var(--text)]">
          Maxfiylik siyosati
        </h1>
        <p className="text-sm text-[var(--muted)]">
          Oxirgi yangilanish: 2026-yil 4-dekabr
        </p>
        <section className="space-y-3 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-6 text-sm leading-relaxed text-[var(--text)]">
          <h2 className="text-lg font-black">
            1. Qanday ma’lumotlar saqlanadi?
          </h2>
          <p>
            Lummeo faqat ta’lim jarayoni uchun zarur bo‘lgan minimal
            ma’lumotlarni saqlaydi: o‘rganish progressi, takrorlash kartalari,
            test natijalari hamda akkauntga kirish identifikatori (email yoki
            Telegram ID).
          </p>
          <h2 className="text-lg font-black">2. Audio va AI baholash</h2>
          <p>
            Gapirish (Sprechen) va yozish (Schreiben) mashqlaridagi yozuvlar
            faqat sizga tezkor fikr-mulohaza berish uchun ishlatiladi va
            uchinchi tomonlarga reklama maqsadida sotilmaydi.
          </p>
          <h2 className="text-lg font-black">3. Ma’lumotlarni o‘chirish</h2>
          <p>
            Istalgan vaqtda Profil sozlamalari orqali akkauntingiz va barcha
            o‘quv ma’lumotlaringizni to‘liq o‘chirishni so‘rashingiz mumkin.
          </p>
        </section>
      </article>
    </Shell>
  );
}
