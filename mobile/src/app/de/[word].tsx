import { useLocalSearchParams } from "expo-router";
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import * as Speech from "expo-speech";
import { ARTICLE_TOKENS, getSeoWordEntry } from "../../../../packages/core";

export default function MobileDeepLinkWordScreen() {
  const { word } = useLocalSearchParams<{ word: string }>();
  const entry = word ? getSeoWordEntry(word) : undefined;

  if (!entry) {
    return (
      <View style={styles.center}>
        <Text style={styles.title}>So‘z topilmadi</Text>
      </View>
    );
  }

  const artStyle = entry.article ? ARTICLE_TOKENS[entry.article] : null;
  const full = entry.article ? `${entry.article} ${entry.lemma}` : entry.lemma;

  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.container}>
      <View style={styles.card}>
        <View style={styles.row}>
          {artStyle && entry.article && (
            <View style={[styles.artBadge, { backgroundColor: artStyle.bg }]}>
              <Text style={[styles.artText, { color: artStyle.text }]}>
                {entry.article}
              </Text>
            </View>
          )}
          <Text style={styles.title}>{entry.lemma}</Text>
        </View>
        <Text style={styles.uzbek}>{entry.uzbek}</Text>
        <TouchableOpacity
          onPress={() => Speech.speak(full, { language: "de-DE" })}
          style={styles.cta}
        >
          <Text style={styles.ctaText}>🔊 Talaffuzni tinglash</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#F8F7FC" },
  container: { padding: 16 },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: "#E5E3F3",
    gap: 10,
  },
  row: { flexDirection: "row", alignItems: "center", gap: 8 },
  artBadge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
  artText: { fontSize: 14, fontWeight: "900" },
  title: { fontSize: 28, fontWeight: "900", color: "#17153B" },
  uzbek: { fontSize: 18, fontWeight: "800", color: "#4338CA" },
  cta: {
    minHeight: 48,
    borderRadius: 14,
    backgroundColor: "#4338CA",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 6,
  },
  ctaText: { color: "#FFFFFF", fontWeight: "800" },
});
