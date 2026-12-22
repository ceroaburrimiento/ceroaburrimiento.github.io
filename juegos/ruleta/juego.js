/* =========================================================
   RULETA (europea, con un solo 0)
   - Eliges ficha y tocas en el tapete para apostar
     (puedes poner varias apuestas a la vez).
   - Pleno (un número) paga 36 veces lo apostado (35 a 1 + tu ficha).
   - Docena paga 3 veces. Rojo/Negro, Par/Impar, 1-18/19-36 pagan 2 veces.
   - Cada número que aciertes de pleno se queda con su estrella: ¡a por los 37!
   - Rueda y bola: dibujos.js. Tocar la rueda mientras gira, la termina.
   - Fichas de mentira compartidas con el casino (js/casino.js).
   ========================================================= */

const ORDEN = [0, 32, 15, 19, 4, 21, 2, 25, 17, 34, 6, 27, 13, 36, 11, 30, 8, 23, 10, 5, 24, 16, 33, 1, 20, 14, 31, 9, 22, 18, 29, 7, 28, 12, 35, 3, 26];
const ROJOS = [1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36];
const CLAVE_PLENOS = "ruleta-plenos";
const CLAVE_HISTORIAL = "ruleta-historial";
const CLAVE_COLECCION = "ruleta-coleccion"; // números acertados de pleno

// Apuestas de fuera: qué números cubren y cuánto pagan (total devuelto por ficha)
const FUERA = {
  rojo: { nombre: "Rojo", paga: 2, cubre: function (n) { return ROJOS.indexOf(n) >= 0; } },
  negro: { nombre: "Negro", paga: 2, cubre: function (n) { return n > 0 && ROJOS.indexOf(n) < 0; } },
  par: { nombre: "Par", paga: 2, cubre: function (n) { return n > 0 && n % 2 === 0; } },
  impar: { nombre: "Impar", paga: 2, cubre: function (n) { return n % 2 === 1; } },
  bajo: { nombre: "1-18", paga: 2, cubre: function (n) { return n >= 1 && n <= 18; } },
  alto: { nombre: "19-36", paga: 2, cubre: function (n) { return n >= 19; } },
  d1: { nombre: "1ª docena", paga: 3, cubre: function (n) { return n >= 1 && n <= 12; } },
  d2: { nombre: "2ª docena", paga: 3, cubre: function (n) { return n >= 13 && n <= 24; } },
  d3: { nombre: "3ª docena", paga: 3, cubre: function (n) { return n >= 25; } },
};

const fichasEl = document.getElementById("fichas");
const apuestaEl = document.getElementById("apuesta");
const recordEl = document.getElementById("record");
const mensajeEl = document.getElementById("mensaje");
const tapeteEl = document.getElementById("tapete");
const fueraEl = document.getElementById("fuera");
const lienzo = document.getElementById("rueda");
const ctx = Vida.lienzo(lienzo, 400, 400);
const cajaRueda = document.getElementById("caja-rueda"), premioEl = document.getElementById("premio"), coleccionEl = document.getElementById("coleccion");
const botonGirar = document.getElementById("girar");
const botonBorrar = document.getElementById("borrar");
const botonRepetir = document.getElementById("repetir");
const historialEl = document.getElementById("historial");

let ficha = 10;
let apuestas = {};       // clave ("n17", "rojo"…) → fichas puestas
let ultimas = null;      // las apuestas de la ronda anterior
let girando = false;
let angulo = 0;          // giro actual de la rueda (radianes)
let historial = [];
try { historial = (JSON.parse(localStorage.getItem(CLAVE_HISTORIAL)) || []).filter(function (n) { return Number.isInteger(n) && n >= 0 && n <= 36; }).slice(0, 10); } catch (e) {}

let coleccion = [];
try { coleccion = (JSON.parse(localStorage.getItem(CLAVE_COLECCION)) || []).filter(function (n, i, l) { return Number.isInteger(n) && n >= 0 && n <= 36 && l.indexOf(n) === i; }); } catch (e) {}

