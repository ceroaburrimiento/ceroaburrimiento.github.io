/* =========================================================
   PÓKER (video póker, de Jotas en adelante)
   - Apuestas y recibes 5 cartas.
   - Tocas las que quieres guardar y cambias las demás (una vez).
   - Cobras según la jugada final (tabla de premios).
   - Fichas de mentira compartidas con el casino (js/casino.js).
   ========================================================= */

const PALOS = {
  corazones: { roja: true, svg: '<path d="M12 21s-8-5.2-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 5.8-8 11-8 11z"/>' },
  diamantes: { roja: true, svg: '<path d="M12 2l8 10-8 10-8-10z"/>' },
  picas: { roja: false, svg: '<path d="M12 2s-8 6.5-8 11.5a4 4 0 0 0 7 2.6L10 21h4l-1-4.9a4 4 0 0 0 7-2.6C20 8.5 12 2 12 2z"/>' },
  treboles: { roja: false, svg: '<path d="M12 3a3.6 3.6 0 0 1 3.4 4.8A3.6 3.6 0 1 1 13 14.2L14 21h-4l1-6.8A3.6 3.6 0 1 1 8.6 7.8 3.6 3.6 0 0 1 12 3z"/>' },
};
const NOMBRES = { 11: "J", 12: "Q", 13: "K", 14: "A" };

// Lo que paga cada jugada (veces la apuesta, contando lo apostado)
const JUGADAS = [
  { id: "real", nombre: "Escalera real", paga: 250 },
  { id: "escaleraColor", nombre: "Escalera de color", paga: 50 },
  { id: "poker", nombre: "Póker", paga: 25 },
  { id: "full", nombre: "Full", paga: 9 },
  { id: "color", nombre: "Color", paga: 6 },
  { id: "escalera", nombre: "Escalera", paga: 4 },
  { id: "trio", nombre: "Trío", paga: 3 },
  { id: "doble", nombre: "Doble pareja", paga: 2 },
  { id: "jotas", nombre: "Pareja de J o más", paga: 1 },
];
const CLAVE_ESCALERAS = "poker-escaleras";
const CLAVE_MEJOR = "poker-mejor";

const fichasEl = document.getElementById("fichas");
const apuestaEl = document.getElementById("apuesta");
const recordEl = document.getElementById("record");
const mensajeEl = document.getElementById("mensaje");
const manoEl = document.getElementById("mano");
const tablaEl = document.getElementById("tabla");
const botonAccion = document.getElementById("accion");

let apuesta = 10;
let mazo = [];
let mano = [];
let guardadas = [false, false, false, false, false];
let estado = "apostar"; // "apostar", "elegir", "ocupado"

function mezclar() {
  mazo = [];
  Object.keys(PALOS).forEach(function (palo) { for (let v = 2; v <= 14; v++) mazo.push({ valor: v, palo: palo }); });
  for (let i = mazo.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const t = mazo[i]; mazo[i] = mazo[j]; mazo[j] = t;
  }
}

// Qué jugada es una mano de 5 cartas (o null)
function evaluar(m) {
  const valores = m.map(function (c) { return c.valor; }).sort(function (a, b) { return a - b; });
  const cuenta = {};
  valores.forEach(function (v) { cuenta[v] = (cuenta[v] || 0) + 1; });
  const grupos = Object.values(cuenta).sort(function (a, b) { return b - a; });
  const color = m.every(function (c) { return c.palo === m[0].palo; });
  const distintos = Object.keys(cuenta).length === 5;
  const rueda = valores.join() === "2,3,4,5,14"; // A-2-3-4-5
  const escalera = distintos && (valores[4] - valores[0] === 4 || rueda);
  if (escalera && color) return valores[0] === 10 ? "real" : "escaleraColor";
  if (grupos[0] === 4) return "poker";
  if (grupos[0] === 3 && grupos[1] === 2) return "full";
  if (color) return "color";
  if (escalera) return "escalera";
  if (grupos[0] === 3) return "trio";
  if (grupos[0] === 2 && grupos[1] === 2) return "doble";
  if (grupos[0] === 2) {
    const par = Number(Object.keys(cuenta).find(function (v) { return cuenta[v] === 2; }));
    if (par >= 11) return "jotas";
  }
  return null;
}

