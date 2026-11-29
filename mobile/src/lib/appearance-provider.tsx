import {
  createContext,
  useContext,
  useState,
  useEffect,
  useRef,
  useCallback,
  type ReactNode,
} from "react";
import { AccessibilityInfo, useColorScheme } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  appearanceSchema,
  resolveTheme,
  lightColors,
  darkColors,
  type AppearanceSettings,
} from "./appearance";
const KEY = "wortschatz.native.appearance.v1";
function useAppearanceState() {
  const [settings, setSettings] = useState<AppearanceSettings>(() =>
    appearanceSchema.parse({}),
  );
  const [ready, setReady] = useState(false),
    [error, setError] = useState(false),
    [busy, setBusy] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(true);
  const current = useRef(settings),
    writing = useRef(false);
  const system = useColorScheme();
  const reload = useCallback(async () => {
    try {
      const raw = await AsyncStorage.getItem(KEY);
      const value = raw
        ? appearanceSchema.parse(JSON.parse(raw))
        : appearanceSchema.parse({});
      current.current = value;
      setSettings(value);
      setError(false);
      setReady(true);
    } catch {
      setError(true);
      setReady(false);
    }
  }, []);
  useEffect(() => {
    void Promise.resolve().then(reload);
  }, [reload]);
  useEffect(() => {
    let mounted = true;
    void AccessibilityInfo.isReduceMotionEnabled()
      .then((v) => {
        if (mounted) setReduceMotion(v);
      })
      .catch(() => {});
    const sub = AccessibilityInfo.addEventListener(
      "reduceMotionChanged",
      setReduceMotion,
    );
    return () => {
      mounted = false;
      sub.remove();
    };
  }, []);
  async function update(patch: Partial<AppearanceSettings>) {
    if (!ready || writing.current) return;
    writing.current = true;
    setBusy(true);
    try {
      const value = appearanceSchema.parse({ ...current.current, ...patch });
      await AsyncStorage.setItem(KEY, JSON.stringify(value));
      current.current = value;
      setSettings(value);
      setError(false);
    } catch {
      setError(true);
    } finally {
      writing.current = false;
      setBusy(false);
    }
  }
  const theme = resolveTheme(settings.theme, system);
  return {
    settings,
    theme,
    colors: theme === "dark" ? darkColors : lightColors,
    ready,
    error,
    busy,
    update,
    reload,
    reduceMotion,
  };
}
const Context = createContext<ReturnType<typeof useAppearanceState> | null>(
  null,
);
export function AppearanceProvider({ children }: { children: ReactNode }) {
  const value = useAppearanceState();
  return <Context.Provider value={value}>{children}</Context.Provider>;
}
export function useAppearance() {
  const context = useContext(Context);
  if (!context) throw new Error("AppearanceProvider required");
  return context;
}
