import { test, expect } from "@playwright/test";
import { randomUUID } from "node:crypto";
test("staff review uses real Auth/RLS, preserves source and rejects stale or unauthorized publication", async ({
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
    throw Error("Local tests only");
  const serviceHeaders = { apikey: anon, Authorization: `Bearer ${service}` },
    ids: string[] = [],
    tokens: Record<string, string> = {},
    wordId = randomUUID();
  async function profile(role: string) {
    const email = `review-${randomUUID()}@example.invalid`,
      password = `Fixture-${randomUUID()}!`;
    const created = await request.post(`${url}/auth/v1/admin/users`, {
      headers: serviceHeaders,
      data: { email, password, email_confirm: true },
    });
    expect(created.ok()).toBe(true);
    const user = await created.json();
    ids.push(user.id);
    const changed = await request.patch(
      `${url}/rest/v1/users?id=eq.${user.id}`,
      { headers: serviceHeaders, data: { role } },
    );
    expect(changed.ok()).toBe(true);
    const login = await request.post(
      `${url}/auth/v1/token?grant_type=password`,
      { headers: { apikey: anon }, data: { email, password } },
    );
    expect(login.ok()).toBe(true);
    tokens[role] = (await login.json()).access_token;
  }
  async function record() {
    const response = await request.get(
      `${url}/rest/v1/words?id=eq.${wordId}&select=*`,
      { headers: serviceHeaders },
    );
    return (await response.json())[0];
  }
  async function act(
    role: string,
    action: string,
    data?: Record<string, unknown>,
    revision?: number,
  ) {
    return request.post("/api/admin/content", {
      headers: { Authorization: `Bearer ${tokens[role]}` },
      data: {
        action,
        id: wordId,
        revision: revision ?? (await record()).review_version,
        reason: "Fixture reviewer decision",
        ...(data ? { data } : {}),
      },
    });
  }
  try {
    for (const role of ["editor", "reviewer", "admin", "learner"])
      await profile(role);
    const inserted = await request.post(`${url}/rest/v1/words`, {
      headers: serviceHeaders,
      data: {
        id: wordId,
        lemma: "FIXTURE — never imported",
        pos: "other",
        translation_uz: "Fixture value",
        raw_de: "Immutable source DE",
        raw_uz: "Immutable source UZ",
        source: "TEST ONLY — never imported",
        lektion: 1,
        publication_basis: "owner_requested_internal_pilot",
      },
    });
    expect(inserted.ok()).toBe(true);
    expect(
      (
        await request.get("/api/admin/content", {
          headers: { Authorization: `Bearer ${tokens.learner}` },
        })
      ).status(),
    ).toBe(403);
    expect(
      (
        await request.get("/api/admin/audio?word=" + wordId, {
          headers: { Authorization: `Bearer ${tokens.learner}` },
        })
      ).status(),
    ).toBe(403);
    const preview = await request.get("/api/admin/content");
    expect(preview.ok()).toBe(true);
    const readOnly = await preview.json();
    expect(readOnly).toMatchObject({
      readonly: true,
      role: null,
      reports: [],
      audit: [],
    });
    const staff = await request.get("/api/admin/content", {
      headers: { Authorization: `Bearer ${tokens.editor}` },
    });
    expect(staff.ok()).toBe(true);
    expect(
      (await staff.json()).words.some((w: { id: string }) => w.id === wordId),
    ).toBe(true);
    expect((await act("editor", "approve")).status()).toBe(403);
    expect((await act("editor", "edit", { source: "forged" })).status()).toBe(
      400,
    );
    const version = (await record()).review_version;
    expect(
      (
        await act("editor", "proposal", {
          translation_uz_proposal: "Fixture proposal",
          example_de_proposal: null,
          example_uz_proposal: null,
          pron_tip_uz_proposal: null,
        })
      ).ok(),
    ).toBe(true);
    expect(await record()).toMatchObject({
      translation_uz: "Fixture value",
      status: "needs_review",
      raw_uz: "Immutable source UZ",
    });
    expect(
      (
        await act("editor", "edit", { translation_uz: "stale" }, version)
      ).status(),
    ).toBe(409);
    expect((await act("editor", "apply")).status()).toBe(403);
    expect((await act("reviewer", "apply")).ok()).toBe(true);
    expect(await record()).toMatchObject({
      translation_uz: "Fixture proposal",
      status: "needs_review",
      raw_uz: "Immutable source UZ",
    });
    expect((await act("reviewer", "approve")).ok()).toBe(true);
    expect((await act("reviewer", "publish")).status()).toBe(403);
    expect((await act("admin", "publish")).ok()).toBe(true);
    // Editing an already-published word explicitly withdraws it for another review.
    expect(
      (await act("editor", "edit", { note_uz: "Fixture reviewer note" })).ok(),
    ).toBe(true);
    expect((await record()).status).toBe("needs_review");
    expect(
      (
        await act("admin", "edit", {
          license_status: "cleared",
          source_license: "Fixture license evidence",
        })
      ).ok(),
    ).toBe(true);
    expect((await act("reviewer", "approve")).ok()).toBe(true);
    expect((await act("admin", "publish")).status()).toBe(400);
    expect((await record()).status).toBe("approved");
    const badOrigin = await request.post("/api/admin/content", {
      headers: {
        Authorization: `Bearer ${tokens.admin}`,
        origin: "https://untrusted.invalid",
      },
      data: {},
    });
    expect(badOrigin.status()).toBe(403);
    const direct = await request.get(`${url}/rest/v1/words?id=eq.${wordId}`, {
      headers: { apikey: anon, Authorization: `Bearer ${tokens.learner}` },
    });
    expect(await direct.json()).toEqual([]);
    const log = await request.get(
      `${url}/rest/v1/audit_log?row_id=eq.${wordId}&select=reason,actor_id`,
      { headers: serviceHeaders },
    );
    expect(
      (await log.json()).some(
        (r: { reason: string }) => r.reason === "Fixture reviewer decision",
      ),
    ).toBe(true);
    expect(new URL(baseURL!).hostname).toBe("localhost");
  } finally {
    await request.delete(`${url}/rest/v1/words?id=eq.${wordId}`, {
      headers: serviceHeaders,
    });
    await request.delete(`${url}/rest/v1/audit_log?row_id=eq.${wordId}`, {
      headers: serviceHeaders,
    });
    for (const id of ids)
      await request.delete(`${url}/auth/v1/admin/users/${id}`, {
        headers: serviceHeaders,
      });
  }
});
