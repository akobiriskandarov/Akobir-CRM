// Internet bor bo'lsa har doim yangi nusxa, yo'q bo'lsa saqlangani ochiladi.
const N = 'ovozli-1';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok) { const c = r.clone(); e.waitUntil(caches.open(N).then(k => k.put(e.request, c))); }
    return r;
  }).catch(async () => (await caches.match(e.request)) || Response.error()));
});