function htmlCarta(c) {
  const palo = PALOS[c.palo];
  const nombre = NOMBRES[c.valor] || String(c.valor);
  const svg = '<svg viewBox="0 0 24 24" aria-hidden="true">' + palo.svg + "</svg>";
  return '<span class="esquina arriba">' + nombre + svg + "</span>" +
    '<svg class="palo-grande" viewBox="0 0 24 24" aria-hidden="true">' + palo.svg + "</svg>";
}

function pintarMano(nuevas) {
  for (let i = 0; i < 5; i++) {
    const el = manoEl.children[i];
    const c = mano[i];
    el.classList.toggle("guardada", guardadas[i]);
    el.disabled = estado !== "elegir";
    if (!c) { el.className = "carta dorso"; el.querySelector(".cara").innerHTML = ""; el.setAttribute("aria-label", "Carta boca abajo"); continue; }
    if (nuevas && nuevas.indexOf(i) >= 0) {
      el.classList.remove("entra");
      void el.offsetWidth;
      el.classList.add("entra");
    }
    el.classList.remove("dorso");
    el.classList.toggle("roja", PALOS[c.palo].roja);
    el.querySelector(".cara").innerHTML = htmlCarta(c);
    el.setAttribute("aria-label", (NOMBRES[c.valor] || c.valor) + " de " + c.palo + (guardadas[i] ? " (guardada)" : ""));
  }
}

function pintarTabla(resaltar) {
  tablaEl.querySelectorAll(".fila-premio").forEach(function (f) {
    f.classList.toggle("resaltada", f.dataset.id === resaltar);
    f.querySelector("b").textContent = String(JUGADAS.find(function (j) { return j.id === f.dataset.id; }).paga * apuesta);
  });
}

function pintar() {
  fichasEl.textContent = Casino.fichas();
  apuestaEl.textContent = apuesta;
  recordEl.textContent = Casino.record();
  document.querySelectorAll(".ficha-boton").forEach(function (b) {
    const v = Number(b.dataset.valor);
    b.classList.toggle("elegida", v === apuesta);
    b.disabled = estado !== "apostar" || v > Casino.fichas();
  });
  botonAccion.textContent = estado === "elegir" ? "Cambiar cartas" : "Repartir";
  botonAccion.disabled = estado === "ocupado" || (estado === "apostar" && apuesta > Casino.fichas());
}

function decir(t) { mensajeEl.textContent = t; }

const esperar = function (ms) { return new Promise(function (ok) { setTimeout(ok, ms); }); };

async function repartir() {
  if (estado !== "apostar") return;
  if (apuesta > Casino.fichas()) return;
  Casino.poner(Casino.fichas() - apuesta);
  estado = "ocupado";
  mezclar();
  mano = [];
  guardadas = [false, false, false, false, false];
  pintarTabla(null);
  pintarMano();
  pintar();
  decir("Repartiendo…");
  for (let i = 0; i < 5; i++) {
    await esperar(180);
    mano[i] = mazo.pop();
    Efectos.sonido("carta");
    pintarMano([i]);
  }
  estado = "elegir";
  const j = evaluar(mano);
  pintarTabla(j);
  decir((j ? "Llevas " + JUGADAS.find(function (x) { return x.id === j; }).nombre + ". " : "") + "Toca las cartas que guardas y cambia el resto");
  pintarMano();
  pintar();
}

