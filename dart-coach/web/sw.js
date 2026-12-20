// Offline-Cache für die App. Bei jeder neuen Version VERSION erhöhen.
const VERSION = 'dart-coach-v7';
const DATEIEN = ['./', 'index.html', 'style.css', 'app.js', 'sprache.js', 'board.js', 'manifest.webmanifest',
  'logik/basis.js', 'logik/checkout.js', 'logik/x01.js', 'logik/cricket.js', 'logik/training.js',
  'logik/spiel.js', 'logik/sprachparser.js', 'logik/ansage.js', 'logik/statistik.js',
  'vision/geometrie.js', 'vision/erkennung.js', 'vision/ausrichten.js', 'vision/finden.js', 'kamera.js',
  'icons/icon.svg', 'icons/icon-192.png', 'icons/icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(DATEIEN)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
// Erst Netz (damit Updates ankommen), sonst Cache
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => {
    const kopie = r.clone();
    caches.open(VERSION).then(c => c.put(e.request, kopie));
    return r;
  }).catch(() => caches.match(e.request)));
});
