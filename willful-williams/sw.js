// Written by build.mjs. Edit src/sw.js instead.
const CACHE = 'ww-0c6c5a83d870', FILES = ["./app.css","./app.js","./config.js","./fonts/LICENSE.txt","./fonts/han.woff2","./fonts/kana.woff2","./fonts/latin.woff2","./icons/180.png","./icons/192.png","./icons/512.png","./","./manifest.webmanifest","./storage.js","./vendor/firebase.js","./vendor/fsrs.js","./vendor/pinyin.js","./words.js"];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('ww-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  if (u.origin !== location.origin || u.pathname.startsWith('/__/')) return; // Firebase's own sign-in pages
  e.respondWith(caches.open(CACHE).then(async c => await c.match(e.request.mode === 'navigate' ? './' : e.request, { ignoreSearch: true }) || fetch(e.request)));
});
