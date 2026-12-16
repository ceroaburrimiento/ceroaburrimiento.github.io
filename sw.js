/* =========================================================
   Service worker: deja jugar sin internet.
   Siempre intenta descargar lo último; si no hay conexión,
   usa la copia guardada. Así nunca se queda una versión vieja.
   ========================================================= */
const CACHE = "cero-aburrimiento-v2";

self.addEventListener("install", function () { self.skipWaiting(); });
self.addEventListener("activate", function (e) { e.waitUntil(self.clients.claim()); });

self.addEventListener("fetch", function (e) {
  const pet = e.request;
  if (pet.method !== "GET") return;
  const url = new URL(pet.url);
  const propia = url.origin === location.origin;
  const fuentes = url.hostname === "fonts.googleapis.com" || url.hostname === "fonts.gstatic.com" || url.hostname === "api.fontshare.com" || url.hostname === "cdn.fontshare.com";
  if (!propia && !fuentes) return; // el contador de visitas y lo demás, sin tocar
  e.respondWith(
    fetch(pet).then(function (resp) {
      if (resp && (resp.ok || resp.type === "opaque")) {
        const copia = resp.clone();
        caches.open(CACHE).then(function (c) { c.put(pet, copia); });
      }
      return resp;
    }).catch(function () {
      return caches.match(pet, { ignoreSearch: true }).then(function (r) {
        return r || caches.match(new URL("index.html", self.registration.scope).href);
      });
    })
  );
});
