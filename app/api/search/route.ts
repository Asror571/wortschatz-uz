import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  GERMAN_ENRICHMENT,
  type WordEnrichment,
} from "@/lib/search/german-search";
import a0CurriculumRaw from "@/data/a0_curriculum.json";
import { ALL_ROADMAP_LESSONS } from "@/lib/roadmap/curriculum";
import {
  prepareSearchIndex,
  searchPreparedIndex,
  type SearchDirectionMode,
  type SearchableWord,
} from "@/packages/api-client";

export interface RichSearchResult extends SearchableWord {
  score: number;
  matchType: "exact" | "prefix" | "contains" | "fuzzy";
  examples: Array<{ de: string; uz: string; ru?: string; en?: string }>;
  collocations: Array<{ de: string; uz: string; exampleDe?: string }>;
  synonyms: string[];
  antonyms: string[];
  memoryTipUz: string;
  verbForms?: {
    praesens3: string;
    praeteritum: string;
    perfekt: string;
  };
  declension?: {
    nominativ: string;
    akkusativ: string;
    dativ: string;
    genitiv: string;
  };
}

const CORE_EXTRA_WORDS: WordEnrichment[] = [
  {
    lemma: "Hallo",
    pos: "Ibora (Ausdruck)",
    cefr: "A1",
    frequencyRank: 1,
    status: "reviewed",
    uzbek: "salom; assalomu alaykum (norasmiy)",
    ipa: "/haˈloː/",
    examples: [
      { de: "Hallo! Wie geht es dir?", uz: "Salom! Ishlaring qalay?" },
      { de: "Hallo zusammen, ich bin Asrorbek.", uz: "Hammaga salom, men Asrorbekman." },
    ],
    collocations: [
      { de: "Hallo sagen", uz: "salom aytmoq" },
      { de: "Hallo zusammen!", uz: "Hammaga salom!" },
    ],
    synonyms: ["Hi", "Guten Tag", "Servus", "Moin"],
    antonyms: ["Tschüss", "Auf Wiedersehen"],
  },
  {
    lemma: "Apfel",
    article: "der",
    pos: "Ot (Nomen)",
    cefr: "A1",
    frequencyRank: 45,
    status: "reviewed",
    uzbek: "olma",
    ipa: "/ˈap͡fl̩/",
    plural: "die Äpfel",
    examples: [
      { de: "Ich esse jeden Morgen einen Apfel.", uz: "Men har kuni ertalab bitta olma yeyman." },
      { de: "Der Apfel ist süß und frisch.", uz: "Olma shirin va yangi." },
    ],
    collocations: [
      { de: "ein roter Apfel", uz: "qizil olma" },
      { de: "Apfelsaft trinken", uz: "olma sharbati ichmoq" },
    ],
    synonyms: ["Obst", "Frucht"],
    antonyms: [],
  },
  {
    lemma: "Straße",
    article: "die",
    pos: "Ot (Nomen)",
    cefr: "A1",
    frequencyRank: 32,
    status: "reviewed",
    uzbek: "ko‘cha, yo‘l",
    ipa: "/ˈʃtʁaːsə/",
    plural: "die Straßen",
    examples: [
      { de: "In welcher Straße wohnst du?", uz: "Qaysi ko‘chada yashaysan?" },
      { de: "Die Straße ist heute sehr ruhig.", uz: "Bugun ko‘cha juda tinch." },
    ],
    collocations: [
      { de: "über die Straße gehen", uz: "ko‘chadan o‘tmoq" },
      { de: "auf der Straße", uz: "ko‘chada" },
    ],
    synonyms: ["Weg", "Allee", "Gasse"],
    antonyms: [],
  },
  {
    lemma: "Familie",
    article: "die",
    pos: "Ot (Nomen)",
    cefr: "A1",
    frequencyRank: 18,
    status: "reviewed",
    uzbek: "oila",
    ipa: "/faˈmiːli̯ə/",
    plural: "die Familien",
    examples: [
      { de: "Meine Familie lebt in Taschkent.", uz: "Mening oilam Toshkentda yashaydi." },
    ],
    collocations: [
      { de: "eine große Familie", uz: "katta oila" },
      { de: "Zeit mit der Familie verbringen", uz: "oila bilan vaqt o‘tkazmoq" },
    ],
    synonyms: ["Angehörige", "Verwandte"],
    antonyms: [],
  },
  {
    lemma: "Haus",
    article: "das",
    pos: "Ot (Nomen)",
    cefr: "A1",
    frequencyRank: 12,
    status: "reviewed",
    uzbek: "uy, bino",
    ipa: "/haʊ̯s/",
    plural: "die Häuser",
    examples: [
      { de: "Wir wohnen in einem kleinen Haus.", uz: "Biz kichik uyda yashaymiz." },
      { de: "Ich bin heute zu Hause.", uz: "Men bugun uydaman." },
    ],
    collocations: [
      { de: "nach Hause gehen", uz: "uyga bormoq" },
      { de: "zu Hause sein", uz: "uyda bo‘lmoq" },
    ],
    synonyms: ["Gebäude", "Wohnung", "Heim"],
    antonyms: [],
  },
  {
    lemma: "lernen",
    pos: "Fe’l (Verb)",
    cefr: "A1",
    frequencyRank: 15,
    status: "reviewed",
    uzbek: "o‘rganmoq, ta’lim olmoq",
    ipa: "/ˈlɛʁnən/",
    verbForms: {
      praesens3: "er/sie lernt",
      praeteritum: "lernte",
      perfekt: "hat gelernt",
    },
    examples: [
      { de: "Ich lerne jeden Tag Deutsch.", uz: "Men har kuni nemis tilini o‘rganaman." },
    ],
    collocations: [
      { de: "Deutsch lernen", uz: "nemis tilini o‘rganmoq" },
      { de: "auswendig lernen", uz: "yoddan o‘rganmoq" },
    ],
    synonyms: ["studieren", "üben", "pauken"],
    antonyms: ["vergessen", "verlernen"],
  },
];

