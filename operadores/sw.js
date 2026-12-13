/* App de operadores STU BUAP · service worker
   - Abre al instante desde el teléfono (también sin señal) y se actualiza en segundo plano.
   - Firebase se baja una sola vez y se guarda.
   - Solo limpia SUS versiones viejas (prefijo "erop-"); no toca Rol Operativo ni otras apps. */
const PREFIJO = "erop-";
const CACHE = PREFIJO + "v10"; // 6.0: logo Kroma Ops (camaleón en la rama) · 5.41: logo nuevo transparente · // 5.20: Hoy con emojis, Navegar, mapa en Mis reportes · 5.8: velocímetro de pantalla completa, Mis excesos, Registrar, 45 días
const BASE = ["./", "./index.html", "./manifest.json", "../logo-app.svg", "../icon-192.png", "../icon-512.png"];
const UNA_VEZ = ["www.gstatic.com"];

self.addEventListener("install", e => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(c => Promise.all(BASE.map(a => c.add(a).catch(() => {})))));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(k => Promise.all(k.map(x => x.startsWith(PREFIJO) && x !== CACHE ? caches.delete(x) : null))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  let url; try { url = new URL(req.url); } catch (x) { return; }
  if (url.hostname.endsWith("firebaseio.com") || url.hostname.endsWith("firebasedatabase.app") || url.hostname.includes("googleapis.com")) return;
  if (UNA_VEZ.includes(url.hostname) && url.pathname.startsWith("/firebasejs/")) {
    e.respondWith(caches.open(CACHE).then(async c => (await c.match(req.url)) || fetch(req).then(r => { if (r && r.ok) c.put(req.url, r.clone()); return r; })));
    return;
  }
  if (url.origin !== self.location.origin) return;
  e.respondWith(caches.open(CACHE).then(async c => {
    let guardado = await c.match(req.url, { ignoreSearch: req.mode === "navigate" });
    if (!guardado && req.mode === "navigate") guardado = await c.match("./index.html");
    const red = fetch(req.url, { cache: "no-cache" }).then(r => { if (r && r.ok && !r.redirected) c.put(req.url, r.clone()); return r; }).catch(() => null);
    if (guardado) { e.waitUntil(red); return guardado; }
    return (await red) || new Response("Sin señal y todavía no hay copia guardada. Abre la app una vez con internet.", { status: 503, headers: { "Content-Type": "text/plain; charset=utf-8" } });
  }));
});
self.addEventListener("notificationclick", e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(v => {
    const a = v.find(x => x.url.indexOf(self.registration.scope) === 0);
    return a ? a.focus() : self.clients.openWindow(self.registration.scope);
  }));
});
