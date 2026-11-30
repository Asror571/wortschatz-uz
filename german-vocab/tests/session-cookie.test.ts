import { describe, expect, it, vi } from "vitest";
const f=vi.hoisted(()=>({ create:vi.fn(), getAll:vi.fn(()=>[]), set:vi.fn() }));
vi.mock("@supabase/ssr",()=>({createServerClient:f.create}));
vi.mock("next/headers",()=>({cookies:async()=>({getAll:f.getAll,set:f.set})}));
vi.mock("../lib/env/public",()=>({publicEnv:{NEXT_PUBLIC_SUPABASE_URL:"https://project.supabase.co",NEXT_PUBLIC_SUPABASE_ANON_KEY:"public-key"}}));
vi.mock("../lib/env/server",()=>({serverEnv:{APP_URL:"https://app.example"}}));
vi.mock("server-only",()=>({}));
import { createClient } from "../lib/supabase/server";
describe("server session cookie contract",()=>{
 it("keeps token cookies HttpOnly, Secure, SameSite Lax",async()=>{
  await createClient();
  expect(f.create).toHaveBeenCalledWith("https://project.supabase.co","public-key",expect.objectContaining({cookieOptions:{httpOnly:true,secure:true,sameSite:"lax",path:"/"}}));
 });
});
