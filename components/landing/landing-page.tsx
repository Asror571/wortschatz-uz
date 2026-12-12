"use client";

import React, { useState } from "react";
import Link from "next/link";
import { BrandLogo, BrandMark } from "@/components/design/brand";
import {
  ArticleChip,
  LumiMascot,
  LummeoIcon,
  type LumiPose,
} from "@/components/lummeo";
import { playGermanAudio } from "@/components/search/word-detail-sheet";
import { useThemeMode } from "@/lib/preferences/use-theme-mode";

type PreviewLevel = "A0" | "A1" | "A2" | "B1" | "B2" | "C1";
type RoleplayKey = "dokonda" | "shifokorda" | "ish_suhbati";

interface LevelShowcase {
  level: PreviewLevel;
  pose: LumiPose;
  lumiSayUz: string;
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
    pose: "wave",
    lumiSayUz: "Salom! Harflardan qo‘rqmang — 5 daqiqada o‘qishni boshlaymiz!",
    titleUz: "Noldan boshlash — Alifbo va eng kerakli so‘zlar",
    badgeUz: "15 ta bo‘lim · 75 ta qisqa dars · 375 ta so‘z",
    goalUz:
      "Nemis harflari (ä, ö, ü, ß) qanday o‘qilishidan tortib, salomlashish, sonlar va kundalik eng ko‘p ishlatiladigan 375 ta so‘zgacha shoshilmasdan o‘rganasiz.",
    topics: [
      "Umlautlar (ä, ö, ü) va ß ni aniq talaffuz qilish",
      "Salomlashish va o‘zingizni tanishtirish",
      "der / die / das rangli artikllar mantiqi",
      "Taymersiz, atigi 5 so‘zli yengil darslar",
    ],
    sampleArticle: "der",
    sampleWordDe: "der Apfel",
    sampleWordUz: "olma",
    sampleSentenceDe: "Ich esse jeden Morgen einen Apfel.",
    sampleSentenceUz: "Men har kuni ertalab bitta olma yeyman.",
    grammarHintUz:
      "Nemis tilida hamma otlar (katta-kichik narsalar) bosh harf bilan yoziladi.",
    nextHref: "/a0",
    ctaLabelUz: "A0 dan boshlash",
  },
  A1: {
    level: "A1",
    pose: "cheer",
    lumiSayUz: "Zo‘r! Do‘konda, kafeda va yo‘lda bemalol gaplasha olasiz.",
    titleUz: "Kundalik hayot — birinchi erkin gaplaringiz",
    badgeUz: "10 ta mavzu · 50 ta dars · 450 ta so‘z",
    goalUz:
      "Do‘kon, transport, restoran, vaqt va oila mavzularida qiynalmasdan gap tuzishni, fe’llarni to‘g‘ri tuslashni va savol berishni yo‘lga qo‘yasiz.",
    topics: [
      "haben, sein va möchten fe’llarini ishlatish",
      "Soat so‘rash, hafta kunlari va yo‘nalish",
      "Do‘kon va kafeda bemalol buyurtma berish",
      "Fe’lni gapning 2-o‘rniga qo‘yish qoidasi",
    ],
    sampleArticle: "die",
    sampleWordDe: "die Fahrkarte",
    sampleWordUz: "yo‘l chiptasi",
    sampleSentenceDe: "Ich brauche eine Fahrkarte nach Berlin.",
    sampleSentenceUz: "Menga Berlinga bitta chipta kerak.",
    grammarHintUz:
      "O‘zbekchada fe’l gap oxirida keladi, nemischada esa darak gapda 2-o‘rinda turadi.",
    nextHref: "/roadmap",
    ctaLabelUz: "A1 yo‘lini boshlash",
  },
  A2: {
    level: "A2",
    pose: "think",
    lumiSayUz: "Endi o‘tgan zamonni va sabab-oqibat gaplarni o‘rganamiz!",
    titleUz: "Ishonchli muloqot va o‘tgan zamon",
    badgeUz: "Perfekt zamoni · Ergash gaplar · Hayotiy dialoglar",
    goalUz:
      "Kecha nima qilganingizni aytib berish (Perfekt), shifokor yoki idoralarga yozilish hamda 'weil / dass' bilan fikrni bog‘lab tushuntirishni o‘rganasiz.",
    topics: [
      "Perfekt zamoni (haben / sein + Partizip II)",
      "Shifokor qabuliga yozilish (Termin)",
      "weil, dass, wenn bilan murakkab gaplar",
      "Sifatlar va qiyoslash darajalari",
    ],
    sampleArticle: "das",
    sampleWordDe: "das Rezept",
    sampleWordUz: "retsept",
    sampleSentenceDe: "Der Arzt hat mir ein Rezept gegeben.",
    sampleSentenceUz: "Shifokor menga retsept yozib berdi.",
    grammarHintUz:
      "Perfektda yordamchi fe’l (hat) 2-o‘rinda, asosiy fe’l (gegeben) gap oxirida keladi.",
    nextHref: "/roadmap",
    ctaLabelUz: "A2 yo‘lini boshlash",
  },
  B1: {
    level: "B1",
    pose: "trophy",
    lumiSayUz: "Ausbildung, ish suhbati va B1 sertifikatiga tayyorgarlik!",
    titleUz: "Mustaqil nutq, ish va Ausbildung darajasi",
    badgeUz: "Goethe / telc B1 · Yozma fikr · Ish suhbati",
    goalUz:
      "Ish suhbatidan dadil o‘tish, rasmiy xatlar yozish, yangilik va maqolalarni tushunib, o‘z fikringizni dalil bilan aytish darajasiga chiqasiz.",
    topics: [
      "Ish suhbati va rasmiy e-mail yozish",
      "obwohl, trotzdem, deshalb bog‘lovchilari",
      "Passiv (majhul nisbat) tuzilmalari",
      "4 ko‘nikma bo‘yicha B1 sinov testlari",
    ],
    sampleArticle: "die",
    sampleWordDe: "die Erfahrung",
    sampleWordUz: "tajriba",
    sampleSentenceDe:
      "Obwohl die Aufgabe schwer war, habe ich viel Erfahrung gesammelt.",
    sampleSentenceUz: "Vazifa qiyin bo‘lsa ham, katta tajriba to‘pladim.",
    grammarHintUz:
      "‘Obwohl’ (...ga qaramay) ishlatilsa, o‘sha bo‘lakdagi fe’l eng oxirga o‘tadi.",
    nextHref: "/tests",
    ctaLabelUz: "B1 sinovini boshlash",
  },
  B2: {
    level: "B2",
    pose: "trophy",
    lumiSayUz: "Tabriklayman! Endi akademik va kasbiy nemischada gapirasiz.",
    titleUz: "Erkin kasbiy va akademik nemis tili",
    badgeUz: "Murakkab matnlar · Konjunktiv II · Aniq argument",
    goalUz:
      "Universitet va xalqaro jamoalarda qiynalmasdan fikr almashish, katta matnlarni tahlil qilish va rasmiy nutqlarni tushunish darajasi.",
    topics: [
      "Je ..., desto murakkab qiyosiy gaplar",
      "Konjunktiv II (xushmuomalalik va faraz)",
      "Maqolalar tahlili (Lesen) va tahliliy insho",
      "AI Insho va Sprechen bilan jonli tekshiruv",
    ],
    sampleArticle: "die",
    sampleWordDe: "die Voraussetzung",
    sampleWordUz: "zaruriy shart",
    sampleSentenceDe: "Je mehr man übt, desto sicherer spricht man Deutsch.",
    sampleSentenceUz: "Qancha ko‘p mashq qilsangiz, shuncha dadil gapirasiz.",
    grammarHintUz:
      "‘Je’ qismida fe’l oxirida, ‘desto’ qismida esa sifatdan darhol keyin turadi.",
    nextHref: "/tests",
    ctaLabelUz: "B2 sinovini boshlash",
  },
  C1: {
    level: "C1",
    pose: "trophy",
    lumiSayUz:
      "Eng yuqori bosqich! Endi ilmiy, huquqiy va murakkab matnlarni tahlil qilasiz.",
    titleUz: "Ravon ilmiy, kasbiy va madaniy nutq",
    badgeUz: "Yo‘l xaritasi bosqichi · Stilistika · Murakkab argument",
    goalUz:
      "Universitet ma’ruzalari, ilmiy maqolalar va nozik uslubiy farqlarni bemalol anglab, fikringizni erkin va ravon ifodalash darajasi.",
    topics: [
      "Funktionsverbgefüge va rasmiy uslub",
      "Subjektive Modalverben va taxmin ifodalari",
      "Murakkab matn tahlili va argumentatsiya",
      "Partizipialattribute va qisqartirilgan gaplar",
    ],
    sampleArticle: "die",
    sampleWordDe: "die Auseinandersetzung",
    sampleWordUz: "chuqur muhokama / bahs",
    sampleSentenceDe:
      "Eine sachliche Auseinandersetzung mit komplexen Themen fördert das Verständnis.",
    sampleSentenceUz:
      "Murakkab mavzularni xolis muhokama qilish tushunishni chuqurlashtiradi.",
    grammarHintUz:
      "C1 darajasida fikrni bitta ixcham ot birikmasiga (Nominalstil) jamlash ko‘p uchraydi.",
    nextHref: "/roadmap",
    ctaLabelUz: "C1 yo‘lini ko‘rish",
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
    partnerTitleUz: "Sotuvchi bilan jonli muloqot",
    userDe: "Ich möchte ein Brot und zwei Äpfel kaufen.",
    aiDe: "Gerne! Möchten Sie sonst noch etwas dazu?",
    aiUz: "Jonim bilan! Yana biror narsa qo‘shaymi?",
    tipUz:
      "Do‘kon va kafeda ‘Ich möchte...’ deyish eng chiroyli va muloyim so‘rash usuli.",
  },
  shifokorda: {
    labelUz: "Shifokorda",
    partnerTitleUz: "Qabulxona va shifokor bilan",
    userDe: "Guten Tag, ich habe seit gestern Kopfschmerzen.",
    aiDe: "Das tut mir leid. Haben Sie auch Fieber gemessen?",
    aiUz: "Afsusdaman. Haroratingizni ham o‘lchab ko‘rdingizmi?",
    tipUz:
      "‘Seit gestern’ (kechadan beri) deganda nemislar hozirgi zamon (habe) ishlatadi.",
  },
  ish_suhbati: {
    labelUz: "Ish suhbati",
    partnerTitleUz: "HR mutaxassisi bilan suhbat",
    userDe: "Ich arbeite gern im Team und lerne schnell neue Aufgaben.",
    aiDe: "Das klingt sehr gut! Welche Erfahrungen bringen Sie mit?",
    aiUz: "Juda yaxshi! Qanday tajribalaringiz bor?",
    tipUz:
      "‘Gern’ so‘zi fe’ldan keyin turadi va ishni yoqtirib bajarish ma’nosini beradi.",
  },
};

