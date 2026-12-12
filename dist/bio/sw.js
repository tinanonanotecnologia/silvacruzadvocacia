const CACHE = "silva-cruz-bio-v3";
const HOME = "/bio/";
const SHELL = [HOME, "/bio/app.js", "/bio/manifest.webmanifest", "/bio/icone-180.png", "/bio/icone-192.png", "/bio/icone-512.png"];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(SHELL.map((url) => new Request(url, { cache: "reload" })))).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter((key) => key.startsWith("silva-cruz-bio-") && key !== CACHE).map((key) => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin || !SHELL.includes(url.pathname)) return;
  if (url.pathname === HOME && request.mode !== "navigate") return;

  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const response = await fetch(request);
      if (response.ok && !response.redirected) await cache.put(url.pathname, response.clone()).catch(() => {});
      return response;
    } catch (error) {
      const fallback = await cache.match(url.pathname);
      if (fallback) return fallback;
      throw error;
    }
  })());
});
