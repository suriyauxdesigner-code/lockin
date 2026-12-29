// Keeps the app usable without a signal: pages from the network first,
// everything with a fixed name from the cache first.
const V = 'lockin-v1', PICS = 'lockin-pics';
self.addEventListener('install', (e) => { e.waitUntil(caches.open(V).then((c) => c.addAll(['/', '/manifest.webmanifest', '/icons/icon-192.png'])).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((n) => n !== V && n !== PICS).map((n) => caches.delete(n)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  if (e.request.mode === 'navigate') {
    e.respondWith(fetch(e.request).then((r) => { if (r.ok) { const c = r.clone(); caches.open(V).then((x) => x.put('/', c)); } return r; }).catch(() => caches.match('/')));
    return;
  }
  const pic = /^\/(ex|food)\//.test(u.pathname);
  if (pic || /^\/(assets|icons)\//.test(u.pathname)) {
    e.respondWith(caches.match(e.request).then((hit) => hit || fetch(e.request).then((r) => { const t = r.headers.get('content-type') || ''; if (r.ok && !t.includes('text/html')) { const c = r.clone(); caches.open(pic ? PICS : V).then((x) => x.put(e.request, c)); } return r; })));
  }
});
