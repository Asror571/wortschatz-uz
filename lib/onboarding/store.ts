"use client";
import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { z } from "zod";
import { onboardingInputSchema, type OnboardingInput } from "./schema";
const dataSchema = z.object({
  profile: onboardingInputSchema.nullable(),
  firstLessonCompleted: z.boolean(),
});
type Preferences = {
  profile: OnboardingInput | null;
  firstLessonCompleted: boolean;
  hydrated: boolean;
  setProfile: (profile: OnboardingInput) => void;
  completeLesson: () => void;
  markHydrated: () => void;
  resetProfile: () => void;
};
export const useOnboarding = create<Preferences>()(
  persist(
    (set) => ({
      profile: null,
      firstLessonCompleted: false,
      hydrated: false,
      setProfile: (profile) =>
        set({ profile: onboardingInputSchema.parse(profile) }),
      completeLesson: () => set({ firstLessonCompleted: true }),
      resetProfile: () => set({ profile: null }),
      markHydrated: () => set({ hydrated: true }),
    }),
    {
      name: "wortschatz.onboarding.v1",
      version: 1,
      storage: createJSONStorage(() => localStorage),
      skipHydration: true,
      partialize: (state) => ({
        profile: state.profile,
        firstLessonCompleted: state.firstLessonCompleted,
      }),
      merge: (persisted, current) => {
        const parsed = dataSchema.safeParse(persisted);
        return parsed.success ? { ...current, ...parsed.data } : current;
      },
    },
  ),
);
