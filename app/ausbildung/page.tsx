import type { Metadata } from "next";
import Link from "next/link";
import { Shell } from "@/components/learning/shell";
import { Badge, LummeoCard, LummeoIcon } from "@/components/lummeo";
import { serializeJsonLd } from "@/lib/security/request";

export const metadata: Metadata = {
  title: "Ausbildung uchun nemis tili darajasi qancha kerak? — Lummeo",
  description:
    "Germaniyada Ausbildung (kasb-hunar ta’limi) uchun qaysi nemis tili darajasi (A2, B1) kerak, qancha vaqt ketadi va bepul qanday tayyorlanish mumkin — Lummeo platformasida.",
  openGraph: {
    title: "Ausbildung uchun nemis tili darajasi — Lummeo",
    description:
      "A2 dan B1 gacha bepul yo‘l xaritasi, daraja testi va AI Repetitor — Germaniyaga Ausbildung uchun tayyorgarlik.",
    type: "website",
    locale: "uz_UZ",
  },
};

const FAQ = [
  {
    q: "Ausbildung uchun qaysi nemis tili darajasi kerak?",
    a: "Dastur va kasb turiga qarab farq qiladi, lekin ko‘pchilik Ausbildung yo‘nalishlari kamida A2 darajasidan boshlanadi va o‘qish davomida B1 darajasigacha yetkazish talab qilinadi. Ba’zi dasturlar (masalan Goethe-Institut O‘zbekistonning APAL dasturi) O‘zbekistonda til tayyorgarligidan so‘ng, Germaniyada davom ettirishni nazarda tutadi. Aniq talabni doim o‘zingiz hujjat topshirayotgan dastur yoki ish beruvchidan tasdiqlang.",
  },
  {
    q: "B1 darajasiga necha oyda yetish mumkin?",
    a: "Noldan (A0) boshlab, kuniga 20-30 daqiqa muntazam shug‘ullansangiz, A2 darajasiga odatda 3-5 oyda, B1 darajasiga esa 6-9 oyda yetish real. Bu taxminiy muddat — sizning boshlang‘ich bilimingiz va shug‘ullanish intensivligiga bog‘liq.",
  },
  {
    q: "Ausbildung uchun Goethe yoki telc sertifikati majburiymi?",
    a: "Ko‘p holatlarda rasmiy sertifikat (Goethe-Zertifikat yoki telc) talab qilinadi, chunki u darajangizni hujjat bilan tasdiqlaydi. Lummeo rasmiy Goethe/telc sertifikati bermaydi — buni faqat Goethe-Institut yoki telc imtihon markazi beradi — lekin to‘liq Hören/Lesen/Schreiben/Sprechen mock testini topshirganingizdan so‘ng, tekshirilishi mumkin bo‘lgan havola bilan bepul natija hisobotini (daraja va ko‘nikma bo‘yicha ballar) olasiz. Buni konsalting agentligi yoki ish beruvchiga haqiqiy imtihondan oldin tayyorligingizni ko‘rsatish uchun ulashishingiz mumkin.",
  },
  {
    q: "Lummeo buning uchun pullikmi?",
    a: "Yo‘q. A0 dan B2 gacha barcha darslar, so‘z bazasi, daraja testlari va AI Repetitor hozircha 100% bepul.",
  },
];