const RU_EN_HINTS: Record<string, { ru: string; en: string; tipUz: string }> = {
  hallo: {
    ru: "привет; здравствуйте",
    en: "hello; hi",
    tipUz: "Inglizcha 'Hello' ga juda o‘xshaydi, faqat 'a' bilan — Hallo!",
  },
  apfel: {
    ru: "яблоко",
    en: "apple",
    tipUz: "Ko‘pchilik mevalar 'die', lekin 'der Apfel' istisno (ko‘k kvadrat ■ bilan eslab qoling).",
  },
  straße: {
    ru: "улица",
    en: "street; road",
    tipUz: "'-e' bilan tugaydigan otlarning ~90% i 'die' (uchburchak ▲) bo‘ladi.",
  },
  haus: {
    ru: "дом; здание",
    en: "house; home",
    tipUz: "'zu Hause' = uyda (joy), 'nach Hause' = uyga (yo‘nalish).",
  },
  buch: {
    ru: "книга",
    en: "book",
    tipUz: "Ko‘plikda umlaut qo‘shiladi: das Buch → die Bücher.",
  },
  familie: {
    ru: "семья",
    en: "family",
    tipUz: "'-ie' qo‘shimchali barcha otlar doimo 'die' artiklini oladi.",
  },
  lernen: {
    ru: "учить; изучать",
    en: "to learn; to study",
    tipUz: "To‘g‘ri (regelmäßig) fe’l: lernen – lernte – hat gelernt.",
  },
};

function buildDeclension(lemma: string, article?: "der" | "die" | "das") {
  if (!article) return undefined;
  if (article === "der") {
    return {
      nominativ: `der ${lemma}`,
      akkusativ: `den ${lemma}`,
      dativ: `dem ${lemma}`,
      genitiv: `des ${lemma}s`,
    };
  }
  if (article === "die") {
    return {
      nominativ: `die ${lemma}`,
      akkusativ: `die ${lemma}`,
      dativ: `der ${lemma}`,
      genitiv: `der ${lemma}`,
    };
  }
  return {
    nominativ: `das ${lemma}`,
    akkusativ: `das ${lemma}`,
    dativ: `dem ${lemma}`,
    genitiv: `des ${lemma}s`,
  };
}

// Pre-build in-memory index once per server worker for sub-5ms queries
const ALL_ENRICHED = new Map<string, WordEnrichment>();
for (const entry of [...CORE_EXTRA_WORDS, ...GERMAN_ENRICHMENT]) {
  const key = entry.lemma.toLowerCase();
  if (!ALL_ENRICHED.has(key)) {
    ALL_ENRICHED.set(key, entry);
  }
}

// Merge every Roadmap A0–C1 curriculum word into the search dictionary
const POS_UZ: Record<string, WordEnrichment["pos"]> = {
  noun: "Ot (Nomen)",
  verb: "Fe’l (Verb)",
  adj: "Sifat (Adjektiv)",
  phrase: "Ibora (Ausdruck)",
};
for (const lesson of ALL_ROADMAP_LESSONS) {
  for (const w of lesson.words) {
    const key = w.lemma.toLowerCase();
    if (!ALL_ENRICHED.has(key)) {
      ALL_ENRICHED.set(key, {
        lemma: w.lemma,
        article: w.article ?? undefined,
        pos: POS_UZ[w.pos] ?? "Ibora (Ausdruck)",
        cefr: w.level === "A0" ? "A1" : w.level,
        status: "reviewed",
        uzbek: w.translationUz,
        ipa: w.ipa,
        examples: [{ de: w.exampleDe, uz: w.exampleUz }],
        collocations: [],
        synonyms: [],
        antonyms: [],
      });
    }
  }
}

