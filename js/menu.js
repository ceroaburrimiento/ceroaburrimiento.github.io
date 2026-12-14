/* =========================================================
   MENÚ: crea una tarjeta por cada juego de la lista JUEGOS
   y los botones del filtro por categoría.
   No hace falta tocar este archivo para añadir juegos.
   ========================================================= */

const rejilla = document.getElementById("rejilla");
const filtroEl = document.getElementById("filtro");

const COPA =
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3h10v2h3v3a4 4 0 0 1-4 4h-.3A5 5 0 0 1 13 14.9V17h3v3H8v-3h3v-2.1A5 5 0 0 1 8.3 12H8a4 4 0 0 1-4-4V5h3zm0 4H6v1a2 2 0 0 0 1 1.7zm10 0v2.7A2 2 0 0 0 18 8V7z"/></svg>';

/* ---------- Tarjetas ---------- */

JUEGOS.forEach(function (juego) {
  // Si está disponible, la tarjeta es un enlace; si no, una caja apagada
  const tarjeta = document.createElement(juego.disponible ? "a" : "div");
  tarjeta.className = "tarjeta" + (juego.disponible ? "" : " bloqueada");
  tarjeta.dataset.categoria = juego.categoria;
  tarjeta.style.setProperty("--color", juego.color);
  if (juego.disponible) tarjeta.href = juego.enlace;

  const record = juego.record ? juego.record() : null;

  tarjeta.innerHTML =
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

  rejilla.appendChild(tarjeta);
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

function filtrar(valor) {
  filtroEl.querySelectorAll(".filtro-boton").forEach(function (b) {
    b.setAttribute("aria-pressed", b.dataset.valor === valor ? "true" : "false");
  });
  rejilla.querySelectorAll(".tarjeta").forEach(function (t) {
    t.hidden = valor !== "todos" && t.dataset.categoria !== valor;
  });
}

crearBotonFiltro("todos", "Todos", JUEGOS.length);
Object.keys(CATEGORIAS).forEach(function (clave) {
  const cuantos = JUEGOS.filter(function (j) { return j.categoria === clave; }).length;
  if (cuantos) crearBotonFiltro(clave, CATEGORIAS[clave], cuantos); // solo categorías con juegos
});
filtrar("todos");
