import { redirect } from "next/navigation";
import { OnboardingFlow } from "@/components/onboarding/flow";
import { createClient } from "@/lib/supabase/server";

export default async function Page() {
  const client = await createClient();
  const { data } = await client.auth.getUser();
  if (!data.user) {
    redirect("/register?next=/onboarding");
  }
  return <OnboardingFlow />;
}
