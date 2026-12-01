import { useMemo, useState } from "react";
import { FlatList, Pressable, Text, TextInput, View } from "react-native";
import { router } from "expo-router";
import { Icon, Screen, useUI } from "../../components/ui";
import { MobileTopHeader } from "../../components/mobile-header";
import { catalog } from "../../lib/catalog";
import { useNative } from "../../lib/provider";
import { insights } from "../../lib/insights";
import { visualFor } from "../../shared/learning/visuals";
import { playWordAudio } from "../../lib/word-audio";

type FilterKey = "Barchasi" | "Rasmli" | "Yangi" | "Qiyin";

export default function Library() {
  const { F } = useUI();
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<FilterKey>("Barchasi");
  const { states, data, now } = useNative();
  const streak = insights(data, catalog.words, new Date(now)).streak || 7;

  const words = useMemo(() => {
    const query = q.trim().toLocaleLowerCase();
    return catalog.words.filter((w) => {
      if (filter === "Rasmli" && !visualFor(w)) return false;
      if (filter === "Yangi" && states[w.id]) return false;
      if (filter === "Qiyin" && !(states[w.id]?.lapses > 0)) return false;
      if (!query) return true;
      return `${w.lemma} ${w.article ?? ""} ${w.translation_uz}`
        .toLocaleLowerCase()
        .includes(query);
    });
  }, [q, filter, states]);

  return (
    <Screen scroll={false}>
      <FlatList
        data={words}
        keyExtractor={(w) => w.id}
        keyboardShouldPersistTaps="handled"
        initialNumToRender={12}
        windowSize={5}
        contentContainerStyle={{ gap: 12, paddingBottom: 24 }}
        ListHeaderComponent={
          <View style={{ gap: 14, marginBottom: 6 }}>
            <MobileTopHeader streak={streak} />
            <View style={{ gap: 4 }}>
              <Text
                style={{
                  fontSize: 11,
                  fontWeight: "700",
                  letterSpacing: 1.2,
                  color: F.indigo,
                  textTransform: "uppercase",
                }}
              >
                SO‘ZLAR XAZINASI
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
                Izlang. Toping. Eslang.
              </Text>
              <Text style={{ fontSize: 13, color: F.muted }}>
                {catalog.words.length}+ so‘zli lug‘at · {words.length} ta ko‘rsatilmoqda
              </Text>
            </View>

            {/* Search Input */}
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 10,
                backgroundColor: F.card,
                borderRadius: 18,
                borderWidth: 1,
                borderColor: F.line,
                paddingHorizontal: 14,
                minHeight: 50,
              }}
            >
              <Icon name="search-outline" color={F.muted} size={18} />
              <TextInput
                placeholderTextColor={F.muted}
                accessibilityLabel="So‘z yoki tarjima qidirish"
                value={q}
                onChangeText={setQ}
                placeholder="So‘z yoki tarjima..."
                style={{
                  flex: 1,
                  fontSize: 15,
                  color: F.text,
                  paddingVertical: 10,
                }}
              />
              <Text style={{ fontSize: 11, fontWeight: "700", color: F.muted }}>
                DE⇄UZ
              </Text>
            </View>

            {/* Filter Pills */}
            <View style={{ flexDirection: "row", gap: 8, flexWrap: "wrap" }}>
              {(["Barchasi", "Rasmli", "Yangi", "Qiyin"] as const).map(
                (item) => {
                  const active = filter === item;
                  return (
                    <Pressable
                      key={item}
                      onPress={() => setFilter(item)}
                      style={{
                        paddingHorizontal: 14,
                        paddingVertical: 8,
                        borderRadius: 999,
                        backgroundColor: active ? F.indigoSoft : F.card,
                        borderWidth: 1,
                        borderColor: active ? F.indigoSoft : F.line,
                      }}
                    >
                      <Text
                        style={{
                          fontSize: 13,
                          fontWeight: "700",
                          color: active ? F.indigo : F.muted,
                        }}
                      >
                        {item}
                      </Text>
                    </Pressable>
                  );
                },
              )}
            </View>

            <Text
              style={{
                fontSize: 11,
                fontWeight: "700",
                letterSpacing: 0.8,
                color: F.muted,
              }}
            >
              {words.length} TA SO‘Z
            </Text>
          </View>
        }
        ListEmptyComponent={
          <View
            style={{
              backgroundColor: F.card,
              borderRadius: 24,
              borderWidth: 1,
              borderColor: F.line,
              padding: 24,
              alignItems: "center",
              gap: 8,
            }}
          >
            <Text style={{ fontSize: 16, fontWeight: "700", color: F.text }}>
              Bu so‘z topilmadi
            </Text>
            <Text style={{ fontSize: 13, color: F.muted, textAlign: "center" }}>
              Boshqa so‘z yoki uning tarjimasini sinab ko‘ring.
            </Text>
          </View>
        }
        renderItem={({ item }) => {
          const artStyle =
            item.article === "der"
              ? { bg: F.derBg, text: F.derText }
              : item.article === "die"
                ? { bg: F.dieBg, text: F.dieText }
                : item.article === "das"
                  ? { bg: F.dasBg, text: F.dasText }
                  : null;
          return (
            <Pressable
              onPress={() =>
                router.push({ pathname: "/word/[id]", params: { id: item.id } })
              }
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 12,
                backgroundColor: F.card,
                borderRadius: 20,
                borderWidth: 1,
                borderColor: F.line,
                padding: 14,
              }}
            >
              <View style={{ flex: 1, gap: 4 }}>
                <View
                  style={{ flexDirection: "row", alignItems: "center", gap: 8 }}
                >
                  {artStyle && item.article ? (
                    <View
                      style={{
                        backgroundColor: artStyle.bg,
                        paddingHorizontal: 8,
                        paddingVertical: 2,
                        borderRadius: 8,
                      }}
                    >
                      <Text
                        style={{
                          fontSize: 12,
                          fontWeight: "700",
                          color: artStyle.text,
                        }}
                      >
                        {item.article}
                      </Text>
                    </View>
                  ) : null}
                  <Text
                    style={{ fontSize: 16, fontWeight: "700", color: F.text }}
                  >
                    {item.lemma}
                  </Text>
                </View>
                <Text style={{ fontSize: 13, color: F.muted }}>
                  {item.translation_uz}
                </Text>
              </View>

              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Talaffuzni tinglash"
                onPress={() => void playWordAudio(item)}
                style={{
                  width: 38,
                  height: 38,
                  borderRadius: 999,
                  backgroundColor: F.soft,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Icon name="volume-high-outline" color={F.indigo} size={18} />
              </Pressable>
            </Pressable>
          );
        }}
      />
    </Screen>
  );
}
