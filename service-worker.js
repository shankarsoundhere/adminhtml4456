const CACHE_PREFIX = "shankar-admin-";
const CACHE_NAME = "shankar-admin-v6";
const BASE = new URL("./", self.location).href;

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

function normalizeKey(request) {
  const url = new URL(request.url);
  return url.origin + url.pathname;
}

function offlinePage() {
  return new Response(
    `<!DOCTYPE html>
    <html lang="hi">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width,initial-scale=1">
      <title>Offline</title>
      <style>
        body {
          margin:0;
          height:100vh;
          display:flex;
          align-items:center;
          justify-content:center;
          text-align:center;
          font-family:Arial,sans-serif;
          background:#f1f3f6;
        }
        h2 { color:#222; }
        button {
          padding:10px 18px;
          font-size:15px;
          border:0;
          border-radius:6px;
          background:#28a745;
          color:#fff;
          cursor:pointer;
        }
      </style>
    </head>
    <body>
      <div>
        <div style="font-size:55px">📡</div>
        <h2>इंटरनेट उपलब्ध नहीं है</h2>
        <p>कृपया इंटरनेट चालू करके दोबारा कोशिश करें।</p>
        <button type="button" onclick="location.reload()">दोबारा खोलें</button>
      </div>
    </body>
    </html>`,
    {
      headers: { "Content-Type": "text/html; charset=UTF-8" }
    }
  );
}

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(async (cache) => {
      await Promise.allSettled(
        FILES_TO_CACHE.map(async (file) => {
          const fullUrl = new URL(file, BASE).href;
          const res = await fetch(new Request(fullUrl, { cache: "reload" }));
          if (res && res.ok) {
            await cache.put(
              new URL(fullUrl).origin + new URL(fullUrl).pathname,
              res
            );
          }
        })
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

async function updateCache(request) {
  const response = await fetch(request);
  if (response && response.ok && response.type === "basic") {
    const cache = await caches.open(CACHE_NAME);
    await cache.put(normalizeKey(request), response.clone());
  }
  return response;
}

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;

  const url = new URL(request.url);

  // Firebase JS SDK v10.7.0 की स्थिर फाइलें कैश करें (लाइव डेटा नहीं)
  const isFirebaseSdk =
    url.origin === "https://www.gstatic.com" &&
    url.pathname.startsWith("/firebasejs/10.7.0/");

  if (isFirebaseSdk) {
    event.respondWith(
      caches.open(CACHE_NAME).then(async (cache) => {
        const cached = await cache.match(reqOrKey(request));
        if (cached) return cached;

        try {
          const res = await fetch(request);
          if (res && res.ok && res.type === "cors") {
            cache.put(request, res.clone());
          }
          return res;
        } catch {
          return Response.error();
        }
      })
    );
    return;
  }

  // केवल अपने Admin फोल्डर की फाइलें (Firestore, Auth और Translate सीधे नेटवर्क से)
  if (url.origin !== self.location.origin) return;
  if (!request.url.startsWith(self.registration.scope)) return;

  const key = normalizeKey(request);

  if (request.mode === "navigate") {
    const networkUpdate = updateCache(request).catch(() => null);
    event.waitUntil(networkUpdate.then(() => undefined));

    event.respondWith(
      (async () => {
        const cache = await caches.open(CACHE_NAME);
        const cached =
          (await cache.match(key)) ||
          (await cache.match(request, { ignoreSearch: true }));

        if (cached) return cached;

        const fresh = await networkUpdate;
        return (
          fresh ||
          (await cache.match(new URL("./index.html", BASE).href)) ||
          offlinePage()
        );
      })()
    );
    return;
  }

  event.respondWith(
    (async () => {
      const cache = await caches.open(CACHE_NAME);
      const cached =
        (await cache.match(key)) ||
        (await cache.match(request, { ignoreSearch: true }));

      if (cached) {
        event.waitUntil(updateCache(request).catch(() => undefined));
        return cached;
      }

      try {
        return await updateCache(request);
      } catch {
        return new Response("", { status: 503 });
      }
    })()
  );
});

function reqOrKey(request) {
  return request;
}
