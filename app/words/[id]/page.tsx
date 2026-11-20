import { WordDetail } from "@/components/study/word-detail";
export const dynamic = "force-dynamic";
export default async function Page({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ from?: string }>;
}) {
  return <WordDetail id={(await params).id} from={(await searchParams).from} />;
}