async function cambiar() {
  if (estado !== "elegir") return;
  estado = "ocupado";
  pintar();
  const cambiadas = [];
  for (let i = 0; i < 5; i++) {
    if (guardadas[i]) continue;
    mano[i] = null;
    cambiadas.push(i);
  }
  pintarMano();
  for (const i of cambiadas) {
    await esperar(200);
    mano[i] = mazo.pop();
    Efectos.sonido("carta");
    pintarMano([i]);
  }
  await esperar(300);
  terminar();
}

function terminar() {
  const j = evaluar(mano);
  const jugada = JUGADAS.find(function (x) { return x.id === j; });
  const ganado = jugada ? jugada.paga * apuesta : 0;
  const nuevoRecord = Casino.poner(Casino.fichas() + ganado);
  pintarTabla(j);
  if (jugada) {
    if (j === "escalera" || j === "escaleraColor" || j === "real") localStorage.setItem(CLAVE_ESCALERAS, (Number(localStorage.getItem(CLAVE_ESCALERAS)) || 0) + 1);
    const mejor = Number(localStorage.getItem(CLAVE_MEJOR)) || 0;
    if (jugada.paga > mejor) localStorage.setItem(CLAVE_MEJOR, jugada.paga);
    Efectos.sonido(nuevoRecord || jugada.paga >= 9 ? "record" : jugada.paga > 1 ? "ganar" : "pareja");
    if (jugada.paga > 1) Efectos.confeti(jugada.paga >= 25 ? 200 : jugada.paga >= 4 ? 100 : 50);
    if (jugada.paga >= 25) { Efectos.sacudir(); Efectos.vibrar(150); }
    decir((Idioma.codigo === "es" ? "¡" : "") + jugada.nombre + "! " + (jugada.paga > 1 ? "+" + (ganado - apuesta) : "Recuperas tu apuesta") + (nuevoRecord ? " · ¡Récord de fichas! 🏆" : ""));
  } else {
    Efectos.sonido("perder");
    decir("Sin jugada. ¿Otra mano?");
  }
  estado = "apostar";
  if (Casino.rescatar()) decir("Te has quedado sin fichas. ¡Te regalamos otras 1000! 🎁");
  if (apuesta > Casino.fichas()) apuesta = 10;
  pintarMano();
  pintar();
}

/* ---------- Montar la mesa ---------- */
for (let i = 0; i < 5; i++) {
  const b = document.createElement("button");
  b.type = "button";
  b.className = "carta dorso";
  const cara = document.createElement("span");
  cara.className = "cara";
  const marca = document.createElement("span");
  marca.className = "marca-guardada";
  marca.textContent = "Guardada";
  b.append(cara, marca);
  b.addEventListener("click", function () {
    if (estado !== "elegir") return;
    guardadas[i] = !guardadas[i];
    Efectos.sonido("clic");
    pintarMano();
  });
  manoEl.appendChild(b);
}

JUGADAS.forEach(function (j) {
  const fila = document.createElement("div");
  fila.className = "fila-premio";
  fila.dataset.id = j.id;
  const s = document.createElement("span");
  s.textContent = j.nombre;
  const v = document.createElement("b");
  fila.append(s, v);
  tablaEl.appendChild(fila);
});

document.querySelectorAll(".ficha-boton").forEach(function (b) {
  b.addEventListener("click", function () {
    if (estado !== "apostar") return;
    apuesta = Number(b.dataset.valor);
    Efectos.sonido("clic");
    pintarTabla(null);
    pintar();
  });
});
botonAccion.addEventListener("click", function () { if (estado === "elegir") cambiar(); else repartir(); });
document.addEventListener("keydown", function (e) {
  if (e.key >= "1" && e.key <= "5" && estado === "elegir") { manoEl.children[Number(e.key) - 1].click(); return; }
  if (e.key === "Enter" || e.code === "Space") { e.preventDefault(); botonAccion.click(); }
});

if (Casino.huboRegalo()) decir("Te has quedado sin fichas. ¡Te regalamos otras 1000! 🎁");
pintarTabla(null);
pintarMano();
pintar();
