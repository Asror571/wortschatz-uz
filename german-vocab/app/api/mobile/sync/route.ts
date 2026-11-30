import { z } from "zod";
import { mobileIdentity, goalSchema } from "@/lib/mobile/server";
import {
  syncInputSchema,
  cloudSchema,
  mobileProfileSchema,
} from "@/lib/mobile/schema";
import { persistReview } from "@/lib/learning/server";
import { persistArticle } from "@/lib/articles/server";
import { canReadWord } from "@/lib/learning/access";
import { createAdmin } from "@/lib/supabase/admin";
import { jsonError, rateLimit, sameOrigin } from "@/lib/auth/http";
import { readPages } from "@/lib/learning/pagination";
export async function POST(request: Request) {
  if (request.headers.has("origin") && !sameOrigin(request))
    return jsonError("origin", 403);
  try {
    const identity = await mobileIdentity(request);
    if (!identity) return jsonError("unauthorized", 401);
    if (!(await rateLimit(request, `mobile:${identity.user.id}`, 60)))
      return jsonError("rateLimit", 429);
    const text = await request.text();
    if (Buffer.byteLength(text) > 300000) return jsonError("invalid", 413);
    const parsed = syncInputSchema.safeParse(JSON.parse(text));
    if (!parsed.success) return jsonError("invalid", 400);
    const { client, user } = identity,
      admin = createAdmin();
    const visible = (id: string) => canReadWord(id, client);
    const accepted: string[] = [],
      held: string[] = [];
    let deferred = false;
    for (const event of [...parsed.data.events].sort(
      (a, b) => Date.parse(a.created_at) - Date.parse(b.created_at),
    )) {
      let status: string;
      if (event.kind === "article") {
        if (!["der", "die", "das"].includes(event.answer)) {
          held.push(event.id);
          continue;
        }
        const result = await persistArticle(
          user.id,
          {
            ...event,
            mode: "article_baskets",
            answer: z.enum(["der", "die", "das"]).parse(event.answer),
          },
          null,
          !!event.imported_guest,
          visible,
          true,
        );
        status = result.status;
      } else
        status = (await persistReview(user.id, event, !!event.imported_guest, visible, true)).status;
      if (status === "saved" || status === "duplicate" || status === "existing")
        accepted.push(event.id);
      else if (status === "daily_limit" || status === "conflict") {
        deferred = true;
        break;
      } else held.push(event.id);
    }
    const acceptedStars: string[] = [];
    for (const change of parsed.data.stars ?? []) {
      if (change.saved && !(await visible(change.word_id))) {
        deferred = true;
        continue;
      }
      const r = change.saved
        ? await client
            .from("saved_words")
            .upsert(
              { user_id: user.id, word_id: change.word_id },
              { ignoreDuplicates: true },
            )
        : await client
            .from("saved_words")
            .delete()
            .eq("user_id", user.id)
            .eq("word_id", change.word_id);
      if (r.error) throw r.error;
      acceptedStars.push(change.word_id);
    }
    if (parsed.data.profile) {
      const r = await client
        .from("mobile_profiles")
        .upsert({
          user_id: user.id,
          ...parsed.data.profile,
          updated_at: new Date().toISOString(),
        });
      if (r.error) throw r.error;
    }
    if (parsed.data.daily_goal) {
      const r = await client.rpc("set_mobile_word_goal", {
        p_goal: parsed.data.daily_goal,
      });
      if (r.error) throw r.error;
    }
    const award = await admin.rpc("award_mobile_badges", {
      p_user_id: user.id,
    });
    if (award.error) throw award.error;
    const results = await Promise.all([
      readPages((from, to) =>
        client
          .from("user_word_state")
          .select("*")
          .eq("user_id", user.id)
          .order("word_id")
          .range(from, to),
      ),
      readPages((from, to) =>
        client
          .from("user_article_state")
          .select("*")
          .eq("user_id", user.id)
          .order("word_id")
          .range(from, to),
      ),
      readPages((from, to) =>
        client
          .from("daily_stats")
          .select("*")
          .eq("user_id", user.id)
          .order("date")
          .range(from, to),
      ),
      client
        .from("mobile_profiles")
        .select("purpose,level,minutes_goal,completed_at")
        .eq("user_id", user.id)
        .maybeSingle(),
      client.from("users").select("settings").eq("id", user.id).single(),
      client.from("user_badges").select("badges(slug)").eq("user_id", user.id),
      client.from("saved_words").select("word_id").eq("user_id", user.id),
    ]);
    const [states, articleStates, daily, profile, settings, badges, saved] =
      results;
    if (
      states.error ||
      articleStates.error ||
      daily.error ||
      profile.error ||
      settings.error ||
      badges.error ||
      saved.error
    )
      throw new Error("snapshot");
    const badgeRows = z
      .array(z.object({ badges: z.object({ slug: z.string() }).nullable() }))
      .parse(badges.data);
    const cloud = cloudSchema.parse({
      user_id: user.id,
      states: states.data,
      article_states: articleStates.data,
      daily: daily.data,
      profile: profile.data ? mobileProfileSchema.parse(profile.data) : null,
      daily_goal: goalSchema.parse(settings.data).settings.daily_goal ?? 10,
      badges: badgeRows.flatMap((r) => (r.badges ? [r.badges.slug] : [])),
      saved_ids: z
        .array(z.object({ word_id: z.uuid() }))
        .parse(saved.data)
        .map((r) => r.word_id),
      fetched_at: new Date().toISOString(),
    });
    return Response.json(
      { accepted, held, accepted_stars: acceptedStars, deferred, cloud },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (cause) {
    return jsonError(
      cause instanceof SyntaxError ? "invalid" : "unavailable",
      cause instanceof SyntaxError ? 400 : 503,
    );
  }
}
