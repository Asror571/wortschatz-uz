import { Tabs } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Icon, useUI } from "../../components/ui";
import { useAppearance } from "../../lib/appearance-provider";
import { t } from "../../lib/copy";
export default function TabLayout() {
  const { C } = useUI(),
    { settings } = useAppearance(),
    insets = useSafeAreaInsets();
  const tabs = [
    ["index", "home", "home-outline"],
    ["study", "study", "layers-outline"],
    ["games", "games", "game-controller-outline"],
    ["speak", "speak", "chatbubbles-outline"],
    ["profile", "profile", "person-outline"],
  ] as const;
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: C.blue,
        tabBarInactiveTintColor: C.muted,
        tabBarStyle: {
          backgroundColor: C.surface,
          borderTopColor: C.border,
          height: 72 + insets.bottom,
          paddingTop: 8,
          paddingBottom: Math.max(8, insets.bottom),
        },
        tabBarLabelStyle: {
          fontSize: settings.largeText ? 12 : 11,
          fontWeight: "600",
        },
        tabBarItemStyle: { minHeight: 48 },
      }}
    >
      <Tabs.Screen name="review" options={{ href: null }} />
      <Tabs.Screen name="library" options={{ href: null }} />
      {tabs.map(([name, key, icon]) => (
        <Tabs.Screen
          key={name}
          name={name}
          options={{
            title: t(key),
            tabBarBadgeStyle: { backgroundColor: C.blue, color: C.onBlue },
            tabBarIcon: ({ color }) => (
              <Icon
                name={icon}
                color={typeof color === "string" ? color : C.muted}
                size={23}
              />
            ),
          }}
        />
      ))}
    </Tabs>
  );
}
