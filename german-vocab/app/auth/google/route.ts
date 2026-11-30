import { POST as socialPost } from "../social/[provider]/route";
export async function POST(request: Request) {
  return socialPost(new Request(request.url, { method: "POST", headers: request.headers, body: JSON.stringify({ intent: "login" }) }), { params: Promise.resolve({ provider: "google" }) });
}
