const CACHE_PREFIX = "shankar-admin-";
const CACHE_NAME = "shankar-admin-v5";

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

  // 1) Firebase JS SDK v10.7.0 की स्थिर कोड फाइलें कैश करें (लाइव डेटा नहीं)
  const isFirebaseSdk =
    url.origin === "https://www.gstatic.com" &&
    url.pathname.startsWith("/firebasejs/10.7.0/");

  if (isFirebaseSdk) {
    event.respondWith(
      caches.open(CACHE_NAME).then(async (cache) => {
        const cached = await cache.match(req);
        if (cached) return cached;

        try {
          const res = await fetch(req);
          if (res && res.ok && res.type === "cors") {
            cache.put(req, res.clone());
          }
          return res;
        } catch {
          return Response.error();
        }
      })
    );
    return;
  }

  // 2) केवल अपने Admin फोल्डर की फाइलें (Firestore, Auth और Translate सीधे नेटवर्क से)
  if (url.origin !== self.location.origin) return;
  if (!req.url.startsWith(self.registration.scope)) return;

  const cacheKey = url.origin + url.pathname;

  // Stale-While-Revalidate: कैश से तुरंत खोलें, बैकग्राउंड में नया अपडेट लाएँ
  const networkFetch = fetch(req)
    .then(async (res) => {
      if (res && res.ok && res.type === "basic") {
        const cache = await caches.open(CACHE_NAME);
        await cache.put(cacheKey, res.clone());
      }
      return res;
    })
    .catch(() => null);

  event.waitUntil(networkFetch);

  event.respondWith(
    caches.open(CACHE_NAME).then(async (cache) => {
      const cached =
        (await cache.match(cacheKey)) ||
        (await cache.match(req, { ignoreSearch: true }));

      if (cached) {
        return cached;
      }

      const fresh = await networkFetch;
      if (fresh) return fresh;

      if (req.mode === "navigate") {
        const fallback = await cache.match("./index.html");
        if (fallback) return fallback;
      }

      return Response.error();
    })
  );
});
