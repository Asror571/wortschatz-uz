#!/usr/bin/env node
/**
 * Seeds A0 Path (Units 1-7 + Unit 8 Final Check) and CEFR Level Test Sets (A1-B2 x 2 sets)
 * into Supabase Postgres.
 *
 * Usage:
 *   NEXT_PUBLIC_SUPABASE_URL=... SUPABASE_SERVICE_ROLE_KEY=... node --import tsx scripts/seed-a0-and-tests.mjs
 *   Add --publish-reviewed only after a German teacher has reviewed the seeded content.
 */
import { createClient } from "@supabase/supabase-js";
import { A0_UNITS } from "../lib/a0/curriculum.ts";
import { getAllCefrTestSets } from "../lib/cefr-tests/bank.ts";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const publishReviewed = process.argv.includes("--publish-reviewed");

if (!url || !serviceKey) {
  console.error(
    "Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY. Exiting cleanly.",
  );
  process.exit(1);
}

const supabase = createClient(url, serviceKey, {
  auth: { persistSession: false },
});

const status = publishReviewed ? "published" : "draft";
const needsTeacherReview = !publishReviewed;

async function seedA0() {
  console.log(`Seeding ${A0_UNITS.length} A0 units (status=${status})...`);
  for (const unit of A0_UNITS) {
    const { data: unitRow, error: uErr } = await supabase
      .from("path_units")
      .upsert(
        {
          level_code: "A0",
          slug: unit.slug,
          unit_number: unit.unitNumber,
          title_de: unit.titleDe,
          title_uz: unit.titleUz,
          description_uz: unit.descriptionUz,
          estimated_minutes: unit.estimatedMinutes,
          is_final_check: Boolean(unit.isFinalCheck),
          status,
          needs_teacher_review: needsTeacherReview,
        },
        { onConflict: "slug" },
      )
      .select("id")
      .single();

    if (uErr || !unitRow) {
      throw new Error(`Unit ${unit.slug} failed: ${uErr?.message}`);
    }

    for (const lesson of unit.lessons) {
      const { data: lessonRow, error: lErr } = await supabase
        .from("path_lessons")
        .upsert(
          {
            unit_id: unitRow.id,
            slug: lesson.slug,
            lesson_number: lesson.lessonNumber,
            title_de: lesson.titleDe,
            title_uz: lesson.titleUz,
            hook_uz: lesson.hookUz,
            explanation_uz: lesson.explanationUz,
            xp_reward: lesson.xpReward,
            estimated_minutes: lesson.estimatedMinutes,
            status,
            needs_teacher_review: needsTeacherReview,
          },
          { onConflict: "slug" },
        )
        .select("id")
        .single();

      if (lErr || !lessonRow) {
        throw new Error(`Lesson ${lesson.slug} failed: ${lErr?.message}`);
      }

      await supabase
        .from("path_exercises")
        .delete()
        .eq("lesson_id", lessonRow.id);

      const exRows = lesson.exercises.map((ex, idx) => ({
        lesson_id: lessonRow.id,
        sort_order: idx + 1,
        type: ex.type,
        payload: ex,
        audio_url: ex.audioText
          ? `/api/tts?text=${encodeURIComponent(ex.audioText)}`
          : null,
        level_code: "A0",
        skill: unit.unitNumber === 1 ? "pronunciation" : "vocabulary",
        status,
        needs_teacher_review: needsTeacherReview,
      }));

      const { error: exErr } = await supabase
        .from("path_exercises")
        .insert(exRows);
      if (exErr) {
        throw new Error(
          `Exercises for ${lesson.slug} failed: ${exErr.message}`,
        );
      }
    }
  }
}

