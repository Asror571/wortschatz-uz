import { ESSAY_TOPICS, type EssayTopic } from "@/lib/essay/topics";
import { SPEAKING_TASKS } from "@/lib/speaking/evaluator";
import {
  ALL_MOCK_OBJECTIVE_QUESTIONS,
  MOCK_OBJECTIVE_QUESTIONS,
  MOCK_SPEAKING_TASKS,
  type DiagnosticTopicId,
  type MockExamLevel,
  type MockObjectiveQuestion,
} from "./mock-exam-bank";
import {
  UZBEK_ESSAY_TOPICS,
  UZBEK_OBJECTIVE_QUESTIONS,
  UZBEK_SPEAKING_TASKS,
} from "./uzbek-mock-packs";

export type StationMode = "PRACTICE" | "EXAM";
export type StationPartFilter = "all" | "core" | "ausbildung_ish" | "hayot_viza";
export type StationSkill = "lesen" | "hoeren" | "schreiben" | "sprechen";

export interface ObjectiveStationSet {
  id: string;
  titleUz: string;
  subtitleUz: string;
  skill: "lesen" | "hoeren";
  level: MockExamLevel;
  partKey: Exclude<StationPartFilter, "all">;
  partsLabel: string;
  difficulty: "EASY" | "MEDIUM" | "HARD";
  durationMinutes: number;
  questions: MockObjectiveQuestion[];
}

export interface WritingStationCard {
  id: string;
  level: MockExamLevel;
  partKey: Exclude<StationPartFilter, "all">;
  taskType: "Task 1" | "Task 2";
  difficulty: "EASY" | "MEDIUM" | "HARD";
  durationMinutes: number;
  topic: EssayTopic;
}

export interface SpeakingStationCard {
  id: string;
  level: MockExamLevel;
  partKey: Exclude<StationPartFilter, "all">;
  partLabel: string;
  titleUz: string;
  situationUz: string;
  targetDe: string;
  durationMinutes: number;
}

export interface MockStationAttempt {
  id: string;
  setId: string;
  titleUz: string;
  skill: StationSkill | "full";
  level: MockExamLevel;
  mode: StationMode;
  scorePct: number;
  correctCount: number;
  totalCount: number;
  topicBreakdown?: Partial<Record<DiagnosticTopicId, number>>;
  completedAt: string;
}

export interface MockStationState {
  targetLevel: MockExamLevel;
  attempts: MockStationAttempt[];
}

const STATION_STORAGE_KEY = "lummeo_mock_station_v1";
const LEVELS: MockExamLevel[] = ["A1", "A2", "B1", "B2"];

const DIFFICULTY_BY_LEVEL: Record<MockExamLevel, "EASY" | "MEDIUM" | "HARD"> = {
  A1: "EASY",
  A2: "MEDIUM",
  B1: "MEDIUM",
  B2: "HARD",
};

const PACK_LABELS: Record<
  Exclude<StationPartFilter, "all">,
  { tagUz: string; partLabel: string }
> = {
  core: { tagUz: "Umumiy Goethe / telc", partLabel: "Part 1" },
  ausbildung_ish: { tagUz: "Ausbildung · Pflege · IT", partLabel: "Part 2" },
  hayot_viza: { tagUz: "Germaniyada hayot · Viza", partLabel: "Part 3" },
};

export function loadMockStationState(): MockStationState {
  const fallback: MockStationState = { targetLevel: "B1", attempts: [] };
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(STATION_STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<MockStationState>;
    const validLevel: MockExamLevel =
      parsed.targetLevel === "A1" ||
      parsed.targetLevel === "A2" ||
      parsed.targetLevel === "B1" ||
      parsed.targetLevel === "B2"
        ? parsed.targetLevel
        : "B1";
    const attempts = Array.isArray(parsed.attempts) ? parsed.attempts.slice(0, 40) : [];
    return { targetLevel: validLevel, attempts };
  } catch {
    return fallback;
  }
}

export function saveTargetLevel(targetLevel: MockExamLevel): MockStationState {
  const prev = loadMockStationState();
  const next: MockStationState = { ...prev, targetLevel };
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(STATION_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore storage errors
    }
  }
  return next;
}

