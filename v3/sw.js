/* Shawki v3 (lives in /v3/ next to v2). Its own cache names, so it never touches v2's saved files. */
const PRE = 'shawki-v3-';
const VERSION = PRE + '2026-12-22';
const VENDOR = PRE + 'vendor';
const SHELL = ['./', './index.html', './plus.html', './manifest.webmanifest', './plus.webmanifest', './icons/icon-192.png', './icons/icon-512.png', './icons/apple-touch-icon.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL))); self.skipWaiting(); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith(PRE) && k !== VERSION && k !== VENDOR).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const u = new URL(r.url);
  if (u.origin === location.origin) {
    if (r.mode === 'navigate') {
      const page = /plus\.html$/.test(u.pathname) ? './plus.html' : './index.html';
      e.respondWith(fetch(r).then(res => { const cp = res.clone(); caches.open(VERSION).then(c => c.put(page, cp)); return res; }).catch(() => caches.match(page)));
      return;
    }
    if (/\/data\//.test(u.pathname)) {
      e.respondWith(fetch(r).then(res => { if (res.ok) { const cp = res.clone(); caches.open(VERSION).then(c => c.put(r, cp)); } return res; }).catch(() => caches.match(r)));
      return;
    }
    if (/\/vendor\//.test(u.pathname)) {
      e.respondWith(caches.open(VENDOR).then(c => c.match(r).then(m => m || fetch(r).then(res => { if (res.ok) c.put(r, res.clone()); return res; }))));
      return;
    }
    e.respondWith(caches.match(r).then(m => m || fetch(r)));
    return;
  }
  if (/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)) {
    e.respondWith(caches.match(r).then(m => m || fetch(r).then(res => { const cp = res.clone(); caches.open(VERSION).then(c => c.put(r, cp)); return res; })));
  }
});
