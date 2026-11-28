/* maux des mots · service worker : tout est gardé sur l'appareil pour fonctionner hors ligne */
const CACHE = 'mdm-v3'; // change ce numéro à chaque mise à jour
const FILES = [
 "./",
 "./index.html",
 "./manifest.json",
 "./apple-touch-icon.png",
 "./icon-192.png",
 "./icon-512.png",
 "./icon-maskable-512.png",
 "./icon.svg"
];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('mdm-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim())
    .then(() => self.clients.matchAll()).then(cl => cl.forEach(c => c.postMessage({ type: 'cached' }))));
});
self.addEventListener('fetch', e => {
  const req = e.request; if (req.method !== 'GET') return;
  const url = new URL(req.url); if (url.origin !== location.origin) return;
  e.respondWith(caches.match(req, { ignoreSearch: true }).then(hit => hit || fetch(req).then(res => {
    if (res && res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
    return res;
  }).catch(() => req.mode === 'navigate' ? caches.match('./index.html') : undefined)));
});
