// The game that lived at village.html was removed (Dec 30, 2026). Phones that had opened it
// kept an offline copy; this deletes that copy and then switches itself off. Keep this file.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.filter((n) => n.startsWith("village-")).map((n) => caches.delete(n)));
    const pages = await self.clients.matchAll({ type: "window" });
    await self.registration.unregister();
    await Promise.all(pages.map((p) => p.navigate(p.url).catch(() => {})));
  })());
});
