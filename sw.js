// يخلي الموقع يفتح حتى لو النت ضعيف أو مقطوع
const V = 'ahmed-v6';
const CORE = ['./', './assets/tw.css', './assets/icon-192.png', './assets/icon-512.png', './assets/manifest.webmanifest', './assets/logo.webp', './offline.html', './assets/logo-mark.webp'];
const CDN = /(^|\.)(cdnjs\.cloudflare\.com|cdn\.jsdelivr\.net|fonts\.googleapis\.com|fonts\.gstatic\.com)$/;

self.addEventListener('install', e => {
  e.waitUntil(caches.open(V).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const u = new URL(r.url);
  if (r.headers.has('range') || u.pathname.endsWith('.mp4') || u.pathname.endsWith('.pdf')) return;
  if (r.mode === 'navigate') {
    const key = u.origin + u.pathname;
    e.respondWith(fetch(r).then(res => { if (res.ok) { const cp = res.clone(); caches.open(V).then(c => c.put(key, cp)); } return res; })
      .catch(async () => (await caches.match(key)) || (u.pathname.endsWith('/') && await caches.match('./')) || (await caches.match('./offline.html'))));
    return;
  }
  if (u.origin !== location.origin && !CDN.test(u.hostname)) return;
  e.respondWith(caches.open(V).then(async c => {
    const hit = await c.match(r);
    const net = fetch(r).then(res => { if (res.ok || res.type === 'opaque') c.put(r, res.clone()); return res; }).catch(() => hit);
    return hit || net;
  }));
});
