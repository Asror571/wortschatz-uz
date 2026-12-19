export type TutorScenario =
  "grammar_qa" | "dokonda" | "shifokorda" | "ish_suhbati";

export interface TutorHistoryTurn {
  role: "user" | "tutor";
  text: string;
}

export interface TutorReply {
  replyDe?: string;
  replyUz?: string;
  explanationUz: string;
  correctionUz?: string;
}

export const ROLEPLAY_OPENERS: Record<
  Exclude<TutorScenario, "grammar_qa">,
  {
    titleUz: string;
    roleName: string;
    greetingDe: string;
    greetingUz: string;
    hintUz: string;
  }
> = {
  dokonda: {
    titleUz: "Do‘konda",
    roleName: "Sotuvchi",
    greetingDe: "Guten Tag! Was möchten Sie heute kaufen?",
    greetingUz: "Xayrli kun! Bugun nima sotib olmoqchisiz?",
    hintUz: "Masalan yozing: Ich möchte Brot und Milch kaufen.",
  },
  shifokorda: {
    titleUz: "Shifokorda",
    roleName: "Shifokor",
    greetingDe: "Guten Morgen! Was fehlt Ihnen heute?",
    greetingUz: "Xayrli tong! Bugun sizni nima bezovta qilyapti?",
    hintUz: "Masalan yozing: Ich habe Kopfschmerzen und Fieber.",
  },
  ish_suhbati: {
    titleUz: "Ish suhbati",
    roleName: "HR mutaxassisi",
    greetingDe: "Herzlich willkommen! Stellen Sie sich bitte kurz vor.",
    greetingUz: "Xush kelibsiz! O‘zingizni qisqacha tanishtiring.",
    hintUz: "Masalan yozing: Ich heiße Sardor und arbeite als Programmierer.",
  },
};

/* -------------------------------------------------------------------------- */
/* LRU Response Cache (saves LLM cost on repeated grammar questions)          */
/* -------------------------------------------------------------------------- */

const replyCache = new Map<string, TutorReply>();
const MAX_CACHE_ENTRIES = 200;

export function makeTutorCacheKey(
  scenario: TutorScenario,
  message: string,
  level?: string,
): string {
  const levelPart = level ? `::${level}` : "";
  return `${scenario}${levelPart}::${message.trim().toLowerCase().replace(/\s+/g, " ")}`;
}

export function getCachedTutorReply(
  scenario: TutorScenario,
  message: string,
  level?: string,
): TutorReply | null {
  const key = makeTutorCacheKey(scenario, message, level);
  const hit = replyCache.get(key);
  if (!hit) return null;
  // Refresh LRU position
  replyCache.delete(key);
  replyCache.set(key, hit);
  return hit;
}

export function setCachedTutorReply(
  scenario: TutorScenario,
  message: string,
  reply: TutorReply,
  level?: string,
): void {
  const key = makeTutorCacheKey(scenario, message, level);
  if (replyCache.size >= MAX_CACHE_ENTRIES) {
    const oldest = replyCache.keys().next().value;
    if (oldest) replyCache.delete(oldest);
  }
  replyCache.set(key, reply);
}

/* -------------------------------------------------------------------------- */
/* Invisible Technical Abuse Guard (No Premium / Paywall messaging)           */
/* -------------------------------------------------------------------------- */

interface RateRecord {
  recentTimestamps: number[];
  dayKey: string;
  dayCount: number;
}

const actorRateMap = new Map<string, RateRecord>();

export const BURST_WINDOW_MS = 10_000;
export const BURST_MAX_REQUESTS = 4;
export const DAILY_SAFETY_MAX = 60;

export function checkTutorRateGuard(
  actorKey: string,
  nowMs: number = Date.now(),
): { allowed: boolean; politeMessageUz?: string } {
  const dayKey = new Date(nowMs).toISOString().slice(0, 10);
  const existing = actorRateMap.get(actorKey) ?? {
    recentTimestamps: [],
    dayKey,
    dayCount: 0,
  };

  const recent = existing.recentTimestamps.filter(
    (t) => nowMs - t < BURST_WINDOW_MS,
  );
  const sameDayCount = existing.dayKey === dayKey ? existing.dayCount : 0;

  if (recent.length >= BURST_MAX_REQUESTS) {
    return {
      allowed: false,
      politeMessageUz: "Iltimos, bir necha soniya kutib savolingizni yuboring.",
    };
  }

  if (sameDayCount >= DAILY_SAFETY_MAX) {
    return {
      allowed: false,
      politeMessageUz: "Bugun ko‘p savol berdingiz, ertaga davom etamiz.",
    };
  }

  recent.push(nowMs);
  actorRateMap.set(actorKey, {
    recentTimestamps: recent,
    dayKey,
    dayCount: sameDayCount + 1,
  });

  return { allowed: true };
}

