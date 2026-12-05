import React from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

const GERMAN_KEYS = ["ä", "ö", "ü", "ß", "Ä", "Ö", "Ü"] as const;

export function GermanKeyboardBar({
  onInsert,
}: {
  onInsert: (char: string) => void;
}) {
  return (
    <View style={styles.wrapper} accessibilityRole="toolbar">
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        keyboardShouldPersistTaps="always"
        contentContainerStyle={styles.row}
      >
        {GERMAN_KEYS.map((ch) => (
          <Pressable
            key={ch}
            onPress={() => onInsert(ch)}
            accessibilityLabel={`${ch} harfini kiritish`}
            style={({ pressed }) => [styles.key, pressed && styles.keyPressed]}
          >
            <Text style={styles.keyText}>{ch}</Text>
          </Pressable>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    borderTopWidth: 1,
    borderColor: "#E3E0F4",
    backgroundColor: "#F4F5FF",
    paddingVertical: 6,
  },
  row: {
    flexDirection: "row",
    gap: 8,
    paddingHorizontal: 12,
  },
  key: {
    minWidth: 44,
    height: 44,
    borderRadius: 12,
    borderWidth: 1,
    borderBottomWidth: 3,
    borderColor: "#CFCBE8",
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
  },
  keyPressed: {
    transform: [{ translateY: 1 }],
    backgroundColor: "#EEF0FF",
  },
  keyText: {
    fontSize: 16,
    fontWeight: "700",
    color: "#100F26",
  },
});
