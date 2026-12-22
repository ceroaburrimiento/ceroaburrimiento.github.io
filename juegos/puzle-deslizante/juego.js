/* =========================================================
   PUZLE DESLIZANTE
   - Ordena los números deslizando fichas hacia el hueco.
   - Tocar una ficha de la fila o columna del hueco mueve
     todas las que hay en medio de una vez.
   - Se mezcla haciendo movimientos de verdad desde el puzle
     resuelto, así SIEMPRE tiene solución.
   - Las fichas que ya están en su sitio tienen el marco dorado.
   - Las fichas siguen al dedo; al soltarlas acaban de deslizarse.
   - Récord: menos movimientos y mejor tiempo por tamaño.
   - Hasta tres estrellas por hacerlo en pocos movimientos. En el
     3×3 se compara con la mejor solución que existe.
   - Al resolverlo descubres un cuadro (los pinta dibujos.js).
   ========================================================= */

const MEZCLA = { 3: 120, 4: 300, 5: 500 }; // movimientos al azar para mezclar

// Elementos de la página
const tableroEl = document.getElementById("tablero");
const movimientosEl = document.getElementById("movimientos");
const tiempoEl = document.getElementById("tiempo");
const recordEl = document.getElementById("record");
const mensajeEl = document.getElementById("mensaje");
const tamanoEl = document.getElementById("tamano");
const controlesEl = document.getElementById("controles");
const resultadoEl = document.getElementById("resultado");
const estrellasEl = document.getElementById("estrellas");
const metaEl = document.getElementById("meta");
const albumEl = document.getElementById("album");
const albumTituloEl = document.getElementById("album-titulo");

// Movimientos para la 2.ª y la 3.ª estrella (en el 3×3 dependen de cada mezcla)
const METAS = { 4: [220, 130], 5: [450, 280] };

// Estado
let tam, piezas, fichas, movimientos, segundos, terminado;
let metas, mejorSolucion, cuadro;
let partidaId = 0;
const reloj = Vida.reloj(document.getElementById("pausa"), document.getElementById("cartel"), function () {
  segundos++;
  tiempoEl.textContent = formatoTiempo(segundos);
});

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

/* ---------- Estrellas y cuadros ---------- */

function claveEstrellas() { return "puzle-estrellas-" + tam; }
function mejoresEstrellas() { return Number(localStorage.getItem(claveEstrellas())) || (localStorage.getItem(claveMovs()) ? 1 : 0); }

function pintarMetas() {
  const n = mejoresEstrellas();
  Vida.estrellas(estrellasEl, n);
  metaEl.textContent = n === 0 ? "Resuélvelo para la primera estrella"
    : (n === 1 ? "Dos" : "Tres") + " estrellas: " + metas[n === 1 ? 0 : 1] + " movimientos o menos";
}

function descubiertos() {
  try {
    const l = JSON.parse(localStorage.getItem("puzle-cuadros"));
    return Array.isArray(l) ? l.filter(function (id) { return Cuadros.lista.some(function (q) { return q.id === id; }); }) : [];
  } catch (e) { return []; }
}

// Primero salen los cuadros que aún no tienes
function elegirCuadro() {
  const tengo = descubiertos();
  let opciones = Cuadros.lista.filter(function (q) { return !tengo.includes(q.id); });
  if (!opciones.length) opciones = Cuadros.lista.filter(function (q) { return q.id !== cuadro; });
  return opciones[Math.floor(Math.random() * opciones.length)].id;
}