async function seedCefrTests() {
  const sets = getAllCefrTestSets(false);
  console.log(`Seeding ${sets.length} CEFR test sets (status=${status})...`);

  for (const set of sets) {
    const { data: setRow, error: sErr } = await supabase
      .from("cefr_test_sets")
      .upsert(
        {
          slug: set.slug,
          level_code: set.level,
          version: set.version,
          title_uz: set.titleUz,
          description_uz: set.descriptionUz,
          pass_threshold_pct: set.passThresholdPct,
          is_placement: false,
          status,
          needs_teacher_review: needsTeacherReview,
        },
        { onConflict: "slug" },
      )
      .select("id")
      .single();

    if (sErr || !setRow) {
      throw new Error(`Test set ${set.slug} failed: ${sErr?.message}`);
    }

    const modules = [
      {
        skill: "lesen",
        title_uz: "Lesen (O‘qib tushunish)",
        time_limit_seconds: set.lesenTimeSeconds,
        max_audio_plays: 0,
        items: set.lesen.map((item, idx) => ({
          sort_order: idx + 1,
          item_type: item.itemType,
          difficulty_level: set.level,
          prompt_uz: item.promptUz,
          content: { passageDe: item.passageDe, options: item.options },
          correct_answer: { answer: item.correctAnswer },
          explanation_uz: item.explanationUz,
          status,
          needs_teacher_review: needsTeacherReview,
        })),
      },
      {
        skill: "hoeren",
        title_uz: "Hören (Tinglab tushunish)",
        time_limit_seconds: 1200,
        max_audio_plays: set.hoerenMaxPlays,
        items: set.hoeren.map((item, idx) => ({
          sort_order: idx + 1,
          item_type: item.itemType,
          difficulty_level: set.level,
          prompt_uz: item.promptUz,
          content: { options: item.options },
          audio_url: item.audioText
            ? `/api/tts?text=${encodeURIComponent(item.audioText)}`
            : null,
          transcript_de: item.transcriptDe ?? item.audioText ?? null,
          correct_answer: { answer: item.correctAnswer },
          explanation_uz: item.explanationUz,
          status,
          needs_teacher_review: needsTeacherReview,
        })),
      },
      {
        skill: "schreiben",
        title_uz: "Schreiben (Yozish)",
        time_limit_seconds: 1800,
        max_audio_plays: 0,
        items: set.schreiben.map((task, idx) => ({
          sort_order: idx + 1,
          item_type: "writing_prompt",
          difficulty_level: set.level,
          prompt_uz: task.promptUz,
          content: task,
          status,
          needs_teacher_review: needsTeacherReview,
        })),
      },
      {
        skill: "sprechen",
        title_uz: "Sprechen (Gapirish)",
        time_limit_seconds: 900,
        max_audio_plays: 0,
        items: set.sprechen.map((task, idx) => ({
          sort_order: idx + 1,
          item_type: "speaking_prompt",
          difficulty_level: set.level,
          prompt_uz: task.promptUz,
          content: task,
          status,
          needs_teacher_review: needsTeacherReview,
        })),
      },
    ];

    for (let mIdx = 0; mIdx < modules.length; mIdx++) {
      const mod = modules[mIdx];
      const { data: modRow, error: mErr } = await supabase
        .from("cefr_test_modules")
        .upsert(
          {
            test_set_id: setRow.id,
            skill: mod.skill,
            title_uz: mod.title_uz,
            time_limit_seconds: mod.time_limit_seconds,
            max_audio_plays: mod.max_audio_plays,
            pass_threshold_pct: set.passThresholdPct,
            sort_order: mIdx + 1,
          },
          { onConflict: "test_set_id,skill" },
        )
        .select("id")
        .single();

      if (mErr || !modRow) {
        throw new Error(`Module ${mod.skill} failed: ${mErr?.message}`);
      }

      await supabase
        .from("cefr_test_items")
        .delete()
        .eq("module_id", modRow.id);

      const { error: iErr } = await supabase
        .from("cefr_test_items")
        .insert(mod.items.map((it) => ({ ...it, module_id: modRow.id })));

      if (iErr) {
        throw new Error(
          `Items for ${set.slug}/${mod.skill} failed: ${iErr.message}`,
        );
      }
    }
  }
}

await seedA0();
await seedCefrTests();
console.log("Seed completed successfully!");
