const config = {
  appId: "uz.lummeo.app",
  appName: "Lummeo",
  webDir: "public",
  server: {
    url: process.env.APP_URL || "https://wortschatz-uz.vercel.app",
    cleartext: false,
  },
  ios: {
    contentInset: "automatic",
  },
  android: {
    allowMixedContent: false,
  },
};

export default config;