export default function AusbildungPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQ.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })),
  };

  return (
    <Shell>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }}
      />
      <div className="mx-auto max-w-3xl space-y-8 pb-28">
        <div className="space-y-3">
          <Badge tone="indigo">Ausbildung va kasb-hunar migratsiyasi</Badge>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[var(--lm-ink)] sm:text-3xl">
            Germaniyada Ausbildung uchun qancha nemis tili kerak?
          </h1>
          <p className="text-sm leading-6 text-[var(--lm-ink-secondary)]">
            Qisqa javob: ko‘pchilik yo‘nalishlar A2 darajasidan boshlanadi va B1
            darajasigacha yetkazishni talab qiladi. Pastda nega shunday, qancha
            vaqt ketishi va bepul qanday tayyorlanishni ko‘rasiz.
          </p>
          <div className="flex flex-wrap gap-3 pt-1">
            <Link
              href="/tests"
              className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-[var(--lm-primary)] px-5 text-sm font-extrabold text-[var(--lm-on-primary)] hover:bg-[var(--lm-primary-hover)]"
            >
              Darajangizni bepul biling
              <LummeoIcon name="arrowRight" className="size-4" />
            </Link>
            <Link
              href="/a0"
              className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl border border-[var(--lm-border-strong)] bg-[var(--lm-surface)] px-5 text-sm font-extrabold text-[var(--lm-ink)] hover:border-[var(--lm-primary)]"
            >
              Noldan (A0) boshlash
            </Link>
          </div>
        </div>

        <LummeoCard padding="md" className="space-y-3">
          <h2 className="font-display text-base font-bold text-[var(--lm-ink)]">
            Ausbildung uchun nega til darajasi muhim
          </h2>
          <p className="text-sm leading-6 text-[var(--lm-ink-secondary)]">
            Ausbildung, Germaniyadagi rasmiy kasb-hunar ta’limi, nazariy darslar
            va amaliyotdan iborat, shuning uchun ustoz va hamkasblar bilan nemis
            tilida muloqot qilish shart. Davlat darajasidagi hamkorlik
            dasturlari (masalan O‘zbekiston Migratsiya agentligi va Germaniya
            Federal Mehnat agentligi loyihasi, shuningdek Goethe-Institut
            O‘zbekistonning APAL dasturi) odatda til tayyorgarligini
            O‘zbekistonda boshlab, Germaniyada davom ettirishni nazarda tutadi.
          </p>
          <p className="text-xs leading-5 text-[var(--lm-ink-secondary)]">
            Manbalar:{" "}
            <a
              href="https://www.goethe.de/ins/uz/de/m/spr/eng/pas/apl.html"
              target="_blank"
              rel="noopener noreferrer"
              className="font-bold text-[var(--lm-primary)] hover:underline"
            >
              Goethe-Institut Usbekistan, APAL
            </a>
            ,{" "}
            <a
              href="https://gov.uz/en/migration/news/view/127375"
              target="_blank"
              rel="noopener noreferrer"
              className="font-bold text-[var(--lm-primary)] hover:underline"
            >
              gov.uz Migratsiya agentligi
            </a>
            . Aniq talab dastur va ish beruvchiga qarab farq qiladi — doim o‘z
            dasturingizning rasmiy shartini tekshiring.
          </p>
        </LummeoCard>

        <LummeoCard padding="md" className="space-y-3">
          <h2 className="font-display text-base font-bold text-[var(--lm-ink)]">
            Lummeo qanday yordam beradi
          </h2>
          <ul className="space-y-2">
            {[
              "A0 dan B1/B2 gacha bosqichma-bosqich yo‘l xaritasi",
              "Goethe/telc formatidagi bepul daraja testi (Hören, Lesen, Schreiben, Sprechen)",
              "Testdan so‘ng tekshirilishi mumkin bo‘lgan, ulashiladigan natija hisoboti",
              "FSRS unutmaslik tizimi bilan so‘z yodlash",
              "AI Repetitor bilan suhbat mashqi va AI insho tekshiruvi",
              "Video darslar: real nemis suhbatlari, gap-gap subtitr va tinglab tushunish testi (Hören — Ausbildung intervyusi uchun eng qiyin ko‘nikma)",
            ].map((b) => (
              <li
                key={b}
                className="flex items-start gap-2 text-sm text-[var(--lm-ink)]"
              >
                <LummeoIcon
                  name="check"
                  className="mt-0.5 size-4 shrink-0 text-[var(--lm-success)]"
                />
                <span>{b}</span>
              </li>
            ))}
          </ul>
          <Link
            href="/video"
            className="inline-flex min-h-[40px] items-center gap-1.5 text-sm font-bold text-[var(--lm-primary)] hover:underline"
          >
            Video darslarni ko‘rish
            <LummeoIcon name="arrowRight" className="size-4" />
          </Link>
        </LummeoCard>

        <div className="space-y-3">
          <h2 className="font-display text-base font-bold text-[var(--lm-ink)]">
            Tez-tez so‘raladigan savollar
          </h2>
          <div className="divide-y divide-[var(--lm-border)]">
            {FAQ.map((item) => (
              <div key={item.q} className="space-y-1.5 py-3">
                <h3 className="text-sm font-bold text-[var(--lm-ink)]">
                  {item.q}
                </h3>
                <p className="text-xs leading-5 text-[var(--lm-ink-secondary)]">
                  {item.a}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Shell>
  );
}
