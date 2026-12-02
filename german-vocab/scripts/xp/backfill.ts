import { createAdmin } from "@/lib/supabase/admin";
import { XP_RULES } from "@/lib/xp/config";

const apply = process.argv.includes("--apply");

async function main() {
  const admin = createAdmin();
  console.log(`XP Backfill (${apply ? "APPLY" : "DRY-RUN"})`);

  const { data: users, error: uErr } = await admin
    .from("users")
    .select("id, display_name")
    .limit(500);

  if (uErr) {
    console.error("Failed to fetch users:", uErr.message);
    process.exit(1);
  }

  for (const user of users ?? []) {
    const { data: wordStates } = await admin
      .from("user_word_state")
      .select("word_id")
      .eq("user_id", user.id);

    const { data: attempts } = await admin
      .from("test_attempts")
      .select("id, score, total_questions")
      .eq("user_id", user.id);

    const grants: Array<{
      user_id: string;
      type: string;
      source_type: string;
      source_id: string;
      amount: number;
    }> = [];

    for (const ws of wordStates ?? []) {
      grants.push({
        user_id: user.id,
        type: "new_word",
        source_type: "new_word",
        source_id: ws.word_id,
        amount: XP_RULES.NEW_WORD,
      });
    }

    for (const att of attempts ?? []) {
      if (att.score > 0) {
        grants.push({
          user_id: user.id,
          type: "test_answer",
          source_type: "test_answers",
          source_id: att.id,
          amount: att.score * XP_RULES.TEST_ANSWER_CORRECT,
        });
      }
      if (att.total_questions > 0) {
        grants.push({
          user_id: user.id,
          type: "test_complete",
          source_type: "test_complete",
          source_id: att.id,
          amount: XP_RULES.TEST_COMPLETE,
        });
        if (att.score === att.total_questions) {
          grants.push({
            user_id: user.id,
            type: "test_perfect",
            source_type: "test_perfect",
            source_id: att.id,
            amount: XP_RULES.TEST_PERFECT_BONUS,
          });
        }
      }
    }

    const total = grants.reduce((s, g) => s + g.amount, 0);
    console.log(
      `User ${user.display_name || user.id}: ${grants.length} events, ${total} XP`,
    );

    if (apply && grants.length > 0) {
      const { error } = await admin
        .from("xp_events")
        .upsert(grants, { onConflict: "user_id,source_type,source_id", ignoreDuplicates: true });
      if (error) {
        console.error(`  Error for ${user.id}:`, error.message);
      }
    }
  }
}

void main();