function colorDe(n) { return n === 0 ? "verde" : ROJOS.indexOf(n) >= 0 ? "rojo" : "negro"; }
function totalApostado() { return Object.keys(apuestas).reduce(function (a, k) { return a + apuestas[k]; }, 0); }
function decir(t) { mensajeEl.textContent = t; }

/* ---------- Rueda (dibujada en dibujos.js) ---------- */
let bola = null;         // { rel: casillas de ventaja sobre la suya, f: distancia al centro, alto: cuánto vuela }
let numeroFuera = null;  // el número que se enseña en el centro al acabar
let saltar = null;       // mientras gira: tocar la rueda la termina ya
const chispas = Vida.particulas(90);

function dibujarRueda() { Rueda.pintar(ctx, { angulo: angulo, bola: bola, numero: numeroFuera, color: numeroFuera === null ? "" : colorDe(numeroFuera) }); chispas.dibujar(ctx); }

/* ---------- Tapete ---------- */
function crearCasilla(padre, clave, texto, clase) {
  const b = document.createElement("button");
  b.type = "button";
  b.className = "casilla " + clase;
  b.dataset.clave = clave;
  if (!FUERA[clave]) b.style.setProperty("--n", Number(texto)); // en el móvil van en filas de 6
  const s = document.createElement("span");
  s.textContent = texto;
  const f = document.createElement("i");
  f.className = "ficha-puesta";
  b.append(s, f);
  b.addEventListener("click", function () { apostar(clave); });
  padre.appendChild(b);
}

crearCasilla(tapeteEl, "n0", "0", "cero verde");
// Como en una mesa real: en cada columna, de arriba abajo, 3-2-1, 6-5-4…
for (let c = 0; c < 12; c++) for (let f = 3; f >= 1; f--) { const n = c * 3 + f; crearCasilla(tapeteEl, "n" + n, String(n), colorDe(n)); }
Object.keys(FUERA).forEach(function (k) { crearCasilla(fueraEl, k, FUERA[k].nombre, "fuera-" + k); });

function apostar(clave) {
  if (girando) return;
  if (ficha > Casino.fichas()) { decir("No te quedan fichas para eso"); Efectos.sonido("fallo"); return; }
  Casino.poner(Casino.fichas() - ficha);
  apuestas[clave] = (apuestas[clave] || 0) + ficha;
  Efectos.sonido("pieza");
  decir("Apostado: " + totalApostado() + ". Pon más o gira");
  pintar();
}

function borrar() {
  if (girando) return;
  Casino.poner(Casino.fichas() + totalApostado());
  apuestas = {};
  decir("Elige ficha y toca el tapete");
  pintar();
}

function repetir() {
  if (girando || !ultimas) return;
  borrar();
  const total = Object.keys(ultimas).reduce(function (a, k) { return a + ultimas[k]; }, 0);
  if (total > Casino.fichas()) { decir("No te llega para repetir"); return; }
  Casino.poner(Casino.fichas() - total);
  apuestas = Object.assign({}, ultimas);
  Efectos.sonido("clic");
  decir("Apostado: " + total + ". ¡A girar!");
  pintar();
}

function pintar() {
  fichasEl.textContent = Casino.fichas();
  apuestaEl.textContent = totalApostado();
  recordEl.textContent = Casino.record();
  document.querySelectorAll(".casilla").forEach(function (b) {
    const v = apuestas[b.dataset.clave] || 0;
    const f = b.querySelector(".ficha-puesta");
    f.textContent = v ? v : "";
    if (v) f.style.backgroundImage = Baraja.ficha(v >= 100 ? 100 : v >= 50 ? 50 : v >= 25 ? 25 : 10);
    b.classList.toggle("con-ficha", v > 0);
    b.classList.toggle("estrella", !FUERA[b.dataset.clave] && coleccion.indexOf(Number(b.dataset.clave.slice(1))) >= 0);
  });
  document.querySelectorAll(".ficha-boton").forEach(function (b) {
    const v = Number(b.dataset.valor);
    b.classList.toggle("elegida", v === ficha);
    b.disabled = girando;
  });
  botonGirar.disabled = girando || totalApostado() === 0;
  botonBorrar.disabled = girando || totalApostado() === 0;
  botonRepetir.disabled = girando || !ultimas;
  coleccionEl.querySelector("b").textContent = coleccion.length + "/37";
  coleccionEl.querySelector("i").style.setProperty("--lleno", coleccion.length / 37);
  historialEl.textContent = "";
  historial.forEach(function (n) {
    const s = document.createElement("span");
    s.className = "bolita " + colorDe(n);
    s.textContent = n;
    historialEl.appendChild(s);
  });
}

