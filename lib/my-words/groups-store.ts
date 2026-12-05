"use client";

import {
  createNewSrsCard,
  reviewSrsCard,
  type SrsCardState,
} from "@/packages/srs";
import {
  loadSavedSearchWords,
  saveSearchWordsList,
  type SavedSearchWord,
} from "@/lib/search/saved-words-store";

export interface WordGroupItem {
  id: string;
  title: string;
  color: string;
  wordIds: string[];
  createdAt: string;
}

export const GROUP_COLORS = [
  "#4F46E5",
  "#3B82F6",
  "#22A06B",
  "#F59E0B",
  "#F4607A",
  "#7C3AED",
] as const;

const GROUPS_KEY = "lummeo_word_groups_v1";
const SRS_KEY = "lummeo_srs_cards_v1";

export function loadWordGroups(): WordGroupItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(GROUPS_KEY);
    return raw ? (JSON.parse(raw) as WordGroupItem[]) : [];
  } catch {
    return [];
  }
}

export function saveWordGroups(groups: WordGroupItem[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(GROUPS_KEY, JSON.stringify(groups));
  } catch {
    // ignore
  }
}

export function createWordGroup(title: string, color: string): WordGroupItem[] {
  const existing = loadWordGroups();
  const item: WordGroupItem = {
    id: `grp_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    title: title.trim(),
    color,
    wordIds: [],
    createdAt: new Date().toISOString(),
  };
  const next = [item, ...existing];
  saveWordGroups(next);
  return next;
}

export function renameWordGroup(
  groupId: string,
  title: string,
  color?: string,
): WordGroupItem[] {
  const next = loadWordGroups().map((g) =>
    g.id === groupId
      ? { ...g, title: title.trim(), color: color ?? g.color }
      : g,
  );
  saveWordGroups(next);
  return next;
}

export function deleteWordGroup(groupId: string): WordGroupItem[] {
  const next = loadWordGroups().filter((g) => g.id !== groupId);
  saveWordGroups(next);
  return next;
}

export function addWordsToGroup(
  groupId: string,
  wordIds: string[],
): WordGroupItem[] {
  const next = loadWordGroups().map((g) =>
    g.id === groupId
      ? { ...g, wordIds: Array.from(new Set([...g.wordIds, ...wordIds])) }
      : g,
  );
  saveWordGroups(next);
  return next;
}

export function removeWordsFromGroup(
  groupId: string,
  wordIds: string[],
): WordGroupItem[] {
  const drop = new Set(wordIds);
  const next = loadWordGroups().map((g) =>
    g.id === groupId
      ? { ...g, wordIds: g.wordIds.filter((id) => !drop.has(id)) }
      : g,
  );
  saveWordGroups(next);
  return next;
}

export function loadSrsCardsMap(): Record<string, SrsCardState> {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(SRS_KEY);
    return raw ? (JSON.parse(raw) as Record<string, SrsCardState>) : {};
  } catch {
    return {};
  }
}

export function saveSrsCardsMap(map: Record<string, SrsCardState>): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(SRS_KEY, JSON.stringify(map));
  } catch {
    // ignore
  }
}

export function ensureSrsCardsForSavedWords(
  words: SavedSearchWord[],
  now = new Date(),
): Record<string, SrsCardState> {
  const map = loadSrsCardsMap();
  let changed = false;
  for (const w of words) {
    if (!map[w.id]) {
      map[w.id] = createNewSrsCard(w.id, now);
      changed = true;
    }
  }
  if (changed) saveSrsCardsMap(map);
  return map;
}

export function applySrsReviewLocal(
  wordId: string,
  correct: boolean,
  now = new Date(),
): Record<string, SrsCardState> {
  const map = loadSrsCardsMap();
  const current = map[wordId] ?? createNewSrsCard(wordId, now);
  const { nextCard } = reviewSrsCard(current, correct, now);
  map[wordId] = nextCard;
  saveSrsCardsMap(map);

  // Keep SavedSearchWord box & mastered in sync
  const saved = loadSavedSearchWords();
  const updatedSaved = saved.map((w) =>
    w.id === wordId
      ? { ...w, box: nextCard.box, mastered: nextCard.mastered }
      : w,
  );
  saveSearchWordsList(updatedSaved);
  return map;
}

export interface PastedWordPreview {
  rawLine: string;
  lemma: string;
  article?: "der" | "die" | "das" | null;
  translationUz: string;
  matchedExisting: boolean;
}

/**
 * Parses pasted lines like "der Apfel - olma" or "Haus = uy" or "Hallo"
 * and previews matches against existing vocabulary.
 */
export function parsePastedWordList(
  rawText: string,
  knownWords: Array<{ lemma: string; article?: "der" | "die" | "das" | null; translationUz: string }>,
): PastedWordPreview[] {
  const knownByLemma = new Map(
    knownWords.map((w) => [w.lemma.toLowerCase(), w]),
  );

  return rawText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean)
    .slice(0, 100)
    .map((line) => {
      const [leftRaw, rightRaw] = line.split(/\s*[-–—=:]\s*/);
      const artMatch = /^(der|die|das)\s+(.+)$/i.exec(leftRaw.trim());
      const parsedArticle = artMatch
        ? (artMatch[1].toLowerCase() as "der" | "die" | "das")
        : null;
      const lemma = (artMatch ? artMatch[2] : leftRaw).trim();
      const existing = knownByLemma.get(lemma.toLowerCase());

      return {
        rawLine: line,
        lemma: existing?.lemma ?? lemma,
        article: parsedArticle ?? existing?.article ?? null,
        translationUz:
          rightRaw?.trim() || existing?.translationUz || "Tarjima kiritilmagan",
        matchedExisting: Boolean(existing),
      };
    });
}
