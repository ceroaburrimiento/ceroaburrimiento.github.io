/* SIN ALMACENAMIENTO: si el navegador bloquea las cookies o los datos del sitio, leer localStorage
   da error y no abría ningún juego. Se pone uno de mentira que dura hasta cerrar la página
   (no se guardan récords, pero se juega). Va lo primero: todas las páginas cargan este archivo. */
(function () {
  function falso() {
    const proto = Object.create(null, {
      getItem: { value: function (k) { return Object.prototype.hasOwnProperty.call(this, k) ? this[k] : null; } },
      setItem: { value: function (k, v) { Object.defineProperty(this, k, { value: String(v), enumerable: true, configurable: true, writable: true }); } },
      removeItem: { value: function (k) { delete this[k]; } },
      clear: { value: function () { Object.keys(this).forEach(function (k) { delete this[k]; }, this); } },
      key: { value: function (i) { const k = Object.keys(this)[i]; return k === undefined ? null : k; } },
      length: { get: function () { return Object.keys(this).length; } },
    });
    return Object.create(proto);
  }
  ["localStorage", "sessionStorage"].forEach(function (n) {
    let va = false;
    try { va = !!window[n]; if (va) window[n].getItem("prueba"); } catch (e) { va = false; }
    if (!va) try { Object.defineProperty(window, n, { value: falso(), configurable: true }); } catch (e) {}
  });
  // Si está lleno, guardar tampoco debe parar el juego
  try {
    const guardar = Storage.prototype.setItem;
    Storage.prototype.setItem = function (k, v) { try { guardar.call(this, k, v); } catch (e) {} };
  } catch (e) {}
})();
/* modo-comodo */
try { if (localStorage.getItem("modo-comodo") === "1") document.documentElement.classList.add("comodo"); } catch (e) {}
/* =========================================================
   IDIOMA: español / inglés / portugués
   - La web está escrita en español. Si se elige inglés, este archivo
     traduce los textos de la página según van apareciendo
     (también los que se dibujan en los <canvas>).
   - Cada juego añade sus frases con Idioma.agregar(exactas, reglas):
       exactas: { "Texto en español": "English text" }
     Las frases en inglés van en en.js (y en los archivos comunes);
     las de portugués, en pt.js / pt-menu.js / pt-comun.js. Cada archivo
     solo cuenta si su idioma es el elegido (se mira por el nombre del archivo).
   - En la web de verdad cada idioma tiene sus propias páginas: /en/…, /pt/…
     (las crea herramientas/generar-idiomas.mjs ya traducidas, para Google).
     Fuera de ahí (itch.io) se traduce al vuelo como siempre.
   - ?idioma=en o ?idioma=pt en la dirección también elige el idioma.
       reglas:  [[/^Te quedan (\d+) intentos$/, "$1 tries left"], ...]
   - Botón ES/EN/PT en la barra de arriba. La elección se guarda.
   Se carga en el <head>, antes que nada.
   ========================================================= */