export function recordMockStationAttempt(
  attempt: Omit<MockStationAttempt, "id" | "completedAt">,
): MockStationState & { savedOk: boolean } {
  const prev = loadMockStationState();
  const entry: MockStationAttempt = {
    ...attempt,
    id: `ms_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    completedAt: new Date().toISOString(),
  };
  const next: MockStationState = {
    ...prev,
    attempts: [entry, ...prev.attempts].slice(0, 40),
  };
  let savedOk = true;
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(STATION_STORAGE_KEY, JSON.stringify(next));
    } catch {
      savedOk = false;
    }
  }
  return { ...next, savedOk };
}

export function buildObjectiveStationSets(
  skill: "lesen" | "hoeren",
): ObjectiveStationSet[] {
  const sets: ObjectiveStationSet[] = [];
  const skillLabel = skill === "lesen" ? "Lesen" : "Hören";

  for (const lv of LEVELS) {
    // Full Mixed 9-question set per level
    const allLevelQs = ALL_MOCK_OBJECTIVE_QUESTIONS.filter(
      (q) => q.level === lv && q.skill === skill,
    );
    sets.push({
      id: `${lv.toLowerCase()}-${skill}-full`,
      titleUz: `${lv} ${skillLabel} · To‘liq Imtihon (9 savol)`,
      subtitleUz: "Part 1, 2, 3 — barcha ssenariylar jamlangan",
      skill,
      level: lv,
      partKey: "core",
      partsLabel: "Parts 1, 2, 3",
      difficulty: DIFFICULTY_BY_LEVEL[lv],
      durationMinutes: 18,
      questions: allLevelQs,
    });

    // Core set (Part 1)
    sets.push({
      id: `${lv.toLowerCase()}-${skill}-core`,
      titleUz: `${lv} ${skillLabel} · ${PACK_LABELS.core.tagUz}`,
      subtitleUz: `${PACK_LABELS.core.partLabel} · 3 ta asl savol`,
      skill,
      level: lv,
      partKey: "core",
      partsLabel: PACK_LABELS.core.partLabel,
      difficulty: DIFFICULTY_BY_LEVEL[lv],
      durationMinutes: 8,
      questions: MOCK_OBJECTIVE_QUESTIONS.filter(
        (q) => q.level === lv && q.skill === skill,
      ),
    });

    // Ausbildung pack (Part 2)
    sets.push({
      id: `${lv.toLowerCase()}-${skill}-ausbildung`,
      titleUz: `${lv} ${skillLabel} · ${PACK_LABELS.ausbildung_ish.tagUz}`,
      subtitleUz: `${PACK_LABELS.ausbildung_ish.partLabel} · Shifoxona, IT & HR`,
      skill,
      level: lv,
      partKey: "ausbildung_ish",
      partsLabel: PACK_LABELS.ausbildung_ish.partLabel,
      difficulty: DIFFICULTY_BY_LEVEL[lv],
      durationMinutes: 8,
      questions: UZBEK_OBJECTIVE_QUESTIONS.filter(
        (q) => q.level === lv && q.skill === skill && q.pack === "ausbildung_ish",
      ),
    });

    // Hayot & Viza pack (Part 3)
    sets.push({
      id: `${lv.toLowerCase()}-${skill}-hayot`,
      titleUz: `${lv} ${skillLabel} · ${PACK_LABELS.hayot_viza.tagUz}`,
      subtitleUz: `${PACK_LABELS.hayot_viza.partLabel} · Viza, WG, Bank, DB`,
      skill,
      level: lv,
      partKey: "hayot_viza",
      partsLabel: PACK_LABELS.hayot_viza.partLabel,
      difficulty: DIFFICULTY_BY_LEVEL[lv],
      durationMinutes: 8,
      questions: UZBEK_OBJECTIVE_QUESTIONS.filter(
        (q) => q.level === lv && q.skill === skill && q.pack === "hayot_viza",
      ),
    });
  }

  return sets;
}

export function buildWritingStationCards(): WritingStationCard[] {
  const cards: WritingStationCard[] = [];
  for (const t of ESSAY_TOPICS) {
    cards.push({
      id: `wr-${t.id}`,
      level: t.level,
      partKey: "core",
      taskType: t.taskType,
      difficulty: DIFFICULTY_BY_LEVEL[t.level],
      durationMinutes: t.level === "A1" || t.level === "A2" ? 12 : 20,
      topic: t,
    });
  }
  for (const lv of LEVELS) {
    const aus = UZBEK_ESSAY_TOPICS.ausbildung_ish[lv];
    cards.push({
      id: `wr-${aus.id}`,
      level: lv,
      partKey: "ausbildung_ish",
      taskType: aus.taskType,
      difficulty: DIFFICULTY_BY_LEVEL[lv],
      durationMinutes: lv === "A1" || lv === "A2" ? 12 : 20,
      topic: aus,
    });
    const hay = UZBEK_ESSAY_TOPICS.hayot_viza[lv];
    cards.push({
      id: `wr-${hay.id}`,
      level: lv,
      partKey: "hayot_viza",
      taskType: hay.taskType,
      difficulty: DIFFICULTY_BY_LEVEL[lv],
      durationMinutes: lv === "A1" || lv === "A2" ? 12 : 20,
      topic: hay,
    });
  }
  return cards;
}

export function buildSpeakingStationCards(): SpeakingStationCard[] {
  const cards: SpeakingStationCard[] = [];
  for (const lv of LEVELS) {
    cards.push({
      id: `sp-core-${lv.toLowerCase()}`,
      level: lv,
      partKey: "core",
      partLabel: "Goethe / telc Umumiy",
      titleUz: `${lv} Og‘zaki nutq (Umumiy)`,
      situationUz: MOCK_SPEAKING_TASKS[lv].situationUz,
      targetDe: MOCK_SPEAKING_TASKS[lv].targetDe,
      durationMinutes: 5,
    });

    const aus = UZBEK_SPEAKING_TASKS.ausbildung_ish[lv];
    cards.push({
      id: `sp-aus-${lv.toLowerCase()}`,
      level: lv,
      partKey: "ausbildung_ish",
      partLabel: "Ausbildung · Pflege · IT",
      titleUz: `${lv} Kasbiy suhbat va ish`,
      situationUz: aus.situationUz,
      targetDe: aus.targetDe,
      durationMinutes: 5,
    });

    const hay = UZBEK_SPEAKING_TASKS.hayot_viza[lv];
    cards.push({
      id: `sp-hay-${lv.toLowerCase()}`,
      level: lv,
      partKey: "hayot_viza",
      partLabel: "Germaniyada hayot · Viza",
      titleUz: `${lv} Hayotiy muloqot`,
      situationUz: hay.situationUz,
      targetDe: hay.targetDe,
      durationMinutes: 5,
    });
  }

  for (const task of SPEAKING_TASKS) {
    cards.push({
      id: `sp-${task.id}`,
      level: task.level,
      partKey: "core",
      partLabel: `Teil: ${task.category}`,
      titleUz: task.titleUz,
      situationUz: task.promptUz,
      targetDe: task.targetSentenceDe,
      durationMinutes: 4,
    });
  }

  return cards;
}

export function computeStationMetrics(attempts: MockStationAttempt[]) {
  const skills: StationSkill[] = ["lesen", "hoeren", "schreiben", "sprechen"];
  const skillLatest: Record<StationSkill, number | null> = {
    lesen: null,
    hoeren: null,
    schreiben: null,
    sprechen: null,
  };

  for (const sk of skills) {
    const match = attempts.find((a) => a.skill === sk);
    if (match) skillLatest[sk] = match.scorePct;
  }

  const values = Object.values(skillLatest).filter(
    (v): v is number => typeof v === "number",
  );
  const overallReadiness =
    values.length > 0
      ? Math.round(values.reduce((sum, v) => sum + v, 0) / values.length)
      : 0;

  let weakestSkill: StationSkill | null = null;
  let minScore = 101;
  for (const sk of skills) {
    const v = skillLatest[sk];
    if (typeof v === "number" && v < minScore) {
      minScore = v;
      weakestSkill = sk;
    }
  }

  return {
    skillLatest,
    overallReadiness,
    weakestSkill,
    totalCompleted: attempts.length,
  };
}
