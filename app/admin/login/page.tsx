import { Suspense } from "react";
import { AdminLoginClient } from "@/components/admin/admin-login";

export const metadata = {
  title: "Admin kirish — Lummeo",
  description: "Lummeo platformasi administratorlari uchun himoyalangan kirish sahifasi",
};

export default function AdminLoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[var(--bg)] flex items-center justify-center text-sm text-[var(--muted)]">
          Yuklanmoqda...
        </div>
      }
    >
      <AdminLoginClient />
    </Suspense>
  );
}
