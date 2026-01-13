// sw.js (production)
const VERSION = 'v1.0.0';
const APP_SHELL = `app-shell-${VERSION}`;
const RUNTIME_MODELS = `models-${VERSION}`;
const RUNTIME_JSON = `json-${VERSION}`;

const PRECACHE_URLS = [
  '/', '/multi_view.html', '/multi_view.js',
  '/manifest.json', '/offline.html',
  '/icons/icon-192.png', '/icons/icon-512.png',
  '/icons/icon-maskable-192.png', '/icons/icon-maskable-512.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(APP_SHELL).then((cache) => cache.addAll(PRECACHE_URLS))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.map((key) => {
      if (![APP_SHELL, RUNTIME_MODELS, RUNTIME_JSON].includes(key)) {
        return caches.delete(key);
      }
    }));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);

  // Models (glTF/bin) - Cache First with simple eviction
  if (url.pathname.match(/\.gltf$|\.bin$/)) {
    event.respondWith((async () => {
      const cache = await caches.open(RUNTIME_MODELS);
      const cached = await cache.match(event.request);
      if (cached) return cached;
      try {
        const res = await fetch(event.request);
        if (res.ok) {
          await cache.put(event.request, res.clone());
          const keys = await cache.keys();
          if (keys.length > 120) await cache.delete(keys[0]);
        }
        return res;
      } catch (e) {
        // no offline fallback for binary
        return cached || Response.error();
      }
    })());
    return;
  }

  // JSON (snapshot etc.) - Stale-While-Revalidate
  if (url.pathname.endsWith('.json')) {
    event.respondWith((async () => {
      const cache = await caches.open(RUNTIME_JSON);
      const cached = await cache.match(event.request);
      const network = fetch(event.request).then((res) => {
        if (res.ok) cache.put(event.request, res.clone());
        return res;
      }).catch(() => null);
      return cached || network || new Response('{}', {status:200});
    })());
    return;
  }

  // App Shell - Network falling back to cache & offline page
  if (url.pathname === '/multi_view.html') {
    event.respondWith((async () => {
      try {
        return await fetch(event.request);
      } catch {
        const cache = await caches.open(APP_SHELL);
        return (await cache.match('/multi_view.html')) || (await cache.match('/offline.html'));
      }
    })());
    return;
  }
});
