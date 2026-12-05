export interface QuizCandidateWord {
  id: string;
  lemma: string;
  article?: "der" | "die" | "das" | null;
  pos: string;
  level: string;
  topic?: string;
  translationUz: string;
}

export interface QuizOption {
  id: string;
  label: string;
  isCorrect: boolean;
}

function deterministicShuffle<T>(arr: T[], seed: number): T[] {
  const copy = [...arr];
  let s = seed || 1;
  for (let i = copy.length - 1; i > 0; i--) {
    s = (s * 1664525 + 1013904223) % 4294967296;
    const j = s % (i + 1);
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Generates 4 quiz options (1 correct + 3 distractors):
 * - Prioritizes candidates sharing POS + level + topic
 * - Never includes duplicate answer labels
 * - Shuffled cleanly
 */
export function buildQuizOptions(
  target: QuizCandidateWord,
  pool: QuizCandidateWord[],
  mode: "de_uz" | "uz_de",
  seed = 42,
): QuizOption[] {
  const labelOf = (w: QuizCandidateWord) =>
    mode === "de_uz"
      ? w.translationUz
      : w.article
        ? `${w.article} ${w.lemma}`
        : w.lemma;

  const correctLabel = labelOf(target);
  const seenLabels = new Set<string>([correctLabel.toLowerCase()]);

  const ranked = pool
    .filter((w) => w.id !== target.id)
    .map((w) => {
      let affinity = 0;
      if (w.pos === target.pos) affinity += 4;
      if (w.level === target.level) affinity += 2;
      if (target.topic && w.topic === target.topic) affinity += 2;
      return { w, affinity };
    })
    .sort((a, b) => b.affinity - a.affinity);

  const distractors: QuizOption[] = [];
  for (const { w } of ranked) {
    if (distractors.length >= 3) break;
    const lbl = labelOf(w);
    const norm = lbl.toLowerCase();
    if (seenLabels.has(norm)) continue;
    seenLabels.add(norm);
    distractors.push({ id: w.id, label: lbl, isCorrect: false });
  }

  const all: QuizOption[] = [
    { id: target.id, label: correctLabel, isCorrect: true },
    ...distractors,
  ];
  return deterministicShuffle(all, seed);
}