function pintarAlbum(nuevo) {
  const tengo = descubiertos();
  albumTituloEl.textContent = "Tus cuadros: " + tengo.length + " de " + Cuadros.lista.length;
  albumEl.innerHTML = "";
  Cuadros.lista.forEach(function (q) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "mini-cuadro";
    if (tengo.includes(q.id)) {
      b.style.backgroundImage = Cuadros.pintar(q.id, 70);
      b.setAttribute("aria-label", q.nombre);
      b.title = q.nombre;
      if (q.id === nuevo) b.classList.add("nuevo");
      b.addEventListener("click", function () { Efectos.sonido("clic"); nuevaPartida(q.id); tableroEl.scrollIntoView({ block: "center", behavior: Vida.reducido ? "auto" : "smooth" }); });
    } else {
      b.disabled = true;
      b.textContent = "?";
      b.setAttribute("aria-label", "Cuadro por descubrir");
    }
    albumEl.appendChild(b);
  });
}

// La solución más corta del 3×3: se busca a la vez desde la mezcla y desde el puzle
// resuelto, paso a paso, hasta que los dos caminos se encuentran
function solucionMasCorta(inicio) {
  const POT = [1, 9, 81, 729, 6561, 59049, 531441, 4782969, 43046721]; // cada tablero es un número en base 9
  const vecinas = inicio.map(function (n, i) { return vecinasDe(i); });
  function lado(t) { const n = t.reduce(function (s, v, i) { return s + v * POT[i]; }, 0); return { visto: new Set([n]), borde: [n, t.indexOf(0)], pasos: 0 }; }
  let A = lado(inicio), B = lado([1, 2, 3, 4, 5, 6, 7, 8, 0]);
  if (B.visto.has(A.borde[0])) return 0;
  for (;;) {
    if (A.borde.length > B.borde.length) { const t = A; A = B; B = t; } // crece el más pequeño
    const nuevo = [];
    for (let k = 0; k < A.borde.length; k += 2) {
      const t = A.borde[k], hueco = A.borde[k + 1];
      for (const v of vecinas[hueco]) {
        const ficha = Math.floor(t / POT[v]) % 9;
        const otro = t + ficha * (POT[hueco] - POT[v]);
        if (A.visto.has(otro)) continue;
        if (B.visto.has(otro)) return A.pasos + 1 + B.pasos;
        A.visto.add(otro);
        nuevo.push(otro, v);
      }
    }
    A.borde = nuevo;
    A.pasos++;
  }
}

/* ---------- Preparar ---------- */

// piezas[posición] = número (0 = hueco)
function nuevaPartida(conCuadro) {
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
  if (resuelto()) return nuevaPartida(conCuadro); // casi imposible, pero por si acaso

  partidaId++;
  cuadro = typeof conCuadro === "string" ? conCuadro : elegirCuadro();
  mejorSolucion = tam === 3 ? solucionMasCorta(piezas) : 0;
  metas = tam === 3 ? [Math.round(mejorSolucion * 2.2), Math.round(mejorSolucion * 1.4)] : METAS[tam];
  resultadoEl.hidden = true;
  controlesEl.hidden = false;
  estrellasEl.classList.remove("nuevas");

  movimientos = 0;
  segundos = 0;
  terminado = false;
  arrastre = null;
  reloj.parar();
  movimientosEl.textContent = "0";
  tiempoEl.textContent = "0:00";
  mensajeEl.textContent = "Ordena los números del 1 al " + (tam * tam - 1);

  // Crea las fichas
  tableroEl.innerHTML = "";
  tableroEl.className = "tablero";
  tableroEl.style.setProperty("--tam", tam);
  tableroEl.style.setProperty("--cuadro", Cuadros.pintar(cuadro, 420));
  fichas = {};
  for (let n = 1; n < tam * tam; n++) {
    const f = document.createElement("div");
    f.className = "ficha";
    f.innerHTML = "<span><b>" + n + "</b></span>";
    f.style.setProperty("--cx", ((n - 1) % tam) / (tam - 1) * 100 + "%"); // su trozo del cuadro
    f.style.setProperty("--cy", Math.floor((n - 1) / tam) / (tam - 1) * 100 + "%");
    f.dataset.n = n;
    tableroEl.appendChild(f);
    fichas[n] = f;
  }
  colocarFichas();
  pintarRecord();
  pintarMetas();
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
    const bien = n === i + 1;
    if (bien && !f.classList.contains("en-sitio") && movimientos) f.classList.add("encaja");
    else if (!bien) f.classList.remove("encaja");
    f.classList.toggle("en-sitio", bien);
  });
}

