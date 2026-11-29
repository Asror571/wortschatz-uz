import type { ExpoConfig } from "expo/config";
import base from "./app.json";
export default function configuration(): ExpoConfig {
  const config = base.expo as ExpoConfig;
  const plugins = [...(config.plugins ?? [])];
  if (process.env.SENTRY_ORG && process.env.SENTRY_PROJECT)
    plugins.push([
      "@sentry/react-native/expo",
      {
        organization: process.env.SENTRY_ORG,
        project: process.env.SENTRY_PROJECT,
      },
    ]);
  return { ...config, plugins };
}