/* -------------------------------------------------------------------------- */
/* Built-in Uzbek-Comparative Grammar & Roleplay Engine                       */
/* -------------------------------------------------------------------------- */

export const VERIFIED_NICHT_KEIN_REPLY: TutorReply = {
  replyDe:
    "Ich habe kein Buch. · Ich habe kein Geld. · Das ist nicht gut. · Ich kaufe nicht das Buch, sondern die Zeitung.",
  explanationUz:
    "‘kein / keine’ odatda noaniq artiklli (ein/eine) yoki artiklsiz ot birikmasini — sanaladigan ham, sanalmaydigan ham (masalan: kein Buch, kein Geld, keine Zeit) — inkor qiladi. ‘nicht’ esa fe’lni, sifatni (‘Das ist nicht gut’) yoki aniq artiklli otni (‘nicht das Buch, sondern die Zeitung’) inkor qiladi.",
};

/**
 * Returns vetted Uzbek-German grammar explanations for core starter questions
 * and guards against self-contradictory claims (such as saying "kein is only for countable nouns").
 */
export function getVerifiedStarterGrammarReply(
  rawMessage: string,
): TutorReply | null {
  const lower = rawMessage.trim().toLowerCase();
  if (lower.includes("nicht") && lower.includes("kein")) {
    return VERIFIED_NICHT_KEIN_REPLY;
  }
  return null;
}

export function sanitizeTutorGrammarReply(
  reply: TutorReply,
  question: string,
): TutorReply {
  const exp = (reply.explanationUz ?? "").toLowerCase();
  if (
    (question.toLowerCase().includes("kein") || exp.includes("kein")) &&
    (/kein[^.\n]{0,40}faqat\s+sanaladigan/i.test(exp) ||
      /faqat\s+sanaladigan[^.\n]{0,40}kein/i.test(exp))
  ) {
    return VERIFIED_NICHT_KEIN_REPLY;
  }
  return reply;
}

