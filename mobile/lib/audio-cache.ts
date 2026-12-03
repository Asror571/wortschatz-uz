/**
 * Offline-friendly German TTS URL & cache key helper for Lummeo mobile (Expo).
 */
const API_BASE =
  process.env.EXPO_PUBLIC_API_URL ?? "https://wortschatz-uz.vercel.app";

const memoryCache = new Map<string, string>();

export function buildMobileTtsUrl(germanText: string): string {
  const clean = germanText.trim();
  const cached = memoryCache.get(clean);
  if (cached) return cached;
  const url = `${API_BASE}/api/tts?text=${encodeURIComponent(clean)}`;
  memoryCache.set(clean, url);
  return url;
}

export function preloadMobileAudioBatch(phrases: string[]): string[] {
  return phrases.map((p) => buildMobileTtsUrl(p));
}
