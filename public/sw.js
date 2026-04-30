// Minimal Service Worker to satisfy PWA install requirements
self.addEventListener("install", (event) => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener("fetch", (event) => {
  // We just let the browser handle all network requests normally.
  // A fetch listener is strictly required by Chromium to trigger the install prompt.
});
