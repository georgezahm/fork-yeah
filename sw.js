/* Shawki offline cache. Bump VERSION when you publish a new build. */
const VERSION = 'fy-2026-12-22-v3d2';
const SHELL = ['./', './index.html', './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png', './icons/apple-touch-icon.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL))); self.skipWaiting(); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION && k !== 'fy-vendor' && k !== 'fy-assets').map(k => caches.delete(k)))).then(() => self.clients.claim()));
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
    if (/\/(dress|food3d|sound|3d|draco|game)\//.test(u.pathname)) { // 3D Shawki, pictures, sounds and Slice Party: saved the first time they are used
      e.respondWith(caches.open('fy-assets').then(c => c.match(r).then(m => m || fetch(r).then(res => { if (res.ok) c.put(r, res.clone()); return res; }))));
      return;
    }
    e.respondWith(caches.match(r).then(m => m || fetch(r)));
    return;
  }
  if (u.hostname === 'cdn.jsdelivr.net' && /\/three@0\.160\.0\//.test(u.pathname)) { // the 3D engine, saved after first use
    e.respondWith(caches.open('fy-assets').then(c => c.match(r).then(m => m || fetch(r).then(res => { if (res.ok) c.put(r, res.clone()); return res; }))));
    return;
  }
  if (/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)) {
    e.respondWith(caches.match(r).then(m => m || fetch(r).then(res => { const cp = res.clone(); caches.open(VERSION).then(c => c.put(r, cp)); return res; })));
  }
});
