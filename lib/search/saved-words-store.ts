"use client";

export interface SavedSearchWord {
  id: string;
  lemma: string;
  article?: "der" | "die" | "das" | null;
  isPlural?: boolean;
  pos: string;
  cefr: string;
  translationUz: string;
  ipa?: string | null;
  box: number;
  mastered: boolean;
  groups: string[];
  savedAt: string;
}

const KEY = "lummeo_saved_words_v1";
const RECENT_KEY = "lummeo_recent_searches_v1";

export function loadSavedSearchWords(): SavedSearchWord[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as SavedSearchWord[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveSearchWordsList(items: SavedSearchWord[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(items));
    window.dispatchEvent(new Event("lummeo:saved-words-updated"));
  } catch {
    // ignore storage quota errors
  }
}

export function toggleSavedSearchWord(
  word: Omit<SavedSearchWord, "box" | "mastered" | "groups" | "savedAt">,
): { saved: boolean; items: SavedSearchWord[] } {
  const existing = loadSavedSearchWords();
  const idx = existing.findIndex(
    (w) =>
      w.id === word.id ||
      w.lemma.toLowerCase() === word.lemma.toLowerCase(),
  );
  if (idx >= 0) {
    const next = existing.filter((_, i) => i !== idx);
    saveSearchWordsList(next);
    return { saved: false, items: next };
  }
  const entry: SavedSearchWord = {
    ...word,
    box: 0,
    mastered: false,
    groups: [],
    savedAt: new Date().toISOString(),
  };
  const next = [entry, ...existing];
  saveSearchWordsList(next);
  return { saved: true, items: next };
}

export function saveSearchWord(
  word: Omit<SavedSearchWord, "box" | "mastered" | "groups" | "savedAt">,
): { added: boolean; items: SavedSearchWord[] } {
  const existing = loadSavedSearchWords();
  const idx = existing.findIndex(
    (w) =>
      w.id === word.id ||
      w.lemma.toLowerCase() === word.lemma.toLowerCase(),
  );
  if (idx >= 0) {
    return { added: false, items: existing };
  }
  const entry: SavedSearchWord = {
    ...word,
    box: 0,
    mastered: false,
    groups: [],
    savedAt: new Date().toISOString(),
  };
  const next = [entry, ...existing];
  saveSearchWordsList(next);
  return { added: true, items: next };
}

export function updateSavedWordMeta(
  wordId: string,
  patch: Partial<Pick<SavedSearchWord, "mastered" | "groups" | "box">>,
): SavedSearchWord[] {
  const existing = loadSavedSearchWords();
  const next = existing.map((w) => (w.id === wordId ? { ...w, ...patch } : w));
  saveSearchWordsList(next);
  return next;
}

export function loadRecentSearches(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(RECENT_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as string[];
    return Array.isArray(parsed) ? parsed.slice(0, 10) : [];
  } catch {
    return [];
  }
}

export function pushRecentSearch(query: string): string[] {
  const clean = query.trim();
  if (!clean) return loadRecentSearches();
  const existing = loadRecentSearches().filter(
    (q) => q.toLowerCase() !== clean.toLowerCase(),
  );
  const next = [clean, ...existing].slice(0, 10);
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(RECENT_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  }
  return next;
}

export function clearRecentSearches(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(RECENT_KEY);
  } catch {
    // ignore
  }
}
