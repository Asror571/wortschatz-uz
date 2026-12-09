/* Lummeo PWA Service Worker: App Shell + Offline Lessons/Audio + Background Sync */
const SHELL_CACHE = "lummeo-shell-v2";
const MEDIA_CACHE = "lummeo-media-v3";
const SHELL_URLS = ["/", "/roadmap", "/search", "/words", "/a0", "/tests", "/offline"];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(SHELL_CACHE).then((cache) => cache.addAll(SHELL_URLS).catch(() => {})),
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((k) => k !== SHELL_CACHE && k !== MEDIA_CACHE)
          .map((k) => caches.delete(k)),
      ),
    ),
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  const url = new URL(request.url);

  // Cache-first for German TTS audio and static images
  if (url.pathname.startsWith("/api/tts") || /\.(png|webp|jpg|svg|mp3|woff2)$/.test(url.pathname)) {
    event.respondWith(
      caches.open(MEDIA_CACHE).then(async (cache) => {
        const hit = await cache.match(request);
        if (hit) return hit;
        try {
          const res = await fetch(request);
          if (res.ok) cache.put(request, res.clone());
          return res;
        } catch {
          return new Response("", { status: 503 });
        }
      }),
    );
    return;
  }

  // Network-first with cache fallback for HTML/app routes
  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then((res) => {
          const copy = res.clone();
          caches.open(SHELL_CACHE).then((c) => c.put(request, copy)).catch(() => {});
          return res;
        })
        .catch(async () => {
          const cached = await caches.match(request);
          return cached || (await caches.match("/roadmap")) || (await caches.match("/"));
        }),
    );
  }
});

// Background Sync for queued offline XP events & lesson completions
self.addEventListener("sync", (event) => {
  if (event.tag === "lummeo-sync-events") {
    event.waitUntil(
      self.clients.matchAll().then((clients) => {
        clients.forEach((client) => client.postMessage({ type: "LUMMEO_FLUSH_SYNC" }));
      }),
    );
  }
});
