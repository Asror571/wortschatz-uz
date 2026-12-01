import { useState, useEffect } from "react";
import { Text, View, Animated, PanResponder, Pressable } from "react-native";
import { Card, German, Picture, Action, Icon, useUI } from "./ui";
import { playWordAudio } from "../lib/word-audio";
import { useAppearance } from "../lib/appearance-provider";
import { t } from "../lib/copy";
import type { Word } from "../shared/learning/schema";
export function FlashRecall({
  word,
  busy,
  onRate,
}: {
  word: Word;
  busy: boolean;
  onRate: (rating: string) => void;
}) {
  const { s } = useUI();
  const [revealed, setRevealed] = useState(false);
  const { reduceMotion } = useAppearance();
  const [reveal] = useState(() => new Animated.Value(1));
  useEffect(() => {
    reveal.setValue(reduceMotion ? 1 : 0);
    const animation = Animated.timing(reveal, {
      toValue: 1,
      duration: 180,
      useNativeDriver: true,
    });
    animation.start();
    return () => animation.stop();
  }, [revealed, reduceMotion, reveal]);
  const gesture = PanResponder.create({
    onMoveShouldSetPanResponder: (_, g) =>
      !busy && Math.abs(g.dx) > 16 && Math.abs(g.dx) > Math.abs(g.dy) * 2,
    onPanResponderRelease: (_, g) => {
      if (busy || Math.abs(g.dx) < 64 || Math.abs(g.dx) < Math.abs(g.dy) * 2)
        return;
      if (!revealed) setRevealed(true);
      else onRate(g.dx > 0 ? "good" : "again");
    },
  });
  return (
    <Animated.View {...gesture.panHandlers} style={{ opacity: reveal }}>
      <Card testID="flash-recall">
        <Text style={s.body}>{t("recallHint")}</Text>
        <German word={word} large />
        <View style={{ alignItems: "center" }}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Talaffuzni tinglash"
            onPress={() => void playWordAudio(word)}
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 6,
              backgroundColor: "#EFECFC",
              paddingHorizontal: 14,
              paddingVertical: 8,
              borderRadius: 999,
            }}
          >
            <Icon name="volume-high-outline" color="#6654C9" size={18} />
            <Text style={{ fontSize: 13, fontWeight: "700", color: "#6654C9" }}>
              Tinglash
            </Text>
          </Pressable>
        </View>
        {revealed ? (
          <>
            <Picture word={word} />
            <Text style={s.h2}>{word.translation_uz}</Text>
            {word.plural ? (
              <Text style={s.body}>
                {t(word.plural_notation ? "pluralSymbol" : "plural")}:{" "}
                {word.plural}
              </Text>
            ) : null}
            {word.example_de ? (
              <View style={{ gap: 8 }}>
                <Text style={s.body}>{word.example_de}</Text>
                {word.example_uz ? (
                  <Text style={s.caption}>{word.example_uz}</Text>
                ) : null}
              </View>
            ) : null}
            <Text style={s.caption}>{t("screenFlashHint")}</Text>
            <Text style={s.h2}>{t("ratingTitle")}</Text>
            <View style={{ gap: 8, flexDirection: "row", flexWrap: "wrap" }}>
              {(["again", "hardRating", "good", "easy"] as const).map(
                (key, i) => (
                  <View key={key} style={{ width: "48%", flexGrow: 1 }}>
                    <Action
                      title={t(key)}
                      secondary={key !== "good"}
                      disabled={busy}
                      onPress={() =>
                        onRate((["again", "hard", "good", "easy"] as const)[i])
                      }
                    />
                  </View>
                ),
              )}
            </View>
          </>
        ) : (
          <Action title={t("reveal")} onPress={() => setRevealed(true)} />
        )}
      </Card>
    </Animated.View>
  );
}
