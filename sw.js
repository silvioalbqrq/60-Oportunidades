/* Service worker — cache do shell para uso offline (conteudo extra entra em runtime).
   Ao publicar uma nova versão, atualize VERSION junto com <meta name="asset-v">. */
const VERSION = "20261209-02";
const SHELL = `oportunidades-shell-${VERSION}`;

const CORE = [
  "./",
  "./index.html",
  "styles.css?v=" + VERSION,
  "app.js?v=" + VERSION,
  "oportunidade-22.html",
  "oportunidade-01.html",
  "oportunidade-02.html",
  "oportunidade-03.html",
  "oportunidade-04.html",
  "oportunidade-05.html",
  "oportunidade-06.html",
  "oportunidade-07.html",
  "oportunidade-08.html",
  "oportunidade-13.html",
  "oportunidade-14.html",
  "oportunidade-15.html",
  "oportunidade-16.html",
  "oportunidade-17.html",
  "oportunidade-18.html",
  "oportunidade-20.html",
  "oportunidade-21.html",
  "oportunidade-23.html",
  "oportunidade-24.html",
  "oportunidade-09.html",
  "oportunidade-10.html",
  "oportunidade-11.html",
  "oportunidade-12.html",
  "oportunidade-19.html",
  "oportunidade-29.html",
  "oportunidade-31.html",
  "oportunidade-39.html",
  "oportunidade-44.html",
  "oportunidade-53.html",
  "oportunidade-54.html",
  "oportunidade-55.html",
  "oportunidade-57.html",
  "oportunidade-58.html",
  "oportunidade-59.html",
  "oportunidade-60.html",
  "assets/fonts/inter-latin.woff2",
  "assets/fonts/playfair-display-var.woff2",
  "site.webmanifest",
  "favicon.svg",
  "logo.svg",
  "apple-touch-icon.png",
  "android-chrome-192x192.png",
  "android-chrome-512x512.png"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(SHELL)
      .then((cache) => cache.addAll(CORE))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys.filter((key) => key !== SHELL).map((key) => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (req.mode === "navigate") {
    event.respondWith(networkFirst(req, SHELL, "./"));
    return;
  }
  event.respondWith(cacheFirst(req, SHELL));
});

async function networkFirst(req, cacheName, fallbackUrl) {
  const cache = await caches.open(cacheName);
  try {
    const res = await fetch(req);
    if (res && res.ok) cache.put(req, res.clone());
    return res;
  } catch (err) {
    const hit = await cache.match(req);
    if (hit) return hit;
    if (fallbackUrl) {
      const fallback = await cache.match(fallbackUrl);
      if (fallback) return fallback;
    }
    return new Response("Sem conexão e sem cópia em cache.", {
      status: 503,
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  }
}

async function cacheFirst(req, cacheName) {
  const cache = await caches.open(cacheName);
  const hit = await cache.match(req);
  if (hit) return hit;
  const res = await fetch(req);
  if (res && res.ok) cache.put(req, res.clone());
  return res;
}
