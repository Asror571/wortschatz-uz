import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { A0_UNITS } from "@/lib/a0/curriculum";
import { getAllCefrTestSets } from "@/lib/cefr-tests/bank";
import { staffIdentity } from "@/lib/admin/access";
import { jsonError, rateLimit, sameOrigin } from "@/lib/auth/http";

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

const patchCurriculumSchema = z.object({
  id: z.string().min(1).max(120),
  status: statusSchema.optional(),
  needsTeacherReview: z.boolean().optional(),
  audioUrl: z.string().max(500).optional(),
});

export async function GET(request: NextRequest) {
  const identity = await staffIdentity(request);
  if (!identity) return jsonError("forbidden", 403);
  return NextResponse.json(
    {
      items: managedItems,
      counts: {
        total: managedItems.length,
        draft: managedItems.filter((i) => i.status === "draft").length,
        reviewed: managedItems.filter((i) => i.status === "reviewed").length,
        published: managedItems.filter((i) => i.status === "published").length,
      },
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}

export async function POST(request: NextRequest) {
  if (!sameOrigin(request)) return jsonError("origin", 403);
  const identity = await staffIdentity(request);
  if (
    !identity ||
    !["editor", "reviewer", "admin", "super_admin"].includes(identity.role)
  ) {
    return jsonError("forbidden", 403);
  }
  if (!(await rateLimit(request, `curriculum-post:${identity.user.id}`, 30))) {
    return jsonError("rateLimit", 429);
  }

  try {
    const rawText = await request.text();
    if (Buffer.byteLength(rawText, "utf8") > 250_000) {
      return jsonError("fileTooLarge", 413);
    }
    const body = JSON.parse(rawText);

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

    const requestedStatus = parsed.data.status;
    if (
      requestedStatus === "published" &&
      identity.role !== "admin" &&
      identity.role !== "super_admin"
    ) {
      return jsonError("forbidden", 403);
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
  if (!sameOrigin(request)) return jsonError("origin", 403);
  const identity = await staffIdentity(request);
  if (
    !identity ||
    !["editor", "reviewer", "admin", "super_admin"].includes(identity.role)
  ) {
    return jsonError("forbidden", 403);
  }
  if (!(await rateLimit(request, `curriculum-patch:${identity.user.id}`, 40))) {
    return jsonError("rateLimit", 429);
  }

  try {
    const parsed = patchCurriculumSchema.safeParse(
      await request.json().catch(() => null),
    );
    if (!parsed.success) {
      return NextResponse.json({ error: "Noto‘g‘ri so‘rov" }, { status: 400 });
    }
    const body = parsed.data;
    if (
      body.status === "published" &&
      identity.role !== "admin" &&
      identity.role !== "super_admin"
    ) {
      return jsonError("forbidden", 403);
    }
    const target = managedItems.find((i) => i.id === body.id);
    if (!target) {
      return NextResponse.json({ error: "Topilmadi" }, { status: 404 });
    }
    if (body.status) {
      target.status = body.status;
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
