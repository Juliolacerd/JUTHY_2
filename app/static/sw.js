const CACHE_NAME = "juthy-shell-v10";
const SHELL_ASSETS = [
  "./",
  "index.html",
  "styles.css?v=10",
  "app.js?v=10",
  "manifest.webmanifest",
  "assets/avatar-star.png",
  "assets/calendar-star.png",
  "assets/avatar-user.png",
  "assets/bg-glow.svg",
  "assets/icon-home.svg",
  "assets/icon-home-active.svg",
  "assets/icon-dumbbell.svg",
  "assets/icon-dumbbell-active.svg",
  "assets/icon-apple.svg",
  "assets/icon-apple-active.svg",
  "assets/icon-user.svg",
  "assets/icon-user-active.svg",
  "assets/icon-plus.svg",
  "assets/icon-settings.svg",
  "assets/icon-award.svg",
  "assets/icon-trophy.svg",
  "assets/icon-star.svg"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(SHELL_ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);

  if (url.pathname.startsWith("/api/")) {
    event.respondWith(
      fetch(event.request).catch(() => caches.match(event.request))
    );
    return;
  }

  // Network-first for shell code so edits appear immediately, cache-first for static assets
  const isAsset = url.pathname.includes("/assets/");
  if (isAsset) {
    event.respondWith(
      caches.match(event.request).then((cached) => cached || fetch(event.request))
    );
    return;
  }

  event.respondWith(
    fetch(event.request)
      .then((response) => {
        const copy = response.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
        return response;
      })
      .catch(() => caches.match(event.request))
  );
});
