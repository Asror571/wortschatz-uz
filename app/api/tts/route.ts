import { NextRequest, NextResponse } from "next/server";
import { getOrGenerateGermanAudio } from "@/lib/audio/tts-provider";

export async function GET(request: NextRequest) {
  const text = request.nextUrl.searchParams.get("text")?.trim() ?? "";

  if (!text || text.length > 600) {
    return NextResponse.json({ error: "Invalid text" }, { status: 400 });
  }

  try {
    const result = await getOrGenerateGermanAudio({ text, lang: "de-DE" });
    return new NextResponse(result.buffer, {
      status: 200,
      headers: {
        "Content-Type": result.contentType,
        "Cache-Control": "public, max-age=86400, s-maxage=86400",
        "X-TTS-Provider": result.provider,
      },
    });
  } catch {
    return NextResponse.json({ error: "TTS failed" }, { status: 502 });
  }
}
