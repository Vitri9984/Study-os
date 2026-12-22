const CACHE = "study-os-liquid-glass-v2";
const CORE = ["./", "./index.html", "./manifest.webmanifest", "./app-icon-192.png", "./app-icon-512.png"];
self.addEventListener("install", (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    for (const asset of CORE) { try { await cache.add(asset); } catch (e) { console.warn("Could not pre-cache", asset); } }
    await self.skipWaiting();
  })());
});
self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter((k) => k.startsWith("study-os-") && k !== CACHE).map((k) => caches.delete(k)));
    await self.clients.claim();
  })());
});
self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET" || new URL(req.url).origin !== self.location.origin) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const hit = await cache.match(req);
    if (hit) return hit;
    try {
      const response = await fetch(req);
      if (response && response.ok) cache.put(req, response.clone()).catch(() => {});
      return response;
    } catch (e) {
      return (await cache.match("./index.html")) || Response.error();
    }
  })());
});
