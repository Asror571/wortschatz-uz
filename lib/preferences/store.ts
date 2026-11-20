"use client";
import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { preferenceInputSchema, type Preferences } from "./schema";
export const usePreferences = create<{
  guest: Preferences | null;
  clearGuest: () => void;
  setGuest: (value: Preferences) => void;
}>()(
  persist(
    (set) => ({
      guest: null,
      clearGuest: () => set({ guest: null }),
      setGuest: (guest) => set({ guest: preferenceInputSchema.parse(guest) }),
    }),
    {
      name: "wortschatz.preferences.v1",
      version: 1,
      storage: createJSONStorage(() => localStorage),
      skipHydration: true,
      merge: (raw, current) => {
        const parsed = preferenceInputSchema
          .nullable()
          .safeParse((raw as { guest?: unknown } | undefined)?.guest);
        return parsed.success ? { ...current, guest: parsed.data } : current;
      },
    },
  ),
);
