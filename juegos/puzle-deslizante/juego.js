/* =========================================================
   PUZLE DESLIZANTE
   - Ordena los números deslizando fichas hacia el hueco.
   - Tocar una ficha de la fila o columna del hueco mueve
     todas las que hay en medio de una vez.
   - Se mezcla haciendo movimientos de verdad desde el puzle
     resuelto, así SIEMPRE tiene solución.
   - Las fichas que ya están en su sitio brillan en cian.
   - Récord: menos movimientos y mejor tiempo por tamaño.
   ========================================================= */

const MEZCLA = { 3: 120, 4: 300, 5: 500 }; // movimientos al azar para mezclar

// Elementos de la página
const tableroEl = document.getElementById("tablero");
const movimientosEl = document.getElementById("movimientos");
const tiempoEl = document.getElementById("tiempo");
const recordEl = document.getElementById("record");
const mensajeEl = document.getElementById("mensaje");
const tamanoEl = document.getElementById("tamano");

// Estado
let tam, piezas, fichas, movimientos, segundos, reloj, empezado, terminado;

function formatoTiempo(s) {
  return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
}

function claveMovs() { return "puzle-record-movs-" + tam; }
function claveTiempo() { return "puzle-record-tiempo-" + tam; }

function pintarRecord() {
  const m = localStorage.getItem(claveMovs());
  const t = localStorage.getItem(claveTiempo());
  recordEl.textContent = m ? m + " · " + formatoTiempo(Number(t)) : "—";
}

/* ---------- Preparar ---------- */

// piezas[posición] = número (0 = hueco)
function nuevaPartida() {
  tam = Number(tamanoEl.value);
  piezas = [];
  for (let i = 1; i < tam * tam; i++) piezas.push(i);
  piezas.push(0);

  // Mezcla con movimientos válidos (sin deshacer el anterior)
  let hueco = tam * tam - 1;
  let anterior = -1;
  for (let k = 0; k < MEZCLA[tam]; k++) {
    const opciones = vecinasDe(hueco).filter(function (v) { return v !== anterior; });
    const elegida = opciones[Math.floor(Math.random() * opciones.length)];
    piezas[hueco] = piezas[elegida];
    piezas[elegida] = 0;
    anterior = hueco;
    hueco = elegida;
  }
  if (resuelto()) return nuevaPartida(); // casi imposible, pero por si acaso

  movimientos = 0;
  segundos = 0;
  empezado = false;
  terminado = false;
  clearInterval(reloj);
  movimientosEl.textContent = "0";
  tiempoEl.textContent = "0:00";
  mensajeEl.textContent = "Ordena los números del 1 al " + (tam * tam - 1);

  // Crea las fichas
  tableroEl.innerHTML = "";
  tableroEl.className = "tablero";
  tableroEl.style.setProperty("--tam", tam);
  fichas = {};
  for (let n = 1; n < tam * tam; n++) {
    const f = document.createElement("div");
    f.className = "ficha";
    f.innerHTML = "<span>" + n + "</span>";
    f.dataset.n = n;
    tableroEl.appendChild(f);
    fichas[n] = f;
  }
  colocarFichas();
  pintarRecord();
  Efectos.ambiente("var(--verde)", 0.05);
}

function vecinasDe(i) {
  const f = Math.floor(i / tam);
  const c = i % tam;
  const lista = [];
  if (f > 0) lista.push(i - tam);
  if (f < tam - 1) lista.push(i + tam);
  if (c > 0) lista.push(i - 1);
  if (c < tam - 1) lista.push(i + 1);
  return lista;
}

function colocarFichas() {
  piezas.forEach(function (n, i) {
    if (!n) return;
    const f = fichas[n];
    f.style.transform = "translate(" + (i % tam) * 100 + "%, " + Math.floor(i / tam) * 100 + "%)";
    f.classList.toggle("en-sitio", n === i + 1);
  });
}

function resuelto() {
  for (let i = 0; i < tam * tam - 1; i++) if (piezas[i] !== i + 1) return false;
  return true;
}

/* ---------- Mover ---------- */

// Mueve la ficha de la posición "i" (y las que haya hasta el hueco)
function moverDesde(i) {
  if (terminado) return false;
  const hueco = piezas.indexOf(0);
  const fh = Math.floor(hueco / tam), ch = hueco % tam;
  const fi = Math.floor(i / tam), ci = i % tam;
  if (i === hueco || (fh !== fi && ch !== ci)) return false;

  const paso = fh === fi ? (ci > ch ? 1 : -1) : (fi > fh ? tam : -tam);
  let h = hueco;
  let movidas = 0;
  while (h !== i) {
    piezas[h] = piezas[h + paso];
    piezas[h + paso] = 0;
    h += paso;
    movidas++;
  }
  movimientos += movidas;
  movimientosEl.textContent = movimientos;
  colocarFichas();
  Efectos.sonido("deslizar");

  if (!empezado) {
    empezado = true;
    reloj = setInterval(function () {
      if (document.hidden) return; // si no miras, el reloj se para
      segundos++;
      tiempoEl.textContent = formatoTiempo(segundos);
    }, 1000);
  }
  actualizarAmbiente();
  if (resuelto()) ganar();
  return true;
}

