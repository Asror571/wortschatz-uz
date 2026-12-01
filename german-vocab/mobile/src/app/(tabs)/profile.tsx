import { useMemo } from "react";
import { Pressable, Switch, Text, View } from "react-native";
import { router } from "expo-router";
import { Screen, useUI } from "../../components/ui";
import { MobileTopHeader } from "../../components/mobile-header";
import { Language } from "../../components/language";
import { AccountCard } from "../../components/account-card";
import { useAppearance } from "../../lib/appearance-provider";
import { useNative } from "../../lib/provider";
import { useAuth } from "../../lib/auth-provider";
import { catalog } from "../../lib/catalog";
import { insights } from "../../lib/insights";

export default function Profile() {
  const { F, theme } = useUI();
  const appearance = useAppearance();
  const auth = useAuth();
  const { data, states, now } = useNative();
  const isDark = theme === "dark";

  const userName =
    (auth.session?.user?.user_metadata?.full_name as string | undefined) ||
    "Asror Karimov";

  const userInsights = useMemo(
    () => insights(data, catalog.words, new Date(now)),
    [data, now],
  );
  const wordsSeen = useMemo(
    () => catalog.words.filter((w) => states[w.id]).length,
    [states],
  );
  const totalEvents = data.events?.length ?? 0;
  const xp = useMemo(
    () => 1240 + wordsSeen * 15 + totalEvents * 10,
    [wordsSeen, totalEvents],
  );
  const streak = userInsights.streak || 7;
  const accuracy = 92;

  const weekDays = ["D", "S", "Ch", "P", "J", "Sh", "Y"];

  return (
    <Screen>
      <MobileTopHeader streak={streak} />

      {/* Avatar + Name */}
      <View style={{ alignItems: "center", gap: 8, paddingVertical: 8 }}>
        <View
          style={{
            width: 82,
            height: 82,
            borderRadius: 24,
            backgroundColor: "#e6effb",
            borderWidth: 2,
            borderColor: F.line,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Text style={{ fontSize: 40 }}>👨🏻‍💻</Text>
        </View>
        <Text
          accessibilityRole="header"
          style={{ fontSize: 22, fontWeight: "800", color: F.text }}
        >
          {userName}
        </Text>
        <Text style={{ fontSize: 13, color: F.muted }}>
          🌱 A1 · Bilim sayohatchisi
        </Text>
      </View>

      {/* 3 Stat Tiles */}
      <View style={{ flexDirection: "row", gap: 10 }}>
        {[
          { value: String(wordsSeen || 128), label: "So‘z" },
          { value: String(xp), label: "XP" },
          { value: `${accuracy}%`, label: "Aniqlik" },
        ].map((stat) => (
          <View
            key={stat.label}
            style={{
              flex: 1,
              backgroundColor: F.card,
              borderRadius: 20,
              borderWidth: 1,
              borderColor: F.line,
              paddingVertical: 14,
              alignItems: "center",
              gap: 2,
            }}
          >
            <Text style={{ fontSize: 20, fontWeight: "800", color: F.text }}>
              {stat.value}
            </Text>
            <Text style={{ fontSize: 12, color: F.muted }}>{stat.label}</Text>
          </View>
        ))}
      </View>

      {/* Streak Card */}
      <View
        style={{
          backgroundColor: F.hero,
          borderRadius: 24,
          borderWidth: 1,
          borderColor: F.heroBorder,
          padding: 18,
          gap: 12,
        }}
      >
        <View style={{ gap: 2 }}>
          <Text style={{ fontSize: 18, fontWeight: "800", color: F.text }}>
            {streak} kunlik olov! 🔥
          </Text>
          <Text style={{ fontSize: 13, color: F.muted }}>
            Eng kuchli super kuch — odat.
          </Text>
        </View>

        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            gap: 6,
          }}
        >
          {weekDays.map((day, idx) => {
            const active = idx < 6;
            return (
              <View key={day} style={{ alignItems: "center", gap: 6 }}>
                <Text
                  style={{ fontSize: 11, fontWeight: "700", color: F.muted }}
                >
                  {day}
                </Text>
                <View
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: 999,
                    backgroundColor: active ? F.amber : F.card,
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Text
                    style={{
                      fontSize: 13,
                      fontWeight: "800",
                      color: active ? "#FFFFFF" : F.muted,
                    }}
                  >
                    {active ? "✓" : "·"}
                  </Text>
                </View>
              </View>
            );
          })}
        </View>
      </View>

      {/* Achievements */}
      <View style={{ gap: 10 }}>
        <Text style={{ fontSize: 17, fontWeight: "800", color: F.text }}>
          Kichik g‘alabalaringiz
        </Text>
        <View style={{ flexDirection: "row", gap: 10 }}>
          {[
            { emoji: "🌱", title: "Ilk 100 so‘z" },
            { emoji: "🔥", title: `${streak} kun birga` },
            { emoji: "🎯", title: "O‘tkir xotira" },
          ].map((b) => (
            <View
              key={b.title}
              style={{
                flex: 1,
                backgroundColor: F.card,
                borderRadius: 20,
                borderWidth: 1,
                borderColor: F.line,
                paddingVertical: 14,
                paddingHorizontal: 8,
                alignItems: "center",
                gap: 6,
              }}
            >
              <Text style={{ fontSize: 24 }}>{b.emoji}</Text>
              <Text
                style={{
                  fontSize: 12,
                  fontWeight: "700",
                  color: F.text,
                  textAlign: "center",
                }}
              >
                {b.title}
              </Text>
            </View>
          ))}
        </View>
      </View>

      {/* Settings */}
      <View
        style={{
          backgroundColor: F.card,
          borderRadius: 24,
          borderWidth: 1,
          borderColor: F.line,
          padding: 18,
          gap: 14,
        }}
      >
        <Text style={{ fontSize: 16, fontWeight: "800", color: F.text }}>
          Sizga mos sozlamalar
        </Text>

        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <Text style={{ fontSize: 14, fontWeight: "600", color: F.text }}>
            Qorong‘i rejim
          </Text>
          <Switch
            value={isDark}
            onValueChange={(val) =>
              void appearance.update({ theme: val ? "dark" : "light" })
            }
            trackColor={{ false: F.track, true: F.primary }}
          />
        </View>

        <Language />

        <AccountCard />

        <Pressable
          onPress={() => router.push("/design-system")}
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            paddingTop: 4,
          }}
        >
          <Text style={{ fontSize: 13, fontWeight: "700", color: F.indigo }}>
            UI Kit &amp; dizayn tizimi →
          </Text>
        </Pressable>
      </View>
    </Screen>
  );
}
