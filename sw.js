const CACHE = "questlog-v26";
const ASSETS = ["./", "index.html", "app.css", "app.js", "themes.js", "lang.js","sweet.js","img/b20.png","img/b50.png","img/b100.png","img/b200.png","img/c1.png","img/c5.png","img/c10.png", "manifest.webmanifest", "icons/icon-192.png", "install.html", "install-pink.html", "install-rose.html", "install.js", "manifest-pink.webmanifest", "manifest-rose.webmanifest", "icons/pink-180.png", "icons/rose-180.png", "icons/apple-touch-icon.png"];
self.addEventListener("install", (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS))); self.skipWaiting(); });
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))));
  self.clients.claim();
});
// Network first for the app files (so updates show up), cache as fallback when offline.
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  e.respondWith(
    fetch(e.request).then((r) => {
      if (r.ok || r.type === "opaque") { const copy = r.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy)); }
      return r;
    }).catch(() => caches.match(e.request).then((m) => m || caches.match("index.html")))
  );
});
