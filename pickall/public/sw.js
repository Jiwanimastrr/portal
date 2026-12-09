const CACHE = 'pickall-offline-v6';
const ROOT = '/pickall/';
const pages = ['', 'random/', 'order/', 'seats/', 'groups/'].map(path => ROOT + path);

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll([...pages, ROOT + 'manifest.json', ROOT + 'willgrow-logo.png']);
    const assets = new Set();
    for (const path of pages) {
      const html = await (await cache.match(path)).text();
      for (const match of html.matchAll(/(?:src|href)="(\/pickall\/_next\/static\/[^"]+)"/g)) {
        assets.add(match[1].replaceAll('&amp;', '&'));
      }
    }
    await cache.addAll([...assets]);
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key.startsWith('pickall-') && key !== CACHE) await caches.delete(key);
    }
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);
  if (event.request.method !== 'GET' || url.origin !== location.origin || !url.pathname.startsWith(ROOT)) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const response = await fetch(event.request);
      if (response.ok) await cache.put(event.request, response.clone());
      return response;
    } catch (error) {
      const saved = await cache.match(event.request);
      if (saved) return saved;
      if (event.request.mode === 'navigate') return await cache.match(url.pathname) || await cache.match(ROOT);
      throw error;
    }
  })());
});
