import createNextIntlPlugin from "next-intl/plugin";
import { parsePublicEnv } from "./lib/env/schema";
parsePublicEnv(process.env);
export default createNextIntlPlugin("./i18n/request.ts")({
  poweredByHeader: false,
  async headers() {
    return [{ source: "/(.*)", headers: [
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "X-Frame-Options", value: "DENY" },
      { key: "Referrer-Policy", value: "no-referrer" },
      { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
      { key: "Content-Security-Policy", value: "frame-ancestors 'none'; base-uri 'self'; object-src 'none'" },
    ] },{source:"/speak",headers:[{key:"Permissions-Policy",value:"camera=(), microphone=(self), geolocation=()"}]}];
  },
  devIndicators: false,
  allowedDevOrigins: ["127.0.0.1", "localhost"],
  turbopack: { root: process.cwd() },
});