const CAPABILITY_RIBBON = [
  { icon: "sprout" as const, label: "0 dan Alifbo" },
  { icon: "sparkles" as const, label: "AI Repetitor" },
  { icon: "cards" as const, label: "Der · Die · Das" },
  { icon: "headphones" as const, label: "Tinglab tushunish" },
  { icon: "pen" as const, label: "AI Insho" },
  { icon: "mic" as const, label: "Sprechen (Talaffuz)" },
  { icon: "clipboard" as const, label: "Daraja testlari" },
  { icon: "search" as const, label: "Aqlli lug‘at" },
];

const JOURNEY_STEPS = [
  {
    num: "01",
    titleUz: "Bir daqiqada hisob oching",
    descUz:
      "Telegram, Google yoki telefon raqamingiz bilan kiring. Shaxsiy kabinetingiz ochiladi — kunlik seriya (streak), XP ballaringiz va so‘zlaringiz hech qayerga yo‘qolmaydi.",
  },
  {
    num: "02",
    titleUz: "Kuniga 5–10 daqiqa mashq qiling",
    descUz:
      "Quruq yodlash yo‘q: kartochka, audio, rangli artikl, gap tuzish va yozish galma-gal keladi. Xato qilgan so‘zingizni tizim o‘zi eslatib turadi.",
  },
  {
    num: "03",
    titleUz: "Tushunmaganingizni AI Repetitordan so‘rang",
    descUz:
      "‘Nega bu yerda nicht emas, kein turibdi?’ deb o‘zbekcha yozing — AI Repetitorimiz o‘zbek tili bilan solishtirib oddiy qilib tushuntirib beradi.",
  },
  {
    num: "04",
    titleUz: "Sinov testida darajangizni tekshiring",
    descUz:
      "O‘qish, tinglash, yozish va gapirish bo‘yicha test topshirib, qaysi mavzularni qaytarish kerakligini aniq ko‘ring.",
  },
];

