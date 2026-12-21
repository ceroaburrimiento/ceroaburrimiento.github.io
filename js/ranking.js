/* =========================================================
   RANKING MUNDIAL
   - Las puntuaciones se envían a un formulario de Google y se leen
     de la hoja publicada (CSV). Gratis, sin servidor.
   - Solo apodos: se filtran palabrotas y nombres raros.
   - La hoja publicada tarda unos minutos en actualizarse: mientras,
     tu puntuación se enseña igual en tu ranking.
   Uso: <section id="ranking"> en la página y Ranking.mostrar(juego, puntos)
   ========================================================= */
const Ranking = (function () {
  const FORM = "https://docs.google.com/forms/d/e/1FAIpQLSd6sy_0R5W6bcCzPa2NX39kFhUeoNkiTiqqHoaBbl5jjELsLw/formResponse";
  // En el servidor local (pruebas) no se envía nada a la hoja de verdad
  const LOCAL = /^(localhost|127\.|192\.168\.|10\.|\[::1\])/.test(location.hostname);
  function mandarAHoja(opciones) { return LOCAL ? Promise.resolve() : fetch(FORM, opciones); }
  const CAMPOS = { juego: "entry.474783488", nombre: "entry.1830180211", puntos: "entry.378339186" };
  const HOJA = "https://docs.google.com/spreadsheets/d/e/2PACX-1vRZmbK9o9nBcwXrvQnkTWgOlTSgUE4FbmX_jvEPf835lVO8QOFOH66I6LmQfHMT1OtwOg9mEuHtqjY0/pub?output=csv";
  const MAXIMO = { "cuanto-cuesta": 1000, "adivina-bandera": 610, "mas-alto-mas-bajo": 200, "circulo-perfecto": 999, "un-minuto": 1000,
    snake: 397, esquiva: 50000, reflejos: 890, corredor: 50000, carriles: 50000, rompebloques: 500000, encaja: 1000000, minigolf: 191, "mayor-menor": 60 }; // más que esto es trampa
  const L = typeof Idioma !== "undefined" ? Idioma.codigo : "es";
  const T = {
    es: { titulo: "🏆 Ranking mundial", flota: "Sube tu récord al ranking", vacio: "Nadie todavía. ¡Sé el primero!", cargando: "Cargando…", error: "No se ha podido cargar el ranking", apodo: "Tu apodo", subir: "Subir mi puntuación", aviso: "Pon un apodo, no tu nombre real.", malo: "Ese apodo no vale. Prueba con otro.", espera: "Espera un momento antes de volver a subir.", enviado: "¡Subido! Aparecerá para todos en unos minutos.", tu: "tú", tus: "Tus puntos" },
    en: { titulo: "🏆 World ranking", flota: "Submit your best score", vacio: "Nobody yet. Be the first!", cargando: "Loading…", error: "Couldn't load the ranking", apodo: "Your nickname", subir: "Submit my score", aviso: "Use a nickname, not your real name.", malo: "That nickname isn't allowed. Try another.", espera: "Wait a moment before submitting again.", enviado: "Submitted! Everyone will see it in a few minutes.", tu: "you", tus: "Your score" },
    pt: { titulo: "🏆 Ranking mundial", flota: "Envie seu recorde", vacio: "Ninguém ainda. Seja o primeiro!", cargando: "Carregando…", error: "Não foi possível carregar o ranking", apodo: "Seu apelido", subir: "Enviar minha pontuação", aviso: "Use um apelido, não seu nome real.", malo: "Esse apelido não vale. Tente outro.", espera: "Espere um pouco antes de enviar de novo.", enviado: "Enviado! Todos vão ver em alguns minutos.", tu: "você", tus: "Seus pontos" },
    fr: { titulo: "🏆 Classement mondial", flota: "Envoie ton record", vacio: "Personne pour l'instant. Sois le premier !", cargando: "Chargement…", error: "Impossible de charger le classement", apodo: "Ton pseudo", subir: "Envoyer mon score", aviso: "Mets un pseudo, pas ton vrai nom.", malo: "Ce pseudo n'est pas accepté. Essaie un autre.", espera: "Attends un peu avant de renvoyer.", enviado: "Envoyé ! Tout le monde le verra dans quelques minutes.", tu: "toi", tus: "Ton score" },
  }[L] || null;
  const tx = T || {};
  // Cómo se enseñan los puntos de cada juego (el círculo guarda décimas: 943 = 94,3%)
  const FORMATO = {
    "circulo-perfecto": function (p) { return (p / 10).toLocaleString(L === "en" ? "en-GB" : L, { minimumFractionDigits: 1 }) + "%"; },
    // un minuto: 1000 = clavado; cada punto menos es una centésima de error
    "un-minuto": function (p) { return "±" + ((1000 - p) / 100).toLocaleString(L === "en" ? "en-GB" : L, { minimumFractionDigits: 2 }) + " s"; },
  };
  const num = function (x, dec) { return x.toLocaleString(L === "en" ? "en-GB" : L, { minimumFractionDigits: dec || 0, maximumFractionDigits: dec || 0 }); };
  const GOLPES = { es: " golpes", en: " strokes", pt: " tacadas", fr: " coups" }[L] || "";
  // En estos dos gana el número más bajo: se guardan «al revés» para que el más alto sea el mejor
  FORMATO.reflejos = function (p) { return (1000 - p) + " ms"; };
  FORMATO.minigolf = function (p) { return (200 - p) + GOLPES; };
  FORMATO.carriles = function (p) { return num(p / 100, 2) + " km"; };
  FORMATO.corredor = function (p) { return num(p) + " m"; };
  // En los juegos de reintentar rápido no se mueve la pantalla: sale un botón arriba
  const RAPIDOS = ["snake", "esquiva", "reflejos", "corredor", "carriles", "rompebloques", "encaja", "minigolf", "mayor-menor"];
  const ver = function (j, p) { return FORMATO[j] ? FORMATO[j](p) : p; };
  // Palabras que no se aceptan en un apodo (sin tildes; también con números: p0ll4)
  const PROHIBIDAS = ["puta", "puto", "mierda", "polla", "pene", "cono", "coño", "cabron", "maric", "follar", "folla", "joder", "zorra", "nazi", "hitler", "fuck", "shit", "bitch", "cunt", "nigg", "fag", "dick", "cock", "pussy", "porn", "sex", "rape", "viola", "caralho", "porra", "merda", "buceta", "merde", "pute", "connard", "salope", "encul", "bite", "retrasad", "subnormal", "mongol", "gilipoll", "idiota", "imbecil", "kkk", "isis", "pedo"];
  function limpio(nombre) {
    const s = nombre.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")
      .replace(/0/g, "o").replace(/1/g, "i").replace(/3/g, "e").replace(/4|@/g, "a").replace(/5|\$/g, "s").replace(/7/g, "t").replace(/[^a-z]/g, "");
    return !PROHIBIDAS.some(function (p) { return s.indexOf(p.normalize("NFD").replace(/[\u0300-\u036f]/g, "")) >= 0; });
  }
  function valido(nombre) { return /^[\p{L}\p{N}][\p{L}\p{N} _.\-]{1,13}$/u.test(nombre) && limpio(nombre); }

  // CSV sencillo (con comillas)
  function filas(csv) {
    const out = []; let fila = [], campo = "", comillas = false;
    for (let i = 0; i < csv.length; i++) {
      const c = csv[i];
      if (comillas) { if (c === '"' && csv[i + 1] === '"') { campo += '"'; i++; } else if (c === '"') comillas = false; else campo += c; }
      else if (c === '"') comillas = true;
      else if (c === ",") { fila.push(campo); campo = ""; }
      else if (c === "\n" || c === "\r") { if (c === "\r" && csv[i + 1] === "\n") i++; fila.push(campo); out.push(fila); fila = []; campo = ""; }
      else campo += c;
    }
    if (campo || fila.length) { fila.push(campo); out.push(fila); }
    return out;
  }
  // Mejor puntuación de cada apodo, de mayor a menor
  function mejores(datos, juego) {
    const max = MAXIMO[juego] || 1e9, porNombre = {};
    datos.slice(1).forEach(function (f) {
      if (f[1] !== juego) return;
      const nombre = (f[2] || "").trim(), p = Math.floor(Number(f[3]));
      if (!valido(nombre) || !(p >= 0) || p > max) return;
      const k = nombre.toLowerCase();
      if (!porNombre[k] || porNombre[k].p < p) porNombre[k] = { n: nombre, p: p };
    });
    return Object.keys(porNombre).map(function (k) { return porNombre[k]; }).sort(function (a, b) { return b.p - a.p; });
  }

  const caja = document.getElementById("ranking");
  let lista = null, juegoActual = null;
  const guardado = function (j) { try { return JSON.parse(localStorage.getItem("ranking-mio-" + j)) || null; } catch (e) { return null; } };

  function pintar(juego, extra) {
    if (!caja) return;
    let datos = (lista || []).slice();
    const mio = guardado(juego);
    // Lo que acabas de subir todavía no está en la hoja publicada: se añade aquí
    if (mio && !datos.some(function (d) { return d.n.toLowerCase() === mio.n.toLowerCase() && d.p >= mio.p; })) {
      datos = datos.filter(function (d) { return d.n.toLowerCase() !== mio.n.toLowerCase(); }).concat([mio]).sort(function (a, b) { return b.p - a.p; });
    }
    const top = datos.slice(0, 10);
    const ol = top.length
      ? "<ol>" + top.map(function (d, i) {
          const yo = mio && d.n.toLowerCase() === mio.n.toLowerCase();
          return '<li class="' + (yo ? "yo" : "") + '"><span class="pos">' + (i < 3 ? ["🥇", "🥈", "🥉"][i] : i + 1) + '</span><span class="nom"></span><b>' + ver(juego, d.p) + "</b></li>";
        }).join("") + "</ol>"
      : '<p class="vacio">' + (lista ? tx.vacio : lista === false ? tx.error : tx.cargando) + "</p>";
    caja.innerHTML = "<h2>" + tx.titulo + "</h2>" + ol + (extra || "");
    // Los apodos se ponen como texto (nunca como HTML)
    caja.querySelectorAll("li .nom").forEach(function (el, i) { el.textContent = top[i].n + (mio && top[i].n.toLowerCase() === mio.n.toLowerCase() ? " (" + tx.tu + ")" : ""); });
    const f = caja.querySelector("form");
    if (f) {
      f.apodo.value = escrito || localStorage.getItem("ranking-apodo") || "";
      f.apodo.addEventListener("input", function () { escrito = f.apodo.value; });
      f.addEventListener("submit", enviar);
    }
  }
  let escrito = "";
  function cargar(juego) {
    juegoActual = juego;
    pintar(juego);
    fetch(HOJA + "&t=" + Math.floor(Date.now() / 60000), { cache: "no-store" })
      .then(function (r) { return r.text(); })
      .then(function (csv) { lista = mejores(filas(csv), juego); pintar(juego, formulario); })
      .catch(function () { lista = false; pintar(juego, formulario); });
  }

  let formulario = "", puntosPendientes = null;
  function mostrar(juego, puntos) {
    if (!caja || !T) return;
    puntosPendientes = puntos;
    const mio = guardado(juego);
    formulario = puntos > 0 && (!mio || puntos > mio.p)
      ? '<form class="subir-ranking"><p class="tus">' + tx.tus + ": <b>" + ver(juego, puntos) + '</b></p><div class="fila-ranking"><input name="apodo" maxlength="14" autocomplete="nickname" placeholder="' + tx.apodo + '" required><button class="boton">' + tx.subir + '</button></div><small class="aviso-ranking">' + tx.aviso + "</small></form>"
      : "";
    pintar(juego, formulario);
    if (RAPIDOS.indexOf(juego) >= 0) { if (formulario) avisar(juego, puntos); return; }
    caja.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }
  // Botón flotante «Sube tu récord»: se quita solo al volver a jugar
  let flotante = null;
  function quitarAviso() { if (flotante) { flotante.remove(); flotante = null; } }
  function avisar(juego, puntos) {
    quitarAviso();
    flotante = document.createElement("button");
    flotante.type = "button";
    flotante.className = "boton ranking-flotante";
    flotante.textContent = "🏆 " + tx.flota + " (" + ver(juego, puntos) + ")";
    const este = flotante;
    este.addEventListener("click", function () {
      quitarAviso();
      caja.scrollIntoView({ behavior: "smooth", block: "center" });
      const campo = caja.querySelector("input");
      if (campo) campo.focus({ preventScroll: true });
    });
    document.body.appendChild(este);
    setTimeout(function () { if (flotante === este) quitarAviso(); }, 12000);
  }
  // Al tocar el juego otra vez, el aviso se quita: no tapa el marcador
  document.addEventListener("pointerdown", function (e) {
    if (flotante && e.target.closest && e.target.closest(".cartel, .aviso, .zona-lienzo, .zona-juego, .botones-tactiles, .cruceta, main button") && !e.target.closest("#ranking")) quitarAviso();
  });
  document.addEventListener("keydown", function (e) { if (flotante && (e.key === " " || e.key === "Enter" || e.key.indexOf("Arrow") === 0) && e.target !== flotante) quitarAviso(); });
  // Al escribir el apodo, las teclas no deben mover el juego
  if (caja) ["keydown", "keyup"].forEach(function (e) { caja.addEventListener(e, function (ev) { ev.stopPropagation(); }); });
  function enviar(e) {
    e.preventDefault();
    const f = e.target, aviso = f.querySelector(".aviso-ranking");
    const nombre = f.apodo.value.trim().replace(/\s+/g, " ");
    if (!valido(nombre)) { aviso.textContent = tx.malo; return; }
    const ahora = Date.now(), antes = Number(localStorage.getItem("ranking-ultimo")) || 0;
    if (ahora - antes < 20000) { aviso.textContent = tx.espera; return; }
    localStorage.setItem("ranking-ultimo", ahora);
    localStorage.setItem("ranking-apodo", nombre);
    const datos = new URLSearchParams();
    datos.append(CAMPOS.juego, juegoActual);
    datos.append(CAMPOS.nombre, nombre);
    datos.append(CAMPOS.puntos, String(puntosPendientes));
    mandarAHoja({ method: "POST", mode: "no-cors", body: datos }).catch(function () {});
    localStorage.setItem("ranking-mio-" + juegoActual, JSON.stringify({ n: nombre, p: puntosPendientes }));
    if (window.goatcounter && goatcounter.count) goatcounter.count({ path: "ranking-" + juegoActual, event: true });
    formulario = '<p class="aviso-ranking ok">' + tx.enviado + "</p>";
    pintar(juegoActual, formulario);
    if (window.Efectos) Efectos.sonido("poder");
  }

  // Al abrir la página ya se ve el ranking
  const carpeta = (location.pathname.split("/juegos/")[1] || "").split("/")[0];
  if (caja && T && MAXIMO[carpeta]) cargar(carpeta);

  // Ranking de países: cuántas partidas ha dado cada país (sin apodos)
  const TP = { es: "🌍 Países que más juegan", en: "🌍 Countries playing the most", pt: "🌍 Países que mais jogam", fr: "🌍 Pays qui jouent le plus" }[L] || "🌍";
  const TPART = { es: " partidas", en: " games", pt: " partidas", fr: " parties" }[L] || "";
  let cuentas = null;
  function pintarPaises(juego, nombres, mio) {
    if (!caja) return;
    const c = Object.assign({}, cuentas || {});
    const extra = JSON.parse(localStorage.getItem("paises-mio-" + juego) || "null");
    // Tu partida tarda unos minutos en salir en la hoja: se suma aquí mientras
    if (extra && Date.now() - extra.t < 10 * 60000 && ((cuentas || {})[extra.k] || 0) === extra.antes) c[extra.k] = (c[extra.k] || 0) + 1;
    const top = Object.keys(c).filter(function (k) { return nombres[k]; }).sort(function (a, b) { return c[b] - c[a]; }).slice(0, 10);
    caja.innerHTML = "<h2>" + TP + "</h2>" + (top.length ? "<ol>" + top.map(function (k, i) {
      return '<li class="' + (k === mio ? "yo" : "") + '"><span class="pos">' + (i < 3 ? ["🥇", "🥈", "🥉"][i] : i + 1) + '</span><span class="nom">' + nombres[k][0] + " " + nombres[k][1] + "</span><b>" + c[k] + TPART + "</b></li>";
    }).join("") + "</ol>" : '<p class="vacio">' + (cuentas ? tx.vacio : cuentas === false ? tx.error : tx.cargando) + "</p>");
  }
  function paises(juego, nombres, mio) {
    if (!caja || !T) return;
    if (mio) {
      const ahora = Date.now(), antes = Number(localStorage.getItem("paises-ultimo")) || 0;
      if (ahora - antes > 20000) {
        localStorage.setItem("paises-ultimo", ahora);
        const datos = new URLSearchParams();
        datos.append(CAMPOS.juego, juego); datos.append(CAMPOS.nombre, mio); datos.append(CAMPOS.puntos, "1");
        mandarAHoja({ method: "POST", mode: "no-cors", body: datos }).catch(function () {});
        localStorage.setItem("paises-mio-" + juego, JSON.stringify({ k: mio, t: ahora, antes: (cuentas || {})[mio] || 0 }));
      }
      return pintarPaises(juego, nombres, mio);
    }
    pintarPaises(juego, nombres);
    fetch(HOJA + "&t=" + Math.floor(Date.now() / 60000), { cache: "no-store" })
      .then(function (r) { return r.text(); })
      .then(function (csv) {
        cuentas = {};
        filas(csv).slice(1).forEach(function (f) { if (f[1] === juego && nombres[f[2]] && f[3] === "1") cuentas[f[2]] = (cuentas[f[2]] || 0) + 1; });
        pintarPaises(juego, nombres);
      })
      .catch(function () { cuentas = false; pintarPaises(juego, nombres); });
  }

  // Votos sin apodo (¿Qué prefieres?): votar(juego, clave) y contar(juego, cb) → { clave: votos }
  function votar(juego, clave) {
    const datos = new URLSearchParams();
    datos.append(CAMPOS.juego, juego); datos.append(CAMPOS.nombre, clave); datos.append(CAMPOS.puntos, "1");
    mandarAHoja({ method: "POST", mode: "no-cors", body: datos }).catch(function () {});
  }
  function contar(juego, cb) {
    fetch(HOJA + "&t=" + Math.floor(Date.now() / 60000), { cache: "no-store" })
      .then(function (r) { return r.text(); })
      .then(function (csv) {
        const c = {};
        filas(csv).slice(1).forEach(function (f) { if (f[1] === juego && f[3] === "1" && /^[a-z0-9-]{1,40}$/.test(f[2])) c[f[2]] = (c[f[2]] || 0) + 1; });
        cb(c);
      })
      .catch(function () { cb(null); });
  }

  // Tira de campeones de la portada: el nº 1 de cada juego
  const TC = {
    es: { t: "🏆 Campeones del mundo", libre: "Puesto libre" },
    en: { t: "🏆 World champions", libre: "Spot open" },
    pt: { t: "🏆 Campeões do mundo", libre: "Vaga livre" },
    fr: { t: "🏆 Champions du monde", libre: "Place libre" },
  }[L];
  function campeones() {
    const zona = document.getElementById("campeones");
    if (!zona || !TC || typeof JUEGOS === "undefined") return;
    const orden = ["snake", "reflejos", "circulo-perfecto", "adivina-bandera", "minigolf", "un-minuto", "esquiva", "encaja", "rompebloques", "corredor", "carriles", "cuanto-cuesta", "mas-alto-mas-bajo", "mayor-menor"];
    function poner(datos) {
      const filasDe = orden.map(function (id) {
        const j = JUEGOS.find(function (x) { return x.enlace.indexOf("juegos/" + id + "/") === 0; });
        return j ? { id: id, j: j, uno: datos ? mejores(datos, id)[0] : null } : null;
      }).filter(Boolean).sort(function (x, y) { return (y.uno ? 1 : 0) - (x.uno ? 1 : 0); }); // primero los que ya tienen campeón
      zona.innerHTML = '<h2></h2><div class="campeones-tira"></div>';
      zona.querySelector("h2").textContent = TC.t;
      const tira = zona.querySelector(".campeones-tira");
      filasDe.forEach(function (f) {
        const a = document.createElement("a");
        a.href = f.j.enlace;
        const n = document.createElement("b"), q = document.createElement("span"), m = document.createElement("small");
        n.textContent = typeof Idioma !== "undefined" ? Idioma.t(f.j.nombre) : f.j.nombre;
        q.textContent = f.uno ? "🥇 " + f.uno.n : "👑 " + TC.libre;
        m.textContent = f.uno ? ver(f.id, f.uno.p) : "";
        if (!f.uno) a.className = "libre";
        a.append(n, q);
        if (f.uno) a.append(m);
        tira.appendChild(a);
      });
      zona.hidden = false;
    }
    fetch(HOJA + "&t=" + Math.floor(Date.now() / 60000), { cache: "no-store" })
      .then(function (r) { if (!r.ok) throw 0; return r.text(); })
      .then(function (csv) { poner(filas(csv)); })
      .catch(function () {}); // sin internet no se enseña
  }
  if (document.getElementById("campeones")) window.addEventListener("load", campeones);

  return { mostrar: mostrar, valido: valido, paises: paises, votar: votar, contar: contar };
})();
