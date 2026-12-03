import { Linking, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";

const WEB_BASE =
  process.env.EXPO_PUBLIC_API_URL ?? "https://wortschatz-uz.vercel.app";

const LEVELS = ["A1", "A2", "B1", "B2"] as const;

export default function MobileCefrTestsScreen() {
  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.container}>
      <View style={styles.hero}>
        <Text style={styles.badge}>🧭 DARAJAMNI ANIQLASH</Text>
        <Text style={styles.title}>Moslashuvchan Placement Test</Text>
        <Text style={styles.subtitle}>
          Lesen + Hören · 10–15 daqiqa. Natijaga qarab A0–B2 yo‘lini tavsiya qiladi.
        </Text>
        <TouchableOpacity
          style={styles.cta}
          onPress={() => void Linking.openURL(`${WEB_BASE}/tests/placement`)}
        >
          <Text style={styles.ctaText}>Placement testni boshlash →</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.sectionTitle}>4 ko‘nikmali daraja testlari</Text>
      {LEVELS.map((lvl) => (
        <View key={lvl} style={styles.card}>
          <Text style={styles.cardTitle}>{lvl} · Lesen · Hören · Schreiben · Sprechen</Text>
          <View style={styles.row}>
            <TouchableOpacity
              style={styles.pill}
              onPress={() =>
                void Linking.openURL(`${WEB_BASE}/tests/cefr/${lvl.toLowerCase()}-set-1`)
              }
            >
              <Text style={styles.pillText}>1-to‘plam</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.pill}
              onPress={() =>
                void Linking.openURL(`${WEB_BASE}/tests/cefr/${lvl.toLowerCase()}-set-2`)
              }
            >
              <Text style={styles.pillText}>2-to‘plam</Text>
            </TouchableOpacity>
          </View>
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#F8F7FC" },
  container: { padding: 16, gap: 12, paddingBottom: 32 },
  hero: {
    backgroundColor: "#F3F2FF",
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: "#C7C3F6",
  },
  badge: { fontSize: 12, fontWeight: "800", color: "#4338CA" },
  title: { fontSize: 22, fontWeight: "900", color: "#17153B", marginTop: 4 },
  subtitle: { fontSize: 14, color: "#4B486B", marginTop: 6 },
  cta: {
    marginTop: 16,
    minHeight: 52,
    borderRadius: 14,
    backgroundColor: "#4338CA",
    alignItems: "center",
    justifyContent: "center",
  },
  ctaText: { color: "#FFFFFF", fontSize: 15, fontWeight: "800" },
  sectionTitle: { fontSize: 18, fontWeight: "900", color: "#17153B", marginTop: 8 },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: "#E5E3F3",
    gap: 12,
  },
  cardTitle: { fontSize: 15, fontWeight: "800", color: "#17153B" },
  row: { flexDirection: "row", gap: 10 },
  pill: {
    flex: 1,
    minHeight: 46,
    borderRadius: 12,
    backgroundColor: "#F3F2FF",
    alignItems: "center",
    justifyContent: "center",
  },
  pillText: { color: "#4338CA", fontWeight: "800", fontSize: 14 },
});
