"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { track } from "@/lib/observability/client";
export function PageMetrics() {
  const path = usePathname();
  useEffect(() => {
    if (
      !path.startsWith("/auth") &&
      !path.startsWith("/login") &&
      !path.startsWith("/admin")
    )
      track("page_view");
  }, [path]);
  return null;
}
