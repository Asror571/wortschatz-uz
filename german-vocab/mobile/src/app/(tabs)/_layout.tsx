import { Tabs } from "expo-router";
import { View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Icon, useUI } from "../../components/ui";
import { useAppearance } from "../../lib/appearance-provider";

export default function TabLayout() {
  const { F } = useUI();
  const { settings } = useAppearance();
  const insets = useSafeAreaInsets();

  const tabs = [
    ["index", "Asosiy", "home-outline"],
    ["study", "O‘rganish", "book-outline"],
    ["games", "O‘yinlar", "game-controller-outline"],
    ["library", "Lug‘at", "reader-outline"],
    ["profile", "Profil", "person-outline"],
  ] as const;

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: F.indigo,
        tabBarInactiveTintColor: F.muted,
        tabBarStyle: {
          backgroundColor: F.card,
          borderTopColor: F.line,
          borderTopWidth: 1,
          height: 68 + insets.bottom,
          paddingTop: 6,
          paddingBottom: Math.max(8, insets.bottom),
        },
        tabBarLabelStyle: {
          fontSize: settings.largeText ? 12 : 11,
          fontWeight: "700",
          marginTop: 2,
        },
        tabBarItemStyle: { minHeight: 48 },
      }}
    >
      <Tabs.Screen name="review" options={{ href: null }} />
      <Tabs.Screen name="speak" options={{ href: null }} />
      {tabs.map(([name, label, icon]) => (
        <Tabs.Screen
          key={name}
          name={name}
          options={{
            title: label,
            tabBarIcon: ({ color, focused }) => (
              <View
                style={{
                  paddingHorizontal: 14,
                  paddingVertical: 4,
                  borderRadius: 12,
                  backgroundColor: focused ? F.indigoSoft : "transparent",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Icon
                  name={icon}
                  color={typeof color === "string" ? color : F.muted}
                  size={21}
                />
              </View>
            ),
          }}
        />
      ))}
    </Tabs>
  );
}