/* ---------- Girar ---------- */
const PASO = (Math.PI * 2) / ORDEN.length;
// Saltos de la bola al caer: [segundo en que empieza, dura, casillas que avanza, altura]
const SALTOS = [[3.25, 0.5, 4, 1], [3.75, 0.38, 2, 0.55], [4.13, 0.25, 1, 0.25]], DURA = 5.2;

function girar() {
  if (girando || !totalApostado()) return;
  girando = true;
  ultimas = Object.assign({}, apuestas);
  document.querySelectorAll(".casilla.ganadora, .casilla.cobra").forEach(function (b) { b.classList.remove("ganadora", "cobra"); });
  decir("No va más… 🎡");
  Efectos.sonido("tambor");
  numeroFuera = null;
  pintar();
  mostrarRueda();

  const numero = Math.floor(Math.random() * 37);
  // Al parar, la casilla del número queda arriba, bajo el puntero
  const inicio = angulo;
  let destino = -ORDEN.indexOf(numero) * PASO;
  while (destino > inicio - Math.PI * 2 * 3.5) destino -= Math.PI * 2;
  const casa = ORDEN.indexOf(numero) * PASO;
  let antes = performance.now(), t = Vida.reducido ? DURA - 0.6 : 0, dados = 0, tic = 0;
  saltar = function () { t = DURA; };
  function cuadro(ahora) {
    const dt = Math.min(0.05, (ahora - antes) / 1000); antes = ahora; t = Math.min(DURA, t + dt);
    angulo = inicio + (destino - inicio) * (1 - Math.pow(1 - t / DURA, 3));
    // 1) corre por el borde al revés que la rueda; 2) baja; 3) salta entre casillas; 4) se queda en la suya
    let rel = 7, f = 0.5, alto = 0;
    if (t < 3.25) {
      rel = 7 + Math.pow(1 - t / 3.25, 1.7) * 37 * 6;
      const baja = Math.max(0, (t - 2.35) / 0.9); f = 0.885 - 0.335 * baja * baja - (baja > 0.35 && baja < 0.7 ? 0.05 * Math.sin((baja - 0.35) / 0.35 * Math.PI) : 0);
      const v = Math.floor(t * (12 - t * 2.4)); if (v !== tic) { tic = v; Efectos.sonido("tic"); }
    } else {
      rel = 0;
      SALTOS.forEach(function (s, i) {
        const u = Math.max(0, Math.min(1, (t - s[0]) / s[1])); rel += s[2] * (1 - u);
        if (u > 0 && u < 1) { alto = Math.sin(u * Math.PI) * s[3]; f = 0.55 + alto * 0.09; }
        if (u > 0 && dados === i) { dados++; golpe(casa + angulo + rel * PASO, i); }
      });
      if (t >= 4.38) { f = 0.55; if (dados === 3) { dados++; golpe(casa + angulo, 2); } }
    }
    bola = { a: -Math.PI / 2 + casa + angulo + rel * PASO, f: f, alto: alto, cola: t < 3 ? 1 - t / 3 : 0 };
    chispas.actualizar(dt * 60);
    dibujarRueda();
    if (t < DURA) requestAnimationFrame(cuadro);
    else { saltar = null; terminar(numero); }
  }
  requestAnimationFrame(cuadro);
}
function golpe(a, i) {
  Efectos.sonido("clic"); Efectos.vibrar(12);
  if (!Vida.reducido) chispas.explotar(200 + Math.cos(a - Math.PI / 2) * 104, 200 + Math.sin(a - Math.PI / 2) * 104, 7 - i * 2, "255,235,170", 2.4);
}

