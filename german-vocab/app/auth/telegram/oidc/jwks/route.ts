import { signingKeys } from "@/lib/auth/bot-server";
export function GET() {
  try { return Response.json({ keys: [signingKeys().jwk] }, { headers: { "Cache-Control": "public, max-age=300" } }); }
  catch { return Response.json({ error: "unavailable" }, { status: 503 }); }
}
