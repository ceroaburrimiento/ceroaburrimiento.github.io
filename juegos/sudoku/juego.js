/* =========================================================
   SUDOKU
   - Cada sudoku lo crea el juego (generador.js) y tiene una sola solución.
   - Toca una casilla y luego un número (o usa el teclado).
   - Notas: apunta números pequeños de "a lo mejor".
   - 3 pistas por partida. 5 errores y se acaba.
   - Se iluminan la fila, la columna, la caja y los números iguales.
   - Al completar una fila, columna o caja, brilla.
   - La partida se guarda sola: al volver, sigues donde estabas.
   - Sin fallos ni pistas, 3 estrellas.
   ========================================================= */

const PISTAS_TABLERO = { facil: 40, medio: 31, dificil: 25 };
const MAX_ERRORES = 5;
const PISTAS_AYUDA = 3;
const CLAVE_PARTIDA = "sudoku-partida";

// Elementos de la página
const tableroEl = document.getElementById("tablero");
const numerosEl = document.getElementById("numeros");
const erroresEl = document.getElementById("errores");
const tiempoEl = document.getElementById("tiempo");
const recordEl = document.getElementById("record");
const mensajeEl = document.getElementById("mensaje");
const nivelEl = document.getElementById("nivel");
const botonNotas = document.getElementById("notas");
const botonBorrar = document.getElementById("borrar");
const botonPista = document.getElementById("pista");
const pistasQuedanEl = document.getElementById("pistas-quedan");

// Estado
let puzle, solucion, valores, notas, fijas, seleccionada, errores, pistasQuedan;
let segundos, terminado, modoNotas = false, mirando = 0; // mirando = número elegido abajo sin casilla
const celdas = [];
const botonesNumero = [];
const hojaEl = document.getElementById("hoja"), selloEl = document.getElementById("sello"), resultadoEl = document.getElementById("resultado"), avanceEl = document.getElementById("avance");
hojaEl.style.setProperty("--papel", Vida.textura(260, 260, function (c) {
  c.fillStyle = "#fbf4e2"; c.fillRect(0, 0, 260, 260); Vida.grano(c, 260, 260, 900, "rgba(255,255,255,.7)", "rgba(150,110,50,.13)", 1.6, 5);
  const r = Vida.azar(8); c.strokeStyle = "rgba(140,105,55,.12)"; c.lineWidth = 0.7; for (let i = 0; i < 40; i++) { const x = r(0, 260), y = r(0, 260); c.beginPath(); c.moveTo(x, y); c.lineTo(x + r(-14, 14), y + r(-5, 5)); c.stroke(); }
}, 1));
const reloj = Vida.reloj(document.getElementById("pausa"), document.getElementById("cartel"), function () {
  segundos++; tiempoEl.textContent = formatoTiempo(segundos); if (segundos % 5 === 0) guardar();
});

/* ---------- Crear la rejilla (una vez) ---------- */

for (let i = 0; i < 81; i++) {
  const b = document.createElement("button");
  b.className = "celda";
  if (i % 9 === 2 || i % 9 === 5) b.classList.add("borde-der");
  if (Math.floor(i / 9) === 2 || Math.floor(i / 9) === 5) b.classList.add("borde-abajo");
  b.addEventListener("click", function () { seleccionar(i); });
  tableroEl.appendChild(b);
  celdas.push(b);
}

for (let n = 1; n <= 9; n++) {
  const b = document.createElement("button");
  b.className = "numero";
  b.addEventListener("click", function () { tocarNumero(n); });
  numerosEl.appendChild(b);
  botonesNumero.push(b);
}

function fila(i) { return Math.floor(i / 9); }
function columna(i) { return i % 9; }

function companeras(i) {
  const lista = [];
  for (let j = 0; j < 81; j++) {
    if (j !== i && (fila(j) === fila(i) || columna(j) === columna(i) || Sudoku.caja(j) === Sudoku.caja(i))) lista.push(j);
  }
  return lista;
}

