// Browser event-timing boundary. Called only from interaction handlers;
// the SRS and answer-checking modules always receive explicit inputs.
export function readEventClock(): number {
  return performance.now();
}
