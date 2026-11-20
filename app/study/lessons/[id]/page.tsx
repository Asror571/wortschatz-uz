import { CollectionDetail } from "@/components/study/detail";
export const dynamic = "force-dynamic";
export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return <CollectionDetail kind="lessons" identifier={(await params).id} />;
}
