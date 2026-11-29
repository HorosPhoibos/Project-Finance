// Service worker: network-first, cadangan offline. Naikkan VERSION setiap deploy besar.
const VERSION = "2026-11-29-5";
const CACHE = "ruang-analis-" + VERSION;
const SHELL = ["/", "/index.html", "/style.css", "/data.js", "/screener.js", "/extras.js", "/features.js", "/learn.js", "/glossary.js", "/delight.js", "/app.js", "/icon.svg", "/manifest.webmanifest"];

self.addEventListener("install", (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL))); self.skipWaiting(); });
self.addEventListener("activate", (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin || u.pathname.startsWith("/api/") || u.pathname.startsWith("/__")) return;
  e.respondWith(
    fetch(e.request).then((res) => {
      if (res.ok && !res.redirected) { const copy = res.clone(); e.waitUntil(caches.open(CACHE).then((c) => c.put(e.request, copy))); }
      return res;
    }).catch(async () => (await caches.match(e.request, { ignoreSearch: true })) || (e.request.mode === "navigate" ? caches.match("/index.html") : Response.error()))
  );
});
