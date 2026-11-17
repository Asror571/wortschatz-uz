import { CollectionDetail } from "@/components/study/detail";
export const dynamic = "force-dynamic";
export default async function Page({
  params,
}: {
  params: Promise<{ article: string }>;
}) {
  return (
    <CollectionDetail kind="articles" identifier={(await params).article} />
  );
}
