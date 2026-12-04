import { useState } from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import * as Speech from "expo-speech";
import { createLummeoApiClient } from "../../../packages/core";

const API_BASE =
  process.env.EXPO_PUBLIC_API_URL ?? "https://wortschatz-uz.vercel.app";
const api = createLummeoApiClient(API_BASE);

const STYLES = [
  { id: "natural", label: "Natural" },
  { id: "formal_sie", label: "Formal (Sie)" },
  { id: "informal_du", label: "Informal (du)" },
  { id: "exam_goethe", label: "Goethe / telc" },
] as const;

export default function MobileAiTranslateScreen() {
  const [direction, setDirection] = useState<"uz-de" | "de-uz">("uz-de");
  const [style, setStyle] = useState<(typeof STYLES)[number]["id"]>("natural");
  const [text, setText] = useState("");
  const [output, setOutput] = useState<string>("");
  const [note, setNote] = useState<string>("");
  const [busy, setBusy] = useState(false);

  async function runTranslate() {
    if (!text.trim() || busy) return;
    setBusy(true);
    try {
      const data = (await api.translate(text.trim(), direction, style)) as {
        translation?: string;
        noteUz?: string;
      };
      setOutput(data.translation ?? "");
      setNote(data.noteUz ?? "");
    } finally {
      setBusy(false);
    }
  }

  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.container}>
      <Text style={styles.heading}>✨ Lummeo AI Tarjimon</Text>

      <View style={styles.row}>
        <TouchableOpacity
          onPress={() => setDirection("uz-de")}
          style={[styles.pill, direction === "uz-de" && styles.pillActive]}
        >
          <Text
            style={[
              styles.pillText,
              direction === "uz-de" && styles.pillTextActive,
            ]}
          >
            UZ → DE
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => setDirection("de-uz")}
          style={[styles.pill, direction === "de-uz" && styles.pillActive]}
        >
          <Text
            style={[
              styles.pillText,
              direction === "de-uz" && styles.pillTextActive,
            ]}
          >
            DE → UZ
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.styleGrid}>
        {STYLES.map((s) => (
          <TouchableOpacity
            key={s.id}
            onPress={() => setStyle(s.id)}
            style={[styles.styleCard, style === s.id && styles.styleCardActive]}
          >
            <Text style={styles.styleLabel}>{s.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <TextInput
        multiline
        numberOfLines={4}
        value={text}
        onChangeText={setText}
        placeholder="Matn kiriting..."
        style={styles.textarea}
      />

      <TouchableOpacity
        disabled={busy || !text.trim()}
        onPress={() => void runTranslate()}
        style={styles.cta}
      >
        <Text style={styles.ctaText}>
          {busy ? "Tarjima qilinmoqda..." : "Tarjima qilish →"}
        </Text>
      </TouchableOpacity>

      {output.length > 0 && (
        <View style={styles.resultBox}>
          <Text style={styles.resultText}>{output}</Text>
          {note.length > 0 && <Text style={styles.noteText}>💡 {note}</Text>}
          {direction === "uz-de" && (
            <TouchableOpacity
              onPress={() => Speech.speak(output, { language: "de-DE" })}
              style={styles.audioBtn}
            >
              <Text style={styles.audioText}>🔊 Tinglash</Text>
            </TouchableOpacity>
          )}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#F8F7FC" },
  container: { padding: 16, gap: 12, paddingBottom: 32 },
  heading: { fontSize: 22, fontWeight: "900", color: "#17153B" },
  row: { flexDirection: "row", gap: 8 },
  pill: {
    flex: 1,
    minHeight: 44,
    borderRadius: 14,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#E5E3F3",
  },
  pillActive: { backgroundColor: "#4338CA", borderColor: "#4338CA" },
  pillText: { fontWeight: "800", color: "#17153B" },
  pillTextActive: { color: "#FFFFFF" },
  styleGrid: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  styleCard: {
    width: "48%",
    minHeight: 46,
    borderRadius: 14,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E5E3F3",
    alignItems: "center",
    justifyContent: "center",
  },
  styleCardActive: { borderColor: "#4338CA", backgroundColor: "#F3F2FF" },
  styleLabel: { fontSize: 13, fontWeight: "800", color: "#17153B" },
  textarea: {
    minHeight: 110,
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#E5E3F3",
    padding: 14,
    textAlignVertical: "top",
    fontSize: 15,
    color: "#17153B",
  },
  cta: {
    minHeight: 52,
    borderRadius: 16,
    backgroundColor: "#4338CA",
    alignItems: "center",
    justifyContent: "center",
  },
  ctaText: { color: "#FFFFFF", fontSize: 15, fontWeight: "800" },
  resultBox: {
    backgroundColor: "#F3F2FF",
    borderRadius: 18,
    padding: 16,
    gap: 8,
  },
  resultText: { fontSize: 17, fontWeight: "900", color: "#17153B" },
  noteText: { fontSize: 12, fontWeight: "700", color: "#4338CA" },
  audioBtn: {
    alignSelf: "flex-start",
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 12,
    backgroundColor: "#FFFFFF",
  },
  audioText: { fontWeight: "800", color: "#4338CA" },
});
