/**
 * Pure, testable helpers for Lummeo's open-license content import pipeline:
 * 1) kaikki.org / Wiktionary (CC BY-SA 4.0) parser & cross-checker
 * 2) Leipzig Corpora (CC BY 4.0) frequency ranker
 * 3) Tatoeba (CC BY 2.0 FR / CC0) short sentence matcher
 */

const GENDER_TO_ARTICLE = {
  masculine: "der",
  feminine: "die",
  neuter: "das",
  m: "der",
  f: "die",
  n: "das",
};

/**
 * Extracts normalized German entry metadata from a single kaikki.org / Wiktextract JSON object.
 */
export function extractWiktionaryEntry(raw) {
  if (!raw || typeof raw.word !== "string") return null;

  const lemma = raw.word.trim();
  const posRaw = String(raw.pos ?? "noun").toLowerCase();
  const pos =
    posRaw === "verb"
      ? "verb"
      : posRaw === "adj" || posRaw === "adjective"
        ? "adj"
        : posRaw === "noun"
          ? "noun"
          : "phrase";

  // Detect article from head_templates or tags
  let article = null;
  const tags = [
    ...(Array.isArray(raw.tags) ? raw.tags : []),
    ...(Array.isArray(raw.head_templates)
      ? raw.head_templates.flatMap((h) => Object.values(h?.args ?? {}))
      : []),
    ...(Array.isArray(raw.forms)
      ? raw.forms
          .filter((f) => Array.isArray(f.tags) && f.tags.includes("canonical"))
          .flatMap((f) => f.tags)
      : []),
  ].map((t) => String(t).toLowerCase());

  for (const tag of tags) {
    if (GENDER_TO_ARTICLE[tag]) {
      article = GENDER_TO_ARTICLE[tag];
      break;
    }
  }

  // Extract plural form for nouns
  let plural = null;
  if (Array.isArray(raw.forms)) {
    const plForm = raw.forms.find(
      (f) =>
        Array.isArray(f.tags) &&
        f.tags.includes("plural") &&
        typeof f.form === "string" &&
        f.form.trim().length > 0,
    );
    if (plForm) plural = plForm.form.trim();
  }

  // Extract first IPA pronunciation
  let ipa = null;
  if (Array.isArray(raw.sounds)) {
    const soundWithIpa = raw.sounds.find(
      (s) => typeof s?.ipa === "string" && s.ipa.trim().length > 0,
    );
    if (soundWithIpa) ipa = soundWithIpa.ipa.trim();
  }

  // Extract Wikimedia Commons audio filename if available
  let commonsAudio = null;
  if (Array.isArray(raw.sounds)) {
    const soundWithAudio = raw.sounds.find(
      (s) => typeof s?.ogg_url === "string" || typeof s?.mp3_url === "string",
    );
    if (soundWithAudio) {
      commonsAudio = soundWithAudio.mp3_url ?? soundWithAudio.ogg_url ?? null;
    }
  }

  // Extract primary English gloss (used as clean bridge for Uzbek draft translation)
  let englishGloss = "";
  if (Array.isArray(raw.senses)) {
    for (const s of raw.senses) {
      if (Array.isArray(s?.glosses) && typeof s.glosses[0] === "string") {
        englishGloss = s.glosses[0].trim();
        break;
      }
    }
  }

  return {
    lemma,
    pos,
    article,
    plural,
    ipa,
    englishGloss,
    commonsAudio,
    source: "kaikki/wiktionary",
    license: "CC BY-SA 4.0",
  };
}

/**
 * Parses a Leipzig Corpora words TSV (rank \t word \t freq) into a lowercase lemma -> rank Map.
 */
export function parseFrequencyTsv(tsvText) {
  const map = new Map();
  if (!tsvText) return map;
  const lines = tsvText.split(/\r?\n/);
  let autoRank = 1;
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const cols = trimmed.split("\t");
    if (cols.length >= 2) {
      const maybeRank = Number(cols[0]);
      const word = (Number.isFinite(maybeRank) ? cols[1] : cols[0]).trim().toLowerCase();
      const rank = Number.isFinite(maybeRank) ? maybeRank : autoRank;
      if (word && !map.has(word)) map.set(word, rank);
    } else if (cols[0]) {
      const word = cols[0].trim().toLowerCase();
      if (word && !map.has(word)) map.set(word, autoRank);
    }
    autoRank += 1;
  }
  return map;
}

/**
 * Finds 1–2 short, learner-friendly Tatoeba sentences containing the target German lemma.
 * Expected input: Array<{ id: string, de: string, en?: string, uz?: string }>
 */
export function findTatoebaExamples(lemma, sentences, maxCount = 2) {
  if (!lemma || !Array.isArray(sentences) || sentences.length === 0) return [];
  const escaped = lemma.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const wordRe = new RegExp(`(^|[^A-Za-zÄÖÜäöüß])${escaped}([^A-Za-zÄÖÜäöüß]|$)`, "i");

  const matches = sentences
    .filter((s) => typeof s?.de === "string" && s.de.length >= 8 && s.de.length <= 75 && wordRe.test(s.de))
    .sort((a, b) => a.de.length - b.de.length);

  return matches.slice(0, maxCount);
}

/**
 * Compares a draft German word record against Wiktionary truth.
 * Returns null if clean, or a human-readable mismatch reason string for review_queue.
 */
export function verifyAgainstWiktionary(draft, wiktionaryEntry) {
  if (!wiktionaryEntry) {
    return "Wiktionary bazasida topilmadi — qo‘lda tekshiring";
  }

  const reasons = [];

  if (
    draft.article &&
    wiktionaryEntry.article &&
    draft.article !== wiktionaryEntry.article
  ) {
    reasons.push(
      `Artikl mos emas: draft='${draft.article}', Wiktionary='${wiktionaryEntry.article}'`,
    );
  }

  if (
    draft.plural &&
    wiktionaryEntry.plural &&
    draft.plural.toLowerCase() !== wiktionaryEntry.plural.toLowerCase()
  ) {
    reasons.push(
      `Ko‘plik mos emas: draft='${draft.plural}', Wiktionary='${wiktionaryEntry.plural}'`,
    );
  }

  if (!draft.article && draft.pos === "noun" && wiktionaryEntry.article) {
    reasons.push(
      `Ot artikli kiritilmagan (Wiktionary: '${wiktionaryEntry.article}')`,
    );
  }

  return reasons.length > 0 ? reasons.join(" | ") : null;
}
