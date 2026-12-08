import { tashkentDay } from "@/lib/srs";

export type NotificationType =
  | "welcome"
  | "onboarding_1h"
  | "onboarding_24h"
  | "onboarding_3d"
  | "inactive_2d"
  | "inactive_5d"
  | "inactive_14d"
  | "daily_streak";

export interface MessageTemplate {
  text: string;
  buttonLabel: string;
  targetPath: string;
}

const TEMPLATES: Record<NotificationType, MessageTemplate[]> = {
  welcome: [
    {
      text: "👋 Lummeo’ga xush kelibsiz!\n\nNemis tilini kuniga atigi 5–10 daqiqa mashq qilib oson o‘rganishingiz mumkin. Hoziroq shaxsiy rejangizni boshlaylik:",
      buttonLabel: "🚀 Boshlash",
      targetPath: "/onboarding",
    },
    {
      text: "🇩🇪 Assalomu alaykum! Lummeo oilasiga qo‘shilganingiz bilan tabriklaymiz.\n\nQisqa qadamlarda artikl, talaffuz va yangi so‘zlarni o‘rganishga tayyormisiz?",
      buttonLabel: "✨ Ilk qadamni tashlash",
      targetPath: "/onboarding",
    },
    {
      text: "🎉 Ro‘yxatdan muvaffaqiyatli o‘tdingiz!\n\nEndi maqsad va darajangizni belgilab, birinchi nemischa darsingizni ochamiz:",
      buttonLabel: "📚 Rejani sozlash",
      targetPath: "/onboarding",
    },
  ],
  onboarding_1h: [
    {
      text: "⏳ Boshlang‘ich sozlash bir qadam qoldi!\n\nDarajangizni tanlasangiz, Lumi sizga eng mos ilk darsni darhol ochib beradi.",
      buttonLabel: "➡️ Davom etish",
      targetPath: "/onboarding",
    },
    {
      text: "🌱 Nemis tili rejangiz hali yakunlanmadi.\n\n30 soniya ichida kunlik maqsadingizni tanlang va 1-darsni boshlang:",
      buttonLabel: "🎯 Sozlashni tugatish",
      targetPath: "/onboarding",
    },
    {
      text: "👋 Salom! To‘xtagan joyingiz saqlab qo‘yilgan.\n\nBir bosishda onboardingni yakunlab, ilk so‘zlarni yodlashni boshlang:",
      buttonLabel: "🚀 To‘xtagan joydan davom etish",
      targetPath: "/onboarding",
    },
  ],
  onboarding_24h: [
    {
      text: "☀️ Bugun yangi boshlanish uchun ajoyib kun!\n\nKechagi sozlashingizni tugatib, birinchi 5 daqiqalik nemischa mashqingizni sinab ko‘ring:",
      buttonLabel: "📘 Davom ettirish",
      targetPath: "/onboarding",
    },
    {
      text: "📚 Nemis tilidagi ilk 5 ta so‘zingiz sizni kutmoqda.\n\nQisqa sozlashni yakunlab, bugunoq birinchi XP ballaringizni yig‘ing:",
      buttonLabel: "⚡ Boshlash",
      targetPath: "/onboarding",
    },
    {
      text: "🧭 Qaysi darajadan boshlashni hali tanlamadingizmi?\n\nShaxsiy yo‘l xaritangizni 1 daqiqada ochib beramiz:",
      buttonLabel: "🗺️ Yo‘lni ochish",
      targetPath: "/onboarding",
    },
  ],
  onboarding_3d: [
    {
      text: "🌟 Hali ham nemis tilini noldan yoki o‘z darajangizdan boshlash mumkin!\n\nRejangiz saqlanib turibdi — bir bosishda davom eting:",
      buttonLabel: "🚀 Qaytib boshlash",
      targetPath: "/onboarding",
    },
    {
      text: "💡 Kichik eslatma: kuniga 5 daqiqa ham bir oyda 150+ so‘z demakdir.\n\nBoshlang‘ich rejangizni yakunlab, birinchi darsni ko‘ring:",
      buttonLabel: "🎯 Davom etish",
      targetPath: "/onboarding",
    },
    {
      text: "🇩🇪 Siz uchun tayyorlangan A0–C1 darslar ro‘yxati ochiq.\n\nSozlashni yakunlash uchun tugmani bosing:",
      buttonLabel: "✨ Kirish",
      targetPath: "/onboarding",
    },
  ],
  inactive_2d: [
    {
      text: "👋 Sizni 2 kundan beri ko‘rmadik!\n\nBugun bor-yo‘g‘i 3–5 daqiqa ajratsangiz, o‘rgangan so‘zlaringiz xotirangizda mustahkam qoladi.",
      buttonLabel: "🔥 Mashqni davom ettirish",
      targetPath: "/roadmap",
    },
    {
      text: "🧠 Olimlar aytishicha, so‘zlarni 2 kunda bir takrorlash eslab qolishni 2 barobar oshiradi.\n\nQisqa takrorlashga kirasizmi?",
      buttonLabel: "📖 So‘zlarni takrorlash",
      targetPath: "/study/review",
    },
    {
      text: "☕ Bir piyola choy ustida 5 daqiqalik nemischa mashq!\n\nKeyingi darsingiz sizni kutmoqda:",
      buttonLabel: "🚀 Darsga o‘tish",
      targetPath: "/roadmap",
    },
  ],
  inactive_5d: [
    {
      text: "🌱 5 kun o‘tibdi — lekin ritmga qaytish juda oson!\n\nBugun bitta qisqa kartochka to‘plamini yechib, davom etamizmi?",
      buttonLabel: "⚡ Qaytib boshlash",
      targetPath: "/a0",
    },
    {
      text: "🎧 Quloq va talaffuzni yangilash vaqti keldi!\n\nBugun 1 ta qisqa dars yoki lug‘at takrorini bajarib ko‘ring:",
      buttonLabel: "📚 Mashqni ochish",
      targetPath: "/study/review",
    },
    {
      text: "🎯 Maqsadingiz sari kichik qadam!\n\n5 kundan keyin ham bitta 5 daqiqalik dars barcha progressingizni jonlantiradi:",
      buttonLabel: "🚀 Davom etish",
      targetPath: "/roadmap",
    },
  ],
  inactive_14d: [
    {
      text: "💫 Anchadan beri ko‘rishmadik! Lummeo’da sizni yangi interaktiv mashqlar va mock testlar kutmoqda.\n\nBir bosishda qaytib kiring:",
      buttonLabel: "🇩🇪 Platformaga qaytish",
      targetPath: "/roadmap",
    },
    {
      text: "🗝️ Nemis tilini qayta boshlash uchun hech qachon kech emas.\n\nOldingi progressingiz saqlangan — davom etamizmi?",
      buttonLabel: "✨ Progressimni ochish",
      targetPath: "/",
    },
    {
      text: "📝 Darajangizni sinab ko‘rishni xohlaysizmi?\n\nYangi A1–B2 mashqlar va lug‘at siz uchun tayyor:",
      buttonLabel: "🚀 Kirish va davom etish",
      targetPath: "/mock",
    },
  ],
  daily_streak: [
    {
      text: "🔥 Bugungi 5 daqiqalik mashqingiz hali bajarilmadi!\n\nSeriyangizni saqlab qolish uchun bir nechta so‘zni takrorlab qo‘ying:",
      buttonLabel: "🔥 Seriyani davom ettirish",
      targetPath: "/study/review",
    },
    {
      text: "🇩🇪 Kun maslahati: «der» — erkak jinsi, «die» — ayol va ko‘plik, «das» — neytral.\n\nBugungi artikl va so‘z mashqini bajarib XP oling:",
      buttonLabel: "⚡ Bugungi mashq",
      targetPath: "/roadmap",
    },
    {
      text: "⏰ Kunlik maqsadingizga ozgina qoldi!\n\nQisqa darsni yakunlab, bugungi belgini yopib qo‘ying:",
      buttonLabel: "🎯 Davom etish",
      targetPath: "/a0",
    },
  ],
};

