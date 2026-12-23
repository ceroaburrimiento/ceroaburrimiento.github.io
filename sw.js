/* =========================================================
   Service worker: deja jugar sin internet.
   Siempre intenta descargar lo último; si no hay conexión,
   usa la copia guardada. Así nunca se queda una versión vieja.
   ========================================================= */
const CACHE = "cero-aburrimiento-v17";

self.addEventListener("install", function () { self.skipWaiting(); });
self.addEventListener("activate", function (e) {
  // Borra las copias de versiones anteriores para no ocupar espacio
  e.waitUntil(caches.keys().then(function (nombres) {
    return Promise.all(nombres.filter(function (n) { return n !== CACHE; }).map(function (n) { return caches.delete(n); }));
  }).then(function () { return self.clients.claim(); }));
});

function pausa(ms) {
  return new Promise(function (ok) { setTimeout(ok, ms); });
}

// Manda al menú guardado (primero el de su idioma). Si no hay ninguno guardado, no devuelve nada
function irAlMenu(url) {
  const idioma = (url.pathname.match(/^\/(en|pt|fr)\//) || [""])[0];
  const menus = (idioma ? [idioma, idioma + "index.html"] : []).concat(["/", "/index.html"])
    .filter(function (m) { return m !== url.pathname; });
  return menus.reduce(function (antes, m) {
    return antes.then(function (r) {
      return r || caches.match(url.origin + m).then(function (c) { return c && Response.redirect(url.origin + m, 302); });
    });
  }, Promise.resolve(null));
}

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
  // Si la conexión se corta un momento, se vuelve a intentar dos veces antes de rendirse
  const deInternet = fetch(pet).catch(function () {
    return pausa(250).then(function () { return fetch(pet); });
  }).catch(function () {
    return pausa(700).then(function () { return fetch(pet); });
  }).then(function (resp) {
    if (resp && resp.ok) {
      const copia = resp.clone();
      caches.open(CACHE).then(function (c) { c.put(pet, copia); });
    }
    return resp;
  });
  function copiaGuardada() {
    return caches.match(pet, { ignoreSearch: true }).then(function (r) {
      if (r || pet.mode !== "navigate") return r;
      // "/juegos/snake/" y "/juegos/snake/index.html" son la misma página
      const otra = url.pathname.endsWith("/") ? url.pathname + "index.html" : url.pathname.replace(/index\.html$/, "");
      return otra === url.pathname ? r : caches.match(url.origin + otra, { ignoreSearch: true });
    });
  }
  e.respondWith(
    new Promise(function (resolver) {
      let hecho = false;
      const listo = function (r) { if (!hecho && r) { hecho = true; resolver(r); } };
      const espera = setTimeout(function () { copiaGuardada().then(listo); }, 3000);
      deInternet.then(function (r) { clearTimeout(espera); listo(r); }).catch(function () {
        clearTimeout(espera);
        // Sin internet: la copia guardada o, si es una página que no está guardada, se va al menú
        // (se redirige: si se enseñara el menú en la dirección del juego, saldría roto)
        copiaGuardada().then(function (r) {
          return r || (pet.mode === "navigate" ? irAlMenu(url) : null);
        }).then(function (r) {
          if (r) listo(r);
          else if (!hecho) { hecho = true; resolver(Response.error()); }
        });
      });
    })
  );
});
