"use client";

import React, { useState } from "react";
import Link from "next/link";
import { BrandLogo, BrandMark } from "@/components/design/brand";
import {
  ArticleChip,
  LumiMascot,
  LummeoIcon,
} from "@/components/lummeo";
import { playGermanAudio } from "@/components/search/word-detail-sheet";
import { useThemeMode } from "@/lib/preferences/use-theme-mode";

type PreviewLevel = "A0" | "A1" | "A2" | "B1" | "B2";
type RoleplayKey = "dokonda" | "shifokorda" | "ish_suhbati";

interface LevelShowcase {
  level: PreviewLevel;
  titleUz: string;
  badgeUz: string;
  goalUz: string;
  topics: string[];
  sampleArticle?: "der" | "die" | "das";
  sampleWordDe: string;
  sampleWordUz: string;
  sampleSentenceDe: string;
  sampleSentenceUz: string;
  grammarHintUz: string;
  nextHref: string;
  ctaLabelUz: string;
}

const LEVEL_SHOWCASES: Record<PreviewLevel, LevelShowcase> = {
  A0: {
    level: "A0",
    titleUz: "Noldan boshlash — Alifbo va birinchi so‘zlar",
    badgeUz: "15 bo‘lim · 75 yumshoq dars · 375 so‘z",
    goalUz:
      "Nemis alifbosi (ä, ö, ü, ß), talaffuz sirlari, salomlashish, sonlar va kundalik eng kerakli 375 ta asosiy so‘zni bosqichma-bosqich o‘rganasiz.",
    topics: [
      "Umlautlar (ä, ö, ü) va ß talaffuzi",
      "Salomlashish va o‘zini tanishtirish",
      "Der / die / das rangli artikllar asoslari",
      "5 so‘zli taymersiz yumshoq darslar",
    ],
    sampleArticle: "der",
    sampleWordDe: "der Apfel",
    sampleWordUz: "olma",
    sampleSentenceDe: "Ich esse jeden Morgen einen Apfel.",
    sampleSentenceUz: "Men har kuni ertalab bitta olma yeyman.",
    grammarHintUz: "Nemis tilida barcha otlar (Nomen) doimo bosh harf bilan yoziladi.",
    nextHref: "/a0",
    ctaLabelUz: "A0 dan boshlash",
  },
  A1: {
    level: "A1",
    titleUz: "Kundalik hayot va ishonchli poydevor",
    badgeUz: "10 mavzu · 50 dars · 450 tekshirilgan so‘z",
    goalUz:
      "Do‘kon, transport, restoran, vaqt va oila mavzularida oddiy gaplar tuzishni, fe’llarni tuslashni hamda sodda savollar berishni o‘zlashtirasiz.",
    topics: [
      "Haben, sein va modal fe’llar (möchten, können)",
      "Soat, hafta kunlari va yo‘l so‘rash",
      "Do‘konda xarid va restoran dialoglari",
      "V2 so‘z tartibi (fe’l 2-o‘rinda)",
    ],
    sampleArticle: "die",
    sampleWordDe: "die Fahrkarte",
    sampleWordUz: "yo‘l chiptasi",
    sampleSentenceDe: "Ich brauche eine Fahrkarte nach Berlin.",
    sampleSentenceUz: "Menga Berlinga chipta kerak.",
    grammarHintUz:
      "O‘zbek tilidan farqli ravishda nemis darak gapida tuslangan fe’l 2-o‘rinda turadi.",
    nextHref: "/roadmap",
    ctaLabelUz: "A1 yo‘lini boshlash",
  },
  A2: {
    level: "A2",
    titleUz: "Erkin kundalik muloqot va o‘tgan zamon",
    badgeUz: "Perfekt zamoni · Ergash gaplar · Kundalik dialoglar",
    goalUz:
      "O‘tgan voqealarni aytib berish (Perfekt), shifokor va idoralarda murojaat qilish hamda 'weil / dass' bog‘lovchilari bilan fikrni bog‘lashni o‘rganasiz.",
    topics: [
      "Perfekt (haben / sein + Partizip II)",
      "Shifokor qabuli va uchrashuv belgilash (Termin)",
      "weil, dass, wenn bilan ergash gaplar",
      "Sifatlar va qiyoslash darajalari",
    ],
    sampleArticle: "das",
    sampleWordDe: "das Rezept",
    sampleWordUz: "retsept",
    sampleSentenceDe: "Der Arzt hat mir ein Rezept gegeben.",
    sampleSentenceUz: "Shifokor menga retsept berdi.",
    grammarHintUz:
      "Perfekt zamonida yordamchi fe’l (hat) 2-o‘rinda, asosiy fe’l (gegeben) gap oxirida keladi.",
    nextHref: "/roadmap",
    ctaLabelUz: "A2 yo‘lini boshlash",
  },
  B1: {
    level: "B1",
    titleUz: "Mustaqil muloqot, ish va Ausbildung darajasi",
    badgeUz: "Goethe / telc B1 · Yozma fikr va munozara",
    goalUz:
      "Ish suhbatidan o‘tish, rasmiy xatlar yozish, yangiliklar va maqolalarning asosiy mazmunini tushunib, o‘z fikringizni dalillash darajasiga chiqasiz.",
    topics: [
      "Ish suhbati va rasmiy e-mail yozish",
      "Obwohl, trotzdem, deshalb bog‘lovchilari",
      "Passiv (majhul nisbat) asoslari",
      "4 ko‘nikma bo‘yicha B1 mock testlar",
    ],
    sampleArticle: "die",
    sampleWordDe: "die Erfahrung",
    sampleWordUz: "tajriba",
    sampleSentenceDe:
      "Obwohl die Aufgabe schwer war, habe ich viel Erfahrung gesammelt.",
    sampleSentenceUz: "Vazifa qiyin bo‘lsa-da, men katta tajriba orttirdim.",
    grammarHintUz:
      "'Obwohl' bog‘lovchisi ergash gapda tuslangan fe’lni gap oxiriga suradi.",
    nextHref: "/tests",
    ctaLabelUz: "B1 sinovini boshlash",
  },
  B2: {
    level: "B2",
    titleUz: "Akademik va kasbiy nemis tili",
    badgeUz: "Murakkab matnlar · Konjunktiv II · Aniq argumentatsiya",
    goalUz:
      "Universitet va xalqaro kompaniyalarda erkin muloqot qilish, murakkab matnlarni tahlil qilish va rasmiy ma’ruzalarni tushunish ko‘nikmasini shakllantirasiz.",
    topics: [
      "Je ..., desto murakkab tuzilmalari",
      "Konjunktiv II (xushmuomalalik va faraz)",
      "Ilmiy-ommabop maqolalar tahlili (Lesen)",
      "Insho va og‘zaki nutq (AI baholash)",
    ],
    sampleArticle: "die",
    sampleWordDe: "die Voraussetzung",
    sampleWordUz: "shart, zaruriy asos",
    sampleSentenceDe:
      "Je mehr man übt, desto sicherer spricht man Deutsch.",
    sampleSentenceUz:
      "Qancha ko‘p mashq qilsangiz, shuncha ishonchli gapirasiz.",
    grammarHintUz:
      "‘Je’ qismida fe’l oxirida, ‘desto’ qismida esa sifatdan darhol keyin keladi.",
    nextHref: "/tests",
    ctaLabelUz: "B2 sinovini boshlash",
  },
};

