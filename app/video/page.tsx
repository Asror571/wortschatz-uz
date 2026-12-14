import type { Metadata } from "next";
import { VideoLibraryClient } from "@/components/video-lessons/video-library-client";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Video darslar (A1–C2) — Lummeo",
  description:
    "Nemis tilidagi real suhbatlar, gap-gap subtitr, lug‘atga saqlash, ovozli gapirish mashqi va tushunish testi — A1 dan C2 gacha.",
};

export default function VideoLibraryPage() {
  return <VideoLibraryClient />;
}
