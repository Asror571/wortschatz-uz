import { readPages } from "@/lib/learning/pagination";
import { z } from "zod";
import { localPilotEnabled } from "@/lib/pilot/config";
import { cookies } from "next/headers";
import { createClient } from "@/lib/supabase/server";
import { createAdmin } from "@/lib/supabase/admin";
import { WORD_COLUMNS } from "@/lib/learning/server";
import { catalogSchema, settingsSchema } from "@/lib/learning/schema";
import { tashkentDay } from "@/lib/srs";
import { jsonError } from "@/lib/auth/http";
export const dynamic = "force-dynamic";
export async function GET() {
  try {
    const client = await createClient();
    const hasSession = (await cookies())
      .getAll()
      .some((c) => c.name.startsWith("sb-"));
    const auth = hasSession ? await client.auth.getUser() : null;
    const user = auth?.data.user ?? null;
    let query = client
      .from("words")
      .select(WORD_COLUMNS)
      .eq("status", "published")
      .order("lektion")
      .order("id");
    if (!user) query = query.eq("lektion", 1);
    const [
      words,
      categories,
      links,
      states,
      profile,
      daily,
      activity,
      learningProfile,
      saved,
    ] = await Promise.all([
      readPages((from, to) => query.range(from, to)),
      readPages((from, to) =>
        client
          .from("categories")
          .select("*")
          .order("sort_order")
          .order("id")
          .range(from, to),
      ),
      readPages((from, to) =>
        client
          .from("word_categories")
          .select("word_id,category_id,sort_order")
          .order("category_id")
          .order("word_id")
          .range(from, to),
      ),
      user
        ? readPages((from, to) =>
            client
              .from("user_word_state")
              .select("*")
              .eq("user_id", user.id)
              .order("word_id")
              .range(from, to),
          )
        : Promise.resolve({ data: [], error: null }),
      user
        ? client
            .from("users")
            .select("display_name,settings,auth_provider")
            .eq("id", user.id)
            .maybeSingle()
        : Promise.resolve({ data: null, error: null }),
      user
        ? client
            .from("daily_stats")
            .select("new_words,reviews,correct")
            .eq("user_id", user.id)
            .eq("date", tashkentDay(new Date()))
            .maybeSingle()
        : Promise.resolve({ data: null, error: null }),
      user
        ? client
            .from("daily_stats")
            .select("date")
            .eq("user_id", user.id)
            .or("reviews.gt.0,article_reviews.gt.0")
            .order("date", { ascending: false })
            .limit(1000)
        : Promise.resolve({ data: [], error: null }),
      user
        ? client
            .from("learning_profiles")
            .select("purpose,level,daily_goal,topic_ids,completed_at")
            .eq("user_id", user.id)
            .maybeSingle()
        : Promise.resolve({ data: null, error: null }),
      user
        ? readPages((from, to) =>
            client
              .from("saved_words")
              .select("word_id")
              .eq("user_id", user.id)
              .order("word_id")
              .range(from, to),
          )
        : Promise.resolve({ data: [], error: null }),
    ]);
    if (
      [
        words,
        categories,
        links,
        states,
        profile,
        daily,
        activity,
        learningProfile,
        saved,
      ].some((result) => result.error)
    )
      return jsonError("unavailable", 503);
    if (words.data.length === 0) {
      try {
        const admin = createAdmin();
        const [adminWords, adminLinks] = await Promise.all([
          readPages((from, to) =>
            admin
              .from("words")
              .select(WORD_COLUMNS)
              .eq("status", "published")
              .order("lektion")
              .order("id")
              .range(from, to),
          ),
          readPages((from, to) =>
            admin
              .from("word_categories")
              .select("word_id,category_id,sort_order")
              .order("category_id")
              .order("word_id")
              .range(from, to),
          ),
        ]);
        if (!adminWords.error && adminWords.data.length > 0) {
          words.data = adminWords.data;
          if (!adminLinks.error) links.data = adminLinks.data;
        }
      } catch {
        // Keep empty fallback when service role is not configured
      }
    }
    const parsedProfile = profile.data
      ? z
          .object({
            display_name: z.string().nullable(),
            auth_provider: z.string(),
            settings: z.unknown(),
          })
          .parse(profile.data)
      : null;
    const body = catalogSchema.parse({
      saved_ids: z
        .array(z.object({ word_id: z.uuid() }))
        .parse(saved.data)
        .map((row) => row.word_id),
      learning_profile: learningProfile.data,
      internal_pilot: parsedProfile?.auth_provider === "local_pilot",
      internal_pilot_available: localPilotEnabled(),
      words: words.data,
      categories: categories.data,
      links: links.data,
      states: states.data,
      user: user
        ? { id: user.id, display_name: parsedProfile?.display_name ?? null }
        : null,
      settings: parsedProfile
        ? settingsSchema.parse(parsedProfile.settings)
        : settingsSchema.parse({}),
      day: tashkentDay(new Date()),
      daily: daily.data ?? { new_words: 0, reviews: 0, correct: 0 },
      active_days: z
        .array(z.object({ date: z.string() }))
        .parse(activity.data)
        .map((row) => row.date),
    });
    return Response.json(body, {
      headers: { "Cache-Control": "private, no-store" },
    });
  } catch {
    return jsonError("unavailable", 503);
  }
}
