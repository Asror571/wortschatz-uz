import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { A0_UNITS } from "@/lib/a0/curriculum";
import { getAllCefrTestSets } from "@/lib/cefr-tests/bank";

const statusSchema = z.enum(["draft", "reviewed", "published"]);

const itemInputSchema = z.object({
  id: z.string().min(1).optional(),
  kind: z.enum(["a0_exercise", "cefr_test_item"]),
  level: z.enum(["A0", "A1", "A2", "B1", "B2", "C1"]),
  skill: z.enum([
    "vocabulary",
    "pronunciation",
    "grammar",
    "lesen",
    "hoeren",
    "schreiben",
    "sprechen",
  ]),
  promptUz: z.string().min(3).max(500),
  germanText: z.string().max(1000).optional(),
  audioUrl: z.string().max(500).optional(),
  correctAnswer: z.string().max(500).optional(),
  status: statusSchema.default("draft"),
  needsTeacherReview: z.boolean().default(true),
});

type ManagedItem = z.infer<typeof itemInputSchema> & {
  id: string;
  updatedAt: string;
};

// In-memory store seeded with summary items when DB isn't connected locally
const managedItems: ManagedItem[] = [
  ...A0_UNITS.slice(0, 2).flatMap((u) =>
    u.lessons.slice(0, 1).flatMap((l) =>
      l.exercises.slice(0, 2).map((e) => ({
        id: e.id,
        kind: "a0_exercise" as const,
        level: "A0" as const,
        skill: "pronunciation" as const,
        promptUz: e.promptUz,
        germanText: e.germanDisplay ?? e.audioText ?? "",
        audioUrl: e.audioText
          ? `/api/tts?text=${encodeURIComponent(e.audioText)}`
          : "",
        correctAnswer: e.correctAnswer,
        status: "published" as const,
        needsTeacherReview: false,
        updatedAt: new Date().toISOString(),
      })),
    ),
  ),
  ...getAllCefrTestSets(false)
    .slice(0, 4)
    .map((set) => ({
      id: set.lesen[0].id,
      kind: "cefr_test_item" as const,
      level: set.level,
      skill: "lesen" as const,
      promptUz: set.lesen[0].promptUz,
      germanText: set.lesen[0].passageDe ?? "",
      audioUrl: "",
      correctAnswer: set.lesen[0].correctAnswer,
      status: "published" as const,
      needsTeacherReview: false,
      updatedAt: new Date().toISOString(),
    })),
];

export async function GET() {
  return NextResponse.json({
    items: managedItems,
    counts: {
      total: managedItems.length,
      draft: managedItems.filter((i) => i.status === "draft").length,
      reviewed: managedItems.filter((i) => i.status === "reviewed").length,
      published: managedItems.filter((i) => i.status === "published").length,
    },
  });
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Bulk JSON import
    if (Array.isArray(body?.items)) {
      const created: ManagedItem[] = [];
      for (const raw of body.items.slice(0, 100)) {
        const parsed = itemInputSchema.safeParse({
          ...raw,
          status: "draft", // Always start imported/AI content as draft
          needsTeacherReview: true,
        });
        if (parsed.success) {
          const entry: ManagedItem = {
            ...parsed.data,
            id: parsed.data.id ?? `imp-${Date.now()}-${created.length}`,
            updatedAt: new Date().toISOString(),
          };
          managedItems.unshift(entry);
          created.push(entry);
        }
      }
      return NextResponse.json({ imported: created.length, items: created });
    }

    const parsed = itemInputSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Maydonlar noto‘g‘ri to‘ldirilgan" },
        { status: 400 },
      );
    }

    const entry: ManagedItem = {
      ...parsed.data,
      id: parsed.data.id ?? `item-${Date.now()}`,
      updatedAt: new Date().toISOString(),
    };
    managedItems.unshift(entry);
    return NextResponse.json({ item: entry }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Noto‘g‘ri JSON" }, { status: 400 });
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      id?: string;
      status?: string;
      needsTeacherReview?: boolean;
      audioUrl?: string;
    };
    if (!body.id) {
      return NextResponse.json({ error: "id majburiy" }, { status: 400 });
    }
    const target = managedItems.find((i) => i.id === body.id);
    if (!target) {
      return NextResponse.json({ error: "Topilmadi" }, { status: 404 });
    }
    if (body.status) {
      const st = statusSchema.safeParse(body.status);
      if (st.success) target.status = st.data;
    }
    if (typeof body.needsTeacherReview === "boolean") {
      target.needsTeacherReview = body.needsTeacherReview;
    }
    if (typeof body.audioUrl === "string") {
      target.audioUrl = body.audioUrl;
    }
    target.updatedAt = new Date().toISOString();
    return NextResponse.json({ item: target });
  } catch {
    return NextResponse.json({ error: "Xatolik" }, { status: 400 });
  }
}
