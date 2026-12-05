import http from "k6/http";
import { check, sleep } from "k6";

/**
 * Lummeo Phase 8 Load Test (500 concurrent VUs)
 * Run:
 *   k6 run -e BASE_URL=https://wortschatz-uz.vercel.app tests/load/k6-search-and-lesson.js
 */
export const options = {
  stages: [
    { duration: "30s", target: 100 },
    { duration: "1m", target: 500 },
    { duration: "1m", target: 500 },
    { duration: "30s", target: 0 },
  ],
  thresholds: {
    http_req_duration: ["p(95)<300"],
    http_req_failed: ["rate<0.01"],
  },
};

const BASE = __ENV.BASE_URL || "http://127.0.0.1:3000";
const QUERIES = ["hallo", "apfel", "strasse", "haus", "buch", "lernen", "olma", "oila"];

export default function () {
  const q = QUERIES[Math.floor(Math.random() * QUERIES.length)];

  const searchRes = http.get(`${BASE}/api/search?q=${encodeURIComponent(q)}&dir=auto&limit=20`);
  check(searchRes, {
    "search status 200": (r) => r.status === 200,
    "search < 300ms": (r) => r.timings.duration < 300,
  });

  const healthRes = http.get(`${BASE}/api/health`);
  check(healthRes, {
    "health status 200": (r) => r.status === 200,
  });

  const progressRes = http.post(
    `${BASE}/api/lesson/progress`,
    JSON.stringify({
      clientEventId: `k6_${__VU}_${__ITER}_${Date.now()}`,
      lessonId: "a1-u1-l1",
      score: 90,
      stars: 3,
      xpEarned: 35,
    }),
    { headers: { "Content-Type": "application/json" } },
  );
  check(progressRes, {
    "lesson progress 200": (r) => r.status === 200,
  });

  sleep(0.5);
}
