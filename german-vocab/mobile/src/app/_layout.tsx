import { initializeMonitoring } from "../lib/monitoring";
import { useEffect } from "react";
import { loadLocale, t } from "../lib/copy";
import { useFonts } from "expo-font";
import { ActivityIndicator, View } from "react-native";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { AuthProvider } from "../lib/auth-provider";
import { NativeProvider } from "../lib/provider";
import { AppearanceProvider, useAppearance } from "../lib/appearance-provider";
function AppStack() {
  const { colors, theme, reduceMotion } = useAppearance();
  return (
    <>
      <StatusBar style={theme === "dark" ? "light" : "dark"} />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.bg },
          animation: reduceMotion ? "none" : "fade",
          animationDuration: 180,
        }}
      >
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="games" />
        <Stack.Screen name="session" options={{ gestureEnabled: false }} />
      </Stack>
    </>
  );
}
export default function Layout() {
  useEffect(() => {
    void loadLocale();
    void initializeMonitoring();
  }, []);
  const [loaded, error] = useFonts({
    "UI-Regular": require("../../assets/fonts/NotoSans-Regular.ttf"),
    "UI-Medium": require("../../assets/fonts/NotoSans-Medium.ttf"),
    "UI-SemiBold": require("../../assets/fonts/NotoSans-SemiBold.ttf"),
    "UI-Bold": require("../../assets/fonts/NotoSans-Bold.ttf"),
  });
  if (!loaded && !error)
    return (
      <View style={{ flex: 1, justifyContent: "center" }}>
        <ActivityIndicator accessibilityLabel={t("loading")} />
      </View>
    );
  return (
    <AppearanceProvider>
      <AuthProvider>
        <NativeProvider>
          <AppStack />
        </NativeProvider>
      </AuthProvider>
    </AppearanceProvider>
  );
}