function resuelto() {
  for (let i = 0; i < tam * tam - 1; i++) if (piezas[i] !== i + 1) return false;
  return true;
}

/* ---------- Mover ---------- */

// Mueve la ficha de la posición "i" (y las que haya hasta el hueco)
function moverDesde(i) {
  if (terminado || reloj.pausado) return false;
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
  Efectos.vibrar(8);
  reloj.empezar();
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
  reloj.parar();
  tableroEl.classList.add("resuelto"); // los marcos se funden y se ve el cuadro entero

  const mejorMovs = Number(localStorage.getItem(claveMovs())) || Infinity;
  const mejorTiempo = Number(localStorage.getItem(claveTiempo())) || Infinity;
  const recordMovs = movimientos < mejorMovs;
  const recordTiempo = segundos < mejorTiempo;
  const antes = mejoresEstrellas();
  const n = 1 + (movimientos <= metas[0] ? 1 : 0) + (movimientos <= metas[1] ? 1 : 0);
  if (recordMovs) localStorage.setItem(claveMovs(), movimientos);
  if (recordTiempo) localStorage.setItem(claveTiempo(), segundos);
  localStorage.setItem(claveEstrellas(), Math.max(antes, n));
  pintarRecord();
  pintarMetas();
  if (n > antes) estrellasEl.classList.add("nuevas");

  const tengo = descubiertos();
  const esNuevo = !tengo.includes(cuadro);
  if (esNuevo) localStorage.setItem("puzle-cuadros", JSON.stringify(tengo.concat([cuadro])));
  pintarAlbum(esNuevo ? cuadro : null);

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

  const id = partidaId;
  setTimeout(function () {
    if (id !== partidaId) return;
    const nombre = Cuadros.lista.find(function (q) { return q.id === cuadro; }).nombre;
    const datos = [["Movimientos", movimientos], ["Tiempo", formatoTiempo(segundos)]];
    if (mejorSolucion) datos.push(["Lo mínimo posible", mejorSolucion]);
    resultadoEl.innerHTML = "<h2></h2><div></div>";
    resultadoEl.firstChild.textContent = esNuevo ? "🖼️ ¡Cuadro nuevo!" : "¡Resuelto!";
    Vida.estrellas(resultadoEl.lastChild, n);
    resultadoEl.lastChild.classList.add("nuevas");
    Vida.final(resultadoEl, {
      datos: datos,
      nota: n < 3 ? (movimientos - metas[n - 1] === 1 ? "Otra estrella con 1 movimiento menos" : "Otra estrella con " + (movimientos - metas[n - 1]) + " movimientos menos")
        : descubiertos().length < Cuadros.lista.length ? "¡Perfecto! Te quedan cuadros por descubrir"
        : tam < 5 ? "¡Perfecto! Prueba un tablero más grande" : "¡Perfecto! Eres de los mejores",
      alPulsar: function () { Efectos.sonido("clic"); nuevaPartida(); },
    });
    resultadoEl.classList.remove("vida-final");
    controlesEl.hidden = true;
    resultadoEl.hidden = false;
    resultadoEl.querySelector(".vida-otra").focus({ preventScroll: true });
    Vida.aLaVista(resultadoEl);
  }, Vida.reducido ? 400 : 1500);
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

// Mientras arrastras: qué fichas se mueven, en qué eje y hacia dónde está el hueco
let arrastre = null;

function fichasHastaHueco(i) {
  const hueco = piezas.indexOf(0);
  const fh = Math.floor(hueco / tam), ch = hueco % tam, fi = Math.floor(i / tam), ci = i % tam;
  if (i < 0 || i === hueco || (fh !== fi && ch !== ci)) return null;
  const eje = fh === fi ? "x" : "y";
  const paso = eje === "x" ? (ch > ci ? 1 : -1) : (fh > fi ? tam : -tam);
  const lista = [];
  for (let k = i; k !== hueco; k += paso) lista.push({ el: fichas[piezas[k]], i: k });
  return { eje: eje, sentido: Math.sign(paso), lista: lista };
}

function ponerArrastre(px) {
  arrastre.lista.forEach(function (q) {
    const x = (q.i % tam) * 100 + "%", y = Math.floor(q.i / tam) * 100 + "%";
    q.el.style.transform = arrastre.eje === "x" ? "translate(calc(" + x + " + " + px + "px), " + y + ")" : "translate(" + x + ", calc(" + y + " + " + px + "px))";
  });
}

tableroEl.addEventListener("pointerdown", function (e) {
  if (terminado || reloj.pausado || e.button > 0 || arrastre) return;
  const pos = posicionDe(e);
  const grupo = fichasHastaHueco(pos);
  arrastre = Object.assign({ id: e.pointerId, x: e.clientX, y: e.clientY, pos: pos, t: performance.now(), px: 0, lado: tableroEl.clientWidth / tam }, grupo || { lista: [] });
  arrastre.lista.forEach(function (q) { q.el.classList.add("cogida"); });
  try { tableroEl.setPointerCapture(e.pointerId); } catch (err) {}
});

tableroEl.addEventListener("pointermove", function (e) {
  if (!arrastre || e.pointerId !== arrastre.id || !arrastre.lista.length) return;
  const d = arrastre.eje === "x" ? e.clientX - arrastre.x : e.clientY - arrastre.y;
  arrastre.px = Math.max(0, Math.min(arrastre.lado, d * arrastre.sentido)) * arrastre.sentido;
  ponerArrastre(arrastre.px);
});

function soltar(e) {
  if (!arrastre || e.pointerId !== arrastre.id) return;
  const a = arrastre;
  arrastre = null;
  a.lista.forEach(function (q) { q.el.classList.remove("cogida"); });
  const dx = e.clientX - a.x, dy = e.clientY - a.y;
  const largo = Math.max(Math.abs(dx), Math.abs(dy));
  const dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "derecha" : "izquierda") : dy > 0 ? "abajo" : "arriba";
  if (e.type === "pointercancel") { colocarFichas(); return; }
  if (a.lista.length) {
    const rapido = performance.now() - a.t < 260 && Math.abs(a.px) > a.lado * 0.12;
    if (largo < a.lado * 0.12 || Math.abs(a.px) > a.lado * 0.33 || rapido) moverDesde(a.pos);
    else { colocarFichas(); if (!Math.abs(a.px) && largo > a.lado * 0.3) moverDireccion(dir); } // deslizar hacia otro lado
  } else if (largo > a.lado * 0.3) {
    moverDireccion(dir);
  } else if (a.pos >= 0 && piezas[a.pos]) {
    // Esa ficha no puede moverse: un meneo y listo
    const f = fichas[piezas[a.pos]].firstChild;
    f.classList.remove("no");
    void f.offsetWidth;
    f.classList.add("no");
    Efectos.sonido("fallo");
  }
}
tableroEl.addEventListener("pointerup", soltar);
tableroEl.addEventListener("pointercancel", soltar);

document.addEventListener("keydown", function (e) {
  if (document.activeElement === tamanoEl) return;
  const dirs = { ArrowUp: "arriba", ArrowDown: "abajo", ArrowLeft: "izquierda", ArrowRight: "derecha" };
  if (dirs[e.key]) {
    e.preventDefault();
    if (!arrastre) moverDireccion(dirs[e.key]);
  }
});

document.getElementById("nuevo").addEventListener("click", function () {
  Efectos.sonido("clic");
  nuevaPartida();
});
tamanoEl.addEventListener("change", function () { nuevaPartida(); });

pintarAlbum();
nuevaPartida();
