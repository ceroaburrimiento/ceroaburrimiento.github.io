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
    (juego.nuevo ? '<span class="etiqueta-nuevo">Nuevo</span>' : "") +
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

/* ---------- Buscador ---------- */

const buscadorEl = document.createElement("input");
buscadorEl.type = "search";
buscadorEl.className = "buscador";
buscadorEl.placeholder = "🔍 Buscar juego…";
buscadorEl.setAttribute("aria-label", "Buscar juego");
buscadorEl.addEventListener("input", aplicarFiltros);
filtroEl.parentNode.insertBefore(buscadorEl, filtroEl);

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
  caja.innerHTML = '<span class="sigue-titulo">Sigue jugando:</span>';
  juegos.forEach(function (j) {
    const a = document.createElement("a");
    a.href = j.enlace;
    a.className = "sigue-chip";
    a.style.setProperty("--color", j.color);
    a.innerHTML = '<span class="sigue-icono">' + j.icono + "</span>" + j.nombre;
    caja.appendChild(a);
  });
  buscadorEl.parentNode.insertBefore(caja, buscadorEl);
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
  boton.textContent = "🎲 Al azar";
  boton.addEventListener("click", function () {
    Efectos.sonido("dado");
    const disponibles = JUEGOS.filter(function (j) { return j.disponible; });
    const j = disponibles[Math.floor(Math.random() * disponibles.length)];
    setTimeout(function () { location.href = j.enlace; }, 250);
  });
  filtroEl.appendChild(boton);
})();

filtrar("todos");

/* ---------- Compartir la web ---------- */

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
      boton.textContent = Idioma.t("✅ Enlace copiado");
      setTimeout(function () { boton.textContent = Idioma.t("📤 Pásale la web a un amigo"); }, 2500);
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
  a.innerHTML = "🏅 <span>" + Idioma.t("Logros") + "</span> <b>" + Logros.total() + "/" + Logros.LISTA.length + "</b>";
  barra.insertBefore(a, barra.firstChild);
})();
