import { CleanHome } from "@/components/home/clean-home";
import { redirect } from "next/navigation";

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; error_code?: string }>;
}) {
  const query = await searchParams;
  if (
    query.error &&
    ["bad_oauth_state", "bad_oauth_callback", "access_denied"].includes(
      query.error_code ?? "",
    )
  ) {
    redirect("/login?error=auth");
  }
  return <CleanHome />;
}
