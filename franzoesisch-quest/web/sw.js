// Offline-Cache: die App braucht kein Internet (nur die Spracherkennung im Browser kann Internet brauchen).
const CACHE = 'parole-quest-v1';
const FILES = ['./', 'index.html', 'style.css', 'inhalte/themen.js', 'inhalte/texte.js', 'inhalte/zitate.js', 'inhalte/dialoge.js', 'sprache.js', 'app.js', 'manifest.webmanifest', 'icons/icon.svg', 'icons/icon-192.png', 'icons/icon-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.match(e.request).then(r => r || fetch(e.request)));
});
