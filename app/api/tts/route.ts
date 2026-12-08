import { NextRequest, NextResponse } from "next/server";
import { getOrGenerateGermanAudio } from "@/lib/audio/tts-provider";
import {
  checkSlidingRateLimit,
  extractClientIp,
  hasAllowedBrowserOrigin,
} from "@/lib/security/request";

export async function GET(request: NextRequest) {
  if (!hasAllowedBrowserOrigin(request, { allowMissingOrigin: true })) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const ip = extractClientIp(request);
  const rl = checkSlidingRateLimit(`tts:${ip}`, 45, 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ error: "Rate limit exceeded" }, { status: 429 });
  }

  const text = request.nextUrl.searchParams.get("text")?.trim() ?? "";
  const speedParam = request.nextUrl.searchParams.get("speed");
  const speed = speedParam === "slow" ? 0.68 : 0.95;

  if (!text || text.length > 600) {
    return NextResponse.json({ error: "Invalid text" }, { status: 400 });
  }

  try {
    const result = await getOrGenerateGermanAudio({
      text,
      lang: "de-DE",
      speed,
    });
    return new NextResponse(result.buffer, {
      status: 200,
      headers: {
        "Content-Type": result.contentType,
        "Cache-Control": "public, max-age=86400, s-maxage=86400",
        "X-TTS-Provider": result.provider,
        "X-TTS-Cache-Key": result.cacheKey,
      },
    });
  } catch {
    return NextResponse.json({ error: "TTS failed" }, { status: 502 });
  }
}
