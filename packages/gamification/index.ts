export {
  XP_VALUES,
  FARMING_DAILY_XP_CAP,
  LESSON_PASS_THRESHOLD,
  calculateStars,
  isLessonPassed,
  calculateLessonXp,
  type XpActivityKind,
  type LessonXpInput,
  type LessonXpBreakdown,
} from "./xp";

export {
  dayKeyInTimezone,
  recordStreakActivity,
  isStreakLostAsOf,
  type StreakStatus,
  type StreakState,
  type StreakEvaluation,
} from "./streak";

export {
  IdempotentEventLedger,
  createClientEventId,
  type GamificationEvent,
} from "./events";

export {
  evaluateGermanTyping,
  type TypingCheckResult,
} from "./typing";

export {
  ARTICLE_SUFFIX_RULES,
  getArticleRuleHint,
  type ArticleSuffixRule,
} from "./article-rules";

export {
  buildQuizOptions,
  type QuizCandidateWord,
  type QuizOption,
} from "./distractors";

export {
  ACHIEVEMENT_RULES,
  evaluateNewAchievements,
  MAX_SUSPICIOUS_XP_PER_MINUTE,
  capSuspiciousXpGain,
  buildLeagueBoard,
  computeWeeklyLeaderboardReset,
  type LeagueTier,
  type AchievementRule,
  type UserAchievementMetrics,
  type LeaderboardEntry,
  type RankedLeaderboardRow,
} from "./engagement";
