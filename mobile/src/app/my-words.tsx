import { useEffect, useState } from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";

interface WordGroup {
  id: string;
  title: string;
  emoji: string;
  count: number;
}

const GROUPS_KEY = "lummeo_mobile_my_words_groups_v1";
const EMOJIS = ["📚", "✈️", "🎓", "💼", "☕", "🏠", "🚆", "⭐"];

export default function MobileMyWordsScreen() {
  const [groups, setGroups] = useState<WordGroup[]>([
    { id: "g1", title: "Goethe A1 tayyorgarlik", emoji: "🎓", count: 12 },
    { id: "g2", title: "Kundalik iboralar", emoji: "☕", count: 8 },
  ]);
  const [title, setTitle] = useState("");
  const [emoji, setEmoji] = useState("📚");

  useEffect(() => {
    void AsyncStorage.getItem(GROUPS_KEY).then((raw) => {
      if (raw) setGroups(JSON.parse(raw) as WordGroup[]);
    });
  }, []);

  async function addGroup() {
    if (!title.trim()) return;
    const next = [
      { id: String(Date.now()), title: title.trim(), emoji, count: 0 },
      ...groups,
    ];
    setGroups(next);
    setTitle("");
    await AsyncStorage.setItem(GROUPS_KEY, JSON.stringify(next));
  }

  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.container}>
      <Text style={styles.heading}>Mening so‘zlarim (Shaxsiy guruhlar)</Text>

      <View style={styles.card}>
        <TextInput
          value={title}
          onChangeText={setTitle}
          placeholder="Yangi guruh nomi (masalan: Shifokorda)..."
          style={styles.input}
        />
        <View style={styles.emojiRow}>
          {EMOJIS.map((em) => (
            <TouchableOpacity
              key={em}
              onPress={() => setEmoji(em)}
              style={[styles.emojiBtn, emoji === em && styles.emojiBtnActive]}
            >
              <Text style={styles.emojiText}>{em}</Text>
            </TouchableOpacity>
          ))}
        </View>
        <TouchableOpacity onPress={() => void addGroup()} style={styles.cta}>
          <Text style={styles.ctaText}>+ Guruh yaratish</Text>
        </TouchableOpacity>
      </View>

      {groups.map((g) => (
        <View key={g.id} style={styles.groupRow}>
          <Text style={styles.groupEmoji}>{g.emoji}</Text>
          <View style={{ flex: 1 }}>
            <Text style={styles.groupTitle}>{g.title}</Text>
            <Text style={styles.groupMeta}>{g.count} ta so‘z</Text>
          </View>
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#F8F7FC" },
  container: { padding: 16, gap: 12, paddingBottom: 32 },
  heading: { fontSize: 22, fontWeight: "900", color: "#17153B" },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: "#E5E3F3",
    gap: 10,
  },
  input: {
    minHeight: 46,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E5E3F3",
    paddingHorizontal: 12,
    fontSize: 15,
    color: "#17153B",
  },
  emojiRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  emojiBtn: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: "#F8F7FC",
    alignItems: "center",
    justifyContent: "center",
  },
  emojiBtnActive: {
    backgroundColor: "#F3F2FF",
    borderWidth: 2,
    borderColor: "#4338CA",
  },
  emojiText: { fontSize: 20 },
  cta: {
    minHeight: 48,
    borderRadius: 14,
    backgroundColor: "#4338CA",
    alignItems: "center",
    justifyContent: "center",
  },
  ctaText: { color: "#FFFFFF", fontWeight: "800", fontSize: 14 },
  groupRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: "#E5E3F3",
  },
  groupEmoji: { fontSize: 28 },
  groupTitle: { fontSize: 16, fontWeight: "800", color: "#17153B" },
  groupMeta: { fontSize: 12, color: "#58557A", marginTop: 2 },
});
