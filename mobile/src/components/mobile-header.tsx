import React from "react";
import { Pressable, Text, View } from "react-native";
import Svg, { Circle, G, Path, Rect } from "react-native-svg";
import { Icon, useUI } from "./ui";
import { useAppearance } from "../lib/appearance-provider";

export function LummeoMark({ size = 38 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 120 120" fill="none">
      <Rect width="120" height="120" rx="28" fill="#F3F2FF" />
      <G transform="translate(10 6) scale(0.84)">
        <Path
          transform="translate(0 7)"
          d="M40 8H80A34 34 0 0 1 114 42V64A34 34 0 0 1 80 98H56L28 114L40 98A34 34 0 0 1 6 64V42A34 34 0 0 1 40 8Z"
          fill="#2A2490"
        />
        <Path
          d="M40 8H80A34 34 0 0 1 114 42V64A34 34 0 0 1 80 98H56L28 114L40 98A34 34 0 0 1 6 64V42A34 34 0 0 1 40 8Z"
          fill="#4338CA"
        />
        <Path
          d="M13 42A27 27 0 0 1 40 15"
          stroke="#7C76F0"
          strokeWidth={5}
          strokeLinecap="round"
        />
        <Path
          transform="translate(0 -3)"
          d="M34 76V56A13 13 0 0 1 60 56V76M60 56A13 13 0 0 1 86 56V76"
          stroke="#2A2490"
          strokeOpacity={0.45}
          strokeWidth={11}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <Path
          transform="translate(0 -6)"
          d="M34 76V56A13 13 0 0 1 60 56V76M60 56A13 13 0 0 1 86 56V76"
          stroke="#FFFFFF"
          strokeWidth={11}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <Circle cx={73} cy={20} r={6} fill="#F59E0B" />
        <Circle cx={71} cy={18} r={1.8} fill="#FFE29A" />
      </G>
    </Svg>
  );
}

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
        paddingBottom: 10,
      }}
    >
      {/* Lummeo Official Brand Logo */}
      <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
        <LummeoMark size={38} />
        <Text
          style={{
            fontSize: 22,
            fontWeight: "900",
            letterSpacing: -0.7,
            color: theme === "dark" ? "#FFFFFF" : "#17153B",
          }}
        >
          lummeo
        </Text>
      </View>

      {/* Right: Streak pill + Dark mode toggle */}
      <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: 5,
            backgroundColor: F.amberSoft,
            paddingHorizontal: 12,
            paddingVertical: 8,
            borderRadius: 999,
          }}
        >
          <Text style={{ fontSize: 13 }}>🔥</Text>
          <Text
            style={{
              fontSize: 13,
              fontWeight: "800",
              color: F.amberText,
            }}
          >
            {streak} kun
          </Text>
        </View>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Qorong‘i rejim"
          onPress={toggleTheme}
          style={{
            width: 44,
            height: 44,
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
            size={20}
          />
        </Pressable>
      </View>
    </View>
  );
}
