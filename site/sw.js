// Game Night service worker — you shouldn't need to edit this file.
// It always asks your server for the newest copy of each file and keeps it,
// so the games still work offline. To update a game, just upload its new files.
const CACHE = 'game-night';
const CORE = ['./', './index.html', './games.json', './manifest.webmanifest',
  './icons/icon-192.png', './icons/icon-512.png', './icons/maskable-512.png', './icons/apple-touch-icon.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Newest from the server when online (checked with the server, not the browser's own cache);
// the saved copy when offline.
self.addEventListener('fetch', e => {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin) return;
  e.respondWith(
    fetch(req.url, { cache: 'no-cache', credentials: 'same-origin' })
      .then(res => {
        if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req.url, copy)); }
        return res;
      })
      .catch(() =>
        caches.match(req.url, { ignoreSearch: true }).then(r =>
          r || (req.mode === 'navigate' ? caches.match('./') : Response.error())))
  );
});