const ROLEPLAY_PREVIEWS: Record<
  RoleplayKey,
  {
    labelUz: string;
    partnerTitleUz: string;
    userDe: string;
    aiDe: string;
    aiUz: string;
    tipUz: string;
  }
> = {
  dokonda: {
    labelUz: "Do‘konda",
    partnerTitleUz: "Sotuvchi bilan muloqot",
    userDe: "Ich möchte ein Brot und zwei Äpfel kaufen.",
    aiDe: "Gerne! Möchten Sie sonst noch etwas dazu?",
    aiUz: "Jonim bilan! Yana biror narsa olishni xohlaysizmi?",
    tipUz:
      "‘Möchten’ fe’li do‘kon va kafeda ‘xohlardim’ ma’nosida eng muloyim murojaat usulidir.",
  },
  shifokorda: {
    labelUz: "Shifokorda",
    partnerTitleUz: "Qabulxona va shifokor",
    userDe: "Guten Tag, ich habe seit gestern Kopfschmerzen.",
    aiDe: "Das tut mir leid. Haben Sie auch Fieber gemessen?",
    aiUz: "Afsusdaman. Haroratingizni ham o‘lchab ko‘rdingizmi?",
    tipUz:
      "‘Seit gestern’ (kechadan beri) iborasi nemis tilida hozirgi zamon (Präsens) bilan keladi.",
  },
  ish_suhbati: {
    labelUz: "Ish suhbati",
    partnerTitleUz: "HR mutaxassisi bilan suhbat",
    userDe: "Ich arbeite gern im Team und lerne schnell neue Aufgaben.",
    aiDe: "Das klingt sehr gut! Welche Erfahrungen bringen Sie mit?",
    aiUz: "Juda yaxshi eshitiladi! Qanday tajribalarga egasiz?",
    tipUz:
      "‘Gern’ ravishi tuslangan fe’ldan keyin qo‘yilib, ‘jon deb / yoqtirib’ ma’nosini beradi.",
  },
};

const CAPABILITY_RIBBON = [
  { icon: "sprout" as const, label: "A0 Noldan Alifbo" },
  { icon: "sparkles" as const, label: "AI Repetitor" },
  { icon: "cards" as const, label: "Der · Die · Das" },
  { icon: "headphones" as const, label: "Hören (Tinglash)" },
  { icon: "pen" as const, label: "AI Insho" },
  { icon: "mic" as const, label: "Sprechen" },
  { icon: "clipboard" as const, label: "Mock Testlar" },
  { icon: "search" as const, label: "Aqlli Lug‘at" },
];

const JOURNEY_STEPS = [
  {
    num: "01",
    titleUz: "Ro‘yxatdan o‘ting yoki hisobingizga kiring",
    descUz:
      "Telegram, Google, telefon raqami yoki e-pochta orqali 10 soniyada hisob oching — shaxsiy o‘quv paneli faqat ro‘yxatdan o‘tgach ochiladi va barcha natijalaringiz saqlanadi.",
  },
  {
    num: "02",
    titleUz: "Qisqa 5–10 daqiqalik darslarni o‘ting",
    descUz:
      "Kartochka, audio tinglash, artikl ranglari, gap tuzish va yozish mashqlari bir xil takrorlanmaydi — xato so‘zlar avtomatik takrorlashga tushadi.",
  },
  {
    num: "03",
    titleUz: "AI Repetitor va AI Insho bilan mashq qiling",
    descUz:
      "‘Nega bu yerda die ishlatildi?’ kabi har qanday savolingizga o‘zbek tilida qiyosiy javob oling va do‘kon, shifokor yoki ish suhbati ssenariylarida gaplashing.",
  },
  {
    num: "04",
    titleUz: "Sinov testidan o‘tib hisobot oling",
    descUz:
      "Hören, Lesen, Schreiben va Sprechen bo‘yicha taymerli sinov testini topshiring — tizim zaif mavzularingizni ko‘rsatib, tayyorgarlik hisobotini yaratadi.",
  },
];

const FAQ_ITEMS = [
  {
    q: "Nemis tilini umuman bilmasam (0 dan) ham o‘rgana olamanmi?",
    a: "Ha! A0 bo‘limi aynan noldan boshlovchilar uchun tuzilgan: avval alifbo, ä/ö/ü/ß tovushlari, keyin esa taymersiz, har biri 5 so‘zdan iborat 75 ta yumshoq darsdan boshlaysiz.",
  },
  {
    q: "Boshlash uchun ro‘yxatdan o‘tish shartmi?",
    a: "Ha. Streak seriyangiz, o‘rgangan so‘zlaringiz, XP va test hisobotlaringiz yo‘qolib ketmasligi hamda qurilmalar o‘rtasida sinxron saqlanishi uchun avval Telegram, Google, SMS yoki e-pochta orqali kirishingiz kerak.",
  },
  {
    q: "Haqiqatan ham barcha imkoniyatlar bepulmi?",
    a: "Ha. Lummeo’da A0–B2 darslar, aqlli lug‘at, AI Repetitor, AI Insho, Sprechen mashqi va Mock testlar hamma uchun mutlaqo bepul va reklamasiz.",
  },
  {
    q: "Nega artikllar ko‘k, pushti va yashil ranglarda berilgan?",
    a: "O‘zbek tilida rod tushunchasi yo‘qligi sababli der (ko‘k kvadrat), die (marjon uchburchak) va das (yashil doira) rang-shakl kodlashi otlarni artikli bilan birga tezroq eslab qolishga yordam beradi.",
  },
  {
    q: "Telegram Mini Ilova orqali ham kirish mumkinmi?",
    a: "Ha! Lummeo veb-saytdan tashqari Telegram ichida ham mini ilova (/tg) sifatida ishlaydi — Telegram hisobingiz bilan avtomatik ulanadi.",
  },
  {
    q: "Mock test natijasi rasmiy Goethe yoki telc sertifikati hisoblanadimi?",
    a: "Yo‘q. Lummeo tayyorgarlik hisoboti sizning taxminiy CEFR darajangizni va zaif mavzularingizni aniqlash uchun mo‘ljallangan mashq diagnostikasi bo‘lib, rasmiy imtihon o‘rnini bosmaydi.",
  },
];

