import type { MetricName } from "./privacy";
export const diagnosticsEnabled = () =>
  typeof document !== "undefined" &&
  document.cookie.split("; ").includes("wortschatz_diagnostics=on");
export function track(event: MetricName) {
  if (!diagnosticsEnabled()) return;
  void fetch("/api/metrics", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      event,
      platform: "web",
      locale: document.documentElement.lang,
      consent: true,
    }),
    keepalive: true,
  }).catch(() => {});
}
