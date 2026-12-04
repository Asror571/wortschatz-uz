import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  GERMAN_ENRICHMENT,
  type WordEnrichment,
} from "../../../lib/search/german-search";

export type OfflinePackPhase =
  "idle" | "yuklanmoqda" | "saqlanmoqda" | "tayyor" | "xato";

export interface OfflinePackProgress {
  phase: OfflinePackPhase;
  percent: number;
  wordCount: number;
  updatedAt?: string;
}

const OFFLINE_DICT_KEY = "lummeo_offline_dict_pack_v1";

export async function downloadOfflineDictionaryPack(
  onProgress: (p: OfflinePackProgress) => void,
): Promise<OfflinePackProgress> {
  try {
    onProgress({ phase: "yuklanmoqda", percent: 25, wordCount: 0 });
    await new Promise((r) => setTimeout(r, 250));
    onProgress({
      phase: "yuklanmoqda",
      percent: 60,
      wordCount: GERMAN_ENRICHMENT.length,
    });
    await new Promise((r) => setTimeout(r, 250));

    onProgress({
      phase: "saqlanmoqda",
      percent: 85,
      wordCount: GERMAN_ENRICHMENT.length,
    });

    const payload = {
      updatedAt: new Date().toISOString(),
      entries: GERMAN_ENRICHMENT,
    };
    await AsyncStorage.setItem(OFFLINE_DICT_KEY, JSON.stringify(payload));

    const done: OfflinePackProgress = {
      phase: "tayyor",
      percent: 100,
      wordCount: GERMAN_ENRICHMENT.length,
      updatedAt: payload.updatedAt,
    };
    onProgress(done);
    return done;
  } catch {
    const err: OfflinePackProgress = {
      phase: "xato",
      percent: 0,
      wordCount: 0,
    };
    onProgress(err);
    return err;
  }
}

export async function loadOfflineDictionaryPack(): Promise<WordEnrichment[]> {
  try {
    const raw = await AsyncStorage.getItem(OFFLINE_DICT_KEY);
    if (!raw) return GERMAN_ENRICHMENT;
    const parsed = JSON.parse(raw) as { entries?: WordEnrichment[] };
    return parsed.entries ?? GERMAN_ENRICHMENT;
  } catch {
    return GERMAN_ENRICHMENT;
  }
}