export function LandingPage() {
  const [selectedLevel, setSelectedLevel] = useState<PreviewLevel>("A1");
  const [activeRoleplay, setActiveRoleplay] = useState<RoleplayKey>("dokonda");
  const [activeStep, setActiveStep] = useState(0);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const { isDark, toggleTheme } = useThemeMode();

  const activeShowcase = LEVEL_SHOWCASES[selectedLevel];
  const roleplay = ROLEPLAY_PREVIEWS[activeRoleplay];

  return (
    <div className="min-h-dvh overflow-x-hidden bg-[#FAF9F6] text-[#141328] transition-colors duration-200 dark:bg-[#0B0A1A] dark:text-[#F5F4FF]">
      {/* 1. STICKY HEADER */}
      <header className="sticky top-0 z-40 border-b border-[#E7E5DF] bg-[#FAF9F6]/90 backdrop-blur-lg dark:border-white/10 dark:bg-[#0B0A1A]/90">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
          <Link href="/" className="shrink-0" aria-label="Lummeo bosh sahifa">
            <BrandLogo compact />
          </Link>

          <nav
            aria-label="Sahifa bo‘limlari"
            className="hidden items-center gap-6 text-sm font-semibold text-[#565472] dark:text-[#A5A3C6] md:flex"
          >
            <a href="#darajalar" className="hover:text-[#141328] dark:hover:text-white transition-colors">
              Darajalar
            </a>
            <a href="#imkoniyatlar" className="hover:text-[#141328] dark:hover:text-white transition-colors">
              Imkoniyatlar
            </a>
            <a href="#ai-repetitor" className="hover:text-[#141328] dark:hover:text-white transition-colors">
              AI Repetitor
            </a>
            <a href="#jarayon" className="hover:text-[#141328] dark:hover:text-white transition-colors">
              Qanday ishlaydi
            </a>
            <a href="#savollar" className="hover:text-[#141328] dark:hover:text-white transition-colors">
              Savollar
            </a>
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={isDark ? "Yorug‘ rejimga o‘tish" : "Tungi rejimga o‘tish"}
              title={isDark ? "Yorug‘ rejim" : "Tungi rejim"}
              className="grid size-10 place-items-center rounded-xl border border-[#E7E5DF] bg-white text-[#565472] hover:text-[#141328] transition-colors cursor-pointer dark:border-white/10 dark:bg-[#14132B] dark:text-[#A5A3C6] dark:hover:text-white"
            >
              <LummeoIcon name={isDark ? "sun" : "moon"} className="size-4" />
            </button>

            <Link
              href="/login"
              className="hidden sm:inline-flex min-h-[40px] items-center rounded-xl px-3.5 text-sm font-bold text-[#141328] hover:bg-[#EFECE6] transition-colors dark:text-[#F5F4FF] dark:hover:bg-white/10"
            >
              Kirish
            </Link>

            <Link
              href="/register"
              className="hidden sm:inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#4338CA] px-4 text-sm font-bold text-white shadow-xs hover:bg-[#3730A3] transition-colors dark:bg-[#5B52EE] dark:hover:bg-[#4F46E5]"
            >
              Ro‘yxatdan o‘tish
            </Link>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Menyuni ochish"
              aria-expanded={mobileMenuOpen}
              className="grid size-10 place-items-center rounded-xl border border-[#E7E5DF] bg-white text-[#141328] md:hidden cursor-pointer dark:border-white/10 dark:bg-[#14132B] dark:text-white"
            >
              <LummeoIcon name={mobileMenuOpen ? "x" : "grid"} className="size-5" />
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="border-t border-[#E7E5DF] bg-white px-4 py-4 md:hidden dark:border-white/10 dark:bg-[#14132B]">
            <nav className="grid gap-1.5 text-sm font-semibold">
              {[
                { href: "#darajalar", label: "Darajalar (A0–B2)" },
                { href: "#imkoniyatlar", label: "Imkoniyatlar" },
                { href: "#ai-repetitor", label: "AI Repetitor" },
                { href: "#jarayon", label: "Qanday ishlaydi" },
                { href: "#savollar", label: "Savollar" },
              ].map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-xl px-3 py-2.5 text-[#141328] hover:bg-[#F4F3EE] dark:text-[#F5F4FF] dark:hover:bg-white/10"
                >
                  {item.label}
                </a>
              ))}
              <div className="mt-2 grid grid-cols-2 gap-2 pt-3 border-t border-[#E7E5DF] dark:border-white/10">
                <Link
                  href="/login"
                  className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-[#D8D6CE] bg-[#FAF9F6] text-sm font-bold text-[#141328] dark:border-white/15 dark:bg-[#1C1A3B] dark:text-white"
                >
                  Kirish
                </Link>
                <Link
                  href="/register"
                  className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-[#4338CA] text-sm font-bold text-white dark:bg-[#5B52EE]"
                >
                  Ro‘yxatdan o‘tish
                </Link>
              </div>
            </nav>
          </div>
        )}
      </header>

      <main>
        {/* 2. HERO SECTION */}
        <section className="relative mx-auto max-w-6xl px-4 pt-8 pb-14 sm:px-6 lg:pt-14 lg:pb-20">
          <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
            {/* Left Copy */}
            <div className="space-y-6 lg:col-span-6">
              <Link
                href="/register?next=/tutor"
                className="inline-flex max-w-full items-center gap-2 rounded-full border border-[#E7E5DF] bg-white px-3 py-1.5 text-xs font-bold text-[#141328] shadow-xs hover:border-[#4338CA]/40 transition-colors dark:border-white/15 dark:bg-[#14132B] dark:text-[#F5F4FF]"
              >
                <span className="inline-flex items-center gap-1 rounded-full bg-[#EEF2FF] px-2.5 py-0.5 text-[11px] font-extrabold text-[#4338CA] dark:bg-[#4338CA]/30 dark:text-[#A5B4FC]">
                  <span className="size-1.5 rounded-full bg-[#F59E0B]" />
                  Yangi
                </span>
                <span className="truncate">OpenAI Repetitor ulandi — 100% bepul</span>
                <LummeoIcon name="arrowRight" className="size-3.5 shrink-0 text-[#4338CA] dark:text-[#A5B4FC]" />
              </Link>

              <h1 className="font-display text-4xl font-extrabold leading-[1.12] tracking-tight text-[#141328] sm:text-5xl lg:text-[52px] dark:text-[#F5F4FF]">
                Nemis tili A0 dan B2 gacha.{" "}
                <span className="underline decoration-[#F59E0B] decoration-[4px] underline-offset-[6px]">
                  Ishonch bilan
                </span>{" "}
                gapiring.
              </h1>

              <p className="max-w-xl text-base leading-7 text-[#565472] sm:text-lg dark:text-[#A5A3C6]">
                O‘zbek tilida aniq izohlar,{" "}
                <ArticleChip article="der" size="sm" />{" "}
                <ArticleChip article="die" size="sm" />{" "}
                <ArticleChip article="das" size="sm" /> rangli artikl tizimi, 125+
                interaktiv dars, jonli AI Repetitor va Goethe / ÖSD / telc formatidagi
                mashq testlari.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  href="/register"
                  className="inline-flex min-h-[50px] items-center justify-center gap-2 rounded-2xl bg-[#4338CA] px-6 text-sm font-extrabold text-white shadow-sm hover:bg-[#3730A3] transition-colors dark:bg-[#5B52EE] dark:hover:bg-[#4F46E5]"
                >
                  Bepul boshlash
                  <LummeoIcon name="arrowRight" className="size-4" />
                </Link>
                <Link
                  href="/login"
                  className="inline-flex min-h-[50px] items-center justify-center gap-2 rounded-2xl border border-[#D8D6CE] bg-white px-6 text-sm font-extrabold text-[#141328] hover:bg-[#F4F3EE] transition-colors dark:border-white/15 dark:bg-[#14132B] dark:text-[#F5F4FF] dark:hover:bg-[#1C1A3B]"
                >
                  Kirish
                </Link>
              </div>

              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-1 text-xs font-semibold text-[#565472] dark:text-[#A5A3C6]">
                <span className="inline-flex items-center gap-1.5">
                  <LummeoIcon name="check" className="size-4 text-[#16A34A] dark:text-[#4ADE80]" />
                  825+ tekshirilgan so‘z
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <LummeoIcon name="check" className="size-4 text-[#16A34A] dark:text-[#4ADE80]" />
                  125 ta A0–A1 dars
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <LummeoIcon name="check" className="size-4 text-[#16A34A] dark:text-[#4ADE80]" />
                  Kirish orqali bepul hisob
                </span>
              </div>
            </div>

            {/* Right Interactive Panel Preview */}
            <div className="relative lg:col-span-6">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-4 -z-10 rounded-[36px] bg-gradient-to-br from-[#4338CA]/10 via-[#7C76F0]/10 to-transparent blur-2xl"
              />

              <div className="rounded-[28px] border border-[#E7E5DF] bg-white p-5 shadow-xl sm:p-6 dark:border-white/10 dark:bg-[#14132B]">
                {/* Preview Top Row */}
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <BrandMark className="h-9 w-9" />
                    <div>
                      <p className="text-[11px] font-semibold text-[#565472] dark:text-[#A5A3C6]">
                        Guten Tag! · O‘quv paneli ko‘rinishi
                      </p>
                      <p className="font-display text-base font-extrabold text-[#141328] dark:text-[#F5F4FF]">
                        Kunlik mashq yo‘lingiz
                      </p>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FEF3C7] px-3 py-1 text-xs font-extrabold text-[#92400E] dark:bg-[#3A2B12] dark:text-[#FCD34D]">
                    <LummeoIcon name="flame" className="size-3.5" />
                    Seriya + Himoya
                  </span>
                </div>

                {/* Interactive Level Pills inside Hero Preview */}
                <div className="mt-4 grid grid-cols-5 gap-1.5 rounded-2xl bg-[#F4F3EE] p-1.5 dark:bg-[#1C1A3B]">
                  {(["A0", "A1", "A2", "B1", "B2"] as const).map((lv) => {
                    const active = selectedLevel === lv;
                    return (
                      <button
                        key={lv}
                        type="button"
                        onClick={() => setSelectedLevel(lv)}
                        className={`min-h-[38px] rounded-xl text-xs font-extrabold transition-all cursor-pointer ${
                          active
                            ? "bg-[#4338CA] text-white shadow-xs dark:bg-[#5B52EE]"
                            : "text-[#565472] hover:text-[#141328] dark:text-[#A5A3C6] dark:hover:text-white"
                        }`}
                      >
                        {lv}
                      </button>
                    );
                  })}
                </div>

                {/* Live Word / Lesson Card */}
                <div className="mt-4 rounded-2xl border border-[#E7E5DF] bg-[#FAF9F6] p-4 dark:border-white/10 dark:bg-[#1C1A3B]">
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        {activeShowcase.sampleArticle && (
                          <ArticleChip article={activeShowcase.sampleArticle} size="sm" />
                        )}
                        <span className="text-xs font-semibold text-[#565472] dark:text-[#A5A3C6]">
                          {activeShowcase.level} namunasi
                        </span>
                      </div>
                      <p className="font-display text-xl font-extrabold text-[#141328] dark:text-[#F5F4FF]">
                        {activeShowcase.sampleWordDe}{" "}
                        <span className="text-base font-semibold text-[#565472] dark:text-[#A5A3C6]">
                          — {activeShowcase.sampleWordUz}
                        </span>
                      </p>
                    </div>
                    <button
                      type="button"
                      aria-label="Nemischa talaffuzni tinglash"
                      onClick={() => playGermanAudio(activeShowcase.sampleSentenceDe, "normal")}
                      className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#EEF2FF] text-[#4338CA] hover:opacity-90 cursor-pointer dark:bg-[#4338CA]/30 dark:text-[#A5B4FC]"
                    >
                      <LummeoIcon name="volume" className="size-5" />
                    </button>
                  </div>
                  <p className="mt-2 text-sm font-medium text-[#141328] dark:text-[#F5F4FF]">
                    “{activeShowcase.sampleSentenceDe}”
                  </p>
                  <p className="mt-0.5 text-xs text-[#565472] dark:text-[#A5A3C6]">
                    {activeShowcase.sampleSentenceUz}
                  </p>
                </div>

                {/* 3 Mini Platform Metrics */}
                <div className="mt-4 grid grid-cols-3 gap-2.5 text-center">
                  <div className="rounded-xl border border-[#E7E5DF] bg-[#FAF9F6] px-2 py-2.5 dark:border-white/10 dark:bg-[#1C1A3B]">
                    <p className="font-mono text-base font-extrabold text-[#141328] dark:text-[#F5F4FF]">825+</p>
                    <p className="text-[11px] font-medium text-[#565472] dark:text-[#A5A3C6]">A0–A1 so‘z</p>
                  </div>
                  <div className="rounded-xl border border-[#E7E5DF] bg-[#FAF9F6] px-2 py-2.5 dark:border-white/10 dark:bg-[#1C1A3B]">
                    <p className="font-mono text-base font-extrabold text-[#141328] dark:text-[#F5F4FF]">125</p>
                    <p className="text-[11px] font-medium text-[#565472] dark:text-[#A5A3C6]">Qisqa dars</p>
                  </div>
                  <div className="rounded-xl border border-[#E7E5DF] bg-[#FAF9F6] px-2 py-2.5 dark:border-white/10 dark:bg-[#1C1A3B]">
                    <p className="font-mono text-base font-extrabold text-[#141328] dark:text-[#F5F4FF]">4 ta</p>
                    <p className="text-[11px] font-medium text-[#565472] dark:text-[#A5A3C6]">Mock ko‘nikma</p>
                  </div>
                </div>

                {/* Cohesive AI Repetitor Card (harmonized in both Light & Dark!) */}
                <div className="mt-4 rounded-2xl border border-[#C7D2FE] bg-[#EEF2FF] p-4 dark:border-[#4338CA]/40 dark:bg-[#1E1B4B]">
                  <div className="flex items-center justify-between gap-2 text-[11px] font-bold text-[#4338CA] dark:text-[#A5B4FC]">
                    <span className="inline-flex items-center gap-1.5">
                      <LummeoIcon name="sparkles" className="size-3.5" />
                      AI Repetitor · Qiyosiy izoh
                    </span>
                    <Link
                      href="/register?next=/tutor"
                      className="font-bold text-[#4338CA] hover:underline dark:text-[#C7D2FE]"
                    >
                      Boshlash →
                    </Link>
                  </div>
                  <p className="mt-1.5 text-xs leading-5 text-[#1E1B4B] dark:text-[#E0E7FF]">
                    {activeShowcase.grammarHintUz}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 3. CAPABILITY RIBBON */}
        <section
          aria-label="Platforma imkoniyatlari"
          className="border-y border-[#E7E5DF] bg-white/80 py-4 dark:border-white/10 dark:bg-[#14132B]/70"
        >
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-x-6 gap-y-3 px-4 sm:px-6">
            {CAPABILITY_RIBBON.map((item) => (
              <div
                key={item.label}
                className="inline-flex items-center gap-2 text-xs font-bold text-[#565472] sm:text-sm dark:text-[#A5A3C6]"
              >
                <LummeoIcon name={item.icon} className="size-4 text-[#4338CA] dark:text-[#818CF8]" />
                <span>{item.label}</span>
              </div>
            ))}
          </div>
        </section>

        {/* 4. LEVEL EXPLORER (#darajalar) */}
        <section id="darajalar" className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:py-20">
          <div className="max-w-2xl space-y-2.5">
            <span className="inline-flex items-center rounded-full bg-[#EEF2FF] px-3 py-1 text-xs font-extrabold text-[#4338CA] dark:bg-[#4338CA]/30 dark:text-[#A5B4FC]">
              A0 → B2 Yo‘l xaritasi
            </span>
            <h2 className="font-display text-3xl font-extrabold tracking-tight text-[#141328] sm:text-4xl dark:text-[#F5F4FF]">
              Besh bosqich. Noldan B2 gacha bitta aniq yo‘l.
            </h2>
            <p className="text-sm leading-6 text-[#565472] sm:text-base dark:text-[#A5A3C6]">
              Hozirgi darajangizni tanlang va har bir bosqichda aynan nimalarni
              o‘rganishingizni ko‘ring.
            </p>
          </div>

          <div className="mt-7 flex flex-wrap gap-2">
            {(["A0", "A1", "A2", "B1", "B2"] as const).map((lv) => {
              const active = selectedLevel === lv;
              return (
                <button
                  key={lv}
                  type="button"
                  onClick={() => setSelectedLevel(lv)}
                  className={`min-h-[44px] rounded-full border px-5 text-sm font-extrabold transition-all cursor-pointer ${
                    active
                      ? "border-[#4338CA] bg-[#4338CA] text-white shadow-sm dark:border-[#5B52EE] dark:bg-[#5B52EE]"
                      : "border-[#D8D6CE] bg-white text-[#565472] hover:text-[#141328] dark:border-white/15 dark:bg-[#14132B] dark:text-[#A5A3C6] dark:hover:text-white"
                  }`}
                >
                  {lv} daraja
                </button>
              );
            })}
          </div>

          <div className="mt-6 grid gap-6 rounded-[28px] border border-[#E7E5DF] bg-white p-6 shadow-sm lg:grid-cols-12 lg:p-8 dark:border-white/10 dark:bg-[#14132B]">
            <div className="space-y-4 lg:col-span-7">
              <span className="inline-flex items-center rounded-full bg-[#FEF3C7] px-3 py-1 text-xs font-extrabold text-[#92400E] dark:bg-[#3A2B12] dark:text-[#FCD34D]">
                {activeShowcase.badgeUz}
              </span>
              <h3 className="font-display text-2xl font-extrabold text-[#141328] dark:text-[#F5F4FF]">
                {activeShowcase.titleUz}
              </h3>
              <p className="text-sm leading-6 text-[#565472] dark:text-[#A5A3C6]">
                {activeShowcase.goalUz}
              </p>
              <ul className="grid gap-2.5 sm:grid-cols-2">
                {activeShowcase.topics.map((topic) => (
                  <li
                    key={topic}
                    className="flex items-start gap-2 rounded-xl border border-[#E7E5DF] bg-[#FAF9F6] p-3 text-xs font-semibold text-[#141328] dark:border-white/10 dark:bg-[#1C1A3B] dark:text-[#F5F4FF]"
                  >
                    <LummeoIcon name="check" className="mt-0.5 size-4 shrink-0 text-[#16A34A] dark:text-[#4ADE80]" />
                    <span>{topic}</span>
                  </li>
                ))}
              </ul>
              <div className="pt-2">
                <Link
                  href={`/register?next=${encodeURIComponent(activeShowcase.nextHref)}`}
                  className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-[#4338CA] px-5 text-sm font-bold text-white hover:bg-[#3730A3] transition-colors dark:bg-[#5B52EE] dark:hover:bg-[#4F46E5]"
                >
                  {activeShowcase.ctaLabelUz}
                  <LummeoIcon name="arrowRight" className="size-4" />
                </Link>
              </div>
            </div>

            <div className="flex flex-col justify-between rounded-2xl border border-[#E7E5DF] bg-[#F4F3EE] p-5 lg:col-span-5 dark:border-white/10 dark:bg-[#1C1A3B]">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#4338CA] dark:text-[#A5B4FC]">
                    Dars namunasi
                  </span>
                  <button
                    type="button"
                    onClick={() => playGermanAudio(activeShowcase.sampleSentenceDe, "normal")}
                    className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-bold text-[#4338CA] shadow-xs cursor-pointer dark:bg-[#14132B] dark:text-[#A5B4FC]"
                  >
                    <LummeoIcon name="volume" className="size-3.5" />
                    Tinglash
                  </button>
                </div>
                <p className="font-display text-lg font-bold text-[#141328] dark:text-[#F5F4FF]">
                  “{activeShowcase.sampleSentenceDe}”
                </p>
                <p className="text-sm text-[#565472] dark:text-[#A5A3C6]">
                  {activeShowcase.sampleSentenceUz}
                </p>
              </div>
              <div className="mt-5 rounded-xl border border-[#E7E5DF] bg-white p-3.5 dark:border-white/10 dark:bg-[#14132B]">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#B45309] dark:text-[#FCD34D]">
                  O‘zbekcha eslatma
                </p>
                <p className="mt-1 text-xs leading-5 text-[#565472] dark:text-[#A5A3C6]">
                  {activeShowcase.grammarHintUz}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 5. 4 FEATURE BENTO GRID (#imkoniyatlar) */}
        <section id="imkoniyatlar" className="mx-auto max-w-6xl px-4 pb-14 sm:px-6 lg:pb-20">
          <div className="max-w-2xl space-y-2">
            <h2 className="font-display text-3xl font-extrabold tracking-tight text-[#141328] sm:text-4xl dark:text-[#F5F4FF]">
              Nemis tilini yodlab emas, ishlatib o‘rganish uchun.
            </h2>
            <p className="text-sm leading-6 text-[#565472] sm:text-base dark:text-[#A5A3C6]">
              Har bir funksiya o‘zbek tilida so‘zlashuvchi o‘quvchilar duch keladigan
              haqiqiy qiyinchiliklarni (artikl, so‘z tartibi, talaffuz) yechish uchun yaratilgan.
            </p>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            {[
              {
                icon: "clock" as const,
                title: "5–10 daqiqalik qisqa darslar",
                desc: "Tushlik tanaffusiga yoki yo‘lga sig‘adigan ixcham darslar: kartochka, tinglash, gap tuzish, mini-dialog va yozish bir xil ketma-ketlikda takrorlanmaydi.",
              },
              {
                icon: "smartphone" as const,
                title: "Web va Telegram Mini Ilova",
                desc: "Alohida ilova o‘rnatmasdan brauzerda yoki Telegram ichida (/tg) bitta hisob bilan o‘qing — barcha natijalar va streak saqlanadi.",
              },
              {
                icon: "mic" as const,
                title: "Yozib va gapirib mashq qiling",
                desc: "AI Insho matningizni CEFR darajangizga qarab xatolarini ko‘rsatib tuzatadi, Sprechen bo‘limi esa nutqingizni so‘zma-so‘z tahlil qiladi.",
              },
              {
                icon: "search" as const,
                title: "Artikl, IPA va aqlli lug‘at",
                desc: "Har bir ot der (ko‘k), die (pushti), das (yashil) belgilari, Wiktionary/Tatoeba misollari hamda bazada yo‘q so‘zlar uchun AI tarjimasi bilan chiqadi.",
              },
            ].map((card) => (
              <div
                key={card.title}
                className="rounded-[24px] border border-[#E7E5DF] bg-white p-6 shadow-xs dark:border-white/10 dark:bg-[#14132B]"
              >
                <span className="grid size-11 place-items-center rounded-2xl bg-[#EEF2FF] text-[#4338CA] dark:bg-[#4338CA]/30 dark:text-[#A5B4FC]">
                  <LummeoIcon name={card.icon} className="size-5" />
                </span>
                <h3 className="mt-4 font-display text-lg font-extrabold text-[#141328] dark:text-[#F5F4FF]">
                  {card.title}
                </h3>
                <p className="mt-1.5 text-sm leading-6 text-[#565472] dark:text-[#A5A3C6]">
                  {card.desc}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* 6. BRAND-ALIGNED AI REPETITOR SHOWCASE (#ai-repetitor) */}
        <section id="ai-repetitor" className="mx-auto max-w-6xl px-4 pb-14 sm:px-6 lg:pb-20">
          <div className="rounded-[32px] border border-[#2E2B5F] bg-gradient-to-br from-[#171449] via-[#2A2490] to-[#4338CA] p-6 text-white shadow-xl sm:p-10">
            <div className="grid items-center gap-8 lg:grid-cols-12">
              <div className="space-y-5 lg:col-span-6">
                <span className="inline-flex items-center gap-2 rounded-full bg-white/12 px-3 py-1 text-xs font-bold text-[#FDE68A]">
                  <LummeoIcon name="sparkles" className="size-3.5" />
                  OpenAI gpt-4o-mini asosida
                </span>
                <h2 className="font-display text-3xl font-extrabold leading-tight sm:text-4xl">
                  Nemis tilini o‘zbek tili bilan taqqoslab tushuntiradigan sabrli AI Repetitor
                </h2>
                <p className="text-sm leading-6 text-white/80 sm:text-base">
                  Qoidani tushunmadingizmi? Istalgan vaqtda so‘rang yoki do‘kon,
                  shifokor va ish suhbati ssenariylarida jonli mashq qiling.
                </p>
                <ul className="space-y-2 text-sm text-white/90">
                  <li className="flex items-center gap-2">
                    <LummeoIcon name="check" className="size-4 shrink-0 text-[#4ADE80]" />
                    Artikl va so‘z tartibi farqlarini o‘zbekcha qiyos bilan izohlaydi
                  </li>
                  <li className="flex items-center gap-2">
                    <LummeoIcon name="check" className="size-4 shrink-0 text-[#4ADE80]" />
                    Gaplaringizdagi xatolarni muloyim tuzatib, to‘g‘ri shaklini ko‘rsatadi
                  </li>
                  <li className="flex items-center gap-2">
                    <LummeoIcon name="check" className="size-4 shrink-0 text-[#4ADE80]" />
                    Har bir javobni nemischa audio orqali tinglash mumkin
                  </li>
                </ul>
                <div className="pt-1">
                  <Link
                    href="/register?next=/tutor"
                    className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-2xl bg-white px-6 text-sm font-extrabold text-[#171449] shadow-sm hover:bg-[#F4F3EE] transition-colors"
                  >
                    AI Repetitorni sinab ko‘rish
                    <LummeoIcon name="arrowRight" className="size-4" />
                  </Link>
                </div>
              </div>

              <div className="space-y-3 rounded-2xl border border-white/15 bg-[#0F0E2E]/75 p-4 backdrop-blur-sm lg:col-span-6 sm:p-5">
                <div className="flex flex-wrap gap-2">
                  {(["dokonda", "shifokorda", "ish_suhbati"] as const).map((key) => {
                    const active = activeRoleplay === key;
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => setActiveRoleplay(key)}
                        className={`min-h-[36px] rounded-full px-3.5 text-xs font-bold transition-colors cursor-pointer ${
                          active
                            ? "bg-white text-[#171449]"
                            : "bg-white/10 text-white/80 hover:bg-white/20"
                        }`}
                      >
                        {ROLEPLAY_PREVIEWS[key].labelUz}
                      </button>
                    );
                  })}
                </div>

                <p className="text-xs font-semibold text-white/70">
                  Vaziyat: {roleplay.partnerTitleUz}
                </p>

                <div className="flex justify-end">
                  <div className="max-w-[85%] rounded-2xl rounded-tr-sm bg-[#4338CA] px-4 py-2.5 text-sm font-medium text-white">
                    {roleplay.userDe}
                  </div>
                </div>

                <div className="rounded-2xl rounded-tl-sm border border-white/10 bg-white/8 p-4 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-display text-sm font-bold text-white">
                        {roleplay.aiDe}
                      </p>
                      <p className="mt-0.5 text-xs text-white/75">{roleplay.aiUz}</p>
                    </div>
                    <button
                      type="button"
                      aria-label="Javobni tinglash"
                      onClick={() => playGermanAudio(roleplay.aiDe, "normal")}
                      className="grid size-8 shrink-0 place-items-center rounded-lg bg-white/15 text-white hover:bg-white/25 cursor-pointer"
                    >
                      <LummeoIcon name="volume" className="size-4" />
                    </button>
                  </div>
                  <div className="rounded-xl bg-white/10 px-3 py-2 text-xs text-[#FDE68A]">
                    Maslahat: {roleplay.tipUz}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 7. 4-STEP JOURNEY (#jarayon) */}
        <section id="jarayon" className="mx-auto max-w-6xl px-4 pb-14 sm:px-6 lg:pb-20">
          <div className="grid gap-8 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-5">
              <span className="inline-flex items-center rounded-full bg-[#EEF2FF] px-3 py-1 text-xs font-extrabold text-[#4338CA] dark:bg-[#4338CA]/30 dark:text-[#A5B4FC]">
                Qanday ishlaydi?
              </span>
              <h2 className="font-display text-3xl font-extrabold tracking-tight text-[#141328] sm:text-4xl dark:text-[#F5F4FF]">
                Birinchi haftadayoq nemischa gap tuza boshlaysiz.
              </h2>
              <p className="text-sm leading-6 text-[#565472] dark:text-[#A5A3C6]">
                Murakkab darsliklarsiz — hammasi bitta joyda tartib bilan joylashtirilgan.
              </p>
              <div className="flex items-center gap-3 pt-2">
                <LumiMascot pose="cheer" size={64} />
                <p className="text-xs font-semibold text-[#565472] dark:text-[#A5A3C6]">
                  Lumi har kuni maqsadingizni bajarishda yonma-yon yordam beradi.
                </p>
              </div>
            </div>

            <div className="space-y-3 lg:col-span-7">
              {JOURNEY_STEPS.map((st, idx) => {
                const selected = activeStep === idx;
                return (
                  <button
                    key={st.num}
                    type="button"
                    onClick={() => setActiveStep(idx)}
                    className={`w-full rounded-[22px] border p-5 text-left transition-all cursor-pointer ${
                      selected
                        ? "border-[#4338CA] bg-white shadow-md dark:border-[#6366F1] dark:bg-[#14132B]"
                        : "border-[#E7E5DF] bg-white/70 hover:bg-white dark:border-white/10 dark:bg-[#14132B]/60 dark:hover:bg-[#14132B]"
                    }`}
                  >
                    <div className="flex items-start gap-4">
                      <span
                        className={`grid size-9 shrink-0 place-items-center rounded-xl font-mono text-xs font-extrabold ${
                          selected
                            ? "bg-[#4338CA] text-white dark:bg-[#5B52EE]"
                            : "bg-[#F4F3EE] text-[#565472] dark:bg-[#1C1A3B] dark:text-[#A5A3C6]"
                        }`}
                      >
                        {st.num}
                      </span>
                      <div>
                        <h3 className="font-display text-base font-extrabold text-[#141328] sm:text-lg dark:text-[#F5F4FF]">
                          {st.titleUz}
                        </h3>
                        <p className="mt-1 text-xs leading-5 text-[#565472] sm:text-sm sm:leading-6 dark:text-[#A5A3C6]">
                          {st.descUz}
                        </p>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* 8. FREE LEARNING TRACKS */}
        <section className="mx-auto max-w-6xl px-4 pb-14 sm:px-6 lg:pb-20">
          <div className="max-w-2xl space-y-2.5">
            <span className="inline-flex items-center rounded-full bg-[#DCFCE7] px-3 py-1 text-xs font-extrabold text-[#15803D] dark:bg-[#052E16] dark:text-[#6EE7B7]">
              100% Bepul · Hisob ochib boshlang
            </span>
            <h2 className="font-display text-3xl font-extrabold tracking-tight text-[#141328] sm:text-4xl dark:text-[#F5F4FF]">
              Maqsadingizga mos yo‘nalishni tanlang.
            </h2>
          </div>

          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {[
              {
                tag: "A0 · Noldan",
                title: "Mutlaqo boshidan",
                desc: "Alifbo, ä/ö/ü/ß tovushlari va 75 ta yumshoq qisqa dars bilan qo‘rqmasdan boshlang.",
                bullets: ["15 ta mavzu bo‘limi", "375 ta asosiy so‘z", "Tovush viktorinasi"],
                href: "/register?next=/a0",
                cta: "Bepul boshlash",
                featured: false,
              },
              {
                tag: "A1–A2 · Asosiy",
                title: "Kundalik hayot va ish",
                desc: "Rangli artikllar, aqlli lug‘at, AI Repetitor va kundalik rolli suhbatlar bilan tez gapiring.",
                bullets: ["125+ interaktiv dars", "FSRS takrorlash tizimi", "AI Repetitor va Insho"],
                href: "/register?next=/roadmap",
                cta: "Ro‘yxatdan o‘tib boshlash",
                featured: true,
              },
              {
                tag: "A1–B2 · Sinov",
                title: "Imtihonga tayyorgarlik",
                desc: "Goethe, ÖSD va telc uslubidagi 4 ko‘nikmali mock test hamda zaif mavzular tahlili.",
                bullets: ["Hören, Lesen, Schreiben, Sprechen", "Zaif mavzular diagnostikasi", "Ulashiladigan hisobot"],
                href: "/register?next=/tests",
                cta: "Testni sinab ko‘rish",
                featured: false,
              },
            ].map((track) => (
              <div
                key={track.title}
                className={`flex flex-col justify-between rounded-[26px] border p-6 ${
                  track.featured
                    ? "border-[#4338CA] bg-white shadow-lg dark:border-[#6366F1] dark:bg-[#14132B]"
                    : "border-[#E7E5DF] bg-white shadow-xs dark:border-white/10 dark:bg-[#14132B]"
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-extrabold ${
                        track.featured
                          ? "bg-[#EEF2FF] text-[#4338CA] dark:bg-[#4338CA]/30 dark:text-[#A5B4FC]"
                          : "bg-[#F4F3EE] text-[#565472] dark:bg-[#1C1A3B] dark:text-[#A5A3C6]"
                      }`}
                    >
                      {track.tag}
                    </span>
                    <span className="text-xs font-extrabold text-[#15803D] dark:text-[#6EE7B7]">
                      Bepul
                    </span>
                  </div>
                  <h3 className="font-display text-xl font-extrabold text-[#141328] dark:text-[#F5F4FF]">
                    {track.title}
                  </h3>
                  <p className="text-xs leading-5 text-[#565472] sm:text-sm sm:leading-6 dark:text-[#A5A3C6]">
                    {track.desc}
                  </p>
                  <ul className="space-y-2 pt-2">
                    {track.bullets.map((b) => (
                      <li
                        key={b}
                        className="flex items-center gap-2 text-xs font-semibold text-[#141328] dark:text-[#F5F4FF]"
                      >
                        <LummeoIcon name="check" className="size-4 shrink-0 text-[#16A34A] dark:text-[#4ADE80]" />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pt-6">
                  <Link
                    href={track.href}
                    className={`inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl px-4 text-sm font-extrabold transition-colors ${
                      track.featured
                        ? "bg-[#4338CA] text-white hover:bg-[#3730A3] dark:bg-[#5B52EE] dark:hover:bg-[#4F46E5]"
                        : "border border-[#D8D6CE] bg-[#FAF9F6] text-[#141328] hover:bg-[#EFECE6] dark:border-white/15 dark:bg-[#1C1A3B] dark:text-white dark:hover:bg-[#262350]"
                    }`}
                  >
                    {track.cta}
                    <LummeoIcon name="arrowRight" className="size-4" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 9. FAQ ACCORDION (#savollar) */}
        <section id="savollar" className="mx-auto max-w-4xl px-4 pb-16 sm:px-6 lg:pb-20">
          <div className="text-center space-y-2">
            <h2 className="font-display text-3xl font-extrabold tracking-tight text-[#141328] sm:text-4xl dark:text-[#F5F4FF]">
              Savollarga javoblar.
            </h2>
            <p className="text-sm text-[#565472] dark:text-[#A5A3C6]">
              Lummeo haqida eng ko‘p beriladigan savollar
            </p>
          </div>

          <div className="mt-8 space-y-2.5">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={item.q}
                  className="overflow-hidden rounded-2xl border border-[#E7E5DF] bg-white dark:border-white/10 dark:bg-[#14132B]"
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left cursor-pointer"
                  >
                    <h3 className="font-display text-sm font-bold text-[#141328] sm:text-base dark:text-[#F5F4FF]">
                      {item.q}
                    </h3>
                    <LummeoIcon
                      name={isOpen ? "chevronUp" : "chevronDown"}
                      className="size-4 shrink-0 text-[#565472] dark:text-[#A5A3C6]"
                    />
                  </button>
                  {isOpen && (
                    <div className="border-t border-[#E7E5DF] px-5 py-4 text-xs leading-6 text-[#565472] sm:text-sm dark:border-white/10 dark:text-[#A5A3C6]">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* 10. FINAL CTA */}
        <section className="mx-auto max-w-5xl px-4 pb-16 sm:px-6">
          <div className="rounded-[32px] border border-[#2E2B5F] bg-gradient-to-br from-[#171449] via-[#2A2490] to-[#4338CA] px-6 py-10 text-center text-white shadow-xl sm:px-10 sm:py-14">
            <h2 className="mx-auto max-w-2xl font-display text-3xl font-extrabold leading-tight sm:text-4xl">
              Birinchi nemischa gappingizni 5 daqiqada tuzing.
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-white/80 sm:text-base">
              Ro‘yxatdan o‘ting yoki hisobingizga kiring — shaxsiy o‘quv
              panelingiz bir zumda ochiladi.
            </p>
            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/register"
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-2xl bg-white px-6 text-sm font-extrabold text-[#171449] shadow-sm hover:bg-[#F4F3EE] transition-colors"
              >
                Ro‘yxatdan o‘tish
                <LummeoIcon name="arrowRight" className="size-4" />
              </Link>
              <Link
                href="/login"
                className="inline-flex min-h-[48px] items-center justify-center rounded-2xl border border-white/25 bg-white/10 px-6 text-sm font-bold text-white hover:bg-white/20 transition-colors"
              >
                Kirish
              </Link>
            </div>
          </div>
        </section>
      </main>

      {/* MULTI-COLUMN FOOTER */}
      <footer className="border-t border-[#E7E5DF] bg-white/80 py-10 dark:border-white/10 dark:bg-[#14132B]/70">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 sm:grid-cols-2 sm:px-6 lg:grid-cols-4">
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <BrandMark className="h-8 w-8" />
              <span className="font-display text-lg font-extrabold text-[#141328] dark:text-[#F5F4FF]">
                Lummeo
              </span>
            </div>
            <p className="text-xs leading-5 text-[#565472] dark:text-[#A5A3C6]">
              O‘zbek tilida so‘zlashuvchilar uchun nemis tili platformasi —
              lug‘at, darslar, AI Repetitor va daraja testlari.
            </p>
          </div>

          <div className="space-y-2.5 text-xs">
            <p className="font-bold uppercase tracking-wider text-[#141328] dark:text-[#F5F4FF]">
              O‘rganish
            </p>
            <div className="grid gap-1.5 text-[#565472] dark:text-[#A5A3C6]">
              <Link href="/register?next=/a0" className="hover:text-[#141328] dark:hover:text-white">
                0 dan boshlash (A0)
              </Link>
              <Link href="/register?next=/roadmap" className="hover:text-[#141328] dark:hover:text-white">
                Yo‘l xaritasi (A0–C1)
              </Link>
              <Link href="/register?next=/search" className="hover:text-[#141328] dark:hover:text-white">
                Aqlli lug‘at va Qidirish
              </Link>
              <Link href="/register?next=/tests" className="hover:text-[#141328] dark:hover:text-white">
                Sinov testlari (A1–B2)
              </Link>
            </div>
          </div>

          <div className="space-y-2.5 text-xs">
            <p className="font-bold uppercase tracking-wider text-[#141328] dark:text-[#F5F4FF]">
              AI Imkoniyatlar
            </p>
            <div className="grid gap-1.5 text-[#565472] dark:text-[#A5A3C6]">
              <Link href="/register?next=/tutor" className="hover:text-[#141328] dark:hover:text-white">
                AI Repetitor
              </Link>
              <Link href="/register?next=/ai-essay" className="hover:text-[#141328] dark:hover:text-white">
                AI Insho tekshiruvi
              </Link>
              <Link href="/register?next=/speaking" className="hover:text-[#141328] dark:hover:text-white">
                Sprechen (Talaffuz)
              </Link>
              <Link href="/register?next=/ai-translate" className="hover:text-[#141328] dark:hover:text-white">
                Rasm va Gap tarjimasi
              </Link>
            </div>
          </div>

          <div className="space-y-2.5 text-xs">
            <p className="font-bold uppercase tracking-wider text-[#141328] dark:text-[#F5F4FF]">
              Platforma
            </p>
            <div className="grid gap-1.5 text-[#565472] dark:text-[#A5A3C6]">
              <Link href="/login" className="hover:text-[#141328] dark:hover:text-white">
                Kirish
              </Link>
              <Link href="/register" className="hover:text-[#141328] dark:hover:text-white">
                Ro‘yxatdan o‘tish
              </Link>
              <Link href="/about" className="hover:text-[#141328] dark:hover:text-white">
                Ilova haqida va litsenziyalar
              </Link>
              <Link href="/privacy" className="hover:text-[#141328] dark:hover:text-white">
                Maxfiylik siyosati
              </Link>
              <Link href="/terms" className="hover:text-[#141328] dark:hover:text-white">
                Foydalanish shartlari
              </Link>
            </div>
          </div>
        </div>

        <div className="mx-auto mt-8 flex max-w-6xl flex-wrap items-center justify-between gap-3 border-t border-[#E7E5DF] px-4 pt-5 text-xs text-[#565472] sm:px-6 dark:border-white/10 dark:text-[#A5A3C6]">
          <span>© 2026 Lummeo · Oz-ozdan, muntazam o‘rganamiz.</span>
          <span>A0–B2 · DE ↔ UZ</span>
        </div>
      </footer>
    </div>
  );
}
