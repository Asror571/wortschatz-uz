export interface GamificationEvent {
  clientEventId: string;
  lessonId: string;
  xpEarned: number;
  stars: 0 | 1 | 2 | 3;
  score: number;
  createdAt: string;
}

export class IdempotentEventLedger {
  private processed = new Set<string>();
  private totalXp = 0;

  constructor(initialIds: string[] = [], initialXp = 0) {
    for (const id of initialIds) this.processed.add(id);
    this.totalXp = initialXp;
  }

  apply(event: GamificationEvent): { applied: boolean; totalXp: number } {
    if (this.processed.has(event.clientEventId)) {
      return { applied: false, totalXp: this.totalXp };
    }
    this.processed.add(event.clientEventId);
    this.totalXp += Math.max(0, event.xpEarned);
    return { applied: true, totalXp: this.totalXp };
  }

  has(clientEventId: string): boolean {
    return this.processed.has(clientEventId);
  }

  getTotalXp(): number {
    return this.totalXp;
  }
}

export function createClientEventId(prefix = "evt"): string {
  const rand = Math.random().toString(36).slice(2, 10);
  return `${prefix}_${Date.now()}_${rand}`;
}
