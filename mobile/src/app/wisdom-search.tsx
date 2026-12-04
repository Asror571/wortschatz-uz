import { useMemo, useState } from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import * as Speech from "expo-speech";
import {
  ARTICLE_TOKENS,
  searchCollocations,
  searchGrammarTopics,
  searchUnifiedGermanWords,
  type SearchDirection,
  type SearchTab,
  type UnifiedSearchHit,
} from "../../../packages/core";
import {
  downloadOfflineDictionaryPack,
  type OfflinePackProgress,
} from "../lib/offline-pack";

export default function MobileWisdomSearchScreen() {
  const [query, setQuery] = useState("");
  const [direction, setDirection] = useState<SearchDirection>("both");
  const [tab, setTab] = useState<SearchTab>("soz");
  const [selected, setSelected] = useState<UnifiedSearchHit | null>(null);
  const [openSection, setOpenSection] = useState<string>("senses");
  const [offline, setOffline] = useState<OfflinePackProgress>({
    phase: "idle",
    percent: 0,
    wordCount: 0,
  });

  const hits = useMemo(
    () => searchUnifiedGermanWords(query, direction, [], 15),
    [query, direction],
  );
  const grammarHits = useMemo(() => searchGrammarTopics(query), [query]);
  const colHits = useMemo(() => searchCollocations(query), [query]);

  function speakDe(text: string, slow = false) {
    Speech.stop();
    Speech.speak(text, { language: "de-DE", rate: slow ? 0.72 : 0.92 });
  }

  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.container}>
      <Text style={styles.heading}>Nemischa ↔ O‘zbekcha Lug‘at</Text>

      {/* Search Bar + DE/UZ Toggle */}
      <View style={styles.searchBox}>
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="So‘zni qidiring (Buch, lernen, qaror)..."
          placeholderTextColor="#6B6890"
          style={styles.input}
        />
        <View style={styles.dirRow}>
          {(["de", "uz", "both"] as const).map((d) => (
            <TouchableOpacity
              key={d}
              onPress={() => setDirection(d)}
              style={[styles.dirPill, direction === d && styles.dirPillActive]}
            >
              <Text
                style={[
                  styles.dirText,
                  direction === d && styles.dirTextActive,
                ]}
              >
                {d === "both" ? "DE↔UZ" : d.toUpperCase()}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Quick ä ö ü ß bar */}
      <View style={styles.umlautRow}>
        {["ä", "ö", "ü", "ß"].map((ch) => (
          <TouchableOpacity
            key={ch}
            onPress={() => setQuery((q) => q + ch)}
            style={styles.umlautBtn}
          >
            <Text style={styles.umlautText}>{ch}</Text>
          </TouchableOpacity>
        ))}
        <TouchableOpacity
          onPress={() => void downloadOfflineDictionaryPack(setOffline)}
          style={styles.offlineBtn}
        >
          <Text style={styles.offlineBtnText}>
            {offline.phase === "idle"
              ? "⬇️ Oflayn yuklash"
              : offline.phase === "tayyor"
                ? "✅ Oflayn tayyor"
                : `${offline.phase} (${offline.percent}%)`}
          </Text>
        </TouchableOpacity>
      </View>

      {/* 3 Scope Tabs */}
      <View style={styles.tabRow}>
        {(
          [
            { id: "soz", label: "So‘z" },
            { id: "grammatika", label: "Grammatika" },
            { id: "kollokatsiya", label: "Kollokatsiyalar" },
          ] as const
        ).map((t) => (
          <TouchableOpacity
            key={t.id}
            onPress={() => setTab(t.id)}
            style={[styles.tabBtn, tab === t.id && styles.tabBtnActive]}
          >
            <Text
              style={[styles.tabText, tab === t.id && styles.tabTextActive]}
            >
              {t.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* SO'Z TAB */}
      {tab === "soz" && (
        <View style={styles.section}>
          {hits.map((hit) => {
            const artStyle = hit.article ? ARTICLE_TOKENS[hit.article] : null;
            return (
              <TouchableOpacity
                key={hit.id}
                style={styles.hitRow}
                onPress={() => setSelected(hit)}
              >
                <View style={{ flex: 1 }}>
                  <View style={styles.badgeRow}>
                    {artStyle && hit.article && (
                      <View
                        style={[
                          styles.artBadge,
                          { backgroundColor: artStyle.bg },
                        ]}
                      >
                        <Text
                          style={[styles.artText, { color: artStyle.text }]}
                        >
                          {hit.article}
                        </Text>
                      </View>
                    )}
                    <Text style={styles.hitLemma}>{hit.lemma}</Text>
                    <Text style={styles.cefrBadge}>{hit.cefr}</Text>
                    {hit.status === "reviewed" && (
                      <Text style={styles.verifiedBadge}>✅ Tekshirilgan</Text>
                    )}
                  </View>
                  <Text style={styles.hitUz}>{hit.uzbek}</Text>
                </View>
                <TouchableOpacity
                  onPress={() =>
                    speakDe(
                      hit.article ? `${hit.article} ${hit.lemma}` : hit.lemma,
                    )
                  }
                  style={styles.audioBtn}
                >
                  <Text>🔊</Text>
                </TouchableOpacity>
              </TouchableOpacity>
            );
          })}

          {/* Word Card v2 with Collapsible Accordions */}
          {selected && (
            <View style={styles.detailCard}>
              <Text style={styles.detailTitle}>
                {selected.article ? `${selected.article} ` : ""}
                {selected.lemma}
              </Text>
              <Text style={styles.detailUz}>{selected.uzbek}</Text>
              <View style={styles.audioRow}>
                <TouchableOpacity
                  onPress={() =>
                    speakDe(
                      selected.article
                        ? `${selected.article} ${selected.lemma}`
                        : selected.lemma,
                      false,
                    )
                  }
                  style={styles.primaryBtn}
                >
                  <Text style={styles.primaryBtnText}>🔊 Tinglash</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() =>
                    speakDe(
                      selected.article
                        ? `${selected.article} ${selected.lemma}`
                        : selected.lemma,
                      true,
                    )
                  }
                  style={styles.secondaryBtn}
                >
                  <Text style={styles.secondaryBtnText}>🐢 Sekin</Text>
                </TouchableOpacity>
              </View>

              {selected.plural && (
                <Text style={styles.metaLine}>Ko‘plik: {selected.plural}</Text>
              )}

              {/* Accordion: Ma'nolari & Misollar */}
              <TouchableOpacity
                onPress={() =>
                  setOpenSection(openSection === "senses" ? "" : "senses")
                }
                style={styles.accordionHeader}
              >
                <Text style={styles.accordionTitle}>
                  📖 Misollar & Ma’nolar
                </Text>
              </TouchableOpacity>
              {openSection === "senses" &&
                selected.enrichment?.examples.map((ex, i) => (
                  <View key={i} style={styles.exampleBox}>
                    <Text style={styles.exDe}>{ex.de}</Text>
                    <Text style={styles.exUz}>{ex.uz}</Text>
                  </View>
                ))}

              {/* Accordion: Farqlar */}
              {selected.enrichment?.differenceUz && (
                <View style={styles.diffBox}>
                  <Text style={styles.diffTitle}>
                    💡 {selected.enrichment.differenceUz.pair}
                  </Text>
                  <Text style={styles.diffText}>
                    {selected.enrichment.differenceUz.explanationUz}
                  </Text>
                </View>
              )}
            </View>
          )}
        </View>
      )}

      {/* GRAMMATIKA TAB */}
      {tab === "grammatika" &&
        grammarHits.map((g) => (
          <View key={g.id} style={styles.detailCard}>
            <Text style={styles.cefrBadge}>
              {g.cefr} · {g.titleDe}
            </Text>
            <Text style={styles.detailTitle}>{g.titleUz}</Text>
            <Text style={styles.hitUz}>{g.summaryUz}</Text>
          </View>
        ))}

      {/* KOLLOKATSIYALAR TAB */}
      {tab === "kollokatsiya" &&
        colHits.map((c) => (
          <TouchableOpacity
            key={c.id}
            style={styles.detailCard}
            onPress={() => speakDe(c.exampleDe)}
          >
            <Text style={styles.cefrBadge}>
              {c.cefr} · {c.categoryUz}
            </Text>
            <Text style={styles.detailTitle}>{c.german}</Text>
            <Text style={styles.detailUz}>{c.uzbek}</Text>
            <Text style={styles.hitUz}>🔊 {c.exampleDe}</Text>
          </TouchableOpacity>
        ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#F8F7FC" },
  container: { padding: 16, gap: 12, paddingBottom: 36 },
  heading: { fontSize: 22, fontWeight: "900", color: "#17153B" },
  searchBox: {
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    borderWidth: 2,
    borderColor: "#4338CA",
    padding: 10,
    gap: 8,
  },
  input: { fontSize: 16, fontWeight: "700", color: "#17153B", minHeight: 40 },
  dirRow: { flexDirection: "row", gap: 6 },
  dirPill: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
    backgroundColor: "#F3F2FF",
  },
  dirPillActive: { backgroundColor: "#4338CA" },
  dirText: { fontSize: 12, fontWeight: "800", color: "#4338CA" },
  dirTextActive: { color: "#FFFFFF" },
  umlautRow: { flexDirection: "row", gap: 8, alignItems: "center" },
  umlautBtn: {
    minWidth: 42,
    minHeight: 42,
    borderRadius: 12,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E5E3F3",
    alignItems: "center",
    justifyContent: "center",
  },
  umlautText: { fontSize: 16, fontWeight: "900", color: "#17153B" },
  offlineBtn: {
    flex: 1,
    minHeight: 42,
    borderRadius: 12,
    backgroundColor: "#F3F2FF",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 10,
  },
  offlineBtnText: { fontSize: 12, fontWeight: "800", color: "#4338CA" },
  tabRow: { flexDirection: "row", gap: 8 },
  tabBtn: {
    flex: 1,
    minHeight: 42,
    borderRadius: 20,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E5E3F3",
    alignItems: "center",
    justifyContent: "center",
  },
  tabBtnActive: { backgroundColor: "#4338CA", borderColor: "#4338CA" },
  tabText: { fontSize: 12, fontWeight: "800", color: "#17153B" },
  tabTextActive: { color: "#FFFFFF" },
  section: { gap: 10 },
  hitRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: "#E5E3F3",
    gap: 10,
  },
  badgeRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: 6,
  },
  artBadge: { paddingHorizontal: 6, paddingVertical: 2, borderRadius: 6 },
  artText: { fontSize: 12, fontWeight: "900" },
  hitLemma: { fontSize: 16, fontWeight: "900", color: "#17153B" },
  cefrBadge: { fontSize: 11, fontWeight: "800", color: "#4338CA" },
  verifiedBadge: { fontSize: 11, fontWeight: "800", color: "#15803D" },
  hitUz: { fontSize: 13, color: "#58557A", marginTop: 4 },
  audioBtn: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: "#F3F2FF",
    alignItems: "center",
    justifyContent: "center",
  },
  detailCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: "#C7C3F6",
    gap: 8,
  },
  detailTitle: { fontSize: 22, fontWeight: "900", color: "#17153B" },
  detailUz: { fontSize: 16, fontWeight: "800", color: "#4338CA" },
  audioRow: { flexDirection: "row", gap: 10, marginTop: 4 },
  primaryBtn: {
    minHeight: 44,
    borderRadius: 12,
    backgroundColor: "#4338CA",
    paddingHorizontal: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  primaryBtnText: { color: "#FFFFFF", fontWeight: "800", fontSize: 13 },
  secondaryBtn: {
    minHeight: 44,
    borderRadius: 12,
    backgroundColor: "#F3F2FF",
    paddingHorizontal: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  secondaryBtnText: { color: "#17153B", fontWeight: "800", fontSize: 13 },
  metaLine: { fontSize: 13, fontWeight: "700", color: "#17153B" },
  accordionHeader: {
    paddingVertical: 10,
    borderTopWidth: 1,
    borderColor: "#E5E3F3",
  },
  accordionTitle: { fontSize: 14, fontWeight: "900", color: "#17153B" },
  exampleBox: { backgroundColor: "#F8F7FC", borderRadius: 12, padding: 10 },
  exDe: { fontSize: 14, fontWeight: "800", color: "#17153B" },
  exUz: { fontSize: 12, color: "#58557A", marginTop: 2 },
  diffBox: { backgroundColor: "#FEF3C7", borderRadius: 12, padding: 12 },
  diffTitle: { fontSize: 13, fontWeight: "900", color: "#78350F" },
  diffText: { fontSize: 12, color: "#78350F", marginTop: 4 },
});