// Mueve la ficha que está al lado del hueco en esa dirección
// (dirección = hacia dónde se mueve la ficha)
function moverDireccion(dir) {
  const hueco = piezas.indexOf(0);
  const fh = Math.floor(hueco / tam), ch = hueco % tam;
  if (dir === "arriba" && fh < tam - 1) moverDesde(hueco + tam);
  if (dir === "abajo" && fh > 0) moverDesde(hueco - tam);
  if (dir === "izquierda" && ch < tam - 1) moverDesde(hueco + 1);
  if (dir === "derecha" && ch > 0) moverDesde(hueco - 1);
}

// Cuantas más fichas en su sitio, más brilla todo
function actualizarAmbiente() {
  let bien = 0;
  for (let i = 0; i < tam * tam - 1; i++) if (piezas[i] === i + 1) bien++;
  const progreso = bien / (tam * tam - 1);
  Efectos.ambiente(progreso > 0.75 ? "var(--cian)" : "var(--verde)", 0.05 + progreso * 0.4);
}

/* ---------- Final ---------- */

function ganar() {
  terminado = true;
  clearInterval(reloj);
  tableroEl.classList.add("resuelto");
  Object.keys(fichas).forEach(function (n) {
    fichas[n].querySelector("span").style.animationDelay = (n - 1) * 0.04 + "s";
  });

  const mejorMovs = Number(localStorage.getItem(claveMovs())) || Infinity;
  const mejorTiempo = Number(localStorage.getItem(claveTiempo())) || Infinity;
  const recordMovs = movimientos < mejorMovs;
  const recordTiempo = segundos < mejorTiempo;
  if (recordMovs) localStorage.setItem(claveMovs(), movimientos);
  if (recordTiempo) localStorage.setItem(claveTiempo(), segundos);
  pintarRecord();

  const resumen = movimientos + " movimientos en " + formatoTiempo(segundos);
  if (recordMovs || recordTiempo) {
    mensajeEl.textContent = "🏆 ¡Resuelto! " + resumen + (recordMovs && recordTiempo ? " · ¡doble récord!" : " · ¡nuevo récord!");
    Efectos.sonido("record");
    Efectos.confeti(160);
  } else {
    mensajeEl.textContent = "✨ ¡Resuelto! " + resumen;
    Efectos.sonido("ganar");
    Efectos.confeti(90);
  }
  Efectos.ambiente("var(--cian)", 0.1);
}

/* ---------- Controles ---------- */

// Posición del tablero tocada
function posicionDe(e) {
  const caja = tableroEl.getBoundingClientRect();
  const c = Math.floor(((e.clientX - caja.left) / caja.width) * tam);
  const f = Math.floor(((e.clientY - caja.top) / caja.height) * tam);
  if (c < 0 || c >= tam || f < 0 || f >= tam) return -1;
  return f * tam + c;
}

let inicio = null;

tableroEl.addEventListener("pointerdown", function (e) {
  inicio = { x: e.clientX, y: e.clientY, pos: posicionDe(e) };
});

tableroEl.addEventListener("pointerup", function (e) {
  if (!inicio) return;
  const dx = e.clientX - inicio.x;
  const dy = e.clientY - inicio.y;
  const lado = tableroEl.getBoundingClientRect().width / tam;
  if (Math.max(Math.abs(dx), Math.abs(dy)) > lado * 0.3) {
    // Deslizar el dedo: si la ficha tocada se puede mover hacia ahí, se mueve
    // esa fila; si no, se mueve la ficha junto al hueco en esa dirección
    const dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "derecha" : "izquierda") : dy > 0 ? "abajo" : "arriba";
    if (!(inicio.pos >= 0 && moverHacia(inicio.pos, dir))) moverDireccion(dir);
  } else if (inicio.pos >= 0) {
    moverDesde(inicio.pos);
  }
  inicio = null;
});

// Mueve desde "pos" solo si el hueco está en esa dirección
function moverHacia(pos, dir) {
  const hueco = piezas.indexOf(0);
  const fh = Math.floor(hueco / tam), ch = hueco % tam;
  const fp = Math.floor(pos / tam), cp = pos % tam;
  const vale =
    (dir === "derecha" && fp === fh && ch > cp) ||
    (dir === "izquierda" && fp === fh && ch < cp) ||
    (dir === "abajo" && cp === ch && fh > fp) ||
    (dir === "arriba" && cp === ch && fh < fp);
  return vale && moverDesde(pos);
}

document.addEventListener("keydown", function (e) {
  if (document.activeElement === tamanoEl) return;
  const dirs = { ArrowUp: "arriba", ArrowDown: "abajo", ArrowLeft: "izquierda", ArrowRight: "derecha" };
  if (dirs[e.key]) {
    e.preventDefault();
    moverDireccion(dirs[e.key]);
  }
});

document.getElementById("nuevo").addEventListener("click", function () {
  Efectos.sonido("clic");
  nuevaPartida();
});
tamanoEl.addEventListener("change", nuevaPartida);

nuevaPartida();
