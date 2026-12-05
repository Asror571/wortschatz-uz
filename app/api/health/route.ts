import { NextResponse } from "next/server";
import { getFeatureFlags } from "@/lib/feature-flags";

export async function GET() {
  return NextResponse.json(
    {
      status: "ok",
      service: "lummeo-web",
      version: process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 7) ?? "local",
      timestamp: new Date().toISOString(),
      flags: getFeatureFlags(),
    },
    {
      headers: {
        "Cache-Control": "no-store",
      },
    },
  );
}
