import createNextIntlPlugin from "next-intl/plugin";
import { parsePublicEnv } from "./lib/env/schema";
parsePublicEnv(process.env);
export default createNextIntlPlugin("./i18n/request.ts")({
  poweredByHeader: false,
  devIndicators: false,
  allowedDevOrigins: ["127.0.0.1", "localhost"],
  turbopack: { root: process.cwd() },
});
