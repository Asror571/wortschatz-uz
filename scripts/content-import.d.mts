export interface RawContentRow {
  lemma?: string;
  pos?: string;
  article?: string;
  translation_uz?: string;
  translationUz?: string;
  cefr?: string;
  audio_word_url?: string;
  image_url?: string;
}

export interface NormalizedContentRow {
  lemma: string;
  pos: string;
  article: string | null;
  translation_uz: string;
  cefr: string;
  audio_word_url: string | null;
  image_url: string | null;
}

export interface ContentImportReport {
  valid: NormalizedContentRow[];
  errors: Array<{ row: number; field: string; message: string }>;
  duplicatesSkipped: number;
}

export function parseCsvText(csvText: string): RawContentRow[];

export function validateAndDedupeContentRows(
  rows: RawContentRow[],
  mediaMap?: Record<string, { audio_url?: string; image_url?: string }>,
): ContentImportReport;
