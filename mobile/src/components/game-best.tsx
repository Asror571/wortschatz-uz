import { useState, useCallback } from "react";
import { Text } from "react-native";
import { useFocusEffect } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  readRecords,
  recordKey,
  type GameRecord,
} from "../shared/games/records";
import { useNative } from "../lib/provider";
import { useUI } from "./ui";
import { t } from "../lib/copy";
export function GameBest({ mode }: { mode: string }) {
  const { data } = useNative(),
    { s } = useUI();
  const scope = data.cloud?.user_id ?? "guest";
  const [state, setState] = useState<{
    scope: string;
    score: GameRecord | null;
  } | null>(null);
  useFocusEffect(
    useCallback(() => {
      let active = true;
      void AsyncStorage.getItem(recordKey(scope))
        .then((raw) => {
          if (active)
            setState({ scope, score: readRecords(raw)[mode] ?? null });
        })
        .catch(() => {
          if (active) setState(null);
        });
      return () => {
        active = false;
      };
    }, [mode, scope]),
  );
  const score = state?.scope === scope ? state.score : null;
  return (
    <Text style={s.caption}>
      {score ? t("screenBest", score) : t("screenRecord")}
    </Text>
  );
}
