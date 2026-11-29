export const metricNames = [
  "page_view",
  "study_start",
  "study_complete",
  "answer_submitted",
  "speak_connected",
  "waitlist_joined",
] as const;
export type MetricName = (typeof metricNames)[number];
/** All exception payloads are reconstructed, not shallow-redacted. No original message, URLs, user, request, extra or breadcrumbs survive. */
export function safeError(event: {
  event_id?: string;
  timestamp?: number;
  platform?: string;
  level?: string;
  exception?: {
    values?: {
      type?: string;
      stacktrace?: {
        frames?: {
          filename?: string;
          lineno?: number;
          colno?: number;
          function?: string;
        }[];
      };
    }[];
  };
}) {
  return {
    type: undefined,
    event_id: event.event_id,
    timestamp: event.timestamp,
    platform: event.platform,
    level: "error" as const,
    exception: {
      values: event.exception?.values?.map((value) => ({
        type: [
          "Error",
          "TypeError",
          "RangeError",
          "ReferenceError",
          "SyntaxError",
        ].includes(value.type ?? "")
          ? value.type
          : "Error",
        value: "Application error",
        stacktrace: {
          frames: value.stacktrace?.frames?.map((frame) => ({
            filename: frame.filename
              ?.split(/[?#]/)[0]
              .split(/[\\/]/)
              .at(-1)
              ?.replace(/[^a-zA-Z0-9_.-]/g, "_")
              .slice(-100),
            lineno: frame.lineno,
            colno: frame.colno,
          })),
        },
      })) ?? [{ type: "Error", value: "Application error" }],
    },
  };
}