/**
 * Checks whether current time is inside Tashkent (UTC+5) quiet hours: 22:00..07:59.
 */
export function isTashkentQuietHours(now: Date = new Date()): boolean {
  const utcPlus5Ms = now.getTime() + 5 * 60 * 60 * 1000;
  const hour = new Date(utcPlus5Ms).getUTCHours();
  return hour >= 22 || hour < 8;
}

/**
 * Enforces max 1 notification per calendar day (Tashkent) and max 3 per rolling 7 days.
 */
export function canSendWithinFrequencyCap(
  recentSentAtIso: string[],
  now: Date = new Date(),
): { allowed: boolean; reason?: "daily_cap" | "weekly_cap" } {
  const todayStr = tashkentDay(now);
  const sevenDaysAgoMs = now.getTime() - 7 * 24 * 60 * 60 * 1000;
  let countLast7d = 0;

  for (const iso of recentSentAtIso) {
    const ms = Date.parse(iso);
    if (!Number.isFinite(ms)) continue;
    if (tashkentDay(new Date(ms)) === todayStr) {
      return { allowed: false, reason: "daily_cap" };
    }
    if (ms >= sevenDaysAgoMs) {
      countLast7d += 1;
    }
  }

  if (countLast7d >= 3) {
    return { allowed: false, reason: "weekly_cap" };
  }

  return { allowed: true };
}

export function pickMessageVariant(
  type: NotificationType,
  userId: string,
  now: Date = new Date(),
): MessageTemplate & { variant: number } {
  const list = TEMPLATES[type];
  const dayNum = Math.floor(now.getTime() / 86_400_000);
  let hash = dayNum;
  for (let i = 0; i < userId.length; i++) {
    hash = (hash * 31 + userId.charCodeAt(i)) >>> 0;
  }
  const variant = hash % list.length;
  return { ...list[variant], variant };
}
