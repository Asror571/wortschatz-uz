import { createClient } from "@supabase/supabase-js";
const origin = process.env.APP_URL ?? "http://localhost:3015";
if (
  !["localhost", "127.0.0.1"].includes(new URL(origin).hostname) ||
  new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).hostname !== "127.0.0.1"
)
  throw new Error("Local verification only");
const admin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY,
  { auth: { persistSession: false, autoRefreshToken: false } },
);
const day = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Tashkent",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
}).format(new Date());
const read = async () => {
  const result = await admin
    .from("analytics_daily")
    .select("count")
    .eq("day", day)
    .eq("event", "page_view")
    .eq("platform", "web")
    .eq("locale", "uz")
    .maybeSingle();
  if (result.error) throw result.error;
  return Number(result.data?.count ?? 0);
};
const before = await read(),
  data = JSON.stringify({
    event: "page_view",
    platform: "web",
    locale: "uz",
    consent: true,
  });
const denied = await fetch(new URL("/api/metrics", origin), {
  method: "POST",
  headers: { Origin: origin, "Content-Type": "application/json" },
  body: data,
});
if (denied.status !== 403) throw new Error("Missing consent accepted");
const saved = await fetch(new URL("/api/metrics", origin), {
  method: "POST",
  headers: {
    Origin: origin,
    "Content-Type": "application/json",
    Cookie: "wortschatz_diagnostics=on",
  },
  body: data,
});
if (saved.status !== 204) throw new Error("Metric not saved");
const after = await read();
if (after !== before + 1) throw new Error("Count mismatch");
process.stdout.write(
  JSON.stringify({
    missingConsent: 403,
    consented: 204,
    countIncrement: 1,
    storedDimensions: ["day", "event", "platform", "locale", "count"],
  }) + "\n",
);
