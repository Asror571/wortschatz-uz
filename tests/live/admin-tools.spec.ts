import { test, expect } from "@playwright/test";
import { randomUUID, createHash } from "node:crypto";
import { z } from "zod";
import { csvFields } from "../../lib/admin/csv";
test("real staff manage source-backed resources, stage CSV once, approve batches atomically and protect stats", async ({
  request,
  baseURL,
}) => {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL!,
    anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    service = process.env.SUPABASE_SERVICE_ROLE_KEY!;
  if (
    !url ||
    !["localhost", "127.0.0.1", "[::1]"].includes(new URL(url).hostname)
  )
    throw Error("Local only");
  const sh = { apikey: anon, Authorization: `Bearer ${service}` },
    users: string[] = [],
    tokens: Record<string, string> = {},
    wordIds = Array.from({ length: 4 }, () => randomUUID()),
    ownedResources: { kind: "category" | "rule"; id: string }[] = [],
    batchIds: string[] = [];
  const reply = z.object({ status: z.string(), id: z.uuid().optional() });
  let categoryId = "",
    ruleId = "";
  const row = Object.fromEntries(csvFields.map((k) => [k, ""]));
  Object.assign(row, {
    source_id: "fixture-" + randomUUID(),
    record_type: "vocabulary",
    lemma: "CSV IMPORT FIXTURE",
    pos: "other",
    sg_only: "false",
    pl_only: "false",
    separable: "false",
    translation_uz: "Fixture, raw",
    lektion: "1",
    source: "TEST ONLY",
    source_sha256: "a".repeat(64),
    license_status: "internal_only",
    status: "needs_review",
    qc_flags: "[]",
  });
  const csv =
      csvFields.join(",") +
      "\n" +
      csvFields.map((k) => '"' + row[k].replaceAll('"', '""') + '"').join(",") +
      "\n",
    sha = createHash("sha256").update(csv).digest("hex");
  async function setup(role: string) {
    const email = `tools-${randomUUID()}@example.invalid`,
      password = `Fixture-${randomUUID()}!`;
    const created = await request.post(`${url}/auth/v1/admin/users`, {
      headers: sh,
      data: { email, password, email_confirm: true },
    });
    expect(created.ok()).toBe(true);
    const user = z.object({ id: z.uuid() }).parse(await created.json());
    users.push(user.id);
    expect(
      (
        await request.patch(`${url}/rest/v1/users?id=eq.${user.id}`, {
          headers: sh,
          data: { role, auth_provider: "email" },
        })
      ).ok(),
    ).toBe(true);
    const token = await request.post(
      `${url}/auth/v1/token?grant_type=password`,
      { headers: { apikey: anon }, data: { email, password } },
    );
    expect(token.ok()).toBe(true);
    tokens[role] = z
      .object({ access_token: z.string() })
      .parse(await token.json()).access_token;
  }
  async function resource(
    kind: "category" | "rule",
    action: string,
    id: string | null,
    data?: unknown,
    role = "admin",
    revision = 0,
  ) {
    return request.post("/api/admin/resources", {
      headers: { Authorization: `Bearer ${tokens[role]}` },
      data: {
        kind,
        action,
        id,
        revision,
        reason: "Fixture staff decision",
        ...(data ? { data } : {}),
      },
    });
  }
  async function record(table: string, id: string) {
    const r = await request.get(`${url}/rest/v1/${table}?id=eq.${id}`, {
      headers: sh,
    });
    return z
      .array(
        z
          .object({
            status: z.string().optional(),
            manage_version: z.number().optional(),
            review_version: z.number().optional(),
          })
          .passthrough(),
      )
      .parse(await r.json())[0];
  }
  try {
    for (const role of ["editor", "reviewer", "admin", "learner"])
      await setup(role);
    for (let i = 0; i < wordIds.length; i++) {
      const r = await request.post(`${url}/rest/v1/words`, {
        headers: sh,
        data: {
          id: wordIds[i],
          lemma: `FIXTURE-${wordIds[i]}-FIXTURE`,
          pos: i < 2 ? "noun" : "other",
          article: i < 2 ? (i === 0 ? "der" : "die") : null,
          plural: i < 2 ? "fixture plural" : null,
          translation_uz: "Fixture value",
          source: "TEST ONLY — never imported",
          raw_de: "Fixture source DE",
          raw_uz: "Fixture source UZ",
          lektion: 12,
          status: i < 2 ? "published" : "needs_review",
          publication_basis: "owner_requested_internal_pilot",
          reviewed_at: i < 2 ? new Date().toISOString() : null,
        },
      });
      expect(r.ok()).toBe(true);
    }
    expect(
      (
        await request.get("/api/admin/resources", {
          headers: { Authorization: `Bearer ${tokens.learner}` },
        })
      ).status(),
    ).toBe(403);
    const cat = {
      slug: "fixture-" + randomUUID(),
      title_uz: "Fixture category",
      type: "topic",
      sort_order: 0,
      icon: null,
      word_ids: [wordIds[0]],
    };
    expect(
      (await resource("category", "save", null, cat, "editor")).status(),
    ).toBe(403);
    const createdCat = await resource("category", "save", null, cat);
    expect(createdCat.ok()).toBe(true);
    categoryId = reply.parse(await createdCat.json()).id!;
    ownedResources.push({ kind: "category", id: categoryId });
    expect(
      (
        await resource(
          "category",
          "save",
          categoryId,
          { ...cat, title_uz: "stale" },
          "admin",
          99,
        )
      ).status(),
    ).toBe(409);
    expect((await resource("category", "delete", categoryId)).status()).toBe(
      409,
    );
    const rule = {
      kind: "suffix",
      pattern: "-FIXTURE",
      article: "der",
      explanation_uz: "Fixture explanation",
      word_ids: wordIds.slice(0, 2),
      example_ids: [wordIds[0]],
      exception_ids: [wordIds[1]],
      internal_pilot_only: true,
    };
    const createdRule = await resource("rule", "save", null, rule, "editor");
    expect(createdRule.ok()).toBe(true);
    ruleId = reply.parse(await createdRule.json()).id!;
    ownedResources.push({ kind: "rule", id: ruleId });
    expect(
      (await resource("rule", "approve", ruleId, undefined, "editor")).status(),
    ).toBe(403);
    expect(
      (await resource("rule", "approve", ruleId, undefined, "reviewer")).ok(),
    ).toBe(true);
    expect(
      (await resource("rule", "publish", ruleId, undefined, "admin", 1)).ok(),
    ).toBe(true);
    const hidden = await request.get(
      `${url}/rest/v1/article_rules?id=eq.${ruleId}`,
      { headers: { apikey: anon, Authorization: `Bearer ${tokens.learner}` } },
    );
    expect(await hidden.json()).toEqual([]);
    const withdrawal = await request.post("/api/admin/content", {
      headers: { Authorization: `Bearer ${tokens.editor}` },
      data: {
        action: "edit",
        id: wordIds[0],
        revision: 0,
        reason: "Fixture source recheck",
        data: { note_uz: "Fixture pending review" },
      },
    });
    expect(withdrawal.ok()).toBe(true);
    expect((await record("article_rules", ruleId)).status).toBe("needs_review");
    const preview = await request.post("/api/admin/import", {
      headers: { origin: new URL(baseURL!).origin },
      data: { action: "preview", filename: "fixture.csv", csv },
    });
    expect(preview.ok()).toBe(true);
    expect(await preview.json()).toMatchObject({
      sha256: sha,
      total: 1,
      flagged: 0,
    });
    const intake = {
      action: "stage",
      filename: "fixture.csv",
      csv,
      expected_sha256: sha,
      reason: "Fixture intake decision",
      confirmed: true,
    };
    expect(
      (
        await request.post("/api/admin/import", {
          headers: { Authorization: `Bearer ${tokens.learner}` },
          data: intake,
        })
      ).status(),
    ).toBe(403);
    expect(
      (
        await request.post("/api/admin/import", {
          headers: { Authorization: `Bearer ${tokens.editor}` },
          data: { ...intake, expected_sha256: "0".repeat(64) },
        })
      ).status(),
    ).toBe(400);
    const staged = await request.post("/api/admin/import", {
      headers: { Authorization: `Bearer ${tokens.editor}` },
      data: intake,
    });
    expect(staged.ok()).toBe(true);
    const batch = reply.parse(await staged.json());
    batchIds.push(batch.id!);
    const repeated = await request.post("/api/admin/import", {
      headers: { Authorization: `Bearer ${tokens.admin}` },
      data: intake,
    });
    expect(await repeated.json()).toEqual({
      status: "duplicate",
      id: batch.id,
    });
    const details = await request.get(`/api/admin/import?id=${batch.id}`, {
      headers: { Authorization: `Bearer ${tokens.reviewer}` },
    });
    expect(details.ok()).toBe(true);
    expect(await details.json()).toMatchObject({
      status: "needs_review",
      license_status: "internal_only",
      preview: { total: 1 },
    });
    const notImported = await request.get(
      `${url}/rest/v1/words?lemma=eq.CSV%20IMPORT%20FIXTURE`,
      { headers: sh },
    );
    expect(await notImported.json()).toEqual([]);
    const bulk = {
      lektion: 12,
      items: wordIds.slice(2).map((id) => ({ id, revision: 0 })),
      reason: "Fixture teacher batch",
      confirmed: true,
    };
    expect(
      (
        await request.post("/api/admin/bulk", {
          headers: { Authorization: `Bearer ${tokens.editor}` },
          data: bulk,
        })
      ).status(),
    ).toBe(403);
    expect(
      (
        await request.post("/api/admin/bulk", {
          headers: { Authorization: `Bearer ${tokens.reviewer}` },
          data: {
            ...bulk,
            items: [bulk.items[0], { ...bulk.items[1], revision: 99 }],
          },
        })
      ).status(),
    ).toBe(409);
    expect((await record("words", wordIds[2])).status).toBe("needs_review");
    expect(
      (
        await request.post("/api/admin/bulk", {
          headers: { Authorization: `Bearer ${tokens.reviewer}` },
          data: bulk,
        })
      ).ok(),
    ).toBe(true);
    expect((await record("words", wordIds[2])).status).toBe("approved");
    expect((await record("words", wordIds[3])).status).toBe("approved");
    expect(
      (
        await request.get("/api/admin/stats", {
          headers: { Authorization: `Bearer ${tokens.reviewer}` },
        })
      ).status(),
    ).toBe(403);
    const stats = await request.get("/api/admin/stats", {
      headers: { Authorization: `Bearer ${tokens.admin}` },
    });
    expect(stats.ok()).toBe(true);
    expect(
      z.object({ registered: z.number() }).parse(await stats.json()).registered,
    ).toBeGreaterThanOrEqual(4);
  } finally {
    for (const item of ownedResources) {
      if (item.kind === "rule") {
        await request.patch(`${url}/rest/v1/article_rules?id=eq.${item.id}`, {
          headers: sh,
          data: { status: "needs_review" },
        });
        await request.delete(
          `${url}/rest/v1/word_article_rules?rule_id=eq.${item.id}`,
          { headers: sh },
        );
        await request.delete(`${url}/rest/v1/article_rules?id=eq.${item.id}`, {
          headers: sh,
        });
      } else {
        await request.delete(
          `${url}/rest/v1/word_categories?category_id=eq.${item.id}`,
          { headers: sh },
        );
        await request.delete(`${url}/rest/v1/categories?id=eq.${item.id}`, {
          headers: sh,
        });
      }
    }
    for (const id of wordIds)
      await request.delete(`${url}/rest/v1/words?id=eq.${id}`, { headers: sh });
    const ownedBatches = await request.get(
      `${url}/rest/v1/content_import_batches?sha256=eq.${sha}&select=id`,
      { headers: sh },
    );
    if (ownedBatches.ok())
      for (const b of z
        .array(z.object({ id: z.uuid() }))
        .parse(await ownedBatches.json()))
        if (!batchIds.includes(b.id)) batchIds.push(b.id);
    for (const id of batchIds)
      await request.delete(
        `${url}/rest/v1/content_import_batches?id=eq.${id}`,
        { headers: sh },
      );
    for (const id of [
      ...wordIds,
      ...ownedResources.map((r) => r.id),
      ...batchIds,
    ])
      await request.delete(`${url}/rest/v1/audit_log?row_id=eq.${id}`, {
        headers: sh,
      });
    for (const id of users)
      await request.delete(`${url}/auth/v1/admin/users/${id}`, { headers: sh });
  }
});
