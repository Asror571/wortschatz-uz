import {
  createContext,
  useContext,
  useState,
  useEffect,
  type ReactNode,
} from "react";
import { AppState } from "react-native";
import type { Session } from "@supabase/supabase-js";
import { nativeAuth } from "./auth-client";
const Context = createContext<{
  session: Session | null;
  ready: boolean;
  available: boolean;
  error: boolean;
  logout: () => Promise<void>;
} | null>(null);
export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null),
    [ready, setReady] = useState(!nativeAuth),
    [error, setError] = useState(false);
  useEffect(() => {
    if (!nativeAuth) return;
    let active = true;
    void nativeAuth.auth
      .getSession()
      .then(({ data, error }) => {
        if (active) {
          setSession(data.session);
          setError(!!error);
          setReady(true);
        }
      })
      .catch(() => {
        if (active) {
          setError(true);
          setReady(true);
        }
      });
    const { data } = nativeAuth.auth.onAuthStateChange((_event, value) => {
      if (active) {
        setSession(value);
        setReady(true);
      }
    });
    if (AppState.currentState === "active") nativeAuth.auth.startAutoRefresh();
    const listener = AppState.addEventListener("change", (state) => {
      if (state === "active") nativeAuth?.auth.startAutoRefresh();
      else nativeAuth?.auth.stopAutoRefresh();
    });
    return () => {
      active = false;
      data.subscription.unsubscribe();
      listener.remove();
      nativeAuth?.auth.stopAutoRefresh();
    };
  }, []);
  async function logout() {
    if (!nativeAuth) return;
    const { error } = await nativeAuth.auth.signOut({ scope: "local" });
    setError(!!error);
    if (error) throw error;
  }
  return (
    <Context.Provider
      value={{ session, ready, available: !!nativeAuth, error, logout }}
    >
      {children}
    </Context.Provider>
  );
}
export function useAuth() {
  const value = useContext(Context);
  if (!value) throw new Error("AuthProvider required");
  return value;
}
