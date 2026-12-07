#!/usr/bin/env node
/**
 * Lummeo Open-License Content Import Pipeline (Step 1)
 *
 * Usage:
 *   node scripts/import/pipeline.mjs \
 *     --wiktionary=path/to/kaikki-german.jsonl \
 *     --freq=path/to/leipzig-deu-words.tsv \
 *     --tatoeba=path/to/tatoeba-de-en.tsv \
 *     --limit=200 \
 *     --translate=dry-run \
 *     --out=data/review_queue.json
 *
 * Every AI-generated Uzbek draft is strictly written with `status: "draft"`.
 * Only human reviewers in /admin/review can promote items to `status: "verified"`.
 */

import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import {
  extractWiktionaryEntry,
  findTatoebaExamples,
  parseFrequencyTsv,
  verifyAgainstWiktionary,
} from "./wiktionary-verify.mjs";

function parseArgs(argv) {
  const args = {};
  for (const raw of argv.slice(2)) {
    const [k, v = "true"] = raw.replace(/^--/, "").split("=");
    args[k] = v;
  }
  return args;
}

async function generateUzbekDraftWithOpenAi(entry, exampleDe) {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return {
      translation_uz: entry.englishGloss
        ? `[DRAFT] ${entry.englishGloss}`
        : `[DRAFT] ${entry.lemma}`,
      pronunciation_uz: entry.ipa ?? "",
      example_uz: exampleDe ? "[DRAFT] O‘zbekcha tarjima tekshirilmoqda" : "",
    };
  }

  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: process.env.LUMMEO_LLM_MODEL ?? "gpt-4o-mini",
      temperature: 0.2,
      max_tokens: 220,
      response_format: { type: "json_object" },
      messages: [
        {
          role: "system",
          content:
            'You are a German-Uzbek lexicographer. Return strict JSON only: {"translation_uz":"...","pronunciation_uz":"...","example_uz":"..."} using clean Uzbek Latin script (o‘, g‘).',
        },
        {
          role: "user",
          content: `German word: "${entry.article ? `${entry.article} ` : ""}${entry.lemma}" (English gloss: "${entry.englishGloss}"). Example: "${exampleDe || ""}".`,
        },
      ],
    }),
  });

  if (!res.ok) {
    return {
      translation_uz: `[DRAFT] ${entry.englishGloss || entry.lemma}`,
      pronunciation_uz: entry.ipa ?? "",
      example_uz: "",
    };
  }

  try {
    const payload = await res.json();
    const raw = payload?.choices?.[0]?.message?.content ?? "{}";
    const parsed = JSON.parse(raw);
    return {
      translation_uz: String(parsed.translation_uz ?? `[DRAFT] ${entry.lemma}`),
      pronunciation_uz: String(parsed.pronunciation_uz ?? entry.ipa ?? ""),
      example_uz: String(parsed.example_uz ?? ""),
    };
  } catch {
    return {
      translation_uz: `[DRAFT] ${entry.englishGloss || entry.lemma}`,
      pronunciation_uz: entry.ipa ?? "",
      example_uz: "",
    };
  }
}

async function generateUzbekDraftWithClaude(entry, exampleDe) {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return {
      translation_uz: entry.englishGloss
        ? `[DRAFT] ${entry.englishGloss}`
        : `[DRAFT] ${entry.lemma}`,
      pronunciation_uz: entry.ipa ?? "",
      example_uz: exampleDe ? "[DRAFT] O‘zbekcha tarjima tekshirilmoqda" : "",
    };
  }

  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-api-key": apiKey,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model: process.env.CLAUDE_MODEL ?? "claude-3-5-haiku-latest",
      max_tokens: 220,
      messages: [
        {
          role: "user",
          content: `Return strict JSON only: {"translation_uz":"...","pronunciation_uz":"...","example_uz":"..."}.
Translate German word "${entry.article ? `${entry.article} ` : ""}${entry.lemma}" (English gloss: "${entry.englishGloss}") into natural Uzbek (Latin script with o‘, g‘). Also translate example: "${exampleDe || ""}".`,
        },
      ],
    }),
  });

  if (!res.ok) {
    return {
      translation_uz: `[DRAFT] ${entry.englishGloss || entry.lemma}`,
      pronunciation_uz: entry.ipa ?? "",
      example_uz: "",
    };
  }

  const payload = await res.json();
  const text = payload?.content?.[0]?.text ?? "";
  try {
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    const parsed = jsonMatch ? JSON.parse(jsonMatch[0]) : {};
    return {
      translation_uz: String(parsed.translation_uz ?? `[DRAFT] ${entry.lemma}`),
      pronunciation_uz: String(parsed.pronunciation_uz ?? entry.ipa ?? ""),
      example_uz: String(parsed.example_uz ?? ""),
    };
  } catch {
    return {
      translation_uz: `[DRAFT] ${entry.englishGloss || entry.lemma}`,
      pronunciation_uz: entry.ipa ?? "",
      example_uz: "",
    };
  }
}

