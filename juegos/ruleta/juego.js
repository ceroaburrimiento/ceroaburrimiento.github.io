/* =========================================================
   RULETA (europea, con un solo 0)
   - Eliges ficha y tocas en el tapete para apostar
     (puedes poner varias apuestas a la vez).
   - Pleno (un número) paga 36 veces lo apostado (35 a 1 + tu ficha).
   - Docena paga 3 veces. Rojo/Negro, Par/Impar, 1-18/19-36 pagan 2 veces.
   - Fichas de mentira compartidas con el casino (js/casino.js).
   ========================================================= */

const ORDEN = [0, 32, 15, 19, 4, 21, 2, 25, 17, 34, 6, 27, 13, 36, 11, 30, 8, 23, 10, 5, 24, 16, 33, 1, 20, 14, 31, 9, 22, 18, 29, 7, 28, 12, 35, 3, 26];
const ROJOS = [1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36];
const CLAVE_PLENOS = "ruleta-plenos";
const CLAVE_HISTORIAL = "ruleta-historial";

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
const ctx = lienzo.getContext("2d");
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

function colorDe(n) { return n === 0 ? "verde" : ROJOS.indexOf(n) >= 0 ? "rojo" : "negro"; }
function totalApostado() { return Object.keys(apuestas).reduce(function (a, k) { return a + apuestas[k]; }, 0); }
function decir(t) { mensajeEl.textContent = t; }

/* ---------- Rueda ---------- */
const COLORES = { rojo: "#ff3d8b", negro: "#1b1a33", verde: "#2dfc9b" };

// Dónde está la bola: ángulo en la pantalla y distancia al centro (en partes del radio)
let bola = { a: -Math.PI / 2, f: 0.66 };
let bolaFuera = false; // la bola se ve desde la primera tirada

