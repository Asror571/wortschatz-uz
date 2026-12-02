import React from "react";
import { Pressable, Text, View } from "react-native";
import { Icon, useUI } from "./ui";
import { useAppearance } from "../lib/appearance-provider";

export function MobileTopHeader({ streak = 7 }: { streak?: number }) {
  const { F, theme } = useUI();
  const { update } = useAppearance();

  const toggleTheme = () => {
    void update({ theme: theme === "dark" ? "light" : "dark" });
  };

  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingBottom: 8,
      }}
    >
      {/* Brand Mark: w. wortschatz.uz */}
      <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
        <View
          style={{
            width: 34,
            height: 34,
            borderRadius: 11,
            backgroundColor: "#7868dc",
            alignItems: "center",
            justifyContent: "center",
            borderBottomWidth: 3,
            borderBottomColor: "#5145a3",
          }}
        >
          <Text
            style={{
              color: "#ffffff",
              fontSize: 21,
              fontWeight: "800",
              letterSpacing: -1,
            }}
          >
            w<Text style={{ color: "#ffca62" }}>.</Text>
          </Text>
        </View>
        <Text
          style={{
            fontSize: 18,
            fontWeight: "800",
            letterSpacing: -0.5,
            color: F.text,
          }}
        >
          wortschatz<Text style={{ color: "#7163df" }}>.uz</Text>
        </Text>
      </View>

      {/* Right: Streak pill + Dark mode toggle */}
      <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: 4,
            backgroundColor: F.amberSoft,
            paddingHorizontal: 12,
            paddingVertical: 6,
            borderRadius: 999,
          }}
        >
          <Text style={{ fontSize: 13 }}>🔥</Text>
          <Text
            style={{
              fontSize: 13,
              fontWeight: "700",
              color: F.amberText,
            }}
          >
            {streak}
          </Text>
        </View>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Qorong‘i rejim"
          onPress={toggleTheme}
          style={{
            width: 38,
            height: 38,
            borderRadius: 999,
            backgroundColor: F.card,
            borderWidth: 1,
            borderColor: F.line,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Icon
            name={theme === "dark" ? "sunny-outline" : "moon-outline"}
            color={F.muted}
            size={18}
          />
        </Pressable>
      </View>
    </View>
  );
}
