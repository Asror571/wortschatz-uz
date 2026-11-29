import {
  syncResponseSchema,
  type MobileEvent,
  type MobileProfile,
} from "../shared/mobile/schema";
export async function sendSync(
  base: string,
  token: string,
  body: {
    events: MobileEvent[];
    profile?: MobileProfile;
    daily_goal?: 5 | 10 | 20;
    stars?: { word_id: string; saved: boolean }[];
  },
) {
  const controller = new AbortController(),
    timer = setTimeout(() => controller.abort(), 20000);
  try {
    const response = await fetch(`${base}/api/mobile/sync`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(body),
      signal: controller.signal,
    });
    if (!response.ok)
      throw new Error(response.status === 401 ? "auth" : "network");
    return syncResponseSchema.parse(await response.json());
  } finally {
    clearTimeout(timer);
  }
}