function dibujarRueda(bolaVisible) {
  const t = lienzo.width;
  const c = t / 2;
  const r = c - t * 0.06;
  ctx.clearRect(0, 0, t, t);
  // Aro exterior de madera y oro (no gira)
  const aro = ctx.createRadialGradient(c, c, r * 0.95, c, c, c);
  aro.addColorStop(0, "#3a1d0c");
  aro.addColorStop(0.45, "#6b3a17");
  aro.addColorStop(0.8, "#3a1d0c");
  aro.addColorStop(1, "#1a0c05");
  ctx.beginPath();
  ctx.arc(c, c, c - 1, 0, Math.PI * 2);
  ctx.fillStyle = aro;
  ctx.fill();
  ctx.beginPath();
  ctx.arc(c, c, r + 1, 0, Math.PI * 2);
  ctx.strokeStyle = "#ffcf5a";
  ctx.lineWidth = Math.max(2, t * 0.008);
  ctx.stroke();
  const paso = (Math.PI * 2) / ORDEN.length;
  ctx.save();
  ctx.translate(c, c);
  ctx.rotate(angulo);
  ORDEN.forEach(function (n, i) {
    const a0 = -Math.PI / 2 + i * paso - paso / 2;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, r, a0, a0 + paso);
    ctx.closePath();
    ctx.fillStyle = COLORES[colorDe(n)];
    ctx.fill();
    ctx.strokeStyle = "rgba(255,207,90,0.55)";
    ctx.lineWidth = Math.max(1, t * 0.003);
    ctx.stroke();
    ctx.save();
    ctx.rotate(a0 + paso / 2);
    ctx.translate(r * 0.82, 0);
    ctx.rotate(Math.PI / 2);
    ctx.fillStyle = colorDe(n) === "verde" ? "#06251a" : "#fff";
    ctx.font = "900 " + Math.round(t * 0.045) + "px Orbitron, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(String(n), 0, 0);
    ctx.restore();
  });
  // Sombra que da profundidad a las casillas
  const hondo = ctx.createRadialGradient(0, 0, r * 0.55, 0, 0, r);
  hondo.addColorStop(0, "rgba(0,0,0,0.45)");
  hondo.addColorStop(0.35, "rgba(0,0,0,0)");
  hondo.addColorStop(0.9, "rgba(0,0,0,0)");
  hondo.addColorStop(1, "rgba(0,0,0,0.35)");
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fillStyle = hondo;
  ctx.fill();
  // Centro abombado
  const cupula = ctx.createRadialGradient(-r * 0.15, -r * 0.18, r * 0.05, 0, 0, r * 0.58);
  cupula.addColorStop(0, "#5a3a1e");
  cupula.addColorStop(0.6, "#2b1709");
  cupula.addColorStop(1, "#130a04");
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.58, 0, Math.PI * 2);
  ctx.fillStyle = cupula;
  ctx.fill();
  ctx.strokeStyle = "#ffb020";
  ctx.lineWidth = 3;
  ctx.stroke();
  for (let i = 0; i < 4; i++) {
    ctx.rotate(Math.PI / 2);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(r * 0.5, 0);
    ctx.strokeStyle = "rgba(255,207,90,0.75)";
    ctx.lineWidth = Math.max(2, t * 0.012);
    ctx.lineCap = "round";
    ctx.stroke();
  }
  // Pomo dorado
  const pomo = ctx.createRadialGradient(-r * 0.03, -r * 0.03, 1, 0, 0, r * 0.1);
  pomo.addColorStop(0, "#fff3c4");
  pomo.addColorStop(0.5, "#ffb020");
  pomo.addColorStop(1, "#8a5a10");
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.1, 0, Math.PI * 2);
  ctx.fillStyle = pomo;
  ctx.fill();
  ctx.restore();
  // Bola (arriba, en el puntero)
  if (bolaVisible) {
    const bx = c + Math.cos(bola.a) * r * bola.f;
    const by = c + Math.sin(bola.a) * r * bola.f;
    const rb = t * 0.024;
    ctx.beginPath();
    ctx.arc(bx + rb * 0.35, by + rb * 0.45, rb, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(0,0,0,0.45)";
    ctx.fill();
    const brillo = ctx.createRadialGradient(bx - rb * 0.35, by - rb * 0.35, rb * 0.1, bx, by, rb);
    brillo.addColorStop(0, "#ffffff");
    brillo.addColorStop(0.6, "#e6e6f0");
    brillo.addColorStop(1, "#9a9ab0");
    ctx.beginPath();
    ctx.arc(bx, by, rb, 0, Math.PI * 2);
    ctx.fillStyle = brillo;
    ctx.fill();
  }
  // Puntero
  ctx.beginPath();
  ctx.moveTo(c - 10, 2);
  ctx.lineTo(c + 10, 2);
  ctx.lineTo(c, 20);
  ctx.closePath();
  ctx.fillStyle = "#33f0ff";
  ctx.fill();
}

function prepararLienzo() {
  const lado = Math.round(Math.min(320, lienzo.parentElement.clientWidth) * (window.devicePixelRatio || 1));
  lienzo.width = lienzo.height = lado;
  dibujarRueda(bolaFuera);
}

/* ---------- Tapete ---------- */
function crearCasilla(padre, clave, texto, clase) {
  const b = document.createElement("button");
  b.type = "button";
  b.className = "casilla " + clase;
  b.dataset.clave = clave;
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
  Efectos.sonido("clic");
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
    b.classList.toggle("con-ficha", v > 0);
  });
  document.querySelectorAll(".ficha-boton").forEach(function (b) {
    const v = Number(b.dataset.valor);
    b.classList.toggle("elegida", v === ficha);
    b.disabled = girando;
  });
  botonGirar.disabled = girando || totalApostado() === 0;
  botonBorrar.disabled = girando || totalApostado() === 0;
  botonRepetir.disabled = girando || !ultimas;
  historialEl.textContent = "";
  historial.forEach(function (n) {
    const s = document.createElement("span");
    s.className = "bolita " + colorDe(n);
    s.textContent = n;
    historialEl.appendChild(s);
  });
}

