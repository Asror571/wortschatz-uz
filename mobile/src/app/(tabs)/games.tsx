import { Pressable, Text, View } from "react-native";
import { router } from "expo-router";
import { Icon, Screen, useUI } from "../../components/ui";
import { MobileTopHeader } from "../../components/mobile-header";
import { useNative } from "../../lib/provider";
import { catalog } from "../../lib/catalog";
import { insights } from "../../lib/insights";

export default function Games() {
  const { F } = useUI();
  const { data, now } = useNative();
  const streak = insights(data, catalog.words, new Date(now)).streak || 7;

  const gameCards = [
    {
      key: "quiz",
      emoji: "🖼️",
      tint: F.amberSoft,
      title: "Rasmni taning",
      subtitle: "Rasm ortidagi so‘zni toping",
    },
    {
      key: "matching",
      emoji: "🧩",
      tint: F.indigoSoft,
      title: "Xotira juftliklari",
      subtitle: "Bir-birini izlayotgan so‘zlar",
    },
    {
      key: "typing",
      emoji: "⌨️",
      tint: F.soft,
      title: "Yozib topish",
      subtitle: "Bilganingizni yozib ko‘ring",
    },
    {
      key: "mistakes",
      emoji: "🛠️",
      tint: F.soft,
      title: "Xatolar ustaxonasi",
      subtitle: "Kecha xato, bugun yangi imkoniyat",
    },
  ] as const;

  return (
    <Screen>
      <MobileTopHeader streak={streak} />

      <View style={{ gap: 6 }}>
        <Text
          style={{
            fontSize: 11,
            fontWeight: "700",
            letterSpacing: 1.2,
            color: F.indigo,
            textTransform: "uppercase",
          }}
        >
          O‘YINLAR LABORATORIYASI
        </Text>
        <Text
          accessibilityRole="header"
          style={{
            fontSize: 28,
            lineHeight: 34,
            fontWeight: "800",
            letterSpacing: -0.6,
            color: F.text,
          }}
        >
          Bilim jiddiy. O‘rganish qiziqarli.
        </Text>
        <Text style={{ fontSize: 14, color: F.muted }}>
          5 daqiqa o‘ynang. Ko‘proq eslab qoling.
        </Text>
      </View>

      {/* Kun tavsiyasi: Artikl ustasi */}
      <Pressable
        onPress={() => router.push("/articles")}
        style={{
          backgroundColor: F.hero,
          borderRadius: 24,
          borderWidth: 1,
          borderColor: F.heroBorder,
          padding: 18,
          flexDirection: "row",
          alignItems: "center",
          gap: 14,
        }}
      >
        <View
          style={{
            width: 52,
            height: 52,
            borderRadius: 16,
            backgroundColor: F.card,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Text style={{ fontSize: 26 }}>🎯</Text>
        </View>
        <View style={{ flex: 1, gap: 2 }}>
          <Text
            style={{
              fontSize: 11,
              fontWeight: "800",
              letterSpacing: 0.8,
              color: F.indigo,
            }}
          >
            KUN TAVSIYASI
          </Text>
          <Text style={{ fontSize: 17, fontWeight: "800", color: F.text }}>
            Artikl ustasi
          </Text>
          <Text style={{ fontSize: 13, color: F.muted }}>
            der, die yoki das?
          </Text>
        </View>
        <Icon name="arrow-forward" color={F.text} size={20} />
      </Pressable>

      {/* Game Cards */}
      <View style={{ gap: 12 }}>
        {gameCards.map((item) => (
          <Pressable
            key={item.key}
            onPress={() =>
              item.key === "mistakes"
                ? router.push({
                    pathname: "/collection/[id]",
                    params: { id: "mistakes" },
                  })
                : router.push({
                    pathname: "/game/[mode]",
                    params: { mode: item.key },
                  })
            }
            style={{
              backgroundColor: F.card,
              borderRadius: 22,
              borderWidth: 1,
              borderColor: F.line,
              padding: 16,
              flexDirection: "row",
              alignItems: "center",
              gap: 14,
            }}
          >
            <View
              style={{
                width: 48,
                height: 48,
                borderRadius: 16,
                backgroundColor: item.tint,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Text style={{ fontSize: 24 }}>{item.emoji}</Text>
            </View>
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={{ fontSize: 16, fontWeight: "700", color: F.text }}>
                {item.title}
              </Text>
              <Text style={{ fontSize: 13, color: F.muted }}>
                {item.subtitle}
              </Text>
            </View>
            <Icon name="chevron-forward" color={F.muted} size={18} />
          </Pressable>
        ))}
      </View>
    </Screen>
  );
}
