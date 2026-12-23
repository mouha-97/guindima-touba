// Garde l'application utilisable sans réseau (repères, recherche, GPS). Les rues ne sont pas conservées.
const CACHE = "guindima-v5";
const FICHIERS = ["./", "index.html", "style.css", "data.js", "geo.js", "app.js", "vendor/leaflet.js", "vendor/leaflet.css", "manifest.webmanifest", "icone.svg", "confidentialite.html"];
self.addEventListener("install", e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FICHIERS)).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const c = r.clone(); caches.open(CACHE).then(k => k.put(e.request, c)); } return r; }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