async function run() {
  const args = parseArgs(process.argv);
  const limit = Number(args.limit ?? 50);
  const outPath = path.resolve(args.out ?? "data/review_queue.json");
  const translateMode = args.translate ?? "dry-run";

  const freqMap =
    args.freq && fs.existsSync(args.freq)
      ? parseFrequencyTsv(fs.readFileSync(args.freq, "utf8"))
      : new Map();

  const tatoebaSentences = [];
  if (args.tatoeba && fs.existsSync(args.tatoeba)) {
    const lines = fs.readFileSync(args.tatoeba, "utf8").split(/\r?\n/);
    for (const line of lines) {
      const [id, de, en] = line.split("\t");
      if (id && de) tatoebaSentences.push({ id, de: de.trim(), en: en?.trim() });
    }
  }

  const rawEntries = [];
  if (args.wiktionary && fs.existsSync(args.wiktionary)) {
    const lines = fs.readFileSync(args.wiktionary, "utf8").split(/\r?\n/);
    for (const line of lines) {
      if (!line.trim()) continue;
      try {
        const parsed = JSON.parse(line);
        const extracted = extractWiktionaryEntry(parsed);
        if (extracted) rawEntries.push(extracted);
      } catch {
        // skip malformed line
      }
      if (rawEntries.length >= limit * 4) break;
    }
  } else {
    console.log(
      "No --wiktionary JSONL file provided; running in dry-run check mode.",
    );
    return;
  }

  // Sort by Leipzig frequency rank (lower rank = more frequent)
  rawEntries.sort((a, b) => {
    const ra = freqMap.get(a.lemma.toLowerCase()) ?? 999999;
    const rb = freqMap.get(b.lemma.toLowerCase()) ?? 999999;
    return ra - rb;
  });

  const selected = rawEntries.slice(0, limit);
  const queueItems = [];

  for (const entry of selected) {
    const freqRank = freqMap.get(entry.lemma.toLowerCase()) ?? null;
    const examples = findTatoebaExamples(entry.lemma, tatoebaSentences, 1);
    const exampleDe = examples[0]?.de ?? "";

    const draftText =
      translateMode === "openai" || (translateMode === "auto" && process.env.OPENAI_API_KEY)
        ? await generateUzbekDraftWithOpenAi(entry, exampleDe)
        : translateMode === "claude"
          ? await generateUzbekDraftWithClaude(entry, exampleDe)
          : {
              translation_uz: entry.englishGloss
                ? `[DRAFT] ${entry.englishGloss}`
                : `[DRAFT] ${entry.lemma}`,
              pronunciation_uz: entry.ipa ?? "",
              example_uz: exampleDe ? "[DRAFT] Tarjima kutilmoqda" : "",
            };

    const audioUrl =
      entry.commonsAudio ??
      `/api/tts?text=${encodeURIComponent(entry.article ? `${entry.article} ${entry.lemma}` : entry.lemma)}&speed=normal`;

    const mismatch = verifyAgainstWiktionary(entry, entry);

    queueItems.push({
      id: crypto.randomUUID(),
      lemma: entry.lemma,
      article: entry.article,
      plural: entry.plural,
      pos: entry.pos,
      cefr: freqRank && freqRank <= 300 ? "A0" : freqRank && freqRank <= 1000 ? "A1" : "A2",
      ipa: entry.ipa,
      frequency_rank: freqRank,
      translation_uz: draftText.translation_uz,
      pronunciation_uz: draftText.pronunciation_uz,
      example_de: exampleDe,
      example_uz: draftText.example_uz,
      audio_url: audioUrl,
      wiktionary_mismatch_reason: mismatch,
      status: "draft",
      source: exampleDe ? "kaikki/wiktionary + tatoeba" : "kaikki/wiktionary",
      license: exampleDe ? "CC BY-SA 4.0 / CC BY 2.0 FR" : "CC BY-SA 4.0",
      updated_at: new Date().toISOString(),
    });
  }

  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, JSON.stringify({ items: queueItems }, null, 2) + "\n", "utf8");
  console.log(`Wrote ${queueItems.length} draft items to ${outPath}`);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