/* ---------- Girar ---------- */
function girar() {
  if (girando || !totalApostado()) return;
  girando = true;
  ultimas = Object.assign({}, apuestas);
  document.querySelectorAll(".casilla.ganadora").forEach(function (b) { b.classList.remove("ganadora"); });
  decir("No va más… 🎡");
  Efectos.sonido("tambor");
  pintar();

  const numero = Math.floor(Math.random() * 37);
  const paso = (Math.PI * 2) / ORDEN.length;
  // Ángulo final: la casilla del número queda bajo el puntero (arriba)
  const destinoBase = -ORDEN.indexOf(numero) * paso;
  const vueltas = 5 + Math.floor(Math.random() * 3);
  const inicio = angulo;
  let destino = destinoBase - Math.PI * 2 * vueltas;
  while (destino > inicio - Math.PI * 2 * 4) destino -= Math.PI * 2;
  const DURA = 4200;
  const t0 = performance.now();
  let ultimoTic = 0;
  const casillaBola = ORDEN.indexOf(numero) * paso;
  const VUELTAS_BOLA = Math.PI * 2 * 5;
  let ultimoBote = 0;
  function cuadro(ahora) {
    const p = Math.min(1, (ahora - t0) / DURA);
    const e = 1 - Math.pow(1 - p, 3);
    angulo = inicio + (destino - inicio) * e;
    // Hasta el 85 % la bola va por su cuenta (en sentido contrario); luego va pegada a su casilla
    const q = Math.min(1, p / 0.85);
    bola.a = -Math.PI / 2 + casillaBola + angulo + Math.pow(1 - q, 2.2) * VUELTAS_BOLA;
    if (p < 0.55) bola.f = 0.92;
    else if (p < 0.85) {
      const u = (p - 0.55) / 0.3;
      bola.f = 0.66 + 0.26 * (1 - u) * Math.abs(Math.cos(u * Math.PI * 3.5));
      const bote = Math.floor(u * 3.5 + 0.5);
      if (bote !== ultimoBote) { ultimoBote = bote; Efectos.sonido("clic"); }
    } else bola.f = 0.66;
    bolaFuera = true;
    dibujarRueda(true);
    const casilla = Math.floor(-angulo / paso);
    if (casilla !== ultimoTic && p > 0.5) { ultimoTic = casilla; Efectos.sonido("tic"); }
    if (p < 1) requestAnimationFrame(cuadro);
    else terminar(numero);
  }
  requestAnimationFrame(cuadro);
}

function terminar(n) {
  let ganado = 0;
  let pleno = false;
  Object.keys(apuestas).forEach(function (k) {
    const v = apuestas[k];
    if (!FUERA[k]) { if (Number(k.slice(1)) === n) { ganado += v * 36; pleno = true; } }
    else if (FUERA[k].cubre(n)) ganado += v * FUERA[k].paga;
  });
  apuestas = {};
  const nuevoRecord = Casino.poner(Casino.fichas() + ganado);
  girando = false;
  historial.unshift(n);
  historial = historial.slice(0, 10);
  localStorage.setItem(CLAVE_HISTORIAL, JSON.stringify(historial));
  const casilla = tapeteEl.querySelector('[data-clave="n' + n + '"]');
  if (casilla) casilla.classList.add("ganadora");
  const nombreColor = n === 0 ? "verde" : colorDe(n);
  const sale = "Sale el " + n + " " + nombreColor;
  if (ganado > 0) {
    if (pleno) localStorage.setItem(CLAVE_PLENOS, (Number(localStorage.getItem(CLAVE_PLENOS)) || 0) + 1);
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
  b.addEventListener("click", function () { ficha = Number(b.dataset.valor); Efectos.sonido("clic"); pintar(); });
});
botonGirar.addEventListener("click", girar);
botonBorrar.addEventListener("click", borrar);
botonRepetir.addEventListener("click", repetir);
document.addEventListener("keydown", function (e) {
  if (e.key === "Enter" || e.code === "Space") { e.preventDefault(); girar(); }
});
// Si te vas sin girar, las fichas puestas en la mesa vuelven a tu montón
window.addEventListener("pagehide", function () {
  if (girando || !totalApostado()) return;
  Casino.poner(Casino.fichas() + totalApostado());
  apuestas = {};
  pintar();
});
window.addEventListener("resize", function () { if (!girando) prepararLienzo(); });

prepararLienzo();
if (Casino.huboRegalo()) decir("Te has quedado sin fichas. ¡Te regalamos otras 1000! 🎁");
pintar();
