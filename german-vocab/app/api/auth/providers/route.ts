import { enabledProviders } from "@/lib/auth/providers";
export function GET() {
  return Response.json(enabledProviders(), { headers: { "Cache-Control": "no-store" } });
}
