/** No model is called in v1. A future provider must be explicitly enabled server-side. */
export interface TutorProvider {
  readonly enabled: boolean;
  start(): Promise<never>;
}
export const tutor: TutorProvider = {
  enabled: false,
  async start() {
    throw new Error("AI_DISABLED");
  },
};
