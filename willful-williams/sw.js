// Written by build.mjs. Edit src/sw.js instead.
const CACHE = 'ww-43426e469748', FONTS = 'ww-fonts', FILES = ["./app.css","./app.js","./config.js","./icons/180.png","./icons/192.png","./icons/512.png","./","./manifest.webmanifest","./storage.js","./vendor/firebase.js","./vendor/fsrs.js","./vendor/pinyin.js","./words.js"];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('ww-') && k !== CACHE && k !== FONTS).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  if (/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname))
    return e.respondWith(caches.open(FONTS).then(async c => await c.match(e.request) || fetch(e.request).then(r => { if (r.ok) c.put(e.request, r.clone()); return r })));
  if (u.origin !== location.origin || u.pathname.startsWith('/__/')) return; // Firebase's own sign-in pages
  e.respondWith(caches.open(CACHE).then(async c => await c.match(e.request.mode === 'navigate' ? './' : e.request, { ignoreSearch: true }) || fetch(e.request)));
});
