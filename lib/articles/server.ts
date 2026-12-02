import "server-only";
import { canReadWord } from "../learning/access";
import { readPages } from "../learning/pagination";
import { z } from "zod";
import { createClient } from "../supabase/server";
import { createAdmin } from "../supabase/admin";
import { WORD_COLUMNS } from "../learning/server";
import { settingsSchema, stateSchema, wordSchema } from "../learning/schema";
import { review, tashkentDay } from "../srs";
import {
  articleCatalogSchema,
  gameSchema,
  ruleSchema,
  ruleLinkSchema,
  type ArticleEvent,
  type GameMode,
} from "./schema";
import {
  articleScore,
  gameWords,
  gradeArticle,
  ruleFor,
  ruleMatches,
} from "./core";
export const GAME_COLUMNS =
  "id,mode,word_ids,current_index,started_at,ends_at,reveal_until,finished_at,correct_streak,correct_count,answer_count,xp,revision";
export async function loadArticles(
  client: Awaited<ReturnType<typeof createClient>>,
  userId: string | null,
) {
  const [words, rules, links, states, daily, profile] = await Promise.all([
    readPages((from, to) =>
      client
        .from("words")
        .select(WORD_COLUMNS)
        .eq("status", "published")
        .eq("pos", "noun")
        .eq("pl_only", false)
        .not("article", "is", null)
        .order("lektion")
        .order("id")
        .range(from, to),
    ),
    readPages((from, to) =>
      client
        .from("article_rules")
        .select("id,kind,pattern,article,explanation_uz,examples,exceptions")
        .eq("status", "published")
        .order("id")
        .range(from, to),
    ),
    readPages((from, to) =>
      client
        .from("word_article_rules")
        .select("word_id,rule_id")
        .order("word_id")
        .order("rule_id")
        .range(from, to),
    ),
    userId
      ? readPages((from, to) =>
          client
            .from("user_article_state")
            .select("*")
            .eq("user_id", userId)
            .order("word_id")
            .range(from, to),
        )
      : Promise.resolve({ data: [], error: null }),
    userId
      ? client
          .from("daily_stats")
          .select("article_new_words,article_reviews,article_correct")
          .eq("user_id", userId)
          .eq("date", tashkentDay(new Date()))
          .maybeSingle()
      : Promise.resolve({ data: null, error: null }),
    userId
      ? client.from("users").select("settings").eq("id", userId).single()
      : Promise.resolve({ data: null, error: null }),
  ]);
  if (
    [words, rules, links, states, daily, profile].some((result) => result.error)
  )
    throw new Error("unavailable");
  if (words.data.length === 0) {
    try {
      const admin = createAdmin();
      const [adminWords, adminRules, adminLinks] = await Promise.all([
        readPages((from, to) =>
          admin
            .from("words")
            .select(WORD_COLUMNS)
            .eq("status", "published")
            .eq("pos", "noun")
            .eq("pl_only", false)
            .not("article", "is", null)
            .order("lektion")
            .order("id")
            .range(from, to),
        ),
        readPages((from, to) =>
          admin
            .from("article_rules")
            .select("id,kind,pattern,article,explanation_uz,examples,exceptions")
            .eq("status", "published")
            .order("id")
            .range(from, to),
        ),
        readPages((from, to) =>
          admin
            .from("word_article_rules")
            .select("word_id,rule_id")
            .order("word_id")
            .order("rule_id")
            .range(from, to),
        ),
      ]);
      if (!adminWords.error && adminWords.data.length > 0) {
        words.data = adminWords.data;
        if (!adminRules.error) rules.data = adminRules.data;
        if (!adminLinks.error) links.data = adminLinks.data;
      }
    } catch {
      // Keep empty fallback when service role is not configured
    }
  }
  const counts = daily.data
    ? z
        .object({
          article_new_words: z.number(),
          article_reviews: z.number(),
          article_correct: z.number(),
        })
        .parse(daily.data)
    : { article_new_words: 0, article_reviews: 0, article_correct: 0 };
  const goal = profile.data
    ? settingsSchema.parse(
        z.object({ settings: z.unknown() }).parse(profile.data).settings,
      ).daily_goal
    : 10;
  return {
    ...articleCatalogSchema.parse({
      user_id: userId,
      goal,
      words: words.data,
      rules: rules.data,
      links: links.data,
      states: states.data,
      daily: {
        new_words: counts.article_new_words,
        reviews: counts.article_reviews,
        correct: counts.article_correct,
      },
      day: tashkentDay(new Date()),
    }),
    goal,
  };
}
export async function startArticleGame(userId: string, mode: GameMode) {
  const client = await createClient();
  const catalog = await loadArticles(client, userId);
  const now = new Date();
  const words = gameWords(
    mode,
    catalog.words,
    Object.fromEntries(catalog.states.map((s) => [s.word_id, s])),
    catalog.rules,
    catalog.links,
    now,
    Math.max(0, catalog.goal - catalog.daily.new_words),
    Math.max(0, 100 - (catalog.daily.reviews - catalog.daily.new_words)),
  );
  if (!words.length) return null;
  const admin = createAdmin();
  const { data, error } = await admin
    .from("article_game_sessions")
    .insert({
      user_id: userId,
      mode,
      word_ids: words.map((w) => w.id),
      started_at: now.toISOString(),
      ends_at:
        mode === "article_sprint"
          ? new Date(now.getTime() + 60000).toISOString()
          : null,
      reveal_until:
        mode === "article_memory"
          ? new Date(now.getTime() + 3000).toISOString()
          : null,
    })
    .select(GAME_COLUMNS)
    .single();
  if (error) throw error;
  return gameSchema.parse(data);
}
async function loadGame(
  admin: ReturnType<typeof createAdmin>,
  userId: string,
  id: string,
) {
  const { data, error } = await admin
    .from("article_game_sessions")
    .select(GAME_COLUMNS)
    .eq("id", id)
    .eq("user_id", userId)
    .maybeSingle();
  if (error) throw error;
  return data ? gameSchema.parse(data) : null;
}
export async function persistArticle(
  userId: string,
  event: ArticleEvent,
  sessionId: string | null,
  guestMerge = false,
  visibility: (id: string) => Promise<boolean> = canReadWord,
  nativeImport = false,
) {
  if (!(await visibility(event.word_id)))
    return { status: "unavailable" as const };
  const admin = createAdmin();
  const { data: rawWord, error: wordError } = await admin
    .from("words")
    .select(WORD_COLUMNS)
    .eq("id", event.word_id)
    .eq("status", "published")
    .maybeSingle();
  if (wordError) throw wordError;
  if (!rawWord) return { status: "unavailable" as const };
  const word = wordSchema.parse(rawWord);
  if (
    word.pos !== "noun" ||
    !word.article ||
    word.pl_only ||
    (guestMerge && !nativeImport && word.lektion !== 1)
  )
    return { status: "invalid" as const };
  const { data: rawRules, error: rulesError } = await admin
    .from("article_rules")
    .select("id,kind,pattern,article,explanation_uz,examples,exceptions")
    .eq("status", "published")
    .limit(1000);
  const { data: rawLinks, error: linksError } = await admin
    .from("word_article_rules")
    .select("word_id,rule_id")
    .eq("word_id", word.id);
  if (rulesError || linksError) throw new Error("rules");
  const rules = z.array(ruleSchema).parse(rawRules),
    links = z.array(ruleLinkSchema).parse(rawLinks);
  const rule = ruleFor(word, rules, links);
  const correct = gradeArticle(word.article, event.answer);
  for (let attempt = 0; attempt < 3; attempt++) {
    const game = sessionId ? await loadGame(admin, userId, sessionId) : null;
    if (sessionId && !game) return { status: "invalid" as const };
    if (game && game.mode !== event.mode) return { status: "invalid" as const };
    const { data: rawState, error: stateError } = await admin
      .from("user_article_state")
      .select("*")
      .eq("user_id", userId)
      .eq("word_id", word.id)
      .maybeSingle();
    if (stateError) throw stateError;
    const previous = rawState ? stateSchema.parse(rawState) : null;
    const { data: seen, error: seenError } = await admin
      .from("review_log")
      .select("word_id,mode,article_session_id,correct")
      .eq("user_id", userId)
      .eq("client_event_id", event.id)
      .maybeSingle();
    if (seenError) throw seenError;
    if (seen) {
      const log = z
        .object({
          word_id: z.string(),
          mode: z.string(),
          article_session_id: z.string().nullable(),
          correct: z.boolean(),
        })
        .parse(seen);
      return log.word_id === word.id &&
        log.mode === event.mode &&
        log.article_session_id === sessionId
        ? {
            status: "duplicate" as const,
            correct: log.correct,
            xp_delta: 0,
            bonus: 0,
            state: previous,
            game,
            rule,
          }
        : { status: "invalid" as const };
    }
    if (
      !guestMerge &&
      event.mode === "article_suffix" &&
      !rules.some(
        (candidate) =>
          candidate.kind === "suffix" && ruleMatches(word, candidate, links),
      )
    )
      return { status: "unavailable" as const };
    if (guestMerge && previous) {
      const history = await admin
        .from("review_log")
        .select("origin")
        .eq("user_id", userId)
        .eq("word_id", word.id)
        .like("mode", "article_%")
        .eq("origin", "account")
        .limit(1);
      if (history.error) throw history.error;
      if (z.array(z.object({ origin: z.string() })).parse(history.data).length)
        return { status: "existing" as const };
      const guest = await admin
        .from("review_log")
        .select("origin")
        .eq("user_id", userId)
        .eq("word_id", word.id)
        .like("mode", "article_%")
        .eq("origin", "guest")
        .limit(1);
      if (guest.error) throw guest.error;
      if (!z.array(z.object({ origin: z.string() })).parse(guest.data).length)
        return { status: "existing" as const };
    }
    const now = new Date();
    const state = review(previous, correct, now);
    const score = articleScore(
      guestMerge ? 0 : (game?.correct_streak ?? 0),
      correct,
      event.mode,
    );
    const { data, error } = nativeImport && !guestMerge && !sessionId
      ? await admin.rpc("commit_native_article_answer", {p_user_id:userId,p_word_id:word.id,p_event_id:event.id,p_correct:correct,p_response_ms:event.response_ms,p_at:now.toISOString(),p_expected_revision:previous?.revision??-1,p_state:state})
      : await admin.rpc("commit_article_answer", {
      p_user_id: userId,
      p_session_id: sessionId,
      p_session_revision: game?.revision ?? 0,
      p_word_id: word.id,
      p_event_id: event.id,
      p_mode: event.mode,
      p_correct: correct,
      p_response_ms: event.response_ms,
      p_at: now.toISOString(),
      p_expected_revision: previous?.revision ?? -1,
      p_state: state,
      p_xp: guestMerge ? (correct ? 10 : 0) : score.xp,
      p_origin: guestMerge ? "guest" : "account",
    });
    if (error) throw error;
    if (data === "conflict") continue;
    const status = z
      .enum([
        "saved",
        "duplicate",
        "expired",
        "revealing",
        "daily_limit",
        "unavailable",
        "invalid",
      ])
      .parse(data);
    return {
      status,
      correct,
      xp_delta:
        status === "saved" ? (guestMerge ? (correct ? 10 : 0) : score.xp) : 0,
      bonus: status === "saved" && !guestMerge ? score.bonus : 0,
      state:
        status === "saved"
          ? {
              ...state,
              word_id: word.id,
              revision: (previous?.revision ?? -1) + 1,
            }
          : previous,
      game: sessionId ? await loadGame(admin, userId, sessionId) : null,
      rule,
    };
  }
  return { status: "conflict" as const };
}
