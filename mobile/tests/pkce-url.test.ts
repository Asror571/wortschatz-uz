import { describe, expect, it } from "vitest";
import { createHash } from "node:crypto";
import { securePkceUrl } from "../src/lib/pkce-url";
const origin="https://project.supabase.co";
const verifier="dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk";
const digest=async (v:string)=>createHash("sha256").update(v).digest("base64");
describe("native OAuth S256 boundary",()=>{
 it("matches RFC7636 and preserves provider, state and redirect",async()=>{
  const original=new URL(origin+"/auth/v1/authorize");original.search=new URLSearchParams({code_challenge_method:"plain",code_challenge:verifier,provider:"custom:telegram",redirect_to:"wortschatz://auth/callback",state:"keep"}).toString();
  const secured=new URL(await securePkceUrl(original.href,origin,digest));
  expect(secured.searchParams.get("code_challenge")).toBe("E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM");expect(secured.searchParams.get("code_challenge_method")).toBe("s256");expect(secured.searchParams.get("state")).toBe("keep");expect(secured.searchParams.get("redirect_to")).toBe("wortschatz://auth/callback");
 });
 it("upgrades identity linking before it is sent",async()=>{const u=origin+"/auth/v1/user/identities/authorize?code_challenge_method=plain&code_challenge="+verifier;expect(new URL(await securePkceUrl(u,origin,digest)).searchParams.get("code_challenge_method")).toBe("s256");});
 it("leaves foreign and non-OAuth requests unchanged",async()=>{for(const url of ["https://other.example/auth/v1/authorize?code_challenge_method=plain",origin+"/auth/v1/token?grant_type=pkce"]) expect(await securePkceUrl(url,origin,digest)).toBe(url);});
 it("rejects malformed verifiers and broken digests",async()=>{const u=origin+"/auth/v1/authorize?code_challenge_method=plain&code_challenge=";await expect(securePkceUrl(u+"short",origin,digest)).rejects.toThrow("pkce");await expect(securePkceUrl(u+verifier,origin,async()=>"invalid")).rejects.toThrow("pkce");});
});