// Merge every A0 JSON curriculum word into the search dictionary as well
for (const sec of (
  a0CurriculumRaw as {
    sections: Array<{
      lessons: Array<{
        words: Array<{
          lemma: string;
          article: "der" | "die" | "das" | null;
          translationUz: string;
          exampleDe: string;
          exampleUz: string;
        }>;
      }>;
    }>;
  }
).sections) {
  for (const ls of sec.lessons) {
    for (const w of ls.words) {
      const key = w.lemma.toLowerCase();
      if (!ALL_ENRICHED.has(key)) {
        ALL_ENRICHED.set(key, {
          lemma: w.lemma,
          article: w.article ?? undefined,
          pos: w.article ? "Ot (Nomen)" : "Ibora (Ausdruck)",
          cefr: "A1",
          status: "reviewed",
          uzbek: w.translationUz,
          examples: [{ de: w.exampleDe, uz: w.exampleUz }],
          collocations: [],
          synonyms: [],
          antonyms: [],
        });
      }
    }
  }
}

const SEARCHABLE_CORPUS: SearchableWord[] = Array.from(ALL_ENRICHED.values()).map(
  (e, idx) => {
    const extra = RU_EN_HINTS[e.lemma.toLowerCase()];
    return {
      id: `dict-${e.lemma.toLowerCase().replace(/[^a-z0-9äöüß]+/gi, "-")}`,
      lemma: e.lemma,
      article: e.article ?? null,
      pos: e.pos,
      cefr: e.cefr,
      translationUz: e.uzbek,
      translationRu: extra?.ru ?? null,
      translationEn: extra?.en ?? null,
      ipa: e.ipa ?? null,
      plural: e.plural ?? null,
      frequencyRank: e.frequencyRank ?? idx + 50,
      audioUrl: null,
    };
  },
);

const PREPARED_INDEX = prepareSearchIndex(SEARCHABLE_CORPUS);

const querySchema = z.object({
  q: z.string().max(120).default(""),
  dir: z.enum(["auto", "de", "uz"]).default("auto"),
  limit: z.coerce.number().int().min(1).max(50).default(20),
});

function enrichResult(
  item: SearchableWord & { score: number; matchType: RichSearchResult["matchType"] },
): RichSearchResult {
  const raw = ALL_ENRICHED.get(item.lemma.toLowerCase());
  const extra = RU_EN_HINTS[item.lemma.toLowerCase()];
  return {
    ...item,
    examples: raw?.examples ?? [],
    collocations:
      raw?.collocations?.map((c) => ({ de: c.de, uz: c.uz })) ?? [],
    synonyms: raw?.synonyms ?? [],
    antonyms: raw?.antonyms ?? [],
    verbForms: raw?.verbForms,
    declension: buildDeclension(item.lemma, item.article ?? undefined),
    memoryTipUz:
      extra?.tipUz ??
      (item.article === "der"
        ? `“${item.lemma}” — der (ko‘k kvadrat ■) bilan birga misol gapda takrorlang.`
        : item.article === "die"
          ? `“${item.lemma}” — die (marjon uchburchak ▲) bilan birga yodlang.`
          : item.article === "das"
            ? `“${item.lemma}” — das (yashil doira ●) bilan birga yodlang.`
            : `“${item.lemma}” so‘zini qisqa kundalik gap ichida 3 marta talaffuz qiling.`),
  };
}

export async function GET(request: NextRequest) {
  const started = performance.now();
  const parsed = querySchema.safeParse({
    q: request.nextUrl.searchParams.get("q") ?? "",
    dir: request.nextUrl.searchParams.get("dir") ?? "auto",
    limit: request.nextUrl.searchParams.get("limit") ?? 20,
  });

  if (!parsed.success) {
    return NextResponse.json({ error: "Noto‘g‘ri qidiruv so‘rovi" }, { status: 400 });
  }

  const { q, dir, limit } = parsed.data;
  if (!q.trim()) {
    const popular = SEARCHABLE_CORPUS.slice(0, 8).map((w) =>
      enrichResult({ ...w, score: 1000, matchType: "exact" }),
    );
    return NextResponse.json({
      query: "",
      direction: dir === "auto" ? "de" : dir,
      results: popular,
      tookMs: Math.round((performance.now() - started) * 100) / 100,
    });
  }

  const { direction, results } = searchPreparedIndex(
    PREPARED_INDEX,
    q,
    dir as SearchDirectionMode,
    limit,
  );

  return NextResponse.json({
    query: q,
    direction,
    results: results.map(enrichResult),
    tookMs: Math.round((performance.now() - started) * 100) / 100,
  });
}