function formatoTiempo(s) {
  return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
}

function clave() {
  return "sudoku-record-" + nivelEl.value;
}

/* ---------- Partida ---------- */

function guardar() {
  if (terminado || segundos === undefined) return;
  try { localStorage.setItem(CLAVE_PARTIDA, JSON.stringify({ nivel: nivelEl.value, puzle: puzle, solucion: solucion, valores: valores, notas: notas, errores: errores, pistas: pistasQuedan, segundos: segundos, dadas: celdas.map(function (c, i) { return c.classList.contains("pista-dada") ? i : -1; }).filter(function (i) { return i >= 0; }) })); } catch (e) {}
}
// Sigue la partida que dejaste a medias (si está entera y es de fiar)
function recuperar() {
  let g = null; try { g = JSON.parse(localStorage.getItem(CLAVE_PARTIDA)); } catch (e) {}
  const bien = function (q, max) { return Array.isArray(q) && q.length === 81 && q.every(function (v) { return Number.isInteger(v) && v >= 0 && v <= max; }); };
  if (!g || !PISTAS_TABLERO[g.nivel] || !bien(g.puzle, 9) || !bien(g.solucion, 9) || !bien(g.valores, 9) || !bien(g.notas, 1022) || !(g.errores >= 0 && g.errores < MAX_ERRORES) || !(g.segundos >= 0)) return false;
  if (g.valores.every(Boolean) || g.valores.join() === g.puzle.join() && !g.errores && g.segundos < 5) return false;
  nivelEl.value = g.nivel; puzle = g.puzle; solucion = g.solucion; valores = g.valores; notas = g.notas; errores = g.errores; pistasQuedan = Math.min(PISTAS_AYUDA, g.pistas || 0); segundos = g.segundos;
  empezar("Sigues donde lo dejaste"); (g.dadas || []).forEach(function (i) { if (celdas[i]) celdas[i].classList.add("pista-dada"); }); return true;
}

function nuevaPartida() {
  const creado = Sudoku.crear(PISTAS_TABLERO[nivelEl.value]);
  puzle = creado.puzle;
  solucion = creado.solucion;
  valores = puzle.slice();
  notas = new Array(81).fill(0);
  errores = 0;
  pistasQuedan = PISTAS_AYUDA;
  segundos = 0;
  empezar("Rellena cada fila, columna y caja con los números del 1 al 9");
}

function empezar(texto) {
  fijas = puzle.map(function (v) { return v !== 0; });
  seleccionada = -1;
  mirando = 0;
  terminado = false;
  resultadoEl.hidden = selloEl.hidden = true;
  hojaEl.classList.remove("perdida");
  reloj.parar();
  reloj.empezar();
  tiempoEl.textContent = formatoTiempo(segundos);
  mensajeEl.textContent = texto;
  celdas.forEach(function (c) { c.classList.remove("error", "completa", "ganada", "pista-dada"); c.style.animationDelay = ""; });
  pintarTodo();
  pintarMarcador();
  const r = localStorage.getItem(clave());
  recordEl.textContent = r ? formatoTiempo(Number(r)) : "—";
  Efectos.ambiente("var(--azul)", 0.04);
  guardar();
}

/* ---------- Pintar ---------- */

function pintarCelda(i) {
  const c = celdas[i];
  c.classList.toggle("fija", fijas[i]);
  if (valores[i]) {
    c.textContent = valores[i];
  } else if (notas[i]) {
    let html = '<span class="notas">';
    for (let n = 1; n <= 9; n++) html += "<span>" + (notas[i] & (1 << n) ? n : "") + "</span>";
    c.innerHTML = html + "</span>";
  } else {
    c.textContent = "";
  }
  c.setAttribute("aria-label", "Fila " + (fila(i) + 1) + ", columna " + (columna(i) + 1) + (valores[i] ? ": " + valores[i] : ": vacía"));
}

function pintarTodo() {
  for (let i = 0; i < 81; i++) pintarCelda(i);
  pintarResaltado();
  pintarNumeros();
}

