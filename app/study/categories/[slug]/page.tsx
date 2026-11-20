import { CollectionDetail } from "@/components/study/detail";
export const dynamic = "force-dynamic";
export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <CollectionDetail kind="categories" identifier={(await params).slug} />
  );
}
