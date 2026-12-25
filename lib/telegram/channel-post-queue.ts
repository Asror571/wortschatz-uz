import "server-only";
import type { ChannelVideoPost } from "./channel-post";

/**
 * The daily channel-post queue, in posting order. Each entry's itemId
 * doubles as its idempotency key in `telegram_channel_posts`, so an entry
 * here is never re-posted once it has gone out.
 *
 * Add new entries at the end as more Uzbek-voiced videos are produced.
 */
export const CHANNEL_POST_QUEUE: ChannelVideoPost[] = [
  {
    itemId: "hoeren-a1-transport",
    videoUrl: "https://lummeo.vercel.app/videos/hoeren-a1-transport-uz.mp4",
    caption:
      "🚌 Shaharda yo'l so'rash va jamoat transporti (A1)\n\nNemischa + o'zbekcha izohli qisqa video dars. Botda yana ko'plab bepul darslar bor 👇",
    buttonText: "📚 Darsni ko'rish",
  },
  {
    itemId: "hoeren-a2-kundalik-tartib",
    videoUrl: "https://lummeo.vercel.app/videos/hoeren-a2-kundalik-uz.mp4",
    caption:
      "⏰ Kundalik tartib va bo'sh vaqt (A2)\n\nNemischa + o'zbekcha izohli qisqa hikoya. Botda yana ko'plab bepul darslar bor 👇",
    buttonText: "📚 Darsni ko'rish",
  },
  {
    itemId: "hoeren-b1-anmeldung",
    videoUrl: "https://lummeo.vercel.app/videos/hoeren-b1-anmeldung-uz.mp4",
    caption:
      "🏢 Bürgeramtda ro'yxatdan o'tish — Anmeldung (B1)\n\nGermaniyaga ko'chganda darhol kerak bo'ladigan mavzu, o'zbekcha izohli. Botda yana ko'plab bepul darslar bor 👇",
    buttonText: "📚 Darsni ko'rish",
  },
];
