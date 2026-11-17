import "server-only";
import { createClient } from "../supabase/server";
/** Check learner RLS before any service-role grading can reveal source content. */
export async function canReadWord(id: string): Promise<boolean> {
  const client = await createClient();
  const { data, error } = await client
    .from("words")
    .select("id")
    .eq("id", id)
    .eq("status", "published")
    .maybeSingle();
  if (error) throw new Error("visibility");
  return !!data;
}
