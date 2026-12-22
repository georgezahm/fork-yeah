/* Shawki offline cache. Bump VERSION when you publish a new build. */
const VERSION = 'fy-2026-12-23-v3d13';
const ASSETS = 'fy-assets-' + VERSION; // a new build gets a fresh copy of the 3D, pictures, sounds and game
// Saved copy first (fast, works offline), then quietly fetch the newest copy for next time.
const fresh = (e, r) => e.respondWith(caches.open(ASSETS).then(c => c.match(r).then(m => { const net = fetch(r).then(res => { if (res.ok) c.put(r, res.clone()); return res; }); if (m) { e.waitUntil(net.catch(() => {})); return m; } return net; })));
const SHELL = ['./', './index.html', './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png', './icons/apple-touch-icon.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL))); self.skipWaiting(); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION && k !== 'fy-vendor' && k !== ASSETS).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const u = new URL(r.url);
  if (u.origin === location.origin) {
    if (r.mode === 'navigate') {
      e.respondWith(fetch(r).then(res => { const cp = res.clone(); caches.open(VERSION).then(c => c.put('./index.html', cp)); return res; }).catch(() => caches.match('./index.html')));
      return;
    }
    if (/\/data\//.test(u.pathname)) { // plans and prices: newest first, saved copy when offline
      e.respondWith(fetch(r).then(res => { if (res.ok) { const cp = res.clone(); caches.open(VERSION).then(c => c.put(r, cp)); } return res; }).catch(() => caches.match(r)));
      return;
    }
    if (/\/vendor\//.test(u.pathname)) { // label reader files: big, so saved only the first time they are used
      e.respondWith(caches.open('fy-vendor').then(c => c.match(r).then(m => m || fetch(r).then(res => { if (res.ok) c.put(r, res.clone()); return res; }))));
      return;
    }
    if (/\/game\/[^/]*\.(html|js)$/.test(u.pathname)) { // the game's own code: newest first, saved copy when offline
      e.respondWith(fetch(r).then(res => { if (res.ok) { const cp = res.clone(); caches.open(ASSETS).then(c => c.put(r, cp)); } return res; }).catch(() => caches.open(ASSETS).then(c => c.match(r))));
      return;
    }
    if (/\/(dress|food3d|icons3d|char3d|sound|3d|draco|game|clips)\//.test(u.pathname)) { fresh(e, r); return; } // 3D Shawki, pictures, sounds, game art and music
    e.respondWith(caches.match(r).then(m => m || fetch(r)));
    return;
  }
  if (u.hostname === 'cdn.jsdelivr.net' && /\/three@0\.160\.0\//.test(u.pathname)) { // the 3D engine, saved after first use
    fresh(e, r); return;
  }
  if (/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)) {
    e.respondWith(caches.match(r).then(m => m || fetch(r).then(res => { const cp = res.clone(); caches.open(VERSION).then(c => c.put(r, cp)); return res; })));
  }
});
