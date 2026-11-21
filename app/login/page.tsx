import { Login } from "@/components/learning/auth";
import { enabledProviders } from "@/lib/auth/providers";
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const params = await searchParams;
  return (
    <Login
      {...enabledProviders()}
      failed={!!params.error}
    />
  );
}
