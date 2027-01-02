const CACHE = 'ai-dianfeng-v20270102-cloud10-histcard';
const CORE = ['./', 'index.html', 'manifest.json', 'icon-ai-192.png', 'icon-ai-512.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== self.location.origin) return;
  // snapshot.json: network first so rankings stay fresh, cache as offline fallback
  if (url.pathname.endsWith('snapshot.json')) {
    e.respondWith(fetch(e.request,{cache:'no-store'}).then(r => {
      const copy = r.clone();
      caches.open(CACHE).then(c => c.put('snapshot.json', copy));
      return r;
    }).catch(() => caches.match('snapshot.json')));
    return;
  }
  // page shell: network first, fall back to cache offline
  e.respondWith(fetch(e.request,{cache:'no-store'}).then(r => {
    const copy = r.clone();
    caches.open(CACHE).then(c => c.put(e.request, copy));
    return r;
  }).catch(() => caches.match(e.request).then(m => m || caches.match('index.html'))));
});
