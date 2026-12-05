#!/usr/bin/env node
/**
 * Lummeo Content Import CLI
 * Usage:
 *   npm run content:import -- <file.csv|file.json> [--media-map media.json] [--out normalized.json]
 *
 * Validates rows, deduplicates by lemma + POS, maps bulk image/audio URLs,
 * and reports structured errors.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { extname } from "node:path";

const VALID_POS = new Set(["noun", "verb", "adj", "adv", "phrase", "other"]);
const VALID_ARTICLES = new Set(["der", "die", "das"]);

export function parseCsvText(csvText) {
  const lines = csvText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length < 2) return [];
  const headers = lines[0].split(",").map((h) => h.trim());
  const rows = [];
  for (let i = 1; i < lines.length; i++) {
    const cols = lines[i].split(",").map((c) => c.trim());
    const obj = {};
    headers.forEach((h, idx) => {
      obj[h] = cols[idx] ?? "";
    });
    rows.push(obj);
  }
  return rows;
}

export function validateAndDedupeContentRows(rows, mediaMap = {}) {
  const seenKeys = new Set();
  const valid = [];
  const errors = [];
  let duplicatesSkipped = 0;

  rows.forEach((raw, index) => {
    const rowNum = index + 1;
    const lemma = String(raw.lemma ?? "").trim();
    const pos = String(raw.pos ?? "").trim().toLowerCase();
    const translationUz = String(raw.translation_uz ?? raw.translationUz ?? "").trim();
    const articleRaw = String(raw.article ?? "").trim().toLowerCase();
    const article = articleRaw || null;

    if (!lemma) {
      errors.push({ row: rowNum, field: "lemma", message: "lemma is required" });
      return;
    }
    if (!VALID_POS.has(pos)) {
      errors.push({
        row: rowNum,
        field: "pos",
        message: `invalid pos "${pos}" (expected noun|verb|adj|adv|phrase|other)`,
      });
      return;
    }
    if (!translationUz) {
      errors.push({
        row: rowNum,
        field: "translation_uz",
        message: "translation_uz is required",
      });
      return;
    }
    if (article && !VALID_ARTICLES.has(article)) {
      errors.push({
        row: rowNum,
        field: "article",
        message: `invalid article "${article}"`,
      });
      return;
    }
    if (pos === "noun" && !article) {
      errors.push({
        row: rowNum,
        field: "article",
        message: "nouns must include der/die/das article",
      });
      return;
    }

    const dedupeKey = `${lemma.toLowerCase()}|${pos}`;
    if (seenKeys.has(dedupeKey)) {
      duplicatesSkipped += 1;
      return;
    }
    seenKeys.add(dedupeKey);

    const media = mediaMap[lemma.toLowerCase()] ?? mediaMap[dedupeKey] ?? {};
    valid.push({
      lemma,
      pos,
      article,
      translation_uz: translationUz,
      cefr: String(raw.cefr ?? "A1").trim() || "A1",
      audio_word_url: raw.audio_word_url || media.audio_url || null,
      image_url: raw.image_url || media.image_url || null,
    });
  });

  return { valid, errors, duplicatesSkipped };
}

// Execute only when run directly as CLI
if (process.argv[1] && process.argv[1].endsWith("content-import.mjs")) {
  const args = process.argv.slice(2);
  const filePath = args[0];
  if (!filePath) {
    console.error("Usage: node scripts/content-import.mjs <file.csv|file.json> [--media-map map.json] [--out out.json]");
    process.exit(1);
  }
  const mediaFlagIdx = args.indexOf("--media-map");
  const outFlagIdx = args.indexOf("--out");
  const mediaMap =
    mediaFlagIdx >= 0 && args[mediaFlagIdx + 1]
      ? JSON.parse(readFileSync(args[mediaFlagIdx + 1], "utf8"))
      : {};

  const rawText = readFileSync(filePath, "utf8");
  const rows =
    extname(filePath).toLowerCase() === ".json"
      ? JSON.parse(rawText)
      : parseCsvText(rawText);

  const report = validateAndDedupeContentRows(rows, mediaMap);
  console.log(
    JSON.stringify(
      {
        totalRows: rows.length,
        validCount: report.valid.length,
        duplicatesSkipped: report.duplicatesSkipped,
        errorCount: report.errors.length,
        errors: report.errors.slice(0, 20),
      },
      null,
      2,
    ),
  );

  if (outFlagIdx >= 0 && args[outFlagIdx + 1]) {
    writeFileSync(args[outFlagIdx + 1], JSON.stringify(report.valid, null, 2));
  }
  if (report.errors.length > 0 && report.valid.length === 0) {
    process.exit(1);
  }
}
