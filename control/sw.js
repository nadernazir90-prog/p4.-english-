/* All Under Control v11.1 offline app shell. Scope is intentionally limited to /control/. */
const CACHE_NAME = 'all-under-control-v11-1-pwa-1';
const PRECACHE_URLS = [
  "./index.html",
  "./manifest.json",
  "./icon-192.png",
  "./icon-512.png",
  "./apple-touch-icon.png",
  "./assets/xlsx.full.min.js",
  "./assets/pdf.min.js",
  "./assets/pdf.worker.min.js",
  "./assets/tesseract.min.js",
  "./assets/tesseract-worker.min.js",
  "./assets/tesseract-core-lstm.wasm.js",
  "./assets/tessdata/ara.traineddata.gz",
  "./assets/tessdata/eng.traineddata.gz",
  "./assets/fonts/cairo-400.ttf",
  "./assets/fonts/cairo-600.ttf",
  "./assets/fonts/cairo-700.ttf",
  "./assets/fonts/cairo-800.ttf",
  "./assets/fonts/cairo-900.ttf"
];
const APP_URL = new URL('./index.html', self.registration.scope).href;
const PRECACHE = new Set(PRECACHE_URLS.map(path => new URL(path, self.registration.scope).href));
self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    await cache.addAll(PRECACHE_URLS);
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.filter(name => name.startsWith('all-under-control-') && name !== CACHE_NAME).map(name => caches.delete(name)));
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  // Never cache any API/sync request or arbitrary user data.
  if (url.pathname.includes('/api/')) return;
  if (request.mode === 'navigate') {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE_NAME);
      const cached = await cache.match(APP_URL);
      if (cached) return cached;
      return fetch(request);
    })());
    return;
  }
  if (!PRECACHE.has(url.href)) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    const cached = await cache.match(request);
    if (cached) return cached;
    const response = await fetch(request);
    if (response.ok) await cache.put(request, response.clone());
    return response;
  })());
});
