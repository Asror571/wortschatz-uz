import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { Linking } from "react-native";

const WEB_BASE =
  process.env.EXPO_PUBLIC_API_URL ?? "https://wortschatz-uz.vercel.app";

const A0_MOBILE_UNITS = [
  { num: 1, emoji: "🔤", title: "Alifbo va to‘g‘ri talaffuz", slug: "unit-1-aussprache" },
  { num: 2, emoji: "🌱", title: "Birinchi 50 ta so‘z", slug: "unit-2-erste-woerter" },
  { num: 3, emoji: "👋", title: "Salomlashish va tanishuv", slug: "unit-3-begruessung" },
  { num: 4, emoji: "🕒", title: "Sonlar 0–100, soat va kunlar", slug: "unit-4-zahlen-zeit" },
  { num: 5, emoji: "🎨", title: "der/die/das, sein va haben", slug: "unit-5-artikel-verben" },
  { num: 6, emoji: "🧩", title: "Sodda gaplar va savollar", slug: "unit-6-saetze" },
  { num: 7, emoji: "☕", title: "Kundalik mini-dialoglar", slug: "unit-7-alltag-dialoge" },
  { num: 8, emoji: "🏆", title: "A0 Yakuniy tekshiruv (12 savol)", slug: "final-check" },
];

export default function MobileA0PathScreen() {
  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.container}>
      <View style={styles.hero}>
        <Text style={styles.badge}>A0 → A1 YO‘L</Text>
        <Text style={styles.title}>0 dan boshlash</Text>
        <Text style={styles.subtitle}>
          Har bir dars 3–7 daqiqa. Barcha so‘zlarda audio va o‘zbekcha tarjima bor.
        </Text>
        <TouchableOpacity
          style={styles.cta}
          onPress={() => void Linking.openURL(`${WEB_BASE}/a0`)}
        >
          <Text style={styles.ctaText}>Davom etish →</Text>
        </TouchableOpacity>
      </View>

      {A0_MOBILE_UNITS.map((u) => (
        <TouchableOpacity
          key={u.slug}
          style={styles.card}
          onPress={() =>
            void Linking.openURL(
              u.slug === "final-check"
                ? `${WEB_BASE}/a0/final-check`
                : `${WEB_BASE}/a0`,
            )
          }
        >
          <Text style={styles.emoji}>{u.emoji}</Text>
          <View style={styles.cardBody}>
            <Text style={styles.unitLabel}>{u.num}-bo‘lim</Text>
            <Text style={styles.unitTitle}>{u.title}</Text>
          </View>
        </TouchableOpacity>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#F8F7FC" },
  container: { padding: 16, gap: 12, paddingBottom: 32 },
  hero: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: "#E5E3F3",
  },
  badge: { fontSize: 12, fontWeight: "800", color: "#4338CA" },
  title: { fontSize: 24, fontWeight: "900", color: "#17153B", marginTop: 4 },
  subtitle: { fontSize: 14, color: "#58557A", marginTop: 6 },
  cta: {
    marginTop: 16,
    minHeight: 52,
    borderRadius: 14,
    backgroundColor: "#4338CA",
    alignItems: "center",
    justifyContent: "center",
  },
  ctaText: { color: "#FFFFFF", fontSize: 15, fontWeight: "800" },
  card: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 16,
    minHeight: 68,
    borderWidth: 1,
    borderColor: "#E5E3F3",
  },
  emoji: { fontSize: 26 },
  cardBody: { flex: 1 },
  unitLabel: { fontSize: 12, fontWeight: "700", color: "#4338CA" },
  unitTitle: { fontSize: 16, fontWeight: "800", color: "#17153B", marginTop: 2 },
});
