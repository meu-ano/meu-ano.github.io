/* Abre sempre a versão mais nova quando há internet; sem internet (ou lenta), usa a última guardada. */
const C = "meuano-v1", FILES = ["./", "manifest.webmanifest", "lib/supabase.js", "lib/nunito.woff2", "lib/fredoka.woff2", "icons/icon-192.png"];
self.addEventListener("install", e => { self.skipWaiting(); e.waitUntil(caches.open(C).then(c => c.addAll(FILES.map(f => new Request(f, { cache: "reload" }))))); });
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith("meuano-") && n !== C).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin) return;
  const nav = e.request.mode === "navigate", id = nav ? "./" : e.request;
  const net = fetch(nav ? "./" : e.request, { cache: "no-cache" }).then(async r => { if (r.ok && !r.redirected) await (await caches.open(C)).put(id, r.clone()); return r; });
  e.waitUntil(net.catch(() => { }));
  e.respondWith((async () => {
    const old = await caches.match(id);
    if (!old) return net;
    if (!nav) return old;
    return Promise.race([net.then(r => r.ok ? r : old, () => old), new Promise(r => setTimeout(() => r(old), 3000))]);
  })());
});
