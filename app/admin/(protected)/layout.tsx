import { redirect } from "next/navigation";
import { localPilotEnabled } from "@/lib/pilot/config";
import { getAdminCookieIdentity } from "@/lib/admin/access";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  if (localPilotEnabled()) {
    return <>{children}</>;
  }

  // Always require an explicit admin login session cookie from /admin/login
  const cookieAdmin = await getAdminCookieIdentity();
  if (!cookieAdmin) {
    redirect("/admin/login?next=/admin");
  }

  return <>{children}</>;
}
