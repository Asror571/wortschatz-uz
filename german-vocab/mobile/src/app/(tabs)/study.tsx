import { Pressable, Text, View } from "react-native";
import { router } from "expo-router";
import { Icon, Screen, useUI } from "../../components/ui";
import { MobileTopHeader } from "../../components/mobile-header";
import { catalog } from "../../lib/catalog";
import { useNative } from "../../lib/provider";
import { insights } from "../../lib/insights";

export default function Study() {
  const { F } = useUI();
  const { data, states, now, start } = useNative();
  const streak = insights(data, catalog.words, new Date(now)).streak || 7;

  const lessons = catalog.categories
    .filter((c) => c.type === "lesson")
    .slice(0, 6);

  async function openLesson(categoryId: string) {
    const words = catalog.words.filter((w) =>
      catalog.links.some((l) => l.category_id === categoryId && l.word_id === w.id),
    );
    await start(words.length ? words : catalog.words.slice(0, 10), "Dars");
    router.push("/session");
  }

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
          SIZNING BILIM YO‘LINGIZ
        </Text>
        <Text
          accessibilityRole="header"
          style={{
            fontSize: 28,
            fontWeight: "800",
            letterSpacing: -0.6,
            color: F.text,
          }}
        >
          Har qadam — bir g‘alaba.
        </Text>
        <Text style={{ fontSize: 14, color: F.muted }}>
          A1.1 · Mustahkam poydevordan boshlaymiz.
        </Text>
      </View>

      {/* Quick Filter Pills: Mavzular / Artikllar */}
      <View style={{ flexDirection: "row", gap: 10 }}>
        <Pressable
          onPress={() =>
            router.push({
              pathname: "/collections/[kind]",
              params: { kind: "categories" },
            })
          }
          style={{
            flex: 1,
            minHeight: 46,
            borderRadius: 16,
            backgroundColor: F.card,
            borderWidth: 1,
            borderColor: F.line,
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
            gap: 8,
          }}
        >
          <Text>📂</Text>
          <Text style={{ fontSize: 14, fontWeight: "700", color: F.text }}>
            Mavzular
          </Text>
        </Pressable>

        <Pressable
          onPress={() => router.push("/articles")}
          style={{
            flex: 1,
            minHeight: 46,
            borderRadius: 16,
            backgroundColor: F.card,
            borderWidth: 1,
            borderColor: F.line,
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
            gap: 8,
          }}
        >
          <Text>🎯</Text>
          <Text style={{ fontSize: 14, fontWeight: "700", color: F.text }}>
            Artikllar
          </Text>
        </Pressable>
      </View>

      {/* Section Progress Card */}
      <View
        style={{
          backgroundColor: F.indigoSoft,
          borderRadius: 20,
          padding: 16,
          gap: 10,
        }}
      >
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <Text style={{ fontSize: 14, fontWeight: "700", color: F.text }}>
            1-bo‘lim · Ilk suhbatlar
          </Text>
          <Text style={{ fontSize: 14, fontWeight: "800", color: F.indigo }}>
            3 / 12
          </Text>
        </View>
        <View
          style={{
            height: 8,
            borderRadius: 999,
            backgroundColor: F.card,
            overflow: "hidden",
          }}
        >
          <View
            style={{
              width: "25%",
              height: "100%",
              borderRadius: 999,
              backgroundColor: F.indigo,
            }}
          />
        </View>
      </View>

      {/* Lesson Roadmap Cards */}
      <View style={{ gap: 12 }}>
        {(lessons.length
          ? lessons.map((l, idx) => ({
              id: l.id,
              num: idx + 1,
              title: l.title_uz,
              done: idx < 3,
              current: idx === 3,
              progress:
                catalog.words.filter(
                  (w) =>
                    catalog.links.some(
                      (lk) => lk.category_id === l.id && lk.word_id === w.id,
                    ) && states[w.id]?.mastered,
                ).length || (idx < 3 ? 100 : idx === 3 ? 45 : 0),
            }))
          : [
              { id: "1", num: 1, title: "Hallo, Deutschland!", done: true, current: false, progress: 100 },
              { id: "2", num: 2, title: "Men va mening dunyom", done: true, current: false, progress: 100 },
              { id: "3", num: 3, title: "Sonlar va vaqt", done: true, current: false, progress: 100 },
              { id: "4", num: 4, title: "Meine Familie", done: false, current: true, progress: 45 },
            ]
        ).map((item) => (
          <Pressable
            key={item.id}
            onPress={() => void openLesson(item.id)}
            style={{
              backgroundColor: item.current ? F.hero : F.card,
              borderRadius: 22,
              borderWidth: item.current ? 1.5 : 1,
              borderColor: item.current ? F.indigo : F.line,
              padding: 16,
              flexDirection: "row",
              alignItems: "center",
              gap: 14,
            }}
          >
            <View
              style={{
                width: 44,
                height: 44,
                borderRadius: 999,
                backgroundColor: item.done
                  ? F.dasBg
                  : item.current
                    ? F.primary
                    : F.soft,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              {item.done ? (
                <Icon name="checkmark" color={F.dasText} size={20} />
              ) : item.current ? (
                <Icon name="play" color="#FFFFFF" size={18} />
              ) : (
                <Icon name="lock-closed-outline" color={F.muted} size={18} />
              )}
            </View>

            <View style={{ flex: 1, gap: 4 }}>
              <Text
                style={{
                  fontSize: 11,
                  fontWeight: "700",
                  color: item.current ? F.indigo : F.muted,
                }}
              >
                {item.num}-DARS{item.current ? " · DAVOM ETING" : ""}
              </Text>
              <Text style={{ fontSize: 16, fontWeight: "700", color: F.text }}>
                {item.title}
              </Text>
              {item.current ? (
                <View
                  style={{
                    marginTop: 4,
                    height: 6,
                    borderRadius: 999,
                    backgroundColor: F.track,
                    overflow: "hidden",
                  }}
                >
                  <View
                    style={{
                      width: "45%",
                      height: "100%",
                      borderRadius: 999,
                      backgroundColor: F.indigo,
                    }}
                  />
                </View>
              ) : null}
            </View>

            {item.done ? (
              <Text style={{ fontSize: 18 }}>⭐</Text>
            ) : (
              <Icon name="chevron-forward" color={F.muted} size={18} />
            )}
          </Pressable>
        ))}
      </View>
    </Screen>
  );
}
