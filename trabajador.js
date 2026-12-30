// Guarda el juego en el dispositivo para instalarlo y jugar sin conexión. Primero la red; si falla, la copia.
const COPIA = 'calima-57r-personajes';
self.addEventListener('install', e => e.waitUntil(caches.open(COPIA).then(c => c.addAll(['./', 'index.html', 'css/juego.css', 'calima.webmanifest'])).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(l => Promise.all(l.filter(k => k.startsWith('calima-') && k !== COPIA).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const guardar = r => { if (r.ok) { const copia = r.clone(); caches.open(COPIA).then(c => c.put(e.request, copia)); } return r; };
  // Texturas y modelos no cambian dentro de una misma versión: de la copia, si está
  if (u.pathname.includes('/recursos/')) e.respondWith(caches.match(e.request).then(r => r || fetch(e.request).then(guardar)));
  else e.respondWith(fetch(e.request).then(guardar).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