// Si la rueda no se ve entera (móvil), se pone delante mientras gira
let guardarRueda = 0;
function mostrarRueda() {
  clearTimeout(guardarRueda); const q = cajaRueda.getBoundingClientRect(); premioEl.textContent = "";
  if (q.top < 0 || q.bottom > innerHeight) cajaRueda.classList.add("delante");
}
function quitarRueda() { clearTimeout(guardarRueda); cajaRueda.classList.remove("delante"); }
cajaRueda.addEventListener("click", function () { if (saltar) saltar(); else quitarRueda(); });

function terminar(n) {
  let ganado = 0;
  let pleno = false;
  Object.keys(apuestas).forEach(function (k) {
    const v = apuestas[k];
    const antes = ganado;
    if (!FUERA[k]) { if (Number(k.slice(1)) === n) { ganado += v * 36; pleno = true; } }
    else if (FUERA[k].cubre(n)) ganado += v * FUERA[k].paga;
    if (ganado > antes) document.querySelector('[data-clave="' + k + '"]').classList.add("cobra");
  });
  apuestas = {};
  const nuevoRecord = Casino.poner(Casino.fichas() + ganado);
  girando = false;
  historial.unshift(n);
  historial = historial.slice(0, 10);
  localStorage.setItem(CLAVE_HISTORIAL, JSON.stringify(historial));
  numeroFuera = n;
  dibujarRueda();
  premioEl.textContent = ganado ? "+" + ganado : "";
  guardarRueda = setTimeout(quitarRueda, ganado ? 2300 : 1500);
  const casilla = tapeteEl.querySelector('[data-clave="n' + n + '"]');
  if (casilla) casilla.classList.add("ganadora");
  const nombreColor = n === 0 ? "verde" : colorDe(n);
  const sale = "Sale el " + n + " " + nombreColor;
  if (ganado > 0) {
    if (pleno) localStorage.setItem(CLAVE_PLENOS, (Number(localStorage.getItem(CLAVE_PLENOS)) || 0) + 1);
    const estrena = pleno && coleccion.indexOf(n) < 0;
    if (estrena) { coleccion.push(n); localStorage.setItem(CLAVE_COLECCION, JSON.stringify(coleccion)); }
    Efectos.sonido(nuevoRecord || pleno ? "record" : "ganar");
    Efectos.confeti(pleno ? 200 : 70);
    if (pleno) Efectos.vibrar(150);
    decir(sale + (pleno ? " · ¡¡PLENO!! " : " · ¡Ganas! ") + "+" + ganado + (nuevoRecord ? " · ¡Récord! 🏆" : ""));
  } else {
    Efectos.sonido("perder");
    decir(sale + ". Esta vez no 😬");
  }
  if (Casino.rescatar()) decir("Te has quedado sin fichas. ¡Te regalamos otras 1000! 🎁");
  pintar();
}

document.querySelectorAll(".ficha-boton").forEach(function (b) {
  b.style.backgroundImage = Baraja.ficha(Number(b.dataset.valor));
  b.addEventListener("click", function () { ficha = Number(b.dataset.valor); Efectos.sonido("clic"); pintar(); });
});
botonGirar.addEventListener("click", girar);
botonBorrar.addEventListener("click", borrar);
botonRepetir.addEventListener("click", repetir);
// Con el tabulador, Enter pulsa el botón elegido; si no, gira
let conTabulador = false;
document.addEventListener("pointerdown", function () { conTabulador = false; });
document.addEventListener("keydown", function (e) {
  if (e.key === "Tab") conTabulador = true;
  if (e.key === "Escape") quitarRueda();
  if (conTabulador && document.activeElement && document.activeElement.closest("button, a, select")) return;
  if (e.key === "Enter" || e.code === "Space") { e.preventDefault(); girar(); }
});
// Si te vas sin girar, las fichas puestas en la mesa vuelven a tu montón
window.addEventListener("pagehide", function () {
  if (girando || !totalApostado()) return;
  Casino.poner(Casino.fichas() + totalApostado());
  apuestas = {};
  pintar();
});
dibujarRueda();
if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { Rueda.rehacer(); if (!girando) dibujarRueda(); });
if (Casino.huboRegalo()) decir("Te has quedado sin fichas. ¡Te regalamos otras 1000! 🎁");
pintar();
