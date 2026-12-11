export type LeagueTier = "Bronza" | "Kumush" | "Oltin";

export interface AchievementRule {
  slug: string;
  titleUz: string;
  descriptionUz: string;
  icon: string;
  xpReward: number;
  check: (metrics: UserAchievementMetrics) => boolean;
}

export interface UserAchievementMetrics {
  streakDays: number;
  learnedWordsCount: number;
  articlesCorrectCount: number;
  essaysSubmittedCount: number;
  lessonsCompletedCount: number;
  perfectLessonsCount: number;
}

export const ACHIEVEMENT_RULES: AchievementRule[] = [
  {
    slug: "first_lesson",
    titleUz: "Birinchi qadam",
    descriptionUz: "Ilk darsingizni muvaffaqiyatli yakunladingiz.",
    icon: "🌱",
    xpReward: 25,
    check: (m) => m.lessonsCompletedCount >= 1,
  },
  {
    slug: "streak_7",
    titleUz: "7 kunlik seriya",
    descriptionUz: "Ketma-ket 7 kun nemis tili bilan shug‘ullandingiz.",
    icon: "🔥",
    xpReward: 100,
    check: (m) => m.streakDays >= 7,
  },
  {
    slug: "words_100",
    titleUz: "100 ta so‘z ustasi",
    descriptionUz: "100 ta nemischa so‘zni o‘rgandingiz.",
    icon: "📚",
    xpReward: 150,
    check: (m) => m.learnedWordsCount >= 100,
  },
  {
    slug: "article_master",
    titleUz: "Artikl ustasi",
    descriptionUz: "50 ta otning der/die/das artiklini to‘g‘ri topdingiz.",
    icon: "🔷",
    xpReward: 120,
    check: (m) => m.articlesCorrectCount >= 50,
  },
  {
    slug: "first_essay",
    titleUz: "Ilk AI insho",
    descriptionUz: "Nemis tilida ilk inshoingizni yozib tekshirtirdingiz.",
    icon: "✍️",
    xpReward: 60,
    check: (m) => m.essaysSubmittedCount >= 1,
  },
  {
    slug: "perfect_100",
    titleUz: "100% aniqlik",
    descriptionUz: "Darsni bitta ham xatosiz yakunladingiz.",
    icon: "⭐",
    xpReward: 50,
    check: (m) => m.perfectLessonsCount >= 1,
  },
];

/**
 * Evaluates all code-driven achievement rules and returns only newly unlocked ones.
 */
export function evaluateNewAchievements(
  metrics: UserAchievementMetrics,
  alreadyUnlockedSlugs: string[],
): AchievementRule[] {
  const unlocked = new Set(alreadyUnlockedSlugs);
  return ACHIEVEMENT_RULES.filter(
    (rule) => !unlocked.has(rule.slug) && rule.check(metrics),
  );
}

/* -------------------------------------------------------------------------- */
/* Weekly Leaderboard + Anti-Cheat XP/min Cap + Weekly Reset                  */
/* -------------------------------------------------------------------------- */

export const MAX_SUSPICIOUS_XP_PER_MINUTE = 60;

export interface LeaderboardEntry {
  userId: string;
  displayName: string;
  league: LeagueTier;
  weeklyXp: number;
  /** True for filler rows shown only when a league has too few real competitors yet. */
  isSample?: boolean;
}

export interface RankedLeaderboardRow extends LeaderboardEntry {
  rank: number;
  isCurrentUser: boolean;
}

export function capSuspiciousXpGain(
  requestedXp: number,
  xpEarnedLastMinute: number,
): { acceptedXp: number; flaggedSuspicious: boolean } {
  const remaining = Math.max(
    0,
    MAX_SUSPICIOUS_XP_PER_MINUTE - xpEarnedLastMinute,
  );
  const acceptedXp = Math.min(Math.max(0, requestedXp), remaining);
  return {
    acceptedXp,
    flaggedSuspicious: acceptedXp < requestedXp,
  };
}

export function buildLeagueBoard(
  entries: LeaderboardEntry[],
  league: LeagueTier,
  currentUserId: string,
  topN = 20,
): { top: RankedLeaderboardRow[]; pinnedUser: RankedLeaderboardRow | null } {
  const inLeague = entries
    .filter((e) => e.league === league)
    .sort(
      (a, b) =>
        b.weeklyXp - a.weeklyXp || a.displayName.localeCompare(b.displayName),
    );

  const ranked: RankedLeaderboardRow[] = inLeague.map((e, idx) => ({
    ...e,
    rank: idx + 1,
    isCurrentUser: e.userId === currentUserId,
  }));

  const top = ranked.slice(0, topN);
  const pinnedUser = ranked.find((r) => r.isCurrentUser) ?? null;
  return { top, pinnedUser };
}

function nextLeagueUp(league: LeagueTier): LeagueTier {
  if (league === "Bronza") return "Kumush";
  if (league === "Kumush") return "Oltin";
  return "Oltin";
}

/**
 * Pure weekly reset: promotes top 3 active learners in Bronza/Kumush up one tier
 * and resets everyone's weeklyXp to 0 for the new week.
 */
export function computeWeeklyLeaderboardReset(
  entries: LeaderboardEntry[],
): LeaderboardEntry[] {
  const leagues: LeagueTier[] = ["Bronza", "Kumush", "Oltin"];
  const promotedIds = new Set<string>();

  for (const lg of leagues) {
    const sorted = entries
      .filter((e) => e.league === lg && e.weeklyXp > 0)
      .sort((a, b) => b.weeklyXp - a.weeklyXp);
    for (const winner of sorted.slice(0, 3)) {
      promotedIds.add(winner.userId);
    }
  }

  return entries.map((e) => ({
    ...e,
    league: promotedIds.has(e.userId) ? nextLeagueUp(e.league) : e.league,
    weeklyXp: 0,
  }));
}