// Ilumina la fila, columna y caja de la casilla elegida, y los números iguales
function pintarResaltado() {
  const valor = seleccionada >= 0 ? valores[seleccionada] : mirando;
  for (let i = 0; i < 81; i++) {
    const c = celdas[i];
    const relacionada = seleccionada >= 0 && (fila(i) === fila(seleccionada) || columna(i) === columna(seleccionada) || Sudoku.caja(i) === Sudoku.caja(seleccionada));
    c.classList.toggle("relacionada", relacionada);
    c.classList.toggle("mismo", valor !== 0 && valores[i] === valor);
    c.classList.toggle("nota-igual", valor !== 0 && !valores[i] && !!(notas[i] & (1 << valor)));
    c.classList.toggle("seleccionada", i === seleccionada);
  }
}

// Cada botón dice cuántos quedan de ese número; se apaga al completarlo
function pintarNumeros() {
  for (let n = 1; n <= 9; n++) {
    const puestos = valores.filter(function (v) { return v === n; }).length;
    const b = botonesNumero[n - 1];
    b.innerHTML = n + "<small>" + (9 - puestos) + "</small>";
    b.disabled = puestos >= 9 || terminado;
    b.classList.toggle("hecho", puestos >= 9);
  }
  avanceEl.style.transform = "scaleX(" + valores.filter(Boolean).length / 81 + ")";
}

function pintarMarcador() {
  erroresEl.textContent = errores + "/" + MAX_ERRORES;
  pistasQuedanEl.textContent = pistasQuedan;
  botonPista.disabled = pistasQuedan <= 0 || terminado;
}

/* ---------- Jugar ---------- */

function seleccionar(i) {
  if (terminado || reloj.pausado) return;
  seleccionada = i;
  mirando = 0;
  pintarResaltado();
}

// Sin casilla vacía elegida, tocar un número enseña dónde está
function tocarNumero(n) {
  if (seleccionada >= 0 && !valores[seleccionada]) { escribir(n); return; }
  if (terminado || reloj.pausado) return;
  seleccionada = -1; mirando = mirando === n ? 0 : n; Efectos.sonido("clic"); pintarResaltado();
}

function escribir(n) {
  if (terminado || seleccionada < 0 || reloj.pausado) return;
  const i = seleccionada;
  if (fijas[i] || valores[i]) return;
  if (celdas[i].classList.contains("error")) return; // un doble toque no cuenta dos errores

  if (modoNotas) {
    notas[i] ^= 1 << n; // pone o quita la nota
    Efectos.sonido("nota");
    pintarCelda(i);
    guardar();
    return;
  }

  if (solucion[i] === n) {
    colocar(i, n, false);
  } else {
    // Número equivocado: cuenta como error y no se queda
    errores++;
    pintarMarcador();
    const c = celdas[i];
    c.textContent = n;
    c.classList.remove("error");
    void c.offsetWidth;
    c.classList.add("error");
    Efectos.sonido("fallo");
    Efectos.vibrar(50);
    setTimeout(function () {
      c.classList.remove("error");
      if (!valores[i]) pintarCelda(i);
    }, 650);
    Efectos.ambiente(errores >= 4 ? "var(--rojo)" : "var(--ambar)", 0.04 + errores * 0.1);
    if (errores >= MAX_ERRORES) {
      perder();
    } else if (errores === MAX_ERRORES - 1) {
      mensajeEl.textContent = "⚠️ Cuidado: un error más y se acaba";
    } else {
      mensajeEl.textContent = "Ese no va ahí (" + errores + "/" + MAX_ERRORES + ")";
    }
    guardar();
  }
}

