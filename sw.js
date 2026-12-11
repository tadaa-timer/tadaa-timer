// Service worker: makes the app installable and lets it work offline.
//
// Requests go to the network first, so changes show up right away. The
// cached copy is only used when the network is unavailable (offline).
// The "Refresh app" button in the settings (installed app only) asks the
// browser to check for a new version of this file, then reloads.
// Bump CACHE_VERSION when the list of files below changes.

const CACHE_VERSION = "v4";
const CACHE_NAME = `tadaa-timer-${CACHE_VERSION}`;

const APP_FILES = [
  "./",
  "index.html",
  "manifest.webmanifest",
  "css/style.css",
  "js/effects.js",
  "js/ambient.js",
  "js/animations.js",
  "js/pwa.js",
  "js/app.js",
  "icons/icon-192.png",
  "icons/icon-512.png",
  "icons/icon-maskable-512.png",
  "icons/apple-touch-icon.png",
  "icons/favicon-32.png",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) =>
        cache.addAll(APP_FILES.map((url) => new Request(url, { cache: "reload" }))),
      )
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((names) =>
        Promise.all(
          names
            .filter((n) => n.startsWith("tadaa-timer-") && n !== CACHE_NAME)
            .map((n) => caches.delete(n)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const sameOrigin = new URL(request.url).origin === location.origin;
  if (request.method !== "GET" || !sameOrigin) return;

  event.respondWith(
    // "no-cache" asks the server whether the file changed instead of using
    // the browser's HTTP cache (GitHub Pages allows 10 minutes), so a reload
    // always shows the newest version. The plain URL is used because a
    // navigation request can't be copied with different options.
    fetch(request.url, { cache: "no-cache" })
      .then((response) => {
        if (response.ok) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
        }
        return response;
      })
      .catch(async () => {
        // Offline: use the cached copy. Ignore the query string so that
        // e.g. index.html?play=train-ride still finds index.html.
        const cached = await caches.match(request, { ignoreSearch: true });
        return cached || Response.error();
      }),
  );
});
