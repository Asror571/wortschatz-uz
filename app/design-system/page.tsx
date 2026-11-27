import { notFound } from "next/navigation";
import { DesignPreview } from "@/components/design/preview";
export default function Page() {
  if (process.env.NODE_ENV === "production") notFound();
  return <DesignPreview />;
}
