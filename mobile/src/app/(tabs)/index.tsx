import { Pressable, Text, View } from "react-native";
import { router } from "expo-router";
import { Icon, ProgressRing, Screen, useUI } from "../../components/ui";
import { MobileTopHeader } from "../../components/mobile-header";
import { BilimdonMascot } from "../../components/bilimdon-mascot";
import { useNative } from "../../lib/provider";
import { useAuth } from "../../lib/auth-provider";
import { catalog } from "../../lib/catalog";
import { t } from "../../lib/copy";
import { insights } from "../../lib/insights";
import { todayNewData } from "../../lib/core";
import { playWordAudio } from "../../lib/word-audio";

export default function Home() {
  const { F } = useUI();
  const auth = useAuth();
  const { data, states, start, busy, now } = useNative();

  const streak = insights(data, catalog.words, new Date(now)).streak || 7;
  const done = todayNewData(data, new Date(now));
  const goal = data.goal || 20;
  const remaining = Math.max(0, goal - done);
  const active = data.draft && data.draft.stage !== "done";
  const due = catalog.words.filter(
    (w) => states[w.id] && Date.parse(states[w.id].due_at) <= now,
  ).length;

  const fullName =
    (auth.session?.user?.user_metadata?.full_name as string | undefined) ||
    "Asror";
  const firstName = fullName.split(" ")[0];

  const wordOfDay =
    catalog.words.find((w) => w.lemma.toLowerCase() === "möglichkeit") ??
    catalog.words.find((w) => w.article === "die") ??
    catalog.words[0];

  async function begin() {
    if (!active && !data.profile) {
      router.push("/onboarding");
      return;
    }
    if (!active) await start(catalog.words, t("session"));
    router.push("/session");
  }

  return (
    <Screen>
      <MobileTopHeader streak={streak} />

      {/* Greeting Row */}
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 12,
        }}
      >
        <View style={{ flex: 1 }}>
          <Text
            style={{
              fontSize: 11,
              fontWeight: "700",
              letterSpacing: 1.2,
              color: F.muted,
              textTransform: "uppercase",
            }}
          >
            GUTEN TAG, DO‘STIM!
          </Text>
          <Text
            accessibilityRole="header"
            style={{
              marginTop: 4,
              fontSize: 28,
              fontWeight: "800",
              letterSpacing: -0.6,
              color: F.text,
            }}
          >
            Salom, {firstName} 👋
          </Text>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Profilni ochish"
          onPress={() => router.push("/profile")}
          style={{
            width: 46,
            height: 46,
            borderRadius: 999,
            backgroundColor: "#e6effb",
            borderWidth: 2,
            borderColor: F.card,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Text style={{ fontSize: 22 }}>👨🏻‍💻</Text>
        </Pressable>
      </View>

      {/* 1-Tap Lummeo Search Bar (Wisdom-grade German Search) */}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Nemischa yoki o‘zbekcha so‘z qidirish"
        onPress={() => router.push("/wisdom-search")}
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: 10,
          backgroundColor: F.card,
          borderRadius: 18,
          borderWidth: 2,
          borderColor: "#4338CA",
          paddingHorizontal: 14,
          paddingVertical: 12,
        }}
      >
        <Icon name="search-outline" color="#4338CA" size={20} />
        <Text
          style={{ flex: 1, fontSize: 14, fontWeight: "700", color: F.muted }}
        >
          So‘z qidiring (Buch, lernen, qaror)...
        </Text>
        <View
          style={{
            backgroundColor: "#F3F2FF",
            paddingHorizontal: 10,
            paddingVertical: 5,
            borderRadius: 10,
          }}
        >
          <Text style={{ fontSize: 11, fontWeight: "800", color: "#4338CA" }}>
            DE↔UZ
          </Text>
        </View>
      </Pressable>

      {/* Quick Links: AI Tarjimon & Mening so'zlarim */}
      <View style={{ flexDirection: "row", gap: 10 }}>
        <Pressable
          onPress={() => router.push("/ai-translate")}
          style={{
            flex: 1,
            minHeight: 48,
            borderRadius: 16,
            backgroundColor: "#F3F2FF",
            borderWidth: 1,
            borderColor: "#C7C3F6",
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
            gap: 6,
            paddingHorizontal: 12,
          }}
        >
          <Text style={{ fontSize: 14 }}>✨</Text>
          <Text style={{ fontSize: 13, fontWeight: "800", color: "#4338CA" }}>
            AI Tarjimon
          </Text>
        </Pressable>
        <Pressable
          onPress={() => router.push("/my-words")}
          style={{
            flex: 1,
            minHeight: 48,
            borderRadius: 16,
            backgroundColor: F.card,
            borderWidth: 1,
            borderColor: F.line,
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
            gap: 6,
            paddingHorizontal: 12,
          }}
        >
          <Text style={{ fontSize: 14 }}>📚</Text>
          <Text style={{ fontSize: 13, fontWeight: "800", color: F.text }}>
            Mening so‘zlarim
          </Text>
        </Pressable>
      </View>

      {/* Daily Goal Card */}
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: 14,
          backgroundColor: F.card,
          borderRadius: 24,
          borderWidth: 1,
          borderColor: F.line,
          padding: 16,
        }}
      >
        <ProgressRing value={done} total={goal} label="Kunlik maqsad" />
        <View style={{ flex: 1 }}>
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <Text style={{ fontSize: 15, fontWeight: "700", color: F.text }}>
              Kunlik maqsad
            </Text>
            <Text style={{ fontSize: 14, fontWeight: "800", color: F.text }}>
              {done}{" "}
              <Text style={{ fontWeight: "500", color: F.muted }}>
                / {goal}
              </Text>
            </Text>
          </View>
          <Text style={{ marginTop: 2, fontSize: 13, color: F.muted }}>
            {remaining > 0
              ? `Yana ${remaining} ta so‘z. Siz uddalaysiz!`
              : "Bugungi maqsad bajarildi! 🎉"}
          </Text>
        </View>
      </View>

      {/* Hero Card with Bilimdon Mascot */}
      <View
        style={{
          backgroundColor: F.hero,
          borderRadius: 24,
          borderWidth: 1,
          borderColor: F.heroBorder,
          padding: 20,
          gap: 16,
        }}
      >
        <View
          style={{
            alignSelf: "flex-start",
            backgroundColor: F.card,
            borderRadius: 999,
            paddingHorizontal: 12,
            paddingVertical: 5,
            borderWidth: 1,
            borderColor: F.heroBorder,
          }}
        >
          <Text
            style={{
              fontSize: 10,
              fontWeight: "800",
              letterSpacing: 0.8,
              color: F.indigo,
            }}
          >
            ✦ SIZNING KEYINGI QADAMINGIZ
          </Text>
        </View>

        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 8,
          }}
        >
          <View style={{ flex: 1, gap: 6 }}>
            <Text
              style={{
                fontSize: 26,
                lineHeight: 31,
                fontWeight: "800",
                letterSpacing: -0.6,
                color: F.text,
              }}
            >
              Kichik dars.{"\n"}Katta imkoniyat.
            </Text>
            <Text style={{ fontSize: 13, color: F.muted }}>
              A1.1 · Meine Familie
            </Text>
          </View>
          <BilimdonMascot width={118} height={106} />
        </View>

        {/* Soft 3D Amber CTA */}
        <Pressable
          accessibilityRole="button"
          disabled={busy}
          onPress={() => void begin().catch(() => {})}
          style={({ pressed }) => ({
            minHeight: 52,
            borderRadius: 16,
            backgroundColor: F.amber,
            borderBottomWidth: pressed ? 0 : 4,
            borderBottomColor: F.amberEdge,
            transform: [{ translateY: pressed ? 3 : 0 }],
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
            gap: 10,
            paddingHorizontal: 20,
          })}
        >
          <Text
            style={{
              fontSize: 15,
              fontWeight: "800",
              color: F.amberTextOnFill,
            }}
          >
            ▶ {active ? "Davom etish" : "Davom etish"}
          </Text>
          <Text
            style={{
              fontSize: 12,
              fontWeight: "600",
              color: F.amberTextOnFill,
              opacity: 0.85,
            }}
          >
            5 daqiqa →
          </Text>
        </Pressable>
      </View>

      {/* "Bugun nimani o‘rganamiz?" Section */}
      <View style={{ gap: 12 }}>
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <Text style={{ fontSize: 18, fontWeight: "800", color: F.text }}>
            Bugun nimani o‘rganamiz?
          </Text>
          <Pressable onPress={() => router.push("/study")}>
            <Text style={{ fontSize: 13, fontWeight: "700", color: F.indigo }}>
              Barchasi
            </Text>
          </Pressable>
        </View>

        <View style={{ flexDirection: "row", gap: 12 }}>
          <Pressable
            onPress={() =>
              router.push({
                pathname: "/collections/[kind]",
                params: { kind: "categories" },
              })
            }
            style={{
              flex: 1,
              backgroundColor: F.card,
              borderRadius: 24,
              borderWidth: 1,
              borderColor: F.line,
              padding: 16,
              gap: 10,
            }}
          >
            <View
              style={{
                width: 44,
                height: 44,
                borderRadius: 14,
                backgroundColor: F.amberSoft,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Text style={{ fontSize: 22 }}>📂</Text>
            </View>
            <Text style={{ fontSize: 15, fontWeight: "700", color: F.text }}>
              Kategoriyalar
            </Text>
            <Text style={{ fontSize: 12, color: F.muted }}>45 ta mavzu</Text>
          </Pressable>

          <Pressable
            onPress={() =>
              router.push({
                pathname: "/collections/[kind]",
                params: { kind: "lessons" },
              })
            }
            style={{
              flex: 1,
              backgroundColor: F.card,
              borderRadius: 24,
              borderWidth: 1,
              borderColor: F.line,
              padding: 16,
              gap: 10,
            }}
          >
            <View
              style={{
                width: 44,
                height: 44,
                borderRadius: 14,
                backgroundColor: F.indigoSoft,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Text style={{ fontSize: 22 }}>📖</Text>
            </View>
            <Text style={{ fontSize: 15, fontWeight: "700", color: F.text }}>
              Darslar A1.1
            </Text>
            <Text style={{ fontSize: 12, color: F.muted }}>
              12 ta kichik qadam
            </Text>
          </Pressable>
        </View>
      </View>

      {/* Articles Card */}
      <Pressable
        onPress={() => router.push("/articles")}
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          backgroundColor: F.card,
          borderRadius: 24,
          borderWidth: 1,
          borderColor: F.line,
          padding: 16,
          gap: 12,
        }}
      >
        <View style={{ flex: 1, gap: 6 }}>
          <View style={{ flexDirection: "row", gap: 6 }}>
            <View
              style={{
                backgroundColor: F.derBg,
                paddingHorizontal: 8,
                paddingVertical: 2,
                borderRadius: 8,
              }}
            >
              <Text
                style={{ fontSize: 11, fontWeight: "700", color: F.derText }}
              >
                der
              </Text>
            </View>
            <View
              style={{
                backgroundColor: F.dieBg,
                paddingHorizontal: 8,
                paddingVertical: 2,
                borderRadius: 8,
              }}
            >
              <Text
                style={{ fontSize: 11, fontWeight: "700", color: F.dieText }}
              >
                die
              </Text>
            </View>
            <View
              style={{
                backgroundColor: F.dasBg,
                paddingHorizontal: 8,
                paddingVertical: 2,
                borderRadius: 8,
              }}
            >
              <Text
                style={{ fontSize: 11, fontWeight: "700", color: F.dasText }}
              >
                das
              </Text>
            </View>
          </View>
          <Text style={{ fontSize: 15, fontWeight: "700", color: F.text }}>
            Artikllar, ranglar bilan.
          </Text>
          <Text style={{ fontSize: 12, color: F.muted }}>
            der, die, das — endi oson!
          </Text>
        </View>
        <Text style={{ fontSize: 13, fontWeight: "700", color: F.indigo }}>
          Boshlash →
        </Text>
      </Pressable>

      {/* Tezkor takrorlash */}
      <Pressable
        onPress={() => router.push("/review")}
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          backgroundColor: F.card,
          borderRadius: 24,
          borderWidth: 1,
          borderColor: F.line,
          padding: 16,
        }}
      >
        <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
          <View
            style={{
              width: 44,
              height: 44,
              borderRadius: 14,
              backgroundColor: F.amberSoft,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Text style={{ fontSize: 20 }}>🧠</Text>
          </View>
          <View>
            <Text style={{ fontSize: 15, fontWeight: "700", color: F.text }}>
              Tezkor takrorlash
            </Text>
            <Text style={{ fontSize: 12, color: F.muted }}>
              {due > 0 ? `${due} ta so‘z kutmoqda` : "18 ta so‘z"}
            </Text>
          </View>
        </View>
        <Icon name="chevron-forward" color={F.muted} size={20} />
      </Pressable>

      {/* Kun so'zi with Audio */}
      {wordOfDay ? (
        <View
          style={{
            backgroundColor: F.hero,
            borderRadius: 24,
            borderWidth: 1,
            borderColor: F.heroBorder,
            padding: 18,
            gap: 8,
          }}
        >
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <Text
              style={{
                fontSize: 11,
                fontWeight: "800",
                letterSpacing: 0.8,
                color: F.indigo,
              }}
            >
              ✦ KUN SO‘ZI
            </Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Kun so‘zini tinglash"
              onPress={() => void playWordAudio(wordOfDay)}
              style={{
                width: 38,
                height: 38,
                borderRadius: 999,
                backgroundColor: F.card,
                borderWidth: 1,
                borderColor: F.heroBorder,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Icon name="volume-high-outline" color={F.indigo} size={18} />
            </Pressable>
          </View>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
            {wordOfDay.article ? (
              <View
                style={{
                  backgroundColor: F.dieBg,
                  paddingHorizontal: 9,
                  paddingVertical: 3,
                  borderRadius: 8,
                }}
              >
                <Text
                  style={{ fontSize: 12, fontWeight: "700", color: F.dieText }}
                >
                  {wordOfDay.article}
                </Text>
              </View>
            ) : null}
            <Text style={{ fontSize: 22, fontWeight: "800", color: F.text }}>
              {wordOfDay.lemma}
            </Text>
          </View>
          <Text style={{ fontSize: 14, fontWeight: "500", color: F.muted }}>
            {wordOfDay.translation_uz}
          </Text>
        </View>
      ) : null}
    </Screen>
  );
}