function colocar(i, n, esPista) {
  valores[i] = n;
  notas[i] = 0;
  // Quita esa nota de las casillas que se ven con esta
  companeras(i).forEach(function (j) {
    if (notas[j] & (1 << n)) {
      notas[j] &= ~(1 << n);
      pintarCelda(j);
    }
  });
  celdas[i].classList.remove("error");
  if (esPista) celdas[i].classList.add("pista-dada");
  pintarCelda(i);
  if (!esPista) { celdas[i].classList.remove("escrita"); void celdas[i].offsetWidth; celdas[i].classList.add("escrita"); }
  pintarResaltado();
  pintarNumeros();
  guardar();

  // ¿Se ha completado alguna fila, columna o caja?
  const grupos = [
    Array.from({ length: 9 }, function (_, k) { return fila(i) * 9 + k; }),
    Array.from({ length: 9 }, function (_, k) { return k * 9 + columna(i); }),
    Array.from({ length: 81 }, function (_, k) { return k; }).filter(function (k) { return Sudoku.caja(k) === Sudoku.caja(i); }),
  ];
  let completados = 0;
  grupos.forEach(function (g) {
    if (g.every(function (k) { return valores[k]; })) {
      completados++;
      g.forEach(function (k, orden) {
        const c = celdas[k];
        c.classList.remove("completa");
        void c.offsetWidth;
        c.style.animationDelay = orden * 0.03 + "s";
        c.classList.add("completa");
      });
    }
  });
  if (completados) Efectos.sonido("combo", completados);
  else Efectos.sonido("pareja");

  if (valores.every(function (v, k) { return v === solucion[k]; })) ganar();
}

function borrar() {
  if (terminado || seleccionada < 0 || fijas[seleccionada] || valores[seleccionada] || reloj.pausado) return;
  notas[seleccionada] = 0;
  pintarCelda(seleccionada);
  Efectos.sonido("clic");
}

let ultimaPista = -9999;
function darPista() {
  if (terminado || reloj.pausado || pistasQuedan <= 0 || performance.now() - ultimaPista < 600) return; // un doble toque no gasta dos
  ultimaPista = performance.now();
  let i = seleccionada;
  if (i < 0 || valores[i]) {
    // Si no hay casilla vacía elegida, elige una al azar
    const vacias = [];
    for (let k = 0; k < 81; k++) if (!valores[k]) vacias.push(k);
    if (!vacias.length) return;
    i = vacias[Math.floor(Math.random() * vacias.length)];
  }
  pistasQuedan--;
  pintarMarcador();
  seleccionada = i;
  colocar(i, solucion[i], true);
  mensajeEl.textContent = "💡 Pista: un " + solucion[i] + (pistasQuedan ? ". Te quedan " + pistasQuedan : ". Ya no te quedan pistas");
}

/* ---------- Final ---------- */

function panel(gana, record) {
  const usadas = PISTAS_AYUDA - pistasQuedan, estrellas = !gana ? 0 : errores + usadas === 0 ? 3 : errores + usadas <= 2 ? 2 : 1;
  resultadoEl.innerHTML = '<h2></h2><div class="e"></div><div class="vida-datos"></div><div class="vida-nota"></div><button type="button" class="vida-otra">Otro sudoku</button>';
  resultadoEl.querySelector("h2").textContent = !gana ? "Esta vez no pudo ser" : record ? "¡Nuevo récord!" : "¡Sudoku resuelto!";
  if (gana) { Vida.estrellas(resultadoEl.querySelector(".e"), estrellas); resultadoEl.querySelector(".e").classList.add("nuevas"); }
  [["Tiempo", formatoTiempo(segundos)], ["Errores", errores], ["Pistas", usadas]].forEach(function (d) { const c = document.createElement("div"); c.innerHTML = "<strong></strong><span></span>"; c.firstChild.textContent = d[1]; c.lastChild.textContent = d[0]; resultadoEl.querySelector(".vida-datos").appendChild(c); });
  resultadoEl.querySelector(".vida-nota").textContent = !gana ? "Truco: apunta notas antes de arriesgar" : estrellas === 3 ? "Sin fallos ni pistas: ¡perfecto!" : "Sin fallos ni pistas te llevas las 3 estrellas";
  resultadoEl.querySelector("button").addEventListener("click", function () { Efectos.sonido("clic"); nuevaPartida(); document.querySelector(".marcador").scrollIntoView({ block: "start", behavior: Vida.reducido ? "auto" : "smooth" }); });
  setTimeout(function () { if (!terminado) return; resultadoEl.hidden = false; Vida.aLaVista(resultadoEl); }, gana ? 1700 : 900);
}
function cerrar() { terminado = true; reloj.parar(); document.getElementById("pausa").disabled = true; mirando = 0; localStorage.removeItem(CLAVE_PARTIDA); }

