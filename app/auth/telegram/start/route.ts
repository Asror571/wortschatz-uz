import { jsonError, sameOrigin } from "@/lib/auth/http";
/** Legacy widget remains retired. Reject cross-origin requests before returning its tombstone. */
export function POST(request: Request) {
  return sameOrigin(request)
    ? jsonError("legacy_auth_retired", 410)
    : jsonError("origin", 403);
}
