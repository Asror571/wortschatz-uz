"use client";

import React, { useState } from "react";
import Link from "next/link";
import { BrandLogo, BrandMark } from "@/components/design/brand";
import {
  ArticleChip,
  Badge,
  LumiMascot,
  LummeoButton,
  LummeoIcon,
} from "@/components/lummeo";
import { playGermanAudio } from "@/components/search/word-detail-sheet";
import { markPanelEntered } from "@/lib/auth/panel-gate";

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
  ctaHref: string;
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
    ctaHref: "/a0",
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
    ctaHref: "/roadmap",
    ctaLabelUz: "A1 yo‘lini ochish",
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
    ctaHref: "/roadmap",
    ctaLabelUz: "A2 mavzularini ko‘rish",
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
    sampleSentenceDe: "Obwohl die Aufgabe schwer war, habe ich viel Erfahrung gesammelt.",
    sampleSentenceUz: "Vazifa qiyin bo‘lsa-da, men katta tajriba orttirdim.",
    grammarHintUz:
      "'Obwohl' bog‘lovchisi ergash gapda tuslangan fe’lni gap oxiriga suradi.",
    ctaHref: "/tests",
    ctaLabelUz: "B1 mock testini sinash",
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
    sampleSentenceDe: "Je mehr man übt, desto sicherer spricht man Deutsch.",
    sampleSentenceUz: "Qancha ko‘p mashq qilsangiz, shuncha ishonchli gapirasiz.",
    grammarHintUz:
      "‘Je’ qismida fe’l oxirida, ‘desto’ qismida esa sifatdan darhol keyin keladi.",
    ctaHref: "/tests",
    ctaLabelUz: "B2 tayyorgarlikni tekshirish",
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
    titleUz: "Ro‘yxatdan o‘ting yoki darajangizni tanlang",
    descUz:
      "Noldan boshlovchimisiz yoki asosiy bilimingiz bormi? 1 daqiqalik kirish orqali o‘zingizga mos A0–B2 yo‘lini tanlaysiz va shaxsiy panel ochiladi.",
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
    a: "Ha! A0 bo‘limi aynan noldan boshlovchilar uchun tuzilgan: avval alifbo, ä/ö/ü/ß talaffuzi, keyin esa taymersiz, har biri 5 so‘zdan iborat 75 ta yumshoq darsdan boshlaysiz.",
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
    a: "Ha! Lummeo veb-saytdan tashqari Telegram ichida ham mini ilova (/tg) sifatida ishlaydi — alohida dastur o‘rnatish shart emas.",
  },
  {
    q: "Ro‘yxatdan o‘tish qanday ishlaydi?",
    a: "‘Bepul boshlash’ yoki ‘Kirish’ tugmasini bossangiz, Google, Telegram, Apple, telefon raqami orqali kirishingiz yoki mehmon sifatida darhol asosiy o‘quv panelini ochishingiz mumkin.",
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

  const activeShowcase = LEVEL_SHOWCASES[selectedLevel];
  const roleplay = ROLEPLAY_PREVIEWS[activeRoleplay];

  function toggleTheme() {
    if (typeof document === "undefined") return;
    const isDark = document.documentElement.dataset.theme === "dark";
    const next = isDark ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    document.cookie = `wortschatz_theme=${next}; Path=/; Max-Age=31536000; SameSite=Lax`;
  }

  return (
    <div className="min-h-dvh overflow-x-hidden bg-[var(--bg)] text-[var(--text)]">
      {/* 1. STICKY HEADER */}
      <header className="sticky top-0 z-40 border-b border-[var(--line)] bg-[var(--bg)]/85 backdrop-blur-lg">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
          <Link href="/" className="shrink-0" aria-label="Lummeo bosh sahifa">
            <BrandLogo compact />
          </Link>

          <nav
            aria-label="Sahifa bo‘limlari"
            className="hidden items-center gap-6 text-sm font-semibold text-[var(--muted)] md:flex"
          >
            <a href="#darajalar" className="hover:text-[var(--text)] transition-colors">
              Darajalar
            </a>
            <a href="#imkoniyatlar" className="hover:text-[var(--text)] transition-colors">
              Imkoniyatlar
            </a>
            <a href="#ai-repetitor" className="hover:text-[var(--text)] transition-colors">
              AI Repetitor
            </a>
            <a href="#jarayon" className="hover:text-[var(--text)] transition-colors">
              Qanday ishlaydi
            </a>
            <a href="#savollar" className="hover:text-[var(--text)] transition-colors">
              Savollar
            </a>
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Mavzuni almashtirish"
              className="grid size-10 place-items-center rounded-xl border border-[var(--line)] bg-[var(--card)] text-[var(--muted)] hover:text-[var(--text)] transition-colors cursor-pointer"
            >
              <LummeoIcon name="moon" className="size-4" />
            </button>

            <Link
              href="/login"
              className="hidden sm:inline-flex min-h-[40px] items-center rounded-xl px-3.5 text-sm font-bold text-[var(--text)] hover:bg-[var(--soft)] transition-colors"
            >
              Kirish
            </Link>

            <Link href="/onboarding" className="hidden sm:inline-flex">
              <LummeoButton size="sm">Bepul boshlash</LummeoButton>
            </Link>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Menyuni ochish"
              aria-expanded={mobileMenuOpen}
              className="grid size-10 place-items-center rounded-xl border border-[var(--line)] bg-[var(--card)] text-[var(--text)] md:hidden cursor-pointer"
            >
              <LummeoIcon name={mobileMenuOpen ? "x" : "grid"} className="size-5" />
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="border-t border-[var(--line)] bg-[var(--card)] px-4 py-4 md:hidden">
            <nav className="grid gap-2 text-sm font-semibold">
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
                  className="rounded-xl px-3 py-2.5 text-[var(--text)] hover:bg-[var(--soft)]"
                >
                  {item.label}
                </a>
              ))}
              <div className="mt-2 grid grid-cols-2 gap-2 pt-2 border-t border-[var(--line)]">
                <Link
                  href="/login"
                  className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-[var(--line-strong)] bg-[var(--bg)] text-sm font-bold text-[var(--text)]"
                >
                  Kirish
                </Link>
                <Link
                  href="/onboarding"
                  className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-[#4338CA] text-sm font-bold text-white"
                >
                  Boshlash
                </Link>
              </div>
            </nav>
          </div>
        )}
      </header>

      <main>
        {/* 2. HERO SECTION */}
        <section className="relative mx-auto max-w-6xl px-4 pt-8 pb-12 sm:px-6 lg:pt-14 lg:pb-16">
          <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
            {/* Left Copy */}
            <div className="space-y-6 lg:col-span-6">
              <Link
                href="/tutor"
                className="inline-flex max-w-full items-center gap-2 rounded-full border border-[var(--line)] bg-[var(--card)] px-3 py-1.5 text-xs font-bold text-[var(--text)] shadow-xs hover:border-[#4338CA]/40 transition-colors"
              >
                <span className="rounded-full bg-[#FEF3C7] px-2 py-0.5 text-[11px] font-extrabold text-[#B45309]">
                  Yangi
                </span>
                <span className="truncate">OpenAI Repetitor ulandi — 100% bepul</span>
                <LummeoIcon name="arrowRight" className="size-3.5 shrink-0 text-[#4338CA]" />
              </Link>

              <h1 className="font-display text-4xl font-extrabold leading-[1.1] tracking-tight text-[var(--text)] sm:text-5xl lg:text-[54px]">
                Nemis tili A0 dan B2 gacha.{" "}
                <span className="relative inline-block">
                  <span className="relative z-10">Ishonch bilan</span>
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-1 -z-0 h-3 rounded-sm bg-[#F59E0B]/35"
                  />
                </span>{" "}
                gapiring.
              </h1>

              <p className="max-w-xl text-base leading-7 text-[var(--muted)] sm:text-lg">
                O‘zbek tilida aniq izohlar,{" "}
                <ArticleChip article="der" size="sm" />{" "}
                <ArticleChip article="die" size="sm" />{" "}
                <ArticleChip article="das" size="sm" /> rangli artikl tizimi, 125+
                interaktiv dars, jonli AI Repetitor va Goethe / ÖSD / telc formatidagi
                mashq testlari.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link href="/onboarding">
                  <LummeoButton size="lg">
                    Bepul boshlash
                    <LummeoIcon name="arrowRight" className="size-4" />
                  </LummeoButton>
                </Link>
                <Link href="/login">
                  <LummeoButton size="lg" variant="secondary">
                    Ro‘yxatdan o‘tish / Kirish
                  </LummeoButton>
                </Link>
                <Link
                  href="/app"
                  onClick={() => markPanelEntered()}
                  className="inline-flex min-h-[44px] items-center gap-1.5 px-2 text-sm font-bold text-[var(--indigo)] hover:underline"
                >
                  Panelni ko‘rish
                  <LummeoIcon name="chevronRight" className="size-4" />
                </Link>
              </div>

              {/* Honest real curriculum highlights (no fabricated claims) */}
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-2 text-xs font-semibold text-[var(--muted)]">
                <span className="inline-flex items-center gap-1.5">
                  <LummeoIcon name="check" className="size-4 text-[#22C55E]" />
                  825+ tekshirilgan so‘z
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <LummeoIcon name="check" className="size-4 text-[#22C55E]" />
                  125 ta A0–A1 dars
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <LummeoIcon name="check" className="size-4 text-[#22C55E]" />
                  Web + Telegram Mini Ilova
                </span>
              </div>
            </div>

            {/* Right Interactive Panel Preview */}
            <div className="relative lg:col-span-6">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-4 -z-10 rounded-[36px] bg-gradient-to-br from-[#4338CA]/12 via-[#F59E0B]/10 to-transparent blur-2xl"
              />

              <div className="rounded-[28px] border border-[var(--line)] bg-[var(--card)] p-5 shadow-xl sm:p-6">
                {/* Preview Top Row */}
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold text-[var(--muted)]">
                      Guten Tag! · O‘quv paneli ko‘rinishi
                    </p>
                    <p className="font-display text-lg font-extrabold text-[var(--text)]">
                      Kunlik mashq yo‘lingiz
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FEF3C7] px-3 py-1 text-xs font-extrabold text-[#B45309]">
                    <LummeoIcon name="flame" className="size-3.5" />
                    Seriya + Himoya
                  </span>
                </div>

                {/* Interactive Level Pills inside Hero Preview */}
                <div className="mt-4 grid grid-cols-5 gap-1.5 rounded-2xl bg-[var(--soft)] p-1.5">
                  {(["A0", "A1", "A2", "B1", "B2"] as const).map((lv) => {
                    const active = selectedLevel === lv;
                    return (
                      <button
                        key={lv}
                        type="button"
                        onClick={() => setSelectedLevel(lv)}
                        className={`min-h-[38px] rounded-xl text-xs font-extrabold transition-all cursor-pointer ${
                          active
                            ? "bg-[#4338CA] text-white shadow-xs"
                            : "text-[var(--muted)] hover:text-[var(--text)]"
                        }`}
                      >
                        {lv}
                      </button>
                    );
                  })}
                </div>

                {/* Live Word / Lesson Card */}
                <div className="mt-4 rounded-2xl border border-[var(--line)] bg-[var(--bg)] p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        {activeShowcase.sampleArticle && (
                          <ArticleChip article={activeShowcase.sampleArticle} size="sm" />
                        )}
                        <span className="text-xs font-semibold text-[var(--muted)]">
                          {activeShowcase.level} namunasi
                        </span>
                      </div>
                      <p className="font-display text-xl font-extrabold text-[var(--text)]">
                        {activeShowcase.sampleWordDe}{" "}
                        <span className="text-base font-semibold text-[var(--muted)]">
                          — {activeShowcase.sampleWordUz}
                        </span>
                      </p>
                    </div>
                    <button
                      type="button"
                      aria-label="Nemischa talaffuzni tinglash"
                      onClick={() => playGermanAudio(activeShowcase.sampleSentenceDe, "normal")}
                      className="grid size-10 shrink-0 place-items-center rounded-xl bg-[var(--indigo-soft)] text-[var(--indigo)] hover:opacity-90 cursor-pointer"
                    >
                      <LummeoIcon name="volume" className="size-5" />
                    </button>
                  </div>
                  <p className="mt-2 text-sm font-medium text-[var(--text)]">
                    “{activeShowcase.sampleSentenceDe}”
                  </p>
                  <p className="mt-0.5 text-xs text-[var(--muted)]">
                    {activeShowcase.sampleSentenceUz}
                  </p>
                </div>

                {/* 3 Mini Platform Metrics */}
                <div className="mt-4 grid grid-cols-3 gap-2.5 text-center">
                  <div className="rounded-xl border border-[var(--line)] bg-[var(--bg)] px-2 py-2.5">
                    <p className="font-mono text-base font-extrabold text-[var(--text)]">825+</p>
                    <p className="text-[11px] font-medium text-[var(--muted)]">A0–A1 so‘z</p>
                  </div>
                  <div className="rounded-xl border border-[var(--line)] bg-[var(--bg)] px-2 py-2.5">
                    <p className="font-mono text-base font-extrabold text-[var(--text)]">125</p>
                    <p className="text-[11px] font-medium text-[var(--muted)]">Qisqa dars</p>
                  </div>
                  <div className="rounded-xl border border-[var(--line)] bg-[var(--bg)] px-2 py-2.5">
                    <p className="font-mono text-base font-extrabold text-[var(--text)]">4 ta</p>
                    <p className="text-[11px] font-medium text-[var(--muted)]">Mock ko‘nikma</p>
                  </div>
                </div>

                {/* Floating Dark AI Repetitor Card */}
                <div className="mt-4 rounded-2xl bg-[#100F26] p-4 text-white shadow-lg">
                  <div className="flex items-center justify-between gap-2 text-[11px] font-bold text-[#FCD34D]">
                    <span className="inline-flex items-center gap-1.5">
                      <LummeoIcon name="sparkles" className="size-3.5" />
                      AI Repetitor · Qiyosiy izoh
                    </span>
                    <Link href="/tutor" className="text-white/80 hover:text-white underline">
                      Savol berish →
                    </Link>
                  </div>
                  <p className="mt-1.5 text-xs leading-5 text-white/90">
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
          className="border-y border-[var(--line)] bg-[var(--card)]/70 py-4"
        >
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-x-6 gap-y-3 px-4 sm:px-6">
            {CAPABILITY_RIBBON.map((item) => (
              <div
                key={item.label}
                className="inline-flex items-center gap-2 text-xs font-bold text-[var(--muted)] sm:text-sm"
              >
                <LummeoIcon name={item.icon} className="size-4 text-[var(--indigo)]" />
                <span>{item.label}</span>
              </div>
            ))}
          </div>
        </section>

        {/* 4. LEVEL EXPLORER (#darajalar) */}
        <section id="darajalar" className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:py-20">
          <div className="max-w-2xl space-y-2">
            <Badge tone="indigo">A0 → B2 Yo‘l xaritasi</Badge>
            <h2 className="font-display text-3xl font-extrabold tracking-tight text-[var(--text)] sm:text-4xl">
              Besh bosqich. Noldan B2 gacha bitta aniq yo‘l.
            </h2>
            <p className="text-sm leading-6 text-[var(--muted)] sm:text-base">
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
                      ? "border-[#4338CA] bg-[#4338CA] text-white shadow-sm"
                      : "border-[var(--line-strong)] bg-[var(--card)] text-[var(--muted)] hover:text-[var(--text)]"
                  }`}
                >
                  {lv} daraja
                </button>
              );
            })}
          </div>

          <div className="mt-6 grid gap-6 rounded-[28px] border border-[var(--line)] bg-[var(--card)] p-6 shadow-sm lg:grid-cols-12 lg:p-8">
            <div className="space-y-4 lg:col-span-7">
              <Badge tone="amber">{activeShowcase.badgeUz}</Badge>
              <h3 className="font-display text-2xl font-extrabold text-[var(--text)]">
                {activeShowcase.titleUz}
              </h3>
              <p className="text-sm leading-6 text-[var(--muted)]">
                {activeShowcase.goalUz}
              </p>
              <ul className="grid gap-2.5 sm:grid-cols-2">
                {activeShowcase.topics.map((topic) => (
                  <li
                    key={topic}
                    className="flex items-start gap-2 rounded-xl border border-[var(--line)] bg-[var(--bg)] p-3 text-xs font-semibold text-[var(--text)]"
                  >
                    <LummeoIcon name="check" className="mt-0.5 size-4 shrink-0 text-[#22C55E]" />
                    <span>{topic}</span>
                  </li>
                ))}
              </ul>
              <div className="pt-2">
                <Link
                  href={activeShowcase.ctaHref}
                  onClick={() => markPanelEntered()}
                >
                  <LummeoButton>
                    {activeShowcase.ctaLabelUz}
                    <LummeoIcon name="arrowRight" className="size-4" />
                  </LummeoButton>
                </Link>
              </div>
            </div>

            <div className="flex flex-col justify-between rounded-2xl border border-[var(--line)] bg-[var(--soft)] p-5 lg:col-span-5">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-[var(--indigo)]">
                    Dars namunasi
                  </span>
                  <button
                    type="button"
                    onClick={() => playGermanAudio(activeShowcase.sampleSentenceDe, "normal")}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[var(--card)] px-3 py-1 text-xs font-bold text-[var(--indigo)] shadow-xs cursor-pointer"
                  >
                    <LummeoIcon name="volume" className="size-3.5" />
                    Tinglash
                  </button>
                </div>
                <p className="font-display text-lg font-bold text-[var(--text)]">
                  “{activeShowcase.sampleSentenceDe}”
                </p>
                <p className="text-sm text-[var(--muted)]">
                  {activeShowcase.sampleSentenceUz}
                </p>
              </div>
              <div className="mt-5 rounded-xl border border-[var(--line)] bg-[var(--card)] p-3.5">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#B45309]">
                  O‘zbekcha eslatma
                </p>
                <p className="mt-1 text-xs leading-5 text-[var(--muted)]">
                  {activeShowcase.grammarHintUz}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 5. 4 FEATURE BENTO GRID (#imkoniyatlar) */}
        <section id="imkoniyatlar" className="mx-auto max-w-6xl px-4 pb-14 sm:px-6 lg:pb-20">
          <div className="max-w-2xl space-y-2">
            <h2 className="font-display text-3xl font-extrabold tracking-tight text-[var(--text)] sm:text-4xl">
              Nemis tilini yodlab emas, ishlatib o‘rganish uchun.
            </h2>
            <p className="text-sm leading-6 text-[var(--muted)] sm:text-base">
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
                tone: "bg-[#EEF0FF] text-[#4338CA]",
              },
              {
                icon: "smartphone" as const,
                title: "Web va Telegram Mini Ilova",
                desc: "Alohida ilova o‘rnatmasdan brauzerda yoki Telegram ichida (/tg) bitta bosish bilan o‘qing — barcha natijalar va streak saqlanadi.",
                tone: "bg-[#ECFDF5] text-[#15803D]",
              },
              {
                icon: "mic" as const,
                title: "Yozib va gapirib mashq qiling",
                desc: "AI Insho matningizni CEFR darajangizga qarab xatolarini ko‘rsatib tuzatadi, Sprechen bo‘limi esa nutqingizni so‘zma-so‘z tahlil qiladi.",
                tone: "bg-[#FFFBEB] text-[#B45309]",
              },
              {
                icon: "search" as const,
                title: "Artikl, IPA va aqlli lug‘at",
                desc: "Har bir ot der (ko‘k), die (pushti), das (yashil) belgilari, Wiktionary/Tatoeba misollari hamda bazada yo‘q so‘zlar uchun AI tarjimasi bilan chiqadi.",
                tone: "bg-[#FFF1F3] text-[#BE123C]",
              },
            ].map((card) => (
              <div
                key={card.title}
                className="rounded-[24px] border border-[var(--line)] bg-[var(--card)] p-6 shadow-xs"
              >
                <span className={`grid size-11 place-items-center rounded-2xl ${card.tone}`}>
                  <LummeoIcon name={card.icon} className="size-5" />
                </span>
                <h3 className="mt-4 font-display text-lg font-extrabold text-[var(--text)]">
                  {card.title}
                </h3>
                <p className="mt-1.5 text-sm leading-6 text-[var(--muted)]">
                  {card.desc}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* 6. DARK SPOTLIGHT: AI REPETITOR SHOWCASE (#ai-repetitor) */}
        <section id="ai-repetitor" className="mx-auto max-w-6xl px-4 pb-14 sm:px-6 lg:pb-20">
          <div className="rounded-[32px] bg-gradient-to-br from-[#100F26] via-[#1B1746] to-[#2B246E] p-6 text-white shadow-xl sm:p-10">
            <div className="grid items-center gap-8 lg:grid-cols-12">
              <div className="space-y-5 lg:col-span-6">
                <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-bold text-[#FCD34D]">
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
                    <LummeoIcon name="check" className="size-4 text-[#4ADE80]" />
                    Artikl va so‘z tartibi farqlarini o‘zbekcha qiyos bilan izohlaydi
                  </li>
                  <li className="flex items-center gap-2">
                    <LummeoIcon name="check" className="size-4 text-[#4ADE80]" />
                    Gaplaringizdagi xatolarni muloyim tuzatib, to‘g‘ri shaklini ko‘rsatadi
                  </li>
                  <li className="flex items-center gap-2">
                    <LummeoIcon name="check" className="size-4 text-[#4ADE80]" />
                    Har bir javobni nemischa audio orqali tinglash mumkin
                  </li>
                </ul>
                <div className="pt-1">
                  <Link href="/tutor">
                    <LummeoButton variant="amber" size="lg">
                      AI Repetitorni sinab ko‘rish
                      <LummeoIcon name="arrowRight" className="size-4" />
                    </LummeoButton>
                  </Link>
                </div>
              </div>

              <div className="space-y-3 rounded-2xl border border-white/15 bg-white/5 p-4 backdrop-blur-sm lg:col-span-6 sm:p-5">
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
                            ? "bg-[#F59E0B] text-[#100F26]"
                            : "bg-white/10 text-white/80 hover:bg-white/20"
                        }`}
                      >
                        {ROLEPLAY_PREVIEWS[key].labelUz}
                      </button>
                    );
                  })}
                </div>

                <p className="text-xs font-semibold text-white/60">
                  Vaziyat: {roleplay.partnerTitleUz}
                </p>

                <div className="flex justify-end">
                  <div className="max-w-[85%] rounded-2xl rounded-tr-sm bg-[#4338CA] px-4 py-2.5 text-sm font-medium text-white">
                    {roleplay.userDe}
                  </div>
                </div>

                <div className="rounded-2xl rounded-tl-sm border border-white/10 bg-[#17153B] p-4 space-y-2">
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
                      className="grid size-8 shrink-0 place-items-center rounded-lg bg-white/10 text-[#FCD34D] hover:bg-white/20 cursor-pointer"
                    >
                      <LummeoIcon name="volume" className="size-4" />
                    </button>
                  </div>
                  <div className="rounded-xl bg-white/5 px-3 py-2 text-xs text-[#FCD34D]">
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
              <Badge tone="indigo">Qanday ishlaydi?</Badge>
              <h2 className="font-display text-3xl font-extrabold tracking-tight text-[var(--text)] sm:text-4xl">
                Birinchi haftadayoq nemischa gap tuza boshlaysiz.
              </h2>
              <p className="text-sm leading-6 text-[var(--muted)]">
                Murakkab darsliklarsiz — hammasi bitta joyda tartib bilan joylashtirilgan.
              </p>
              <div className="flex items-center gap-3 pt-2">
                <LumiMascot pose="cheer" size={64} />
                <p className="text-xs font-semibold text-[var(--muted)]">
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
                        ? "border-[#4338CA] bg-[var(--card)] shadow-md"
                        : "border-[var(--line)] bg-[var(--card)]/60 hover:bg-[var(--card)]"
                    }`}
                  >
                    <div className="flex items-start gap-4">
                      <span
                        className={`grid size-9 shrink-0 place-items-center rounded-xl font-mono text-xs font-extrabold ${
                          selected
                            ? "bg-[#4338CA] text-white"
                            : "bg-[var(--soft)] text-[var(--muted)]"
                        }`}
                      >
                        {st.num}
                      </span>
                      <div>
                        <h3 className="font-display text-base font-extrabold text-[var(--text)] sm:text-lg">
                          {st.titleUz}
                        </h3>
                        <p className="mt-1 text-xs leading-5 text-[var(--muted)] sm:text-sm sm:leading-6">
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
          <div className="max-w-2xl space-y-2">
            <Badge tone="success">100% Bepul · Hech qanday to‘lovsiz</Badge>
            <h2 className="font-display text-3xl font-extrabold tracking-tight text-[var(--text)] sm:text-4xl">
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
                href: "/onboarding",
                cta: "Bepul boshlash",
                featured: false,
              },
              {
                tag: "A1–A2 · Asosiy",
                title: "Kundalik hayot va ish",
                desc: "Rangli artikllar, aqlli lug‘at, AI Repetitor va kundalik rolli suhbatlar bilan tez gapiring.",
                bullets: ["125+ interaktiv dars", "FSRS takrorlash tizimi", "AI Repetitor va Insho"],
                href: "/onboarding",
                cta: "Ro‘yxatdan o‘tib boshlash",
                featured: true,
              },
              {
                tag: "A1–B2 · Sinov",
                title: "Imtihonga tayyorgarlik",
                desc: "Goethe, ÖSD va telc uslubidagi 4 ko‘nikmali mock test hamda zaif mavzular tahlili.",
                bullets: ["Hören, Lesen, Schreiben, Sprechen", "Zaif mavzular diagnostikasi", "Ulashiladigan hisobot"],
                href: "/tests",
                cta: "Testni sinab ko‘rish",
                featured: false,
              },
            ].map((track) => (
              <div
                key={track.title}
                className={`flex flex-col justify-between rounded-[26px] border p-6 ${
                  track.featured
                    ? "border-[#4338CA] bg-[var(--card)] shadow-lg"
                    : "border-[var(--line)] bg-[var(--card)] shadow-xs"
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <Badge tone={track.featured ? "indigo" : "amber"}>{track.tag}</Badge>
                    <span className="text-xs font-extrabold text-[#15803D] dark:text-[#6EE7B7]">
                      Bepul
                    </span>
                  </div>
                  <h3 className="font-display text-xl font-extrabold text-[var(--text)]">
                    {track.title}
                  </h3>
                  <p className="text-xs leading-5 text-[var(--muted)] sm:text-sm sm:leading-6">
                    {track.desc}
                  </p>
                  <ul className="space-y-2 pt-2">
                    {track.bullets.map((b) => (
                      <li key={b} className="flex items-center gap-2 text-xs font-semibold text-[var(--text)]">
                        <LummeoIcon name="check" className="size-4 shrink-0 text-[#22C55E]" />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pt-6">
                  <Link
                    href={track.href}
                    onClick={() => {
                      if (track.href === "/tests") markPanelEntered();
                    }}
                  >
                    <LummeoButton
                      fullWidth
                      variant={track.featured ? "primary" : "secondary"}
                    >
                      {track.cta}
                      <LummeoIcon name="arrowRight" className="size-4" />
                    </LummeoButton>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 9. FAQ ACCORDION (#savollar) */}
        <section id="savollar" className="mx-auto max-w-4xl px-4 pb-16 sm:px-6 lg:pb-20">
          <div className="text-center space-y-2">
            <h2 className="font-display text-3xl font-extrabold tracking-tight text-[var(--text)] sm:text-4xl">
              Savollarga javoblar.
            </h2>
            <p className="text-sm text-[var(--muted)]">
              Lummeo haqida eng ko‘p beriladigan savollar
            </p>
          </div>

          <div className="mt-8 space-y-2.5">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={item.q}
                  className="rounded-2xl border border-[var(--line)] bg-[var(--card)] overflow-hidden"
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left cursor-pointer"
                  >
                    <h3 className="font-display text-sm font-bold text-[var(--text)] sm:text-base">
                      {item.q}
                    </h3>
                    <LummeoIcon
                      name={isOpen ? "chevronUp" : "chevronDown"}
                      className="size-4 shrink-0 text-[var(--muted)]"
                    />
                  </button>
                  {isOpen && (
                    <div className="border-t border-[var(--line)] px-5 py-4 text-xs leading-6 text-[var(--muted)] sm:text-sm">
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
          <div className="rounded-[32px] border border-[var(--line)] bg-gradient-to-br from-[#4338CA] to-[#241F5E] px-6 py-10 text-center text-white shadow-xl sm:px-10 sm:py-14">
            <h2 className="mx-auto max-w-2xl font-display text-3xl font-extrabold leading-tight sm:text-4xl">
              Birinchi nemischa gappingizni 5 daqiqada tuzing.
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-white/80 sm:text-base">
              Ro‘yxatdan o‘ting yoki darhol bepul boshlang — shaxsiy o‘quv
              panelingiz bir zumda ochiladi.
            </p>
            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <Link href="/onboarding">
                <LummeoButton variant="amber" size="lg">
                  Bepul boshlash
                  <LummeoIcon name="arrowRight" className="size-4" />
                </LummeoButton>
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
      <footer className="border-t border-[var(--line)] bg-[var(--card)]/80 py-10">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 sm:grid-cols-2 sm:px-6 lg:grid-cols-4">
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <BrandMark className="h-8 w-8" />
              <span className="font-display text-lg font-extrabold text-[var(--text)]">
                Lummeo
              </span>
            </div>
            <p className="text-xs leading-5 text-[var(--muted)]">
              O‘zbek tilida so‘zlashuvchilar uchun nemis tili platformasi —
              lug‘at, darslar, AI Repetitor va daraja testlari.
            </p>
          </div>

          <div className="space-y-2.5 text-xs">
            <p className="font-bold uppercase tracking-wider text-[var(--text)]">
              O‘rganish
            </p>
            <div className="grid gap-1.5 text-[var(--muted)]">
              <Link href="/a0" onClick={() => markPanelEntered()} className="hover:text-[var(--text)]">
                0 dan boshlash (A0)
              </Link>
              <Link href="/roadmap" onClick={() => markPanelEntered()} className="hover:text-[var(--text)]">
                Yo‘l xaritasi (A0–C1)
              </Link>
              <Link href="/search" onClick={() => markPanelEntered()} className="hover:text-[var(--text)]">
                Aqlli lug‘at va Qidirish
              </Link>
              <Link href="/tests" onClick={() => markPanelEntered()} className="hover:text-[var(--text)]">
                Sinov testlari (A1–B2)
              </Link>
            </div>
          </div>

          <div className="space-y-2.5 text-xs">
            <p className="font-bold uppercase tracking-wider text-[var(--text)]">
              AI Imkoniyatlar
            </p>
            <div className="grid gap-1.5 text-[var(--muted)]">
              <Link href="/tutor" onClick={() => markPanelEntered()} className="hover:text-[var(--text)]">
                AI Repetitor
              </Link>
              <Link href="/ai-essay" onClick={() => markPanelEntered()} className="hover:text-[var(--text)]">
                AI Insho tekshiruvi
              </Link>
              <Link href="/speaking" onClick={() => markPanelEntered()} className="hover:text-[var(--text)]">
                Sprechen (Talaffuz)
              </Link>
              <Link href="/ai-translate" onClick={() => markPanelEntered()} className="hover:text-[var(--text)]">
                Rasm va Gap tarjimasi
              </Link>
            </div>
          </div>

          <div className="space-y-2.5 text-xs">
            <p className="font-bold uppercase tracking-wider text-[var(--text)]">
              Platforma
            </p>
            <div className="grid gap-1.5 text-[var(--muted)]">
              <Link href="/tg" className="hover:text-[var(--text)]">
                Telegram Mini Ilova
              </Link>
              <Link href="/about" className="hover:text-[var(--text)]">
                Ilova haqida va litsenziyalar
              </Link>
              <Link href="/privacy" className="hover:text-[var(--text)]">
                Maxfiylik siyosati
              </Link>
              <Link href="/terms" className="hover:text-[var(--text)]">
                Foydalanish shartlari
              </Link>
            </div>
          </div>
        </div>

        <div className="mx-auto mt-8 flex max-w-6xl flex-wrap items-center justify-between gap-3 border-t border-[var(--line)] px-4 pt-5 text-xs text-[var(--muted)] sm:px-6">
          <span>© 2026 Lummeo · Oz-ozdan, muntazam o‘rganamiz.</span>
          <span>A0–B2 · DE ↔ UZ</span>
        </div>
      </footer>
    </div>
  );
}
