// Lets the installed game open offline. Always tries the network first, so a new version shows up
// right away, and falls back to the copy saved from the last visit.
const CACHE = 'frog';
addEventListener('install', () => skipWaiting());
addEventListener('activate', e => e.waitUntil(clients.claim()));
addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(registration.scope)) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      // no-cache: check that the browser's own copy is current, or new code could run with old art
      const res = await fetch(e.request, { cache: 'no-cache' });
      if (res.ok) e.waitUntil(cache.put(e.request, res.clone()));
      return res;
    } catch (offline) {
      return await cache.match(e.request, { ignoreSearch: true }) || Response.error();
    }
  })());
});