const FAQ_ITEMS = [
  {
    q: "Umuman noldan boshlasam ham eplay olamanmi?",
    a: "Albatta! A0 bo‘limi aynan nemis tilini birinchi marta ko‘rayotganlar uchun qilingan. Avval alifbo va ä, ö, ü, ß tovushlari, keyin esa taymersiz, atigi 5 ta so‘zli yengil darslardan boshlaysiz.",
  },
  {
    q: "Rostdan ham hammasi bepulmi, keyin pul so‘ramaydimi?",
    a: "Ha, hozir hamma darslar, lug‘at, AI Repetitor, Insho tekshiruvi va Mock testlar mutlaqo bepul va reklamasiz. Maqsadimiz — o‘zbek yoshlari nemis tilini qulay o‘rganishi.",
  },
  {
    q: "Boshlash uchun ro‘yxatdan o‘tish shartmi?",
    a: "Ha. Chunki akkauntsiz kirilganda dars natijalari va kunlik seriyalar saqlanmay qolishi mumkin. Telegram, Google yoki +998 raqamingiz bilan kirib olsangiz, hamma XP va yutuqlaringiz o‘z hisobingizda saqlanib turadi.",
  },
  {
    q: "Artikllar nega har xil rang va shaklda?",
    a: "O‘zbek tilida rod bo‘lmagani uchun ko‘pchilik der/die/das ni chalkashtiradi. Biz har bir otga rang va shakl berdik: der (ko‘k kvadrat ■), die (pushti uchburchak ▲), das (yashil doira ●) — miya bir qarashda eslab qoladi.",
  },
  {
    q: "Telefondan yoki Telegram ichidan ham foydalansa bo‘ladimi?",
    a: "Ha! Telefonda juda qulay ishlaydi, Telegram Mini Ilova ko‘rinishi ham bor — bir xil hisob bilan ikkalasidan ham o‘qishingiz mumkin.",
  },
  {
    q: "Test oxiridagi hisobot rasmiy Goethe yoki telc sertifikatimi?",
    a: "Yo‘q, bu rasmiy imtihon o‘rnini bosmaydi. Lummeo hisoboti haqiqiy imtihondan oldin taxminiy darajangizni va zaif mavzularingizni bilib olishingiz uchun qilingan.",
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
            <a
              href="#darajalar"
              className="hover:text-[#141328] dark:hover:text-white transition-colors"
            >
              Darajalar
            </a>
            <a
              href="#imkoniyatlar"
              className="hover:text-[#141328] dark:hover:text-white transition-colors"
            >
              Imkoniyatlar
            </a>
            <a
              href="#ai-repetitor"
              className="hover:text-[#141328] dark:hover:text-white transition-colors"
            >
              AI Repetitor
            </a>
            <a
              href="#jarayon"
              className="hover:text-[#141328] dark:hover:text-white transition-colors"
            >
              Qanday ishlaydi
            </a>
            <a
              href="#savollar"
              className="hover:text-[#141328] dark:hover:text-white transition-colors"
            >
              Savollar
            </a>
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={
                isDark ? "Yorug‘ rejimga o‘tish" : "Tungi rejimga o‘tish"
              }
              title={isDark ? "Yorug‘ rejim" : "Tungi rejim"}
              className="grid size-11 place-items-center rounded-xl border border-[#E7E5DF] bg-white text-[#565472] hover:text-[#141328] transition-colors cursor-pointer dark:border-white/10 dark:bg-[#14132B] dark:text-[#A5A3C6] dark:hover:text-white"
            >
              <LummeoIcon name={isDark ? "sun" : "moon"} className="size-4" />
            </button>

            <Link
              href="/login"
              className="hidden sm:inline-flex min-h-[44px] items-center rounded-xl px-3.5 text-sm font-bold text-[#141328] hover:bg-[#EFECE6] transition-colors dark:text-[#F5F4FF] dark:hover:bg-white/10"
            >
              Kirish
            </Link>

            <Link
              href="/register"
              className="hidden sm:inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-[#6A5CFF] px-4 text-sm font-bold text-white shadow-xs hover:bg-[#5A4FE0] transition-colors dark:bg-[#9C90FF] dark:hover:bg-[#6A5CFF]"
            >
              Ro‘yxatdan o‘tish
            </Link>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Menyuni ochish"
              aria-expanded={mobileMenuOpen}
              className="grid size-11 place-items-center rounded-xl border border-[#E7E5DF] bg-white text-[#141328] md:hidden cursor-pointer dark:border-white/10 dark:bg-[#14132B] dark:text-white"
            >
              <LummeoIcon
                name={mobileMenuOpen ? "x" : "grid"}
                className="size-5"
              />
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="border-t border-[#E7E5DF] bg-white px-4 py-4 md:hidden dark:border-white/10 dark:bg-[#14132B]">
            <nav className="grid gap-1.5 text-sm font-semibold">
              {[
                { href: "#darajalar", label: "Darajalar (A0–C1)" },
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
                  className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-[#6A5CFF] text-sm font-bold text-white dark:bg-[#9C90FF]"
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
                className="inline-flex max-w-full items-center gap-2 rounded-full border border-[#E7E5DF] bg-white px-3 py-1.5 text-xs font-bold text-[#141328] shadow-xs hover:border-[#6A5CFF]/40 transition-colors dark:border-white/15 dark:bg-[#14132B] dark:text-[#F5F4FF]"
              >
                <span className="inline-flex items-center gap-1 rounded-full bg-[#EFECFF] px-2.5 py-0.5 text-[11px] font-extrabold text-[#6A5CFF] dark:bg-[#6A5CFF]/30 dark:text-[#B9AEFF]">
                  <span className="size-1.5 rounded-full bg-[#F2A83D]" />
                  Yangi
                </span>
                <span className="truncate">
                  OpenAI Repetitor ulandi · Barchasi bepul
                </span>
                <LummeoIcon
                  name="arrowRight"
                  className="size-3.5 shrink-0 text-[#6A5CFF] dark:text-[#B9AEFF]"
                />
              </Link>

              <h1 className="font-display text-4xl font-extrabold leading-[1.12] tracking-tight text-[#141328] sm:text-5xl lg:text-[52px] dark:text-[#F5F4FF]">
                Nemis tilini 0 dan boshlab{" "}
                <span className="underline decoration-[#F2A83D] decoration-[4px] underline-offset-[6px]">
                  oson gapiring.
                </span>
              </h1>

              <p className="max-w-xl text-base leading-7 text-[#565472] sm:text-lg dark:text-[#A5A3C6]">
                Grammatika qoidalarini o‘zbek tilida sodda tushuntiramiz:{" "}
                <ArticleChip article="der" size="sm" />{" "}
                <ArticleChip article="die" size="sm" />{" "}
                <ArticleChip article="das" size="sm" /> rangli artikllar, kuniga
                5 daqiqalik darslar, jonli AI Repetitor va sinov testlari —
                hammasi bitta ilovada.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  href="/study/session?start=1"
                  className="inline-flex min-h-[50px] items-center justify-center gap-2 rounded-2xl bg-[#6A5CFF] px-6 text-sm font-extrabold text-white shadow-sm hover:bg-[#5A4FE0] transition-colors dark:bg-[#9C90FF] dark:hover:bg-[#6A5CFF]"
                >
                  Birinchi darsni hoziroq boshlash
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
                  <LummeoIcon
                    name="check"
                    className="size-4 text-[#1FAE74] dark:text-[#35D399]"
                  />
                  825+ kerakli so‘z
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <LummeoIcon
                    name="check"
                    className="size-4 text-[#1FAE74] dark:text-[#35D399]"
                  />
                  125 ta qisqa dars
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <LummeoIcon
                    name="check"
                    className="size-4 text-[#1FAE74] dark:text-[#35D399]"
                  />
                  Kuniga 5–10 daqiqa kifoya
                </span>
              </div>
            </div>

            {/* Right Interactive LARGE SVG Lumi Mascot Stage (User-requested redesign!) */}
            <div className="relative lg:col-span-6">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-4 -z-10 rounded-[36px] bg-gradient-to-br from-[#6A5CFF]/12 via-[#F2A83D]/10 to-transparent blur-2xl"
              />

              <div className="relative overflow-hidden rounded-[32px] border border-[#E7E5DF] bg-white p-6 shadow-xl sm:p-8 dark:border-white/10 dark:bg-[#14132B]">
                {/* Top Gamified Live Indicators */}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EFECFF] px-3 py-1 text-xs font-extrabold text-[#6A5CFF] dark:bg-[#6A5CFF]/30 dark:text-[#B9AEFF]">
                    <LummeoIcon
                      name="bolt"
                      className="size-3.5 text-[#F2A83D]"
                    />
                    +25 XP har bir dars
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFF4E2] px-3 py-1 text-xs font-extrabold text-[#8A5513] dark:bg-[#3F2D16] dark:text-[#FFD98A]">
                    <LummeoIcon name="flame" className="size-3.5" />
                    Kunlik seriya + Himoya
                  </span>
                </div>

                {/* Center Stage: Lumi Speech Bubble + Large SVG LumiMascot */}
                <div className="mt-5 flex flex-col items-center text-center">
                  <div className="relative w-full max-w-md rounded-2xl border border-[#E7E5DF] bg-[#FAF9F6] px-4 py-3 text-left shadow-xs dark:border-white/10 dark:bg-[#1C1A3B]">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#6A5CFF] dark:text-[#B9AEFF]">
                          Lumi · Sizning hamrohingiz
                        </p>
                        <p className="mt-0.5 text-sm font-bold leading-5 text-[#141328] dark:text-[#F5F4FF]">
                          “{activeShowcase.lumiSayUz}”
                        </p>
                      </div>
                      <button
                        type="button"
                        aria-label="Nemischa misolni tinglash"
                        onClick={() =>
                          playGermanAudio(
                            activeShowcase.sampleSentenceDe,
                            "normal",
                          )
                        }
                        className="grid size-11 shrink-0 place-items-center rounded-xl bg-[#6A5CFF] text-white hover:bg-[#5A4FE0] transition-colors cursor-pointer dark:bg-[#9C90FF]"
                      >
                        <LummeoIcon name="volume" className="size-4" />
                      </button>
                    </div>
                  </div>

                  {/* Large crisp SVG Mascot Avatar */}
                  <div className="relative my-3 flex items-center justify-center">
                    <div
                      aria-hidden="true"
                      className="absolute size-40 rounded-full bg-gradient-to-tr from-[#6A5CFF]/18 via-[#9C90FF]/15 to-[#F2A83D]/15 blur-xl dark:from-[#8577FF]/25"
                    />
                    <LumiMascot
                      pose={activeShowcase.pose}
                      size={184}
                      className="relative drop-shadow-[0_12px_20px_rgba(67,56,202,0.18)] transition-transform duration-300"
                    />
                  </div>

                  {/* Interactive German Phrase Pill below Lumi */}
                  <div className="w-full rounded-2xl border border-[#D7CFFF] bg-[#EFECFF]/75 px-4 py-3 text-left dark:border-[#6A5CFF]/40 dark:bg-[#1E1B4B]">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        {activeShowcase.sampleArticle && (
                          <ArticleChip
                            article={activeShowcase.sampleArticle}
                            size="sm"
                          />
                        )}
                        <span className="font-display text-base font-extrabold text-[#141328] dark:text-white">
                          {activeShowcase.sampleWordDe}
                        </span>
                      </div>
                      <span className="text-xs font-bold text-[#6A5CFF] dark:text-[#B9AEFF]">
                        — {activeShowcase.sampleWordUz}
                      </span>
                    </div>
                    <p className="mt-1 text-xs font-medium text-[#565472] dark:text-[#C7C5E6]">
                      “{activeShowcase.sampleSentenceDe}”
                    </p>
                  </div>
                </div>

                {/* Bottom Level Switcher (changes Lumi's pose, speech & German example) */}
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
                            ? "bg-[#6A5CFF] text-white shadow-xs dark:bg-[#9C90FF]"
                            : "text-[#565472] hover:text-[#141328] dark:text-[#A5A3C6] dark:hover:text-white"
                        }`}
                      >
                        {lv}
                      </button>
                    );
                  })}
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
                <LummeoIcon
                  name={item.icon}
                  className="size-4 text-[#6A5CFF] dark:text-[#9C90FF]"
                />
                <span>{item.label}</span>
              </div>
            ))}
          </div>
        </section>

        {/* 4. LEVEL EXPLORER (#darajalar) */}
        <section
          id="darajalar"
          className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:py-20"
        >
          <div className="max-w-2xl space-y-2.5">
            <span className="inline-flex items-center rounded-full bg-[#EFECFF] px-3 py-1 text-xs font-extrabold text-[#6A5CFF] dark:bg-[#6A5CFF]/30 dark:text-[#B9AEFF]">
              A0 → C1 Yo‘l xaritasi · MOCK A1–B2
            </span>
            <h2 className="font-display text-3xl font-extrabold tracking-tight text-[#141328] sm:text-4xl dark:text-[#F5F4FF]">
              Qaysi darajadan boshlaymiz? 0 dan C1 gacha aniq yo‘l.
            </h2>
            <p className="text-sm leading-6 text-[#565472] sm:text-base dark:text-[#A5A3C6]">
              O‘zingizga mos darajani bosing — ichida aynan nimalarni
              o‘rganishingizni ko‘ring.
            </p>
          </div>

          <div className="mt-7 flex flex-wrap gap-2">
            {(["A0", "A1", "A2", "B1", "B2", "C1"] as const).map((lv) => {
              const active = selectedLevel === lv;
              return (
                <button
                  key={lv}
                  type="button"
                  onClick={() => setSelectedLevel(lv)}
                  className={`min-h-[44px] rounded-full border px-5 text-sm font-extrabold transition-all cursor-pointer ${
                    active
                      ? "border-[#6A5CFF] bg-[#6A5CFF] text-white shadow-sm dark:border-[#9C90FF] dark:bg-[#9C90FF]"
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
              <span className="inline-flex items-center rounded-full bg-[#FFF4E2] px-3 py-1 text-xs font-extrabold text-[#8A5513] dark:bg-[#3F2D16] dark:text-[#FFD98A]">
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
                    <LummeoIcon
                      name="check"
                      className="mt-0.5 size-4 shrink-0 text-[#1FAE74] dark:text-[#35D399]"
                    />
                    <span>{topic}</span>
                  </li>
                ))}
              </ul>
              <div className="pt-2">
                <Link
                  href={`/register?next=${encodeURIComponent(activeShowcase.nextHref)}`}
                  className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-[#6A5CFF] px-5 text-sm font-bold text-white hover:bg-[#5A4FE0] transition-colors dark:bg-[#9C90FF] dark:hover:bg-[#6A5CFF]"
                >
                  {activeShowcase.ctaLabelUz}
                  <LummeoIcon name="arrowRight" className="size-4" />
                </Link>
              </div>
            </div>

            <div className="flex flex-col justify-between rounded-2xl border border-[#E7E5DF] bg-[#F4F3EE] p-5 lg:col-span-5 dark:border-white/10 dark:bg-[#1C1A3B]">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#6A5CFF] dark:text-[#B9AEFF]">
                    Jonli misol
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      playGermanAudio(activeShowcase.sampleSentenceDe, "normal")
                    }
                    className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-bold text-[#6A5CFF] shadow-xs cursor-pointer dark:bg-[#14132B] dark:text-[#B9AEFF]"
                  >
                    <LummeoIcon name="volume" className="size-3.5" />
                    Eshitib ko‘ring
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
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#C97F17] dark:text-[#FFD98A]">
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
        <section
          id="imkoniyatlar"
          className="mx-auto max-w-6xl px-4 pb-14 sm:px-6 lg:pb-20"
        >
          <div className="max-w-2xl space-y-2">
            <h2 className="font-display text-3xl font-extrabold tracking-tight text-[#141328] sm:text-4xl dark:text-[#F5F4FF]">
              Yodlab o‘tirmaysiz — amalda ishlatib o‘rganasiz.
            </h2>
            <p className="text-sm leading-6 text-[#565472] sm:text-base dark:text-[#A5A3C6]">
              Har bir bo‘lim o‘zbek o‘quvchisi qiynaladigan nuqtalar —
              artikllar, fe’l o‘rni va talaffuzni osonlashtirish uchun qilingan.
            </p>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            {[
              {
                icon: "clock" as const,
                title: "Charchatmaydigan 5 daqiqalik darslar",
                desc: "Yo‘lda yoki tushlik vaqtida bemalol tugatasiz: kartochka, audio, gap tuzish va yozish mashqlari bir xil takrorlanib zeriktirmaydi.",
              },
              {
                icon: "smartphone" as const,
                title: "Telegram ichidan chiqmasdan ham o‘qing",
                desc: "Telefoningizga ortiqcha ilova yuklash shart emas — saytda ham, Telegram Mini Ilovada ham seriya va XP laringiz bir xil yuradi.",
              },
              {
                icon: "mic" as const,
                title: "Yozsangiz — tekshiradi, aytsangiz — tinglaydi",
                desc: "Insho yozsangiz darhol xatolarni o‘zbekcha izohlab tuzatadi, ovoz chiqarib aytsangiz talaffuzingizni tahlil qilib beradi.",
              },
              {
                icon: "search" as const,
                title: "Artikl adashtirmaslik uchun rangli tizim",
                desc: "Har bir ot der (ko‘k), die (pushti), das (yashil) belgilari va misol gaplari bilan chiqadi. Lug‘atda yo‘q so‘zni AI topib beradi.",
              },
            ].map((card) => (
              <div
                key={card.title}
                className="rounded-[24px] border border-[#E7E5DF] bg-white p-6 shadow-xs dark:border-white/10 dark:bg-[#14132B]"
              >
                <span className="grid size-11 place-items-center rounded-2xl bg-[#EFECFF] text-[#6A5CFF] dark:bg-[#6A5CFF]/30 dark:text-[#B9AEFF]">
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
        <section
          id="ai-repetitor"
          className="mx-auto max-w-6xl px-4 pb-14 sm:px-6 lg:pb-20"
        >
          <div className="rounded-[32px] border border-[#2E2B5F] bg-gradient-to-br from-[#171449] via-[#4B3EDB] to-[#6A5CFF] p-6 text-white shadow-xl sm:p-10">
            <div className="grid items-center gap-8 lg:grid-cols-12">
              <div className="space-y-5 lg:col-span-6">
                <span className="inline-flex items-center gap-2 rounded-full bg-white/12 px-3 py-1 text-xs font-bold text-[#FFE7B8]">
                  <LummeoIcon name="sparkles" className="size-3.5" />
                  OpenAI gpt-4o-mini asosida
                </span>
                <h2 className="font-display text-3xl font-extrabold leading-tight sm:text-4xl">
                  Tushunmagan joyingizni so‘raydigan sabrli AI Repetitor — 24/7
                  yoningizda
                </h2>
                <p className="text-sm leading-6 text-white/80 sm:text-base">
                  Qoida chalkash tuyuldimi? O‘zbekcha yozib so‘rang yoki do‘kon,
                  shifokor va ish suhbati holatlarida bemalol gaplashib mashq
                  qiling.
                </p>
                <ul className="space-y-2 text-sm text-white/90">
                  <li className="flex items-center gap-2">
                    <LummeoIcon
                      name="check"
                      className="size-4 shrink-0 text-[#35D399]"
                    />
                    O‘zbek tili bilan solishtirib, sodda tilda tushuntiradi
                  </li>
                  <li className="flex items-center gap-2">
                    <LummeoIcon
                      name="check"
                      className="size-4 shrink-0 text-[#35D399]"
                    />
                    Yozgan gappingizdagi xatoni ko‘nglingizni og‘ritmay
                    to‘g‘rilaydi
                  </li>
                  <li className="flex items-center gap-2">
                    <LummeoIcon
                      name="check"
                      className="size-4 shrink-0 text-[#35D399]"
                    />
                    Har bir javobni ovoz chiqarib eshitish mumkin
                  </li>
                </ul>
                <div className="pt-1">
                  <Link
                    href="/register?next=/tutor"
                    className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-2xl bg-white px-6 text-sm font-extrabold text-[#171449] shadow-sm hover:bg-[#F4F3EE] transition-colors"
                  >
                    AI Repetitor bilan gaplashish
                    <LummeoIcon name="arrowRight" className="size-4" />
                  </Link>
                </div>
              </div>

              <div className="space-y-3 rounded-2xl border border-white/15 bg-[#0F0E2E]/75 p-4 backdrop-blur-sm lg:col-span-6 sm:p-5">
                <div className="flex flex-wrap gap-2">
                  {(["dokonda", "shifokorda", "ish_suhbati"] as const).map(
                    (key) => {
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
                    },
                  )}
                </div>

                <p className="text-xs font-semibold text-white/70">
                  Vaziyat: {roleplay.partnerTitleUz}
                </p>

                <div className="flex justify-end">
                  <div className="max-w-[85%] rounded-2xl rounded-tr-sm bg-[#6A5CFF] px-4 py-2.5 text-sm font-medium text-white">
                    {roleplay.userDe}
                  </div>
                </div>

                <div className="rounded-2xl rounded-tl-sm border border-white/10 bg-white/8 p-4 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-display text-sm font-bold text-white">
                        {roleplay.aiDe}
                      </p>
                      <p className="mt-0.5 text-xs text-white/75">
                        {roleplay.aiUz}
                      </p>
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
                  <div className="rounded-xl bg-white/10 px-3 py-2 text-xs text-[#FFE7B8]">
                    Maslahat: {roleplay.tipUz}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 7. 4-STEP JOURNEY (#jarayon) */}
        <section
          id="jarayon"
          className="mx-auto max-w-6xl px-4 pb-14 sm:px-6 lg:pb-20"
        >
          <div className="grid gap-8 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-5">
              <span className="inline-flex items-center rounded-full bg-[#EFECFF] px-3 py-1 text-xs font-extrabold text-[#6A5CFF] dark:bg-[#6A5CFF]/30 dark:text-[#B9AEFF]">
                Qanday boshlaysiz?
              </span>
              <h2 className="font-display text-3xl font-extrabold tracking-tight text-[#141328] sm:text-4xl dark:text-[#F5F4FF]">
                Bir haftadayoq birinchi gaplaringizni tuzasiz.
              </h2>
              <p className="text-sm leading-6 text-[#565472] dark:text-[#A5A3C6]">
                Katta kitoblarga chalg‘ib qolmaysiz — hamma qadam tartib bilan
                tayyor.
              </p>
              <div className="flex items-center gap-3 pt-2">
                <LumiMascot pose="cheer" size={72} />
                <p className="text-xs font-semibold text-[#565472] dark:text-[#A5A3C6]">
                  Har darsdan keyin seriyangiz va XP ballaringiz oshib boradi.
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
                        ? "border-[#6A5CFF] bg-white shadow-md dark:border-[#8577FF] dark:bg-[#14132B]"
                        : "border-[#E7E5DF] bg-white/70 hover:bg-white dark:border-white/10 dark:bg-[#14132B]/60 dark:hover:bg-[#14132B]"
                    }`}
                  >
                    <div className="flex items-start gap-4">
                      <span
                        className={`grid size-9 shrink-0 place-items-center rounded-xl font-mono text-xs font-extrabold ${
                          selected
                            ? "bg-[#6A5CFF] text-white dark:bg-[#9C90FF]"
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
            <span className="inline-flex items-center rounded-full bg-[#E4F7EE] px-3 py-1 text-xs font-extrabold text-[#13835A] dark:bg-[#052E16] dark:text-[#7FE8BC]">
              100% Bepul · Hisob ochib boshlang
            </span>
            <h2 className="font-display text-3xl font-extrabold tracking-tight text-[#141328] sm:text-4xl dark:text-[#F5F4FF]">
              Maqsadingiz nima? O‘zingizga mosini tanlang.
            </h2>
          </div>

          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {[
              {
                tag: "A0 · Noldan",
                title: "Mutlaqo boshidan",
                desc: "Alifbo, ä/ö/ü/ß talaffuzi va 75 ta yengil dars bilan hech qanday bosimsiz boshlang.",
                bullets: [
                  "15 ta mavzu bo‘limi",
                  "375 ta asosiy so‘z",
                  "Tovush viktorinasi",
                ],
                href: "/register?next=/a0",
                cta: "Bepul boshlash",
                featured: false,
              },
              {
                tag: "A1–A2 · Asosiy",
                title: "Kundalik hayot va ish",
                desc: "Rangli artikllar, aqlli lug‘at, AI Repetitor va hayotiy suhbatlar bilan tez til chiqaring.",
                bullets: [
                  "125+ interaktiv dars",
                  "Unutmaslik tizimi (FSRS)",
                  "AI Repetitor va Insho",
                ],
                href: "/register?next=/roadmap",
                cta: "Ro‘yxatdan o‘tib boshlash",
                featured: true,
              },
              {
                tag: "A1–B2 · Sinov",
                title: "Imtihonga tayyorgarlik",
                desc: "Goethe, ÖSD va telc formatidagi 4 ko‘nikmali mock test hamda zaif mavzular tahlili.",
                bullets: [
                  "Hören, Lesen, Schreiben, Sprechen",
                  "Zaif mavzular diagnostikasi",
                  "Ulashiladigan hisobot",
                ],
                href: "/register?next=/tests",
                cta: "Testni sinab ko‘rish",
                featured: false,
              },
            ].map((track) => (
              <div
                key={track.title}
                className={`flex flex-col justify-between rounded-[26px] border p-6 ${
                  track.featured
                    ? "border-[#6A5CFF] bg-white shadow-lg dark:border-[#8577FF] dark:bg-[#14132B]"
                    : "border-[#E7E5DF] bg-white shadow-xs dark:border-white/10 dark:bg-[#14132B]"
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-extrabold ${
                        track.featured
                          ? "bg-[#EFECFF] text-[#6A5CFF] dark:bg-[#6A5CFF]/30 dark:text-[#B9AEFF]"
                          : "bg-[#F4F3EE] text-[#565472] dark:bg-[#1C1A3B] dark:text-[#A5A3C6]"
                      }`}
                    >
                      {track.tag}
                    </span>
                    <span className="text-xs font-extrabold text-[#13835A] dark:text-[#7FE8BC]">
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
                        <LummeoIcon
                          name="check"
                          className="size-4 shrink-0 text-[#1FAE74] dark:text-[#35D399]"
                        />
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
                        ? "bg-[#6A5CFF] text-white hover:bg-[#5A4FE0] dark:bg-[#9C90FF] dark:hover:bg-[#6A5CFF]"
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
        <section
          id="savollar"
          className="mx-auto max-w-4xl px-4 pb-16 sm:px-6 lg:pb-20"
        >
          <div className="text-center space-y-2">
            <h2 className="font-display text-3xl font-extrabold tracking-tight text-[#141328] sm:text-4xl dark:text-[#F5F4FF]">
              Ko‘p so‘raladigan savollar
            </h2>
            <p className="text-sm text-[#565472] dark:text-[#A5A3C6]">
              Boshlashdan oldin bilishingiz kerak bo‘lgan hamma narsa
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
          <div className="rounded-[32px] border border-[#2E2B5F] bg-gradient-to-br from-[#171449] via-[#4B3EDB] to-[#6A5CFF] px-6 py-10 text-center text-white shadow-xl sm:px-10 sm:py-14">
            <h2 className="mx-auto max-w-2xl font-display text-3xl font-extrabold leading-tight sm:text-4xl">
              Birinchi nemischa gappingizni bugunoq tuzing.
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-white/80 sm:text-base">
              Hoziroq ro‘yxatdan o‘ting — bir daqiqada shaxsiy kabinetingiz
              ochiladi va Lumi bilan darsni boshlaysiz.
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
              O‘zbekistonliklar uchun nemis tilini noldan C1 gacha o‘rgatuvchi
              bepul platforma.
            </p>
          </div>

          <div className="space-y-2.5 text-xs">
            <p className="font-bold uppercase tracking-wider text-[#141328] dark:text-[#F5F4FF]">
              O‘rganish
            </p>
            <div className="grid gap-1.5 text-[#565472] dark:text-[#A5A3C6]">
              <Link
                href="/register?next=/a0"
                className="hover:text-[#141328] dark:hover:text-white"
              >
                0 dan boshlash (A0)
              </Link>
              <Link
                href="/register?next=/roadmap"
                className="hover:text-[#141328] dark:hover:text-white"
              >
                Yo‘l xaritasi (A0–C1)
              </Link>
              <Link
                href="/register?next=/search"
                className="hover:text-[#141328] dark:hover:text-white"
              >
                Aqlli lug‘at va Qidirish
              </Link>
              <Link
                href="/register?next=/tests"
                className="hover:text-[#141328] dark:hover:text-white"
              >
                Sinov testlari (A1–B2)
              </Link>
            </div>
          </div>

          <div className="space-y-2.5 text-xs">
            <p className="font-bold uppercase tracking-wider text-[#141328] dark:text-[#F5F4FF]">
              AI Imkoniyatlar
            </p>
            <div className="grid gap-1.5 text-[#565472] dark:text-[#A5A3C6]">
              <Link
                href="/register?next=/tutor"
                className="hover:text-[#141328] dark:hover:text-white"
              >
                AI Repetitor
              </Link>
              <Link
                href="/register?next=/ai-essay"
                className="hover:text-[#141328] dark:hover:text-white"
              >
                AI Insho
              </Link>
              <Link
                href="/register?next=/speaking"
                className="hover:text-[#141328] dark:hover:text-white"
              >
                Sprechen (Talaffuz)
              </Link>
              <Link
                href="/register?next=/ai-translate"
                className="hover:text-[#141328] dark:hover:text-white"
              >
                Rasm va Gap tarjimasi
              </Link>
            </div>
          </div>

          <div className="space-y-2.5 text-xs">
            <p className="font-bold uppercase tracking-wider text-[#141328] dark:text-[#F5F4FF]">
              Platforma
            </p>
            <div className="grid gap-1.5 text-[#565472] dark:text-[#A5A3C6]">
              <Link
                href="/login"
                className="hover:text-[#141328] dark:hover:text-white"
              >
                Kirish
              </Link>
              <Link
                href="/register"
                className="hover:text-[#141328] dark:hover:text-white"
              >
                Ro‘yxatdan o‘tish
              </Link>
              <Link
                href="/admin/login"
                className="hover:text-[#141328] dark:hover:text-white"
              >
                Admin panel
              </Link>
              <Link
                href="/about"
                className="hover:text-[#141328] dark:hover:text-white"
              >
                Ilova haqida va litsenziyalar
              </Link>
              <Link
                href="/privacy"
                className="hover:text-[#141328] dark:hover:text-white"
              >
                Maxfiylik siyosati
              </Link>
              <Link
                href="/terms"
                className="hover:text-[#141328] dark:hover:text-white"
              >
                Foydalanish shartlari
              </Link>
            </div>
          </div>
        </div>

        <div className="mx-auto mt-8 flex max-w-6xl flex-wrap items-center justify-between gap-3 border-t border-[#E7E5DF] px-4 pt-5 text-xs text-[#565472] sm:px-6 dark:border-white/10 dark:text-[#A5A3C6]">
          <span>© 2026 Lummeo · Oz-ozdan, muntazam o‘rganamiz.</span>
          <span>Yo‘l xaritasi A0–C1 · Mock A1–B2 · DE ↔ UZ</span>
        </div>
      </footer>
    </div>
  );
}
