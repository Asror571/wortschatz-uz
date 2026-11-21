import { jsonError } from "@/lib/auth/http";
/** Legacy widget is retired: use the shared OIDC flow, never synthetic email accounts. */
export function POST() { return jsonError("legacy_auth_retired", 410); }
