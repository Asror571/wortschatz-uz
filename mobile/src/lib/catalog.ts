import { z } from "zod";
import pack from "../data/pilot.json";
import { wordSchema, categorySchema } from "../shared/learning/schema";
import { visualFor } from "../shared/learning/visuals";
const parsed = z
  .object({
    scope: z.literal("internal_only"),
    teacher_reviewed: z.literal(false),
    words: z.array(
      wordSchema.extend({
        status: z.literal("published"),
        license_status: z.literal("internal_only"),
      }),
    ),
    categories: z.array(categorySchema),
    links: z.array(
      z.object({
        word_id: z.uuid(),
        category_id: z.uuid(),
        sort_order: z.number(),
      }),
    ),
  })
  .parse(pack);
export const catalog = parsed;
// One source word per inspected illustration; duplicate source rows do not repeat a picture.
const pictureIds = new Set<string>();
export const pictureWords = catalog.words.filter((word) => {
  const image = visualFor(word);
  if (!image || pictureIds.has(image)) return false;
  pictureIds.add(image);
  return true;
});
export const wordById = new Map(catalog.words.map((w) => [w.id, w]));
export const wordsFor = (id?: string) =>
  !id
    ? catalog.words
    : catalog.words
        .filter((w) => {
          const c = catalog.categories.find((x) => x.id === id);
          return c?.type === "lesson"
            ? c.slug === `lektion-${w.lektion}`
            : catalog.links.some(
                (l) => l.category_id === id && l.word_id === w.id,
              );
        })
        .sort(
          (a, b) =>
            (catalog.links.find(
              (l) => l.category_id === id && l.word_id === a.id,
            )?.sort_order ?? 0) -
            (catalog.links.find(
              (l) => l.category_id === id && l.word_id === b.id,
            )?.sort_order ?? 0),
        );
