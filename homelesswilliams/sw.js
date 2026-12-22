// Offline support for HomelessWilliams: the planner opens and works with no connection.
// Plans never pass through here: they live in the page's own storage and in Firestore.
const PREFIX = "homelesswilliams-";
const SHELL = ["index.html", "styles.css", "favicon.svg", "manifest.webmanifest", "icons/icon-192.png", "icons/icon-512.png", "icons/apple-touch-icon.png",
  "js/advisor.js",
  "js/app.js",
  "js/autofill.js",
  "js/autowalls.js",
  "js/build3d.js",
  "js/catalog.js",
  "js/cloud-sync.js",
  "js/editor2d.js",
  "js/firebase-config.js",
  "js/house-data.js",
  "js/patios.js",
  "js/planner.js",
  "js/render3d.js",
  "js/site.js",
];
// Same addresses as the imports in js/ and the modulepreload links in index.html.
const LIBS = [
  "https://cdn.jsdelivr.net/npm/three@0.169.0/build/three.module.min.js",
  "https://www.gstatic.com/firebasejs/11.6.0/firebase-app.js",
  "https://www.gstatic.com/firebasejs/11.6.0/firebase-auth.js",
  "https://www.gstatic.com/firebasejs/11.6.0/firebase-firestore.js",
];
const FONTS = "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@600;700;800&display=swap"; // same address as in index.html

// How it works
// - The app's own files are saved as one complete set. A new version is swapped in only
//   once every file has arrived, so old and new files never mix.
// - Opening the app with a connection checks for a newer set first (unchanged files cost
//   almost nothing), so fixes arrive at once. With no connection, or one too slow to
//   answer within SLOW_MS, the saved set opens instead and any update waits for next time.
// - Other apps share this address, so only caches starting with PREFIX are ever touched.
const META = PREFIX + "meta";
const LIBS_CACHE = PREFIX + "libs";
const FONTS_CACHE = PREFIX + "fonts";
const SLOW_MS = 2500;
const abs = (p) => new URL(p, self.location).href;
const SHELL_URLS = SHELL.map(abs);

const getName = async (key) => (await (await caches.open(META)).match(abs(key)))?.text();
const setName = async (key, name) => (await caches.open(META)).put(abs(key), new Response(name));
const clearName = async (key) => (await caches.open(META)).delete(abs(key));

const sameFile = (a, b) => {
  const tag = (r) => r?.headers.get("etag") || r?.headers.get("last-modified");
  return !!tag(a) && tag(a) === tag(b);
};

// Download the full set; keep it as "next" if anything differs from the set in use.
let checking = null;
function checkForUpdate() {
  checking ||= (async () => {
    const files = await Promise.all(SHELL_URLS.map(async (url) => {
      const res = await fetch(url, { cache: "no-cache" });
      if (!res.ok || res.redirected) throw new Error(`${url}: ${res.status}`);
      return [url, res];
    }));
    const name = await getName("current");
    if (name) {
      const cur = await caches.open(name);
      const same = await Promise.all(files.map(async ([url, res]) => sameFile(await cur.match(url), res)));
      if (same.every(Boolean)) return;
    }
    const next = `${PREFIX}app-${Date.now()}`;
    const cache = await caches.open(next);
    await Promise.all(files.map(([url, res]) => cache.put(url, res)));
    await setName("next", next);
  })().finally(() => { checking = null; });
  return checking;
}

async function useNewest() {
  const next = await getName("next");
  if (!next) return;
  const old = await getName("current");
  await setName("current", next);
  await clearName("next");
  if (old && old !== next) await caches.delete(old);
}

async function openPage(event) {
  if (navigator.onLine !== false) {
    const check = checkForUpdate().catch(() => {});
    event.waitUntil(check);
    await Promise.race([check, new Promise((r) => setTimeout(r, SLOW_MS))]);
  }
  await useNewest();
  return (await fromApp(abs("index.html"))) || fetch(event.request);
}

async function fromApp(url) {
  const name = await getName("current");
  return name ? (await caches.open(name)).match(url, { ignoreSearch: true, ignoreVary: true }) : undefined;
}

async function appFile(request) {
  const hit = await fromApp(request.url);
  if (hit) return hit;
  const res = await fetch(request);
  const name = await getName("current");
  // A file missing from SHELL still gets saved the first time it's used.
  if (name && res.ok && /\.(js|css|svg|png|webmanifest)$/.test(new URL(request.url).pathname)) {
    await (await caches.open(name)).put(request.url, res.clone());
  }
  return res;
}

// Files at these addresses never change, so the saved copy is always right.
async function savedFirst(cacheName, url) {
  const cache = await caches.open(cacheName);
  const hit = await cache.match(url, { ignoreVary: true });
  if (hit) return hit;
  const res = await fetch(url, { mode: "cors", credentials: "omit" });
  if (res.ok) await cache.put(url, res.clone());
  return res;
}

// The font list plus the Latin files it points to. Without them the app uses the phone's own fonts.
async function saveFonts() {
  const css = await (await savedFirst(FONTS_CACHE, FONTS)).text();
  const files = [...css.matchAll(/\/\* latin \*\/[^}]*?url\((https:[^)]+)\)/g)].map((m) => m[1]);
  await Promise.all([...new Set(files)].map((url) => savedFirst(FONTS_CACHE, url)));
}

self.addEventListener("install", (event) => {
  event.waitUntil((async () => {
    await Promise.all([checkForUpdate(), ...LIBS.map((url) => savedFirst(LIBS_CACHE, url))]);
    if (!(await getName("current"))) await useNewest();
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    const keep = [META, LIBS_CACHE, FONTS_CACHE, await getName("current"), await getName("next")];
    const names = await caches.keys();
    await Promise.all(names.filter((n) => n.startsWith(PREFIX) && !keep.includes(n)).map((n) => caches.delete(n)));
    const libs = await caches.open(LIBS_CACHE);
    for (const req of await libs.keys()) if (!LIBS.includes(req.url)) await libs.delete(req);
    await self.clients.claim();
    await Promise.race([saveFonts().catch(() => {}), new Promise((r) => setTimeout(r, 10000))]);
  })());
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (request.mode === "navigate") {
    if ([abs("./"), abs("index.html")].includes(url.origin + url.pathname)) event.respondWith(openPage(event));
  }
  else if (url.origin === self.location.origin) {
    if (url.href.startsWith(abs("./"))) event.respondWith(appFile(request));
  } else if (LIBS.includes(url.href)) event.respondWith(savedFirst(LIBS_CACHE, url.href));
  else if (url.href === FONTS || url.origin === "https://fonts.gstatic.com") {
    event.respondWith(savedFirst(FONTS_CACHE, url.href).catch(() => Response.error()));
  }
});
