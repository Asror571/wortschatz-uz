import { useState } from "react";
import { Text, View } from "react-native";
import { router } from "expo-router";
import { Card, Action, German, Picture, Icon, useUI } from "./ui";
import type { Word } from "../shared/learning/schema";
import { t } from "../lib/copy";

/** A source-backed, ungraded preview. Revealing a card never writes SRS or XP. */
export function VisualRecallCard({ word }: { word: Word }) {
  const { s } = useUI();
  const [revealed, setRevealed] = useState(false);
  return (
    <Card testID="visual-recall-preview">
      <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
        <Icon name="images-outline" />
        <Text accessibilityRole="header" style={s.h2}>{t("visualRecallTitle")}</Text>
      </View>
      <Text style={s.body}>{t("visualRecallHint")}</Text>
      <Picture word={word} />
      {revealed ? (
        <View style={{ gap: 8 }}>
          <German word={word} large />
          <Text style={s.body}>{word.translation_uz}</Text>
          <Action title={t("visualRecallPractice")} onPress={() => router.push({ pathname: "/word/[id]", params: { id: word.id } })} />
        </View>
      ) : (
        <Action title={t("visualRecallReveal")} secondary onPress={() => setRevealed(true)} />
      )}
      <Text style={s.body}>{t("visualRecallUngraded")}</Text>
    </Card>
  );
}
