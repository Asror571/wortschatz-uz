import { NextRequest, NextResponse } from "next/server";
import { getOrGenerateGermanAudio } from "@/lib/audio/tts-provider";

export async function GET(request: NextRequest) {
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
