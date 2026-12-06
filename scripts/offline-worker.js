/* The build script substitutes the exact release hash and local file list. */
const RELEASE = __RELEASE__;
const FILES = __PRECACHE__;
const scope = self.registration.scope;
const prefix = `ros-academy:${new URL(scope).pathname}:`;
const cacheName = prefix + RELEASE;
const entry = new URL('index.html', scope).href;
const paths = new Set(FILES.map(path => new URL(path, scope).href));

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(cacheName);
    try {
      await cache.addAll([...paths].map(url => new Request(url, { cache: 'reload', credentials: 'omit' })));
    } catch (error) {
      await caches.delete(cacheName);
      throw error;
    }
  })());
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    await self.clients.claim();
    for (const name of await caches.keys()) {
      if (name.startsWith(prefix) && name !== cacheName) await caches.delete(name);
    }
  })());
});
self.addEventListener('message', event => {
  if (event.data === 'activate-release') event.waitUntil(self.skipWaiting());
});
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin || !url.href.startsWith(scope)) return;
  const root = url.pathname === new URL(scope).pathname || url.pathname === new URL(entry).pathname;
  const key = request.mode === 'navigate' && root ? entry : url.href;
  if (!paths.has(key)) return;
  event.respondWith((async () => await (await caches.open(cacheName)).match(key) ?? fetch(request))());
});
