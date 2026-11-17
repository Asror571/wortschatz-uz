"use client";
import { useState, useEffect } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MotionConfig } from "framer-motion";
import { useJourney } from "@/lib/navigation/store";
import { useOnboarding } from "@/lib/onboarding/store";
export function ClientStateProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [client] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: { retry: false, refetchOnWindowFocus: false },
        },
      }),
  );
  useEffect(() => {
    void Promise.all([
      useOnboarding.persist.rehydrate(),
      useJourney.persist.rehydrate(),
    ])
      .catch(() => {})
      .finally(() => {
        try {
          useOnboarding.getState().markHydrated();
        } catch {
          /* Hydrated in memory even when preference storage is blocked. */
        }
      });
  }, []);
  return (
    <QueryClientProvider client={client}>
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </QueryClientProvider>
  );
}
