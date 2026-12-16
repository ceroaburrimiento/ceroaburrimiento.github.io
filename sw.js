/* =========================================================
   Service worker: deja jugar sin internet.
   Siempre intenta descargar lo último; si no hay conexión,
   usa la copia guardada. Así nunca se queda una versión vieja.
   ========================================================= */
const CACHE = "cero-aburrimiento-v3";

self.addEventListener("install", function () { self.skipWaiting(); });
self.addEventListener("activate", function (e) {
  // Borra las copias de versiones anteriores para no ocupar espacio
  e.waitUntil(caches.keys().then(function (nombres) {
    return Promise.all(nombres.filter(function (n) { return n !== CACHE; }).map(function (n) { return caches.delete(n); }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener("fetch", function (e) {
  const pet = e.request;
  if (pet.method !== "GET") return;
  const url = new URL(pet.url);
  const propia = url.origin === location.origin;
  const fuentes = url.hostname === "fonts.googleapis.com" || url.hostname === "fonts.gstatic.com" || url.hostname === "api.fontshare.com" || url.hostname === "cdn.fontshare.com";
  if (!propia && !fuentes) return; // el contador de visitas y lo demás, sin tocar
  // Las fuentes no cambian nunca: si ya están guardadas, salen al instante
  if (fuentes) {
    e.respondWith(
      caches.match(pet).then(function (r) {
        return r || fetch(pet).then(function (resp) {
          if (resp && (resp.ok || resp.type === "opaque")) {
            const copia = resp.clone();
            caches.open(CACHE).then(function (c) { c.put(pet, copia); });
          }
          return resp;
        });
      })
    );
    return;
  }

  // Lo demás: siempre lo último de internet; si internet va muy lento (más de 3 s)
  // o no hay, se usa la copia guardada para no hacer esperar
  const deInternet = fetch(pet).then(function (resp) {
    if (resp && resp.ok) {
      const copia = resp.clone();
      caches.open(CACHE).then(function (c) { c.put(pet, copia); });
    }
    return resp;
  });
  function copiaGuardada() {
    return caches.match(pet, { ignoreSearch: true });
  }
  e.respondWith(
    new Promise(function (resolver) {
      let hecho = false;
      const listo = function (r) { if (!hecho && r) { hecho = true; resolver(r); } };
      const espera = setTimeout(function () { copiaGuardada().then(listo); }, 3000);
      deInternet.then(function (r) { clearTimeout(espera); listo(r); }).catch(function () {
        clearTimeout(espera);
        // Sin internet: la copia guardada o, si no hay, el menú
        copiaGuardada().then(function (r) {
          return r || caches.match(new URL("index.html", self.registration.scope).href);
        }).then(function (r) {
          if (r) listo(r);
          else if (!hecho) { hecho = true; resolver(Response.error()); }
        });
      });
    })
  );
});