function ganar() {
  cerrar();
  setTimeout(function () { if (!terminado) return; selloEl.hidden = false; Efectos.sonido("tambor"); Efectos.vibrar(40); }, 1050);
  seleccionada = -1;
  pintarResaltado();
  pintarNumeros();
  pintarMarcador();
  // Ola de luz por todo el tablero
  celdas.forEach(function (c, i) {
    c.classList.remove("completa");
    c.style.animationDelay = (fila(i) + columna(i)) * 0.04 + "s";
    c.classList.add("ganada");
  });
  const anterior = Number(localStorage.getItem(clave())) || Infinity;
  panel(true, segundos < anterior);
  if (segundos < anterior) {
    localStorage.setItem(clave(), segundos);
    recordEl.textContent = formatoTiempo(segundos);
    mensajeEl.textContent = "🏆 ¡Resuelto en " + formatoTiempo(segundos) + "! Nuevo récord";
    Efectos.sonido("record");
    Efectos.confeti(180);
  } else {
    mensajeEl.textContent = "✨ ¡Resuelto en " + formatoTiempo(segundos) + "!";
    Efectos.sonido("ganar");
    Efectos.confeti(100);
  }
  Efectos.ambiente("var(--verde)", 0.08);
}

function perder() {
  cerrar();
  hojaEl.classList.add("perdida");
  panel(false);
  Efectos.sonido("perder");
  Efectos.sacudir();
  mensajeEl.textContent = "Demasiados errores. Esta era la solución:";
  // Enseña la solución
  for (let i = 0; i < 81; i++) {
    if (!valores[i]) {
      valores[i] = solucion[i];
      celdas[i].classList.add("pista-dada");
    }
  }
  seleccionada = -1;
  pintarTodo();
  pintarMarcador();
  Efectos.ambiente("var(--rojo)", 0.2);
}

/* ---------- Controles ---------- */

function cambiarNotas() {
  modoNotas = !modoNotas;
  botonNotas.setAttribute("aria-pressed", modoNotas);
  botonNotas.querySelector("b").textContent = modoNotas ? "sí" : "no";
  numerosEl.classList.toggle("modo-notas", modoNotas);
  Efectos.sonido("clic");
}

botonNotas.addEventListener("click", cambiarNotas);
botonBorrar.addEventListener("click", borrar);
botonPista.addEventListener("click", darPista);

document.addEventListener("keydown", function (e) {
  if (document.activeElement === nivelEl) return;
  if (/^[1-9]$/.test(e.key)) {
    escribir(Number(e.key));
  } else if (e.key === "Backspace" || e.key === "Delete" || e.key === "0") {
    borrar();
  } else if (e.key === "n" || e.key === "N") {
    cambiarNotas();
  } else if (e.key.startsWith("Arrow")) {
    e.preventDefault();
    let i = seleccionada < 0 ? 40 : seleccionada;
    if (e.key === "ArrowUp" && fila(i) > 0) i -= 9;
    if (e.key === "ArrowDown" && fila(i) < 8) i += 9;
    if (e.key === "ArrowLeft" && columna(i) > 0) i -= 1;
    if (e.key === "ArrowRight" && columna(i) < 8) i += 1;
    seleccionar(i);
  }
});

document.getElementById("nuevo").addEventListener("click", function () {
  Efectos.sonido("clic");
  nuevaPartida();
});
nivelEl.addEventListener("change", nuevaPartida);
window.addEventListener("pagehide", guardar);

if (!recuperar()) nuevaPartida();
