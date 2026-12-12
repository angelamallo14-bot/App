/* Service worker: la app funciona sin conexión una vez abierta */
const CACHE = 'miplan-v7';
const FILES = ['./', 'index.html', 'styles.css', 'data.js', 'plan.js', 'app.js', 'sueno.js', 'coach.js', 'clientes.js', 'hoy.js', 'ahora.js', 'feed.js', 'ia.js', 'wrapped.js', 'lux.js', 'boot.js', 'manifest.json', 'icon.svg', 'icon-180.png', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
/* Primero red (para ver siempre la última versión), y si no hay conexión, caché */
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(fetch(e.request).then(r => {
    const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); return r;
  }).catch(() => caches.match(e.request).then(m => m || caches.match('index.html'))));
});