const Idioma = (function () {
  const IDIOMAS = ["es", "en", "pt", "fr"];
  // Carpeta raíz de la web (donde está /js/). En ceroaburrimiento.github.io es «/»;
  // solo ahí existen las páginas /en/, /pt/…
  const RAIZ = (function () {
    try { return new URL("..", document.currentScript.src).pathname; } catch (e) { return ""; }
  })();
  const conRutas = RAIZ === "/";
  const deLaRuta = conRutas ? (location.pathname.match(/^\/([a-z]{2})\//) || [])[1] : null;
  const idiomaRuta = IDIOMAS.indexOf(deLaRuta) > 0 ? deLaRuta : null;
  // La dirección sin el idioma delante: /en/juegos/snake/ → /juegos/snake/
  const rutaBase = idiomaRuta ? location.pathname.slice(3) : location.pathname;
  const deLaDireccion = idiomaRuta || (location.search.match(/[?&](?:idioma|lang)=([a-z]{2})/) || [])[1];
  if (IDIOMAS.indexOf(deLaDireccion) >= 0) localStorage.setItem("idioma", deLaDireccion);
  const guardado = localStorage.getItem("idioma");
  const nav = (navigator.language || "es").toLowerCase();
  const delNavegador = nav.indexOf("es") === 0 ? "es" : nav.indexOf("pt") === 0 ? "pt" : nav.indexOf("fr") === 0 ? "fr" : "en";
  // En la web de verdad, cada dirección sale siempre en su idioma (así Google ve el español en español):
  // si el navegador está en otro, no se traduce solo, se ofrece (ver ofrecerIdioma). Lo que se eligió antes manda.
  const elegido = IDIOMAS.indexOf(guardado) >= 0;
  const idioma = elegido ? guardado : conRutas ? "es" : delNavegador;
  const ingles = idioma === "en";
  const traducir = idioma !== "es";

  const exactas = Object.create(null);
  // Para revisar traducciones: en la consola, Idioma.faltan muestra lo que quedó sin traducir
  const faltan = traducir ? new Set() : null;
  const reglas = [];
  const yaTraducidas = new Set(); // para no apuntar como «sin traducir» un texto que ya está traducido

  let trozos = null; // frases ordenadas de más larga a más corta (se calcula al usarlas)

  const cambios = []; // [/expresión/g, "sustituto"] que se aplican dentro de cualquier texto

  // ¿De qué idioma son las frases que se añaden? pt.js, pt-menu.js, pt-comun.js → portugués;
  // el resto (en.js, en-menu.js y los archivos comunes) → inglés
  function idiomaDelArchivo() {
    const src = (document.currentScript && document.currentScript.src) || "";
    const m = src.match(/\/(pt|fr)(-[a-z]+)?\.js(\?|$)/);
    return m ? m[1] : "en";
  }

  function agregar(nuevas, nuevasReglas, nuevosCambios, lengua) {
    if ((lengua || idiomaDelArchivo()) !== idioma) return;
    trozos = null;
    if (nuevosCambios) nuevosCambios.forEach(function (c) { cambios.push(c); });
    if (nuevas) Object.keys(nuevas).forEach(function (k) { exactas[k] = nuevas[k]; if (faltan) yaTraducidas.add(nuevas[k]); });
    if (nuevasReglas) nuevasReglas.forEach(function (r) { reglas.push(r); });
  }

  // Traduce un texto (si no hay traducción, lo deja igual)
  function t(texto) {
    if (!traducir || typeof texto !== "string") return texto;
    const limpio = texto.trim();
    if (!limpio || !/[A-Za-zÁÉÍÓÚÑáéíóúñ¡¿]/.test(limpio)) return texto;
    let fuera = traducirLimpio(limpio);
    if (fuera === limpio) {
      if (faltan && !yaTraducidas.has(limpio) && /[áéíóúñ¿¡]|\b(de|la|el|los|las|para|con|que|tu|una|un|en|por|del|al|y)\b/i.test(limpio)) faltan.add(limpio);
      return texto;
    }
    return texto.replace(limpio, function () { return fuera; });
  }

  function traducirLimpio(s) {
    if (exactas[s] !== undefined) return exactas[s];
    // Texto en varias líneas: traduce cada línea por separado
    if (s.indexOf("\n") >= 0) {
      return s.split("\n").map(function (l) { return traducirLimpio(l.trim()) || l; }).join("\n");
    }
    for (let i = 0; i < reglas.length; i++) {
      const r = reglas[i];
      const m = s.match(r[0]);
      if (!m) continue;
      // Los huecos ($1, $2…) también se traducen si son palabras conocidas (nombres, colores…)
      const huecos = m.slice(1).map(function (x) { return x === undefined ? "" : traducirTrozo(x); });
      if (typeof r[1] === "function") return r[1].apply(null, huecos);
      return r[1].replace(/\$(\d)/g, function (_, n) { return huecos[n - 1]; });
    }
    return porTrozos(s);
  }

  // Si el texto está hecho de varias frases unidas (por ejemplo "Te toca: pon tu " + "X"),
  // traduce cada frase conocida que aparezca dentro, sin partir palabras.
  const LETRA = /[A-Za-zÁÉÍÓÚÑÜáéíóúñü0-9]/;
  function porTrozos(s) {
    if (!trozos) {
      trozos = Object.keys(exactas).filter(function (k) { return k.length >= 3; })
        .sort(function (a, b) { return b.length - a.length; });
    }
    let hecho = false;
    const marcas = [];
    let texto = s;
    cambios.forEach(function (c) {
      texto = texto.replace(c[0], function () {
        hecho = true;
        const marca = "\u0001" + marcas.length + "\u0002";
        const grupos = Array.prototype.slice.call(arguments, 1, -2).map(function (x) { return x === undefined ? "" : traducirTrozo(x); });
        marcas.push(typeof c[1] === "function" ? c[1].apply(null, grupos) : c[1].replace(/\$(\d)/g, function (_, n) { return grupos[n - 1]; }));
        return marca;
      });
    });
    for (let i = 0; i < trozos.length; i++) {
      const k = trozos[i];
      let desde = 0;
      let pos;
      while ((pos = texto.indexOf(k, desde)) >= 0) {
        const antes = texto.charAt(pos - 1);
        const despues = texto.charAt(pos + k.length);
        const bordeIni = !LETRA.test(k.charAt(0)) || !antes || !LETRA.test(antes);
        const bordeFin = !LETRA.test(k.charAt(k.length - 1)) || !despues || !LETRA.test(despues);
        if (bordeIni && bordeFin) {
          // Se guarda aparte para que una traducción no se vuelva a traducir
          const marca = "\u0001" + marcas.length + "\u0002";
          marcas.push(exactas[k]);
          texto = texto.slice(0, pos) + marca + texto.slice(pos + k.length);
          desde = pos + marca.length;
          hecho = true;
        } else {
          desde = pos + 1;
        }
      }
    }
    if (!hecho) return s;
    // En inglés y portugués no se usan ¡ ni ¿ al principio
    return texto.replace(/[¡¿](?!Última)/g, "").replace(/\u0001(\d+)\u0002/g, function (_, n) { return marcas[n]; });
  }

  // Para los huecos de una regla (por ejemplo un nombre o un color)
  function traducirTrozo(x) {
    const k = x.trim();
    return exactas[k] !== undefined ? x.replace(k, exactas[k]) : x;
  }

  /* ---------- Traducir la página según cambia ---------- */

  const ATRIBUTOS = ["aria-label", "title", "placeholder", "alt"];
  let traduciendo = false;

  function traducirNodo(nodo) {
    if (nodo.nodeType === 3) {
      const p = nodo.parentNode;
      if (p && (p.nodeName === "SCRIPT" || p.nodeName === "STYLE")) return;
      if (p && p.closest && p.closest("[translate=no]")) return; // apodos: se dejan como son
      const nuevo = t(nodo.data);
      if (nuevo !== nodo.data) nodo.data = nuevo;
      return;
    }
    if (nodo.nodeType !== 1 || nodo.nodeName === "SCRIPT" || nodo.nodeName === "STYLE") return;
    if (nodo.closest && nodo.closest(".boton-idioma, [translate=no]")) return; // los nombres de los idiomas no se traducen
    ATRIBUTOS.forEach(function (a) {
      const v = nodo.getAttribute(a);
      if (v) {
        const nuevo = t(v);
        if (nuevo !== v) nodo.setAttribute(a, nuevo);
      }
    });
    if (nodo.nodeName === "INPUT" && (nodo.type === "button" || nodo.type === "submit") && nodo.value) {
      nodo.value = t(nodo.value);
    }
    for (let h = nodo.firstChild; h; h = h.nextSibling) traducirNodo(h);
  }

  if (traducir) {
    document.documentElement.lang = idioma;
    const observador = new MutationObserver(function (cambios) {
      if (traduciendo) return;
      traduciendo = true;
      cambios.forEach(function (c) {
        if (c.type === "characterData") traducirNodo(c.target);
        else if (c.type === "attributes") traducirNodo(c.target.nodeType === 1 ? soloAtributos(c.target) : c.target);
        else c.addedNodes.forEach(traducirNodo);
      });
      traduciendo = false;
    });
    observador.observe(document.documentElement, {
      childList: true, subtree: true, characterData: true,
      attributes: true, attributeFilter: ATRIBUTOS,
    });

    // Textos dibujados en los lienzos
    const C2D = window.CanvasRenderingContext2D && CanvasRenderingContext2D.prototype;
    if (C2D) {
      ["fillText", "strokeText", "measureText"].forEach(function (nombre) {
        const original = C2D[nombre];
        C2D[nombre] = function (texto) {
          const args = Array.prototype.slice.call(arguments);
          args[0] = t(String(texto));
          return original.apply(this, args);
        };
      });
    }

    // Avisos del navegador (confirm/alert) que usan algunos juegos
    ["alert", "confirm"].forEach(function (nombre) {
      const original = window[nombre];
      if (original) window[nombre] = function (m) { return original.call(window, t(String(m))); };
    });

    document.addEventListener("DOMContentLoaded", function () {
      traduciendo = true;
      traducirNodo(document.body);
      // Primero se prueba el título entero (sin « · Cero Aburrimiento»); si no, trozo a trozo
      var trozos = document.title.split(" · ");
      var cuerpo = trozos.slice(0, -1).join(" · ");
      var entero = cuerpo && t(cuerpo);
      document.title = entero && entero !== cuerpo
        ? entero + " · " + trozos[trozos.length - 1]
        : trozos.map(function (p) { return t(p); }).join(" · ");
      traduciendo = false;
    });
  }

  function soloAtributos(el) {
    // Copia ligera: solo hace falta revisar los atributos del propio elemento
    return { nodeType: 1, nodeName: el.nodeName, getAttribute: el.getAttribute.bind(el), setAttribute: el.setAttribute.bind(el), firstChild: null };
  }

  /* ---------- Botón ES / EN / PT ---------- */

  function crearBoton() {
    const sitio = document.querySelector(".barra-juego, .barra-menu");
    if (!sitio) return;
    const grupo = document.createElement("div");
    grupo.className = "boton-idioma";
    grupo.setAttribute("role", "group");
    grupo.setAttribute("aria-label", "Idioma / Language / Idioma / Langue");
    const NOMBRES = { es: "Español", en: "English", pt: "Português", fr: "Français" };
    IDIOMAS.forEach(function (codigo) {
      const b = document.createElement("button");
      b.type = "button";
      b.textContent = codigo.toUpperCase();
      b.title = NOMBRES[codigo];
      b.setAttribute("aria-label", NOMBRES[codigo]);
      if (codigo === idioma) { b.className = "activo"; b.setAttribute("aria-pressed", "true"); }
      b.addEventListener("click", function () {
        if (codigo === idioma) return;
        localStorage.setItem("idioma", codigo);
        // En la web de verdad se va a la página de ese idioma
        if (conRutas) location.href = (codigo === "es" ? "" : "/" + codigo) + rutaBase + location.hash;
        // Si la dirección lleva ?idioma=, se quita para que mande lo elegido
        else if (/[?&](idioma|lang)=/.test(location.search)) location.replace(location.pathname + location.hash);
        else location.reload();
      });
      grupo.appendChild(b);
    });
    const sonido = sitio.querySelector(".boton-sonido");
    if (sonido) sitio.insertBefore(grupo, sonido);
    else sitio.appendChild(grupo);
  }

  /* ---------- Para Google: enlaces a cada idioma de la página ---------- */
  function enlacesDeIdioma() {
    const canon = document.querySelector('link[rel="canonical"]');
    if (!canon) return;
    // Las páginas ya traen sus enlaces de idioma escritos (los pone generar-idiomas.mjs)
    if (document.querySelector('link[hreflang]')) {
      if (conRutas && !idiomaRuta && deLaDireccion && deLaDireccion !== "es") {
        canon.href = location.origin + "/" + deLaDireccion + rutaBase;
      }
      return;
    }
    const base = canon.href.split("?")[0];
    IDIOMAS.forEach(function (codigo) {
      const l = document.createElement("link");
      l.rel = "alternate";
      l.hreflang = codigo;
      l.href = codigo === "es" ? base : base + "?idioma=" + codigo;
      document.head.appendChild(l);
    });
    const x = document.createElement("link");
    x.rel = "alternate";
    x.hreflang = "x-default";
    x.href = base;
    document.head.appendChild(x);
    // La página en otro idioma tiene su propia dirección
    if (deLaDireccion && deLaDireccion !== "es") canon.href = base + "?idioma=" + deLaDireccion;
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", enlacesDeIdioma);
  else enlacesDeIdioma();

  // En una página /en/…, los enlaces a otras páginas de la web se quedan en ese idioma
  if (idiomaRuta) {
    document.addEventListener("click", function (e) {
      const a = e.target.closest && e.target.closest("a[href]");
      if (!a) return;
      const u = new URL(a.href, location.href);
      if (u.origin !== location.origin || /^\/[a-z]{2}\//.test(u.pathname)) return;
      if (!/(\/|\.html)$/.test(u.pathname)) return;
      a.href = "/" + idiomaRuta + u.pathname + u.search + u.hash;
    }, true);
  }

  /* ---------- «Play in English»: para quien llega a la página en español con el navegador en otro idioma ---------- */
  function ofrecerIdioma() {
    if (!conRutas || elegido || delNavegador === "es" || /^(ca|gl|eu|ast)\b/.test(nav) || !document.querySelector("link[hreflang]")) return;
    const a = document.createElement("a");
    a.className = "ofrece-idioma";
    a.lang = delNavegador;
    a.setAttribute("translate", "no");
    a.href = "/" + delNavegador + rutaBase + location.search + location.hash;
    a.textContent = { en: "Play in English", pt: "Jogar em português", fr: "Jouer en français" }[delNavegador] + " ▸";
    a.style.cssText = "display:block;width:max-content;max-width:92vw;box-sizing:border-box;margin:10px auto 0;padding:11px 18px;border-radius:999px;border:2px solid #33f0ff;background:#100e26;color:#fff;font-weight:800;font-size:15px;line-height:1.3;text-decoration:none;text-align:center";
    const menu = document.querySelector(".barra-menu");
    if (menu) { menu.after(a); return; }
    // Chispa Karts no tiene barra: corto y en la esquina de su portada, sin tapar el logo
    const portada = document.querySelector("#portada.pantalla");
    if (portada) {
      a.textContent = { en: "English", pt: "Português", fr: "Français" }[delNavegador] + " ▸";
      a.style.position = "absolute"; a.style.margin = "0"; a.style.padding = "9px 14px"; a.style.fontSize = "14px";
      a.style.top = "calc(6px + env(safe-area-inset-top))"; a.style.right = "calc(8px + env(safe-area-inset-right))";
      portada.appendChild(a);
      return;
    }
    // En los juegos flota arriba un momento y se quita al empezar a jugar
    const barra = document.querySelector(".barra-juego");
    a.style.position = "fixed"; a.style.zIndex = "90"; a.style.left = "50%"; a.style.transform = "translateX(-50%)"; a.style.margin = "0";
    a.style.top = barra ? Math.round(barra.getBoundingClientRect().bottom + scrollY + 6) + "px" : "calc(10px + env(safe-area-inset-top))";
    document.body.appendChild(a);
    const quitar = function (e) { if (e && e.target && a.contains(e.target)) return; a.remove(); document.removeEventListener("pointerdown", quitar, true); document.removeEventListener("keydown", tecla, true); };
    const tecla = function (e) { if (e.key !== "Tab" && !a.contains(e.target)) quitar(); };
    document.addEventListener("pointerdown", quitar, true);
    document.addEventListener("keydown", tecla, true);
    setTimeout(quitar, 15000);
  }

  function alEmpezar() { crearBoton(); ofrecerIdioma(); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", alEmpezar);
  else alEmpezar();

  return {
    idioma: idioma, codigo: idioma, idiomaRuta: idiomaRuta, ingles: ingles, traducir: traducir, t: t, agregar: agregar, faltan: faltan,
    // Traduce el texto de un récord («31 golpes en 9 hoyos»); lo cambian en-menu.js / pt-menu.js
    record: function (r) { return r; },
  };
})();

/* ---------- Frases comunes a toda la web ---------- */
Idioma.agregar({
  "← Menú": "← Menu",
  "Minijuegos gratis": "Free mini games",
  "Bloques que caen": "Falling blocks",
  "Menú": "Menu",
  "Silenciar": "Mute",
  "Activar sonido": "Unmute",
  "Victorias": "Wins",
  "Racha": "Streak",
  "Mejor racha": "Best streak",
  "Récord": "Best",
  "Puntos": "Score",
  "Segundos": "Seconds",
  "Nivel:": "Level:",
  "Nivel": "Level",
  "Modo:": "Mode:",
  "Fácil": "Easy",
  "Normal": "Normal",
  "Difícil": "Hard",
  "Imposible": "Impossible",
  "Medio": "Medium",
  "Nueva partida": "New game",
  "Otra partida": "Play again",
  "Jugar otra vez": "Play again",
  "Toca para empezar": "Tap to start",
  "Toca para jugar otra vez": "Tap to play again",
  "Toca para seguir": "Tap to continue",
  "Pausa": "Paused",
  "Pausa\nToca para seguir": "Paused\nTap to continue",
  "¡Nuevo récord!": "New best!",
  "¡Nuevo récord! 🏆": "New best! 🏆",
  "Tú": "You",
  "Empate": "Draw",
  "¡Has ganado!": "You win!",
  "Has ganado": "You win",
  "Has perdido": "You lose",
  "Rivales:": "Opponents:",
  "Contra:": "Against:",
  "La máquina": "Computer",
  "Máquina": "Computer",
  "Un amigo": "A friend",
  "Amigo": "Friend",
  "Jugadores:": "Players:",
  "Tiempo": "Time",
  "Movimientos": "Moves",
  "Partidas": "Games",
  "Aciertos": "Correct",
}, [
  [/^(\d+) puntos$/, "$1 points"],
  [/^(\d+) punto$/, "$1 point"],
  [/^Racha de (\d+)$/, "Streak of $1"],
]);

// Frases del bloque «Cómo se juega» que tienen todos los juegos
Idioma.agregar({
  "Cómo se juega": "How to play",
  "Gratis, sin anuncios ni registro. Funciona en el móvil y en el ordenador, y tu récord se guarda solo.": "Free, no ads, no sign-up. Works on phone and computer, and your best score is saved automatically.",
  "Más juegos gratis ▸": "More free games ▸",
});

// Botón «Reta a un amigo» (js/reto.js)
Idioma.agregar({
  "Reta a un amigo": "Challenge a friend",
  "Invita a un amigo": "Invite a friend",
  "¡Copiado! Pégaselo a quien quieras 📋": "Copied! Paste it to anyone you like 📋",
});

/* ---------- Letra grande (se elige en «Juegos para mayores» y vale para toda la web) ---------- */
(function () {
  const raiz = document.documentElement;
  let grande = false;
  try { grande = localStorage.getItem("letra-grande") === "1"; } catch (e) {}
  if (grande) raiz.classList.add("letra-grande");

  function pintar(b) {
    const activa = raiz.classList.contains("letra-grande");
    b.setAttribute("aria-pressed", activa ? "true" : "false");
    b.textContent = Idioma.t(activa ? "🔍 Letra normal" : "🔍 Letra grande");
  }
  function preparar() {
    document.querySelectorAll(".boton-letra").forEach(function (b) {
      pintar(b);
      b.addEventListener("click", function () {
        const activa = raiz.classList.toggle("letra-grande");
        try { localStorage.setItem("letra-grande", activa ? "1" : "0"); } catch (e) {}
        pintar(b);
      });
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", preparar);
  else preparar();
})();
