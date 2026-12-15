import { redirect } from "next/navigation";

export default function AoRedirectPage() {
  redirect("/roadmap?level=A0");
}
