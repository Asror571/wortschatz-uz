"use client";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { z } from "zod";
export const toolInput =
  "mt-1 min-h-11 w-full rounded-xl border border-border bg-white px-3 py-2 text-base text-foreground";
export function AdminNav() {
  const t = useTranslations("AdminTools"),
    path = usePathname();
  return (
    <nav aria-label={t("navigation")} className="mb-5 flex flex-wrap gap-2">
      {[
        ["/admin", "review"],
        ["/admin/import", "intake"],
        ["/admin/resources", "resources"],
        ["/admin/stats", "stats"],
      ].map(([href, label]) => (
        <Link
          key={href}
          href={href}
          className={path === href ? "primary-link" : "quiet-link"}
          aria-current={path === href ? "page" : undefined}
        >
          {t(label)}
        </Link>
      ))}
    </nav>
  );
}
export function AdminFrame({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: ReactNode;
}) {
  const t = useTranslations("AdminTools");
  return (
    <main className="app-sky min-h-screen px-4 py-6 text-foreground">
      <div className="mx-auto max-w-7xl">
        <header className="mb-6">
          <p className="eyebrow">{t("eyebrow")}</p>
          <h1 className="mt-2 text-3xl font-extrabold">{title}</h1>
          <p className="mt-3 max-w-3xl text-sm leading-6 text-slate-600">
            {description}
          </p>
        </header>
        <AdminNav />
        {children}
      </div>
    </main>
  );
}
export function useAdminData<T>(
  url: string,
  schema: z.ZodType<T>,
  enabled = true,
) {
  const [data, setData] = useState<T | null>(null),
    [loading, setLoading] = useState(true),
    [error, setError] = useState(false),
    serial = useRef(0);
  const invalidate = useCallback(() => {
    serial.current += 1;
  }, []);
  const reload = useCallback(async () => {
    if (!enabled) return;
    const id = ++serial.current;
    setLoading(true);
    try {
      const response = await fetch(url, { cache: "no-store" });
      if (!response.ok) throw Error();
      const value = schema.parse(await response.json());
      if (id !== serial.current) return;
      setData(value);
      setError(false);
    } catch {
      if (id === serial.current) setError(true);
    } finally {
      if (id === serial.current) setLoading(false);
    }
  }, [url, schema, enabled]);
  useEffect(() => {
    let active = true;
    void Promise.resolve().then(() => {
      if (active) void reload();
    });
    return () => {
      active = false;
      invalidate();
    };
  }, [reload, invalidate]);
  return { data, loading, error, reload };
}
export function LoadState({
  loading,
  error,
  retry,
}: {
  loading: boolean;
  error: boolean;
  retry: () => Promise<void>;
}) {
  const t = useTranslations("AdminTools");
  return (
    <>
      {loading ? (
        <p role="status" className="mb-4">
          {t("loading")}
        </p>
      ) : null}
      {error ? (
        <section className="surface mb-4 p-5" role="alert">
          <p>{t("loadError")}</p>
          <button className="quiet-link mt-3" onClick={() => void retry()}>
            {t("retry")}
          </button>
        </section>
      ) : null}
    </>
  );
}
export async function postTool(url: string, data: unknown) {
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  const value = z
    .object({
      status: z.string().optional(),
      error: z.string().optional(),
      id: z.string().optional(),
    })
    .passthrough()
    .parse(await response.json());
  if (!response.ok && response.status !== 409)
    throw Error(value.error ?? "invalid");
  return value;
}
