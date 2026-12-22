const CACHE_PREFIX = "shankar-admin-";
const CACHE_NAME = "shankar-admin-v2";

const FILES_TO_CACHE = [
  "./",
  "./index.html",
  "./dashboard.html",
  "./devices.html",
  "./password.html",
  "./change.html",
  "./light-name.html",
  "./light.html",
  "./pandal-name.html",
  "./pandal.html",
  "./jharkila.html",
  "./abakya.html",
  "./abakya_trash.html",
  "./bakaya.html",
  "./bakaya_trash.html",
  "./sound.html",
  "./trash.html",
  "./firebase.js",
  "./admin-guard.js",
  "./pwa.js",
  "./manifest.json",
  "./icon-192.png",
  "./icon-512.png"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(async (cache) => {
      await Promise.allSettled(
        FILES_TO_CACHE.map((url) =>
          cache.add(new Request(url, { cache: "reload" })).catch(() => null)
        )
      );
    })
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys.map((key) => {
            if (key.startsWith(CACHE_PREFIX) && key !== CACHE_NAME) {
              return caches.delete(key);
            }
            return null;
          })
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "SKIP_WAITING") {
    self.skipWaiting();
  }
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (!req.url.startsWith(self.registration.scope)) return;

  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res && res.ok && res.type === "basic") {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
        }
        return res;
      })
      .catch(async () => {
        const cache = await caches.open(CACHE_NAME);
        return (
          (await cache.match(req, { ignoreSearch: true })) ||
          (req.mode === "navigate" ? await cache.match("./index.html") : null) ||
          Response.error()
        );
      })
  );
});
