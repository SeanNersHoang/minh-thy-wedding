// Offline support for Little Lotus Village: the game opens and plays with no connection.
// Registered by village.html for that page only, so the rest of the site is not affected.
// Saved games never pass through here: they live in the page's own storage.
const PREFIX = "village-";
// The page first, then every file it uses. Add new files here (without ?v=).
const SHELL = [
  "village.html",
  "css/village.css",
  "js/village.js",
  "js/village-world.js",
  "js/village-data.js",
  "js/village-audio.js",
  "js/engine-3d.js",
  "assets/icons/favicon.svg",
  "assets/icons/favicon-32.png",
  "assets/icons/apple-touch-icon.png",
];
// Same version as the import map in village.html and the import in js/engine-3d.js.
const LIBS = [
  "https://cdn.jsdelivr.net/npm/three@0.169.0/build/three.module.js",
  "https://cdn.jsdelivr.net/npm/three@0.169.0/examples/jsm/math/SimplexNoise.js",
  "https://cdn.jsdelivr.net/npm/three@0.169.0/examples/jsm/postprocessing/EffectComposer.js",
  "https://cdn.jsdelivr.net/npm/three@0.169.0/examples/jsm/postprocessing/GTAOPass.js",
  "https://cdn.jsdelivr.net/npm/three@0.169.0/examples/jsm/postprocessing/MaskPass.js",
  "https://cdn.jsdelivr.net/npm/three@0.169.0/examples/jsm/postprocessing/Pass.js",
  "https://cdn.jsdelivr.net/npm/three@0.169.0/examples/jsm/postprocessing/RenderPass.js",
  "https://cdn.jsdelivr.net/npm/three@0.169.0/examples/jsm/postprocessing/ShaderPass.js",
  "https://cdn.jsdelivr.net/npm/three@0.169.0/examples/jsm/postprocessing/UnrealBloomPass.js",
  "https://cdn.jsdelivr.net/npm/three@0.169.0/examples/jsm/shaders/CopyShader.js",
  "https://cdn.jsdelivr.net/npm/three@0.169.0/examples/jsm/shaders/GTAOShader.js",
  "https://cdn.jsdelivr.net/npm/three@0.169.0/examples/jsm/shaders/LuminosityHighPassShader.js",
  "https://cdn.jsdelivr.net/npm/three@0.169.0/examples/jsm/shaders/PoissonDenoiseShader.js",
];
const FONTS = "https://fonts.googleapis.com/css2?family=Fredoka:wght@400;500;600;700&display=swap"; // same address as in village.html

// How it works
// - The app's own files are saved as one complete set. A new version is swapped in only
//   once every file has arrived, so old and new files never mix.
// - The app always opens from the saved set, without waiting for the network. A newer set is
//   looked for in the background (unchanged files cost almost nothing) and opens next time.
//   Only when nothing is saved yet does opening wait, for at most SLOW_MS.
// - Other apps share this address, so only caches starting with PREFIX are ever touched.
const META = PREFIX + "meta";
const LIBS_CACHE = PREFIX + "libs";
const FONTS_CACHE = PREFIX + "fonts";
const SLOW_MS = 2500;
const abs = (p) => new URL(p, self.location).href;
const SHELL_URLS = SHELL.map(abs);
const PAGE = SHELL_URLS[0];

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
  await useNewest();
  if (navigator.onLine !== false) {
    const check = checkForUpdate().catch(() => {});
    event.waitUntil(check);
    if (!(await getName("current"))) {
      await Promise.race([check, new Promise((r) => setTimeout(r, SLOW_MS))]);
      await useNewest();
    }
  }
  return (await fromApp(PAGE)) || fetch(event.request);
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
    if (url.origin + url.pathname === PAGE) event.respondWith(openPage(event));
  }
  else if (url.origin === self.location.origin) {
    if (url.href.startsWith(abs("./"))) event.respondWith(appFile(request));
  } else if (LIBS.includes(url.href)) event.respondWith(savedFirst(LIBS_CACHE, url.href));
  else if (url.href === FONTS || url.origin === "https://fonts.gstatic.com") {
    event.respondWith(savedFirst(FONTS_CACHE, url.href).catch(() => Response.error()));
  }
});
