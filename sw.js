// Offline support: app files are cached on first visit.
// Page + data: network first (so updates arrive), cache when offline. Fonts + icons: cache first.
const V = "sci10-v1";
const CORE = ["/", "/index.html", "/manifest.webmanifest", "/icons/icon-180.png", "/icons/icon-192.png", "/icons/icon-512.png",
  "/data/l01.js","/data/l02.js","/data/l03.js","/data/l04.js","/data/l05.js","/data/l06.js","/data/l07.js","/data/l08.js","/data/l09.js","/data/l10.js",
  "/data/l11.js","/data/l12.js","/data/l13.js","/data/l14.js","/data/l15.js","/data/l16.js","/data/l17.js","/data/l18.js","/data/l19.js","/data/l20.js",
  "/data/pp2018.js","/data/pp2019.js","/data/pp2020.js","/data/pp2021.js","/data/pp2022.js","/data/pp2023.js"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(V).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  const isFont = /fonts\.(googleapis|gstatic)\.com$/.test(url.hostname);
  if (url.origin !== location.origin && !isFont) return;

  if (isFont || url.pathname.startsWith("/icons/")) {
    e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(res => {
      if (res.ok || res.type === "opaque") { const copy = res.clone(); caches.open(V).then(c => c.put(req, copy)); }
      return res;
    })));
    return;
  }

  e.respondWith(fetch(req).then(res => {
    if (res.ok) { const copy = res.clone(); caches.open(V).then(c => c.put(req, copy)); }
    return res;
  }).catch(() => caches.match(req, {ignoreSearch: true}).then(hit => hit || (req.mode === "navigate" ? caches.match("/index.html") : undefined))));
});