export function buildOfflineTutorReply(
  scenario: TutorScenario,
  rawMessage: string,
  history: TutorHistoryTurn[] = [],
): TutorReply {
  const msg = rawMessage.trim();
  const lower = msg.toLowerCase();

  if (scenario === "grammar_qa") {
    const starter = getVerifiedStarterGrammarReply(msg);
    if (starter) return starter;

    if (
      lower.includes("die") ||
      lower.includes("der") ||
      lower.includes("das") ||
      lower.includes("artikl")
    ) {
      return {
        replyDe: "der Tisch (■) · die Lampe (▲) · das Buch (●)",
        explanationUz:
          "O‘zbek tilida grammatik jins va artikl yo‘q (‘stol’, ‘kitob’ bir xil). Nemis tilida esa har bir ot 3 jinsdan biriga tegishli: der (erkak), die (ayol — ko‘pincha ‘-e’, ‘-ung’, ‘-heit’, ‘-keit’ bilan tugaydigan so‘zlar va barcha ko‘pliklar), das (o‘rta — masalan ‘-chen’, ‘-lein’ qo‘shimchali so‘zlar: das Mädchen). Shuning uchun otni har doim artikli bilan birga yodlang.",
      };
    }

    if (
      lower.includes("tartib") ||
      lower.includes("2-o") ||
      lower.includes("fe'l") ||
      lower.includes("fe’l") ||
      lower.includes("joyi")
    ) {
      return {
        replyDe: "Heute lerne ich Deutsch. (Fe’l 2-o‘rinda!)",
        explanationUz:
          "O‘zbek tilida fe’l odatda gapning oxirida keladi (‘Men bugun nemis tilini o‘rganaman’). Nemis tilidagi oddiy darak gapda esa tuslangan fe’l DOIMO 2-bo‘lak bo‘lib keladi: ‘Ich lerne heute Deutsch’ yoki ‘Heute lerne ich Deutsch’.",
      };
    }

    if (lower.includes("nicht") || lower.includes("kein")) {
      return VERIFIED_NICHT_KEIN_REPLY;
    }

    if (lower.includes("nach") || lower.includes("in die")) {
      return {
        replyDe: "Ich gehe in die Schule. · Ich fahre nach Berlin.",
        explanationUz:
          "Shahar va aksariyat davlat nomlari oldidan ‘-ga’ ma’nosida ‘nach’ ishlatiladi (nach Taschkent, nach Deutschland) + istisno birikma: ‘nach Hause’ (uyga). Artikli bor joylarga (maktab, do‘kon, kino) borishda esa ‘in + Akkusativ’ ishlatiladi: ‘in die Schule’, ‘in den Park’.",
      };
    }

    return {
      replyDe: "Schritt für Schritt wird dein Deutsch stärker!",
      explanationUz:
        "Savolingiz qabul qilindi! Eslab qoling: nemis tilida barcha otlar katta harf bilan va o‘z artikli (der/die/das) bilan yoziladi, darak gapda esa fe’l 2-o‘rinda turadi. Xohlasangiz aniq nemischa gap yozing — xatosini o‘zbek tili bilan taqqoslab tushuntirib beraman.",
    };
  }

  // Roleplay scenarios
  const hasLowerNounWarning =
    /\b(brot|milch|wasser|apfel|kaffee|tee|fieber|husten|kopf|arbeit|name)\b/.test(
      msg,
    ) && !/[A-ZÄÖÜ]/.test(msg.slice(1));

  const correctionUz = hasLowerNounWarning
    ? "Kichik eslatma: nemis tilida barcha otlar (masalan: Brot, Milch, Fieber, Arbeit) gap o‘rtasida ham katta harf bilan yoziladi."
    : undefined;

  if (scenario === "dokonda") {
    const convoText =
      `${history.map((h) => h.text).join(" ")} ${msg}`.toLowerCase();
    const mentionedItems: string[] = [];
    if (convoText.includes("brot")) mentionedItems.push("Brot");
    if (convoText.includes("milch")) mentionedItems.push("Milch");
    if (convoText.includes("apfel") || convoText.includes("äpfel"))
      mentionedItems.push("Äpfel");
    if (convoText.includes("käse") || convoText.includes("kase"))
      mentionedItems.push("Käse");
    if (convoText.includes("wasser")) mentionedItems.push("Wasser");

    const mentionsPay =
      lower.includes("bezahl") ||
      lower.includes("karte") ||
      lower.includes("kostet") ||
      lower.includes("preis") ||
      lower.includes("das ist alles") ||
      lower.includes("bar");

    if (mentionsPay) {
      const itemsLabelDe =
        mentionedItems.length > 0
          ? mentionedItems.join(" und ")
          : "Ihre Sachen";
      const priceEuro = Math.max(2, mentionedItems.length * 2 + 1);
      return {
        replyDe: `Für ${itemsLabelDe} macht das zusammen ${priceEuro} Euro. Zahlen Sie bar oder mit Karte?`,
        replyUz: `${itemsLabelDe} uchun hammasi bo‘lib ${priceEuro} yevro bo‘ladi. Naqd to‘laysizmi yoki karta bilan?`,
        explanationUz:
          "Kassada ‘Mit Karte, bitte’ (karta bilan) yoki ‘Bar, bitte’ (naqd) deb javob berishingiz mumkin.",
        correctionUz,
      };
    }

    if (
      lower.includes("kauf") ||
      lower.includes("möchte") ||
      lower.includes("brauche") ||
      mentionedItems.length > 0
    ) {
      const itemSummary =
        mentionedItems.length > 0
          ? mentionedItems.join(" va ")
          : "buyurtmangiz";
      return {
        replyDe:
          "Sehr gerne! Ich packe das gleich ein. Möchten Sie sonst noch etwas?",
        replyUz: `Bajonidil! Hozir ${itemSummary}ni o‘rab beraman. Yana biror narsa xohlaysizmi?`,
        explanationUz:
          "Xaridni yakunlash uchun ‘Nein danke, das ist alles. Wie viel kostet das?’ deb so‘rab ko‘ring.",
        correctionUz,
      };
    }

    return {
      replyDe: "Guten Tag! Möchten Sie heute Obst, Brot oder Milch kaufen?",
      replyUz: "Xayrli kun! Bugun meva, non yoki sut sotib olmoqchimisiz?",
      explanationUz:
        "So‘rash uchun ‘Ich möchte bitte Brot und Milch kaufen’ qolipidan foydalaning.",
      correctionUz,
    };
  }

  if (scenario === "shifokorda") {
    return {
      replyDe:
        "Seit wann haben Sie diese Beschwerden? Trinken Sie viel Wasser und ruhen Sie sich aus.",
      replyUz:
        "Bu shikoyatlar qachondan beri bor? Ko‘p suv iching va yaxshi dam oling.",
      explanationUz:
        "Vaqt davomiyligini aytish uchun ‘Seit gestern’ (kechadan beri) yoki ‘Seit zwei Tagen’ (ikki kundan beri) iborasini ishlating.",
      correctionUz,
    };
  }

  // ish_suhbati
  return {
    replyDe: "Interessant! Warum möchten Sie bei unserer Firma arbeiten?",
    replyUz: "Qiziq! Nima uchun aynan bizning kompaniyamizda ishlamoqchisiz?",
    explanationUz:
      "Sababni bildirishda ‘Ich möchte hier arbeiten, weil...’ (Chunki... — ‘weil’ dan keyin fe’l gap oxiriga o‘tadi) qolipidan foydalaning.",
    correctionUz,
  };
}
