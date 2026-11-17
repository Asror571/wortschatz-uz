import metadata from "@/content/user-topics/topics.json";
import type { Word } from "./schema";
export const OWNER_TOPIC_SOURCE = "owner_provided_topics_v1";
const topics = new Map(metadata.map((t) => [t.id, t]));
export function topicInfo(id: string) {
  return topics.get(id);
}
export function collectionLevel(id: string, words: readonly Word[]) {
  return (
    topicInfo(id)?.level ?? [...new Set(words.map((w) => w.level))].join(" / ")
  );
}
