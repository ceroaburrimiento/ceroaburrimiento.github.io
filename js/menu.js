/* =========================================================
   MENÚ: crea una tarjeta por cada juego de la lista JUEGOS
   y los botones del filtro por categoría.
   No hace falta tocar este archivo para añadir juegos.
   ========================================================= */

const rejilla = document.getElementById("rejilla");
const filtroEl = document.getElementById("filtro");

const COPA =
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3h10v2h3v3a4 4 0 0 1-4 4h-.3A5 5 0 0 1 13 14.9V17h3v3H8v-3h3v-2.1A5 5 0 0 1 8.3 12H8a4 4 0 0 1-4-4V5h3zm0 4H6v1a2 2 0 0 0 1 1.7zm10 0v2.7A2 2 0 0 0 18 8V7z"/></svg>';

function quitarTildes(t) {
  return t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

/* ---------- Tarjetas ---------- */

JUEGOS.forEach(function (juego) {
  // Si está disponible, la tarjeta es un enlace; si no, una caja apagada
  const tarjeta = document.createElement(juego.disponible ? "a" : "div");
  tarjeta.className = "tarjeta" + (juego.disponible ? "" : " bloqueada");
  tarjeta.dataset.categoria = juego.categoria;
  tarjeta.dataset.nombre = quitarTildes(juego.nombre + " " + Idioma.t(juego.nombre));
  tarjeta.style.setProperty("--color", juego.color);
  if (juego.disponible) tarjeta.href = juego.enlace;

  const record = juego.record ? juego.record() : null;

  tarjeta.innerHTML =
    (juego.nuevo ? '<span class="etiqueta-nuevo">Nuevo</span><span class="rayo-borde" aria-hidden="true"></span>' : "") +
    '<div class="tarjeta-icono">' + juego.icono + "</div>" +
    "<h2>" + juego.nombre + "</h2>" +
    "<p>" + juego.descripcion + "</p>" +
    (record
      ? '<span class="tarjeta-record">' + COPA + "Récord: " + record + "</span>"
      : '<span class="tarjeta-record vacio">Aún sin récord. ¡Estrénalo!</span>') +
    '<span class="tarjeta-boton">' + (juego.disponible ? "Jugar ▸" : "Próximamente") + "</span>";

  tarjeta.addEventListener("click", function () {
    Efectos.sonido("clic");
  });

  tarjeta.style.setProperty("--i", Math.min(rejilla.children.length, 12));
  rejilla.appendChild(tarjeta);
});

// La luz de la tarjeta sigue al ratón
rejilla.addEventListener("pointermove", function (e) {
  const t = e.target.closest(".tarjeta");
  if (!t || e.pointerType !== "mouse") return;
  const r = t.getBoundingClientRect();
  t.style.setProperty("--mx", e.clientX - r.left + "px");
  t.style.setProperty("--my", e.clientY - r.top + "px");
  // La tarjeta se inclina hacia el ratón, como si fuera de verdad
  t.style.setProperty("--ry", (((e.clientX - r.left) / r.width - 0.5) * 14).toFixed(2) + "deg");
  t.style.setProperty("--rx", ((0.5 - (e.clientY - r.top) / r.height) * 12).toFixed(2) + "deg");
});
rejilla.addEventListener("pointerout", function (e) {
  const t = e.target.closest(".tarjeta");
  if (t && !t.contains(e.relatedTarget)) { t.style.removeProperty("--rx"); t.style.removeProperty("--ry"); }
});

/* ---------- Filtro por categoría (opcional: por defecto "Todos") ---------- */

function crearBotonFiltro(valor, texto, cuantos) {
  const boton = document.createElement("button");
  boton.className = "filtro-boton";
  boton.dataset.valor = valor;
  boton.innerHTML = texto + ' <span class="filtro-numero">' + cuantos + "</span>";
  boton.setAttribute("aria-pressed", "false");
  boton.addEventListener("click", function () {
    Efectos.sonido("clic");
    filtrar(valor);
  });
  filtroEl.appendChild(boton);
}

let categoriaActual = "todos";

function filtrar(valor) {
  categoriaActual = valor;
  if (window.Ambiente) Ambiente.porCategoria(valor); // el fondo cambia al tema elegido
  filtroEl.querySelectorAll(".filtro-boton").forEach(function (b) {
    if (b.dataset.valor) b.setAttribute("aria-pressed", b.dataset.valor === valor ? "true" : "false");
  });
  aplicarFiltros();
}

function aplicarFiltros() {
  const busca = quitarTildes(buscadorEl.value.trim());
  let visibles = 0;
  rejilla.querySelectorAll(".tarjeta").forEach(function (t) {
    t.hidden = (categoriaActual !== "todos" && t.dataset.categoria !== categoriaActual) ||
      (busca && t.dataset.nombre.indexOf(busca) < 0);
    if (!t.hidden) visibles++;
  });
  sinResultadosEl.hidden = visibles > 0;
}

/* ---------- Iconos Lucide (lucide.dev, licencia ISC), copiados como SVG ---------- */
const LUCIDE = {
  buscar: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
  dados: '<rect width="12" height="12" x="2" y="10" rx="2" ry="2"/><path d="m17.92 14 3.5-3.5a2.24 2.24 0 0 0 0-3l-5-4.92a2.24 2.24 0 0 0-3 0L10 6"/><path d="M6 18h.01"/><path d="M10 14h.01"/><path d="M15 6h.01"/><path d="M18 9h.01"/>',
  trofeo: '<path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/>',
  compartir: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" x2="15.42" y1="13.51" y2="17.49"/><line x1="15.41" x2="8.59" y1="6.51" y2="10.49"/>',
  historial: '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l4 2"/>',
};

function icono(nombre) {
  return '<svg class="lucide" viewBox="0 0 24 24" aria-hidden="true">' + LUCIDE[nombre] + "</svg>";
}

/* ---------- Buscador ---------- */

const buscadorEl = document.createElement("input");
buscadorEl.type = "search";
buscadorEl.className = "buscador";
buscadorEl.placeholder = "Buscar juego…";
buscadorEl.setAttribute("aria-label", "Buscar juego");
buscadorEl.addEventListener("input", aplicarFiltros);
const cajaBuscador = document.createElement("label");
cajaBuscador.className = "caja-buscador";
cajaBuscador.innerHTML = icono("buscar");
cajaBuscador.appendChild(buscadorEl);
filtroEl.parentNode.insertBefore(cajaBuscador, filtroEl);

const sinResultadosEl = document.createElement("p");
sinResultadosEl.className = "sin-resultados";
sinResultadosEl.textContent = "No hay ningún juego con ese nombre 😅";
sinResultadosEl.hidden = true;
rejilla.parentNode.insertBefore(sinResultadosEl, rejilla.nextSibling);

/* ---------- Sigue jugando (los últimos que has abierto) ---------- */

(function () {
  let ultimos = [];
  try { ultimos = JSON.parse(localStorage.getItem("ultimos-juegos")) || []; } catch (e) {}
  const juegos = ultimos.map(function (carpeta) {
    return JUEGOS.find(function (j) { return j.disponible && j.enlace.indexOf("juegos/" + carpeta + "/") === 0; });
  }).filter(Boolean).slice(0, 3);
  if (!juegos.length) return;
  const caja = document.createElement("div");
  caja.className = "sigue-jugando";
  caja.innerHTML = '<span class="sigue-titulo">' + icono("historial") + "<span>Sigue jugando:</span></span>";
  juegos.forEach(function (j) {
    const a = document.createElement("a");
    a.href = j.enlace;
    a.className = "sigue-chip";
    a.style.setProperty("--color", j.color);
    a.innerHTML = '<span class="sigue-icono">' + j.icono + "</span>" + j.nombre;
    caja.appendChild(a);
  });
  cajaBuscador.parentNode.insertBefore(caja, cajaBuscador);
})();

crearBotonFiltro("todos", "Todos", JUEGOS.length);
Object.keys(CATEGORIAS).forEach(function (clave) {
  const cuantos = JUEGOS.filter(function (j) { return j.categoria === clave; }).length;
  if (cuantos) crearBotonFiltro(clave, CATEGORIAS[clave], cuantos); // solo categorías con juegos
});
// Botón para que la web elija un juego por ti
(function () {
  const boton = document.createElement("button");
  boton.className = "filtro-boton azar";
  boton.innerHTML = icono("dados") + "<span>Al azar</span>";
  boton.addEventListener("click", function () {
    Efectos.sonido("dado");
    const disponibles = JUEGOS.filter(function (j) { return j.disponible; });
    const j = disponibles[Math.floor(Math.random() * disponibles.length)];
    setTimeout(function () { location.href = (Idioma.idiomaRuta ? "/" + Idioma.idiomaRuta + "/" : "") + j.enlace; }, 250);
  });
  filtroEl.appendChild(boton);
})();

filtrar("todos");

/* ---------- Compartir la web ---------- */

document.getElementById("compartir-web").insertAdjacentHTML("afterbegin", icono("compartir"));
document.getElementById("compartir-web").addEventListener("click", function () {
  const boton = this;
  const datos = {
    title: "Cero Aburrimiento",
    text: Idioma.t("Minijuegos gratis sin anuncios: snake, ajedrez, parchís, dominó, sudoku y muchos más 🎮"),
    url: "https://ceroaburrimiento.github.io/",
  };
  if (navigator.share) {
    navigator.share(datos).catch(function () {});
  } else if (navigator.clipboard) {
    navigator.clipboard.writeText(datos.text + " " + datos.url).then(function () {
      const antes = boton.innerHTML;
      boton.textContent = Idioma.t("✅ Enlace copiado");
      setTimeout(function () { boton.innerHTML = antes; }, 2500);
    });
  }
});

/* ---------- Botón de logros (arriba a la izquierda) ---------- */

(function () {
  const barra = document.querySelector(".barra-menu");
  if (!barra || typeof Logros === "undefined") return;
  const a = document.createElement("a");
  a.className = "boton-logros";
  a.href = "logros/index.html";
  a.innerHTML = icono("trofeo") + "<span>" + Idioma.t("Logros") + "</span> <b>" + Logros.total() + "/" + Logros.LISTA.length + "</b>";
  barra.insertBefore(a, barra.firstChild);
})();

// Buzón de opiniones
{ const s = document.createElement("script"); s.src = new URL("opinion.js", document.currentScript.src).href; document.head.appendChild(s); }

// Botones del pie: instalar la app y modo cómodo
(function () {
  const compartir = document.getElementById("compartir-web");
  if (!compartir) return;
  const caja = document.createElement("div");
  caja.className = "botones-pie";
  compartir.insertAdjacentElement("afterend", caja);

  // Modo cómodo (letra grande y menos brillo)
  const comodo = document.createElement("button");
  comodo.type = "button";
  comodo.className = "boton secundario";
  function textoComodo() {
    comodo.textContent = document.documentElement.classList.contains("comodo") ? "🔆 Modo cómodo: sí" : "🔅 Modo cómodo: no";
  }
  comodo.addEventListener("click", function () {
    const activo = document.documentElement.classList.toggle("comodo");
    document.documentElement.classList.toggle("letra-grande", activo);
    try { localStorage.setItem("modo-comodo", activo ? "1" : "0"); localStorage.setItem("letra-grande", activo ? "1" : "0"); } catch (e) {}
    textoComodo();
  });
  textoComodo();
  caja.appendChild(comodo);

  // Instalar la app (si ya está instalada, no se enseña)
  const instalada = window.matchMedia("(display-mode: standalone)").matches || navigator.standalone;
  if (instalada) return;
  const esIOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  let peticion = null;
  const instalar = document.createElement("button");
  instalar.type = "button";
  instalar.className = "boton";
  instalar.textContent = "📲 Instalar la app";
  instalar.hidden = !esIOS;
  const aviso = document.createElement("p");
  aviso.className = "aviso-instalar";
  aviso.hidden = true;
  window.addEventListener("beforeinstallprompt", function (e) {
    e.preventDefault();
    peticion = e;
    instalar.hidden = false;
  });
  window.addEventListener("appinstalled", function () { instalar.hidden = true; aviso.hidden = true; });
  instalar.addEventListener("click", function () {
    if (peticion) {
      peticion.prompt();
      peticion.userChoice.then(function (r) {
        if (window.goatcounter && window.goatcounter.count) window.goatcounter.count({ path: "instalar-" + r.outcome, event: true });
        peticion = null;
        if (r.outcome === "accepted") instalar.hidden = true;
      });
    } else {
      aviso.textContent = Idioma.t("En iPhone: pulsa Compartir y luego «Añadir a pantalla de inicio».");
      aviso.hidden = false;
    }
  });
  caja.prepend(instalar);
  caja.insertAdjacentElement("afterend", aviso);
})();

// El enlace de Navidad desaparece solo a partir del 7 de enero de 2027
(function () {
  const a = document.getElementById("enlace-navidad");
  if (a && Date.now() >= new Date(2027, 0, 7).getTime()) a.remove();
})();
