import { afterEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  signInWithPassword: vi.fn(),
  signOut: vi.fn(),
}));

vi.mock("server-only", () => ({}));
vi.mock("../lib/supabase/server", () => ({
  createClient: async () => ({
    auth: {
      signInWithPassword: mocks.signInWithPassword,
      signOut: mocks.signOut,
    },
  }),
}));

vi.mock("../lib/supabase/admin", () => ({
  createAdmin: () => ({
    from: () => ({
      select: () => ({
        eq: () => ({
          maybeSingle: async () => ({ data: { role: "admin" }, error: null }),
        }),
      }),
    }),
  }),
}));

vi.mock("../lib/mobile/server", () => ({
  mobileIdentity: async () => null,
}));

vi.mock("../lib/auth/http", () => ({
  jsonError: (error: string, status: number) =>
    Response.json({ error }, { status }),
  rateLimit: async () => true,
  sameOrigin: () => true,
}));

import { POST } from "../app/api/admin/auth/route";

describe("admin password session setup", () => {
  const originalEnv = {
    sessionSecret: process.env.ADMIN_SESSION_SECRET,
    panelPassword: process.env.ADMIN_PANEL_PASSWORD,
    serviceRoleKey: process.env.SUPABASE_SERVICE_ROLE_KEY,
    accessCode: process.env.ADMIN_ACCESS_CODE,
  };

  afterEach(() => {
    process.env.ADMIN_SESSION_SECRET = originalEnv.sessionSecret;
    process.env.ADMIN_PANEL_PASSWORD = originalEnv.panelPassword;
    process.env.SUPABASE_SERVICE_ROLE_KEY = originalEnv.serviceRoleKey;
    process.env.ADMIN_ACCESS_CODE = originalEnv.accessCode;
    vi.clearAllMocks();
  });

  it("does not report success when the admin session signing key is missing", async () => {
    process.env.ADMIN_SESSION_SECRET = "";
    process.env.ADMIN_PANEL_PASSWORD = "";
    process.env.SUPABASE_SERVICE_ROLE_KEY = "";
    process.env.ADMIN_ACCESS_CODE = "";
    mocks.signInWithPassword.mockResolvedValue({
      data: { user: { id: "admin-user", email: "admin@example.com" } },
      error: null,
    });

    const response = await POST(
      new Request("https://app.example/api/admin/auth", {
        method: "POST",
        headers: {
          origin: "https://app.example",
          "content-type": "application/json",
        },
        body: JSON.stringify({
          mode: "password",
          email: "admin@example.com",
          password: "correct-password",
        }),
      }),
    );

    expect(response.status).toBe(500);
    expect(await response.json()).toEqual({
      error: "Admin sessiya kaliti serverda sozlanmagan.",
    });
    expect(mocks.signOut).toHaveBeenCalledWith({ scope: "local" });
    expect(response.headers.get("set-cookie")).toBeNull();
  });
});
