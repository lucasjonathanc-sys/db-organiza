// Só o visual fica guardado no aparelho; os dados do casal nunca entram no cache.
const CACHE = "our-story-v2";
self.addEventListener("install", e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(["/offline.html", "/icon-192.png", "/no.webp"])).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin) return;
  if (e.request.mode === "navigate") return e.respondWith(fetch(e.request).catch(() => caches.match("/offline.html")));
  if (u.pathname.startsWith("/_next/static/") || u.pathname === "/no.webp") e.respondWith(caches.open(CACHE).then(async c => (await c.match(e.request)) ?? fetch(e.request).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; })));
});
