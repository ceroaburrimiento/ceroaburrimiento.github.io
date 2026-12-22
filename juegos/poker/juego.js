/* =========================================================
   PÓKER (video póker, de Jotas en adelante)
   - Apuestas y recibes 5 cartas.
   - Tocas las que quieres guardar y cambias las demás (una vez).
   - Cobras según la jugada final (tabla de premios).
   - Cada jugada conseguida queda marcada: hay 9 para completar.
   - Consejo: prueba las 32 formas de guardar y marca la mejor.
   - Cartas y fichas dibujadas: js/baraja.js.
   - Fichas de mentira compartidas con el casino (js/casino.js).
   ========================================================= */

const PALOS = ["corazones", "diamantes", "picas", "treboles"];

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
const CLAVE_LOGRADAS = "poker-logradas"; // jugadas conseguidas alguna vez

const fichasEl = document.getElementById("fichas");
const apuestaEl = document.getElementById("apuesta");
const recordEl = document.getElementById("record");
const mensajeEl = document.getElementById("mensaje");
const manoEl = document.getElementById("mano");
const tablaEl = document.getElementById("tabla");
const botonAccion = document.getElementById("accion");
const botonConsejo = document.getElementById("consejo");
const premioEl = document.getElementById("premio");
const barraEl = document.getElementById("barra");
const metaEl = document.getElementById("meta");

let apuesta = 10;
let mazo = [];
let mano = [];
let guardadas = [false, false, false, false, false];
let estado = "apostar"; // "apostar", "elegir", "ocupado"
let logradas = leerLogradas();

function leerLogradas() {
  let l = [];
  try { l = JSON.parse(localStorage.getItem(CLAVE_LOGRADAS)) || []; } catch (e) {}
  if (!Array.isArray(l)) l = [];
  // Quien ya jugaba antes conserva su mejor jugada
  const mejor = Number(localStorage.getItem(CLAVE_MEJOR)) || 0;
  JUGADAS.forEach(function (j) { if (j.paga === mejor && l.indexOf(j.id) < 0) l.push(j.id); });
  return l;
}

function mezclar() {
  mazo = [];
  PALOS.forEach(function (palo) { for (let v = 2; v <= 14; v++) mazo.push({ valor: v, palo: palo }); });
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

// Las cartas que forman la jugada (para iluminarlas)
function cartasDe(m, id) {
  if (!id) return [];
  if (/escalera|color|full|real/i.test(id)) return [0, 1, 2, 3, 4];
  const cuantas = function (c) { return m.filter(function (x) { return x.valor === c.valor; }).length; };
  return [0, 1, 2, 3, 4].filter(function (i) { return cuantas(m[i]) > 1; });
}

function pintarMano(brillan) {
  for (let i = 0; i < 5; i++) {
    const el = manoEl.children[i];
    const carta = el.firstElementChild;
    const c = mano[i];
    el.classList.toggle("guardada", guardadas[i]);
    el.classList.toggle("brilla", !!brillan && brillan.indexOf(i) >= 0);
    el.classList.toggle("apagada", !!brillan && brillan.indexOf(i) < 0);
    el.disabled = estado !== "elegir";
    el.setAttribute("aria-pressed", guardadas[i]);
    if (!c) { carta.classList.add("tapada"); el.setAttribute("aria-label", "Carta boca abajo"); continue; }
    Baraja.poner(carta, c.valor, c.palo, el.clientWidth || 70);
    carta.classList.remove("tapada");
    el.setAttribute("aria-label", Baraja.letra(c.valor) + " de " + c.palo + (guardadas[i] ? " (guardada)" : ""));
  }
}

// La carta llega volando desde arriba y se da la vuelta
function llega(i) {
  if (Vida.reducido) return;
  manoEl.children[i].firstElementChild.animate([{ transform: "translate(" + (2 - i) * 60 + "px,-150px) rotate(" + (i - 2) * 18 + "deg)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 260, easing: "cubic-bezier(.2,.8,.25,1)" });
}

function pintarMeta() {
  const n = logradas.length;
  barraEl.style.setProperty("--lleno", n / JUGADAS.length);
  metaEl.textContent = n >= JUGADAS.length ? "¡Has conseguido las 9 jugadas! 🏆" : "Jugadas conseguidas: " + n + " de " + JUGADAS.length;
}

function pintarTabla(resaltar) {
  tablaEl.querySelectorAll(".fila-premio").forEach(function (f) {
    f.classList.toggle("resaltada", f.dataset.id === resaltar);
    f.classList.toggle("lograda", logradas.indexOf(f.dataset.id) >= 0);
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
  botonConsejo.disabled = estado !== "elegir";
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
  premioEl.className = "premio";
  pintarTabla(null);
  pintarMano();
  pintar();
  decir("Repartiendo…");
  for (let i = 0; i < 5; i++) {
    await esperar(i ? 95 : 240);
    mano[i] = mazo.pop();
    Efectos.sonido("carta");
    llega(i);
    pintarMano();
  }
  await esperar(260);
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
  await esperar(cambiadas.length ? 240 : 0);
  for (const i of cambiadas) {
    mano[i] = mazo.pop();
    Efectos.sonido("carta");
    pintarMano();
    await esperar(130);
  }
  await esperar(cambiadas.length ? 300 : 60);
  terminar();
}

function terminar() {
  const j = evaluar(mano);
  const jugada = JUGADAS.find(function (x) { return x.id === j; });
  const ganado = jugada ? jugada.paga * apuesta : 0;
  const nuevoRecord = Casino.poner(Casino.fichas() + ganado);
  let nueva = false;
  if (j && logradas.indexOf(j) < 0) {
    nueva = true;
    logradas.push(j);
    localStorage.setItem(CLAVE_LOGRADAS, JSON.stringify(logradas));
  }
  pintarTabla(j);
  pintarMeta();
  premioEl.textContent = jugada ? "+" + ganado : "−" + apuesta;
  premioEl.className = "premio ver " + (!jugada ? "pierde" : jugada.paga > 1 ? "gana" : "igual");
  if (jugada) {
    if (j === "escalera" || j === "escaleraColor" || j === "real") localStorage.setItem(CLAVE_ESCALERAS, (Number(localStorage.getItem(CLAVE_ESCALERAS)) || 0) + 1);
    const mejor = Number(localStorage.getItem(CLAVE_MEJOR)) || 0;
    if (jugada.paga > mejor) localStorage.setItem(CLAVE_MEJOR, jugada.paga);
    Efectos.sonido(nuevoRecord || jugada.paga >= 9 ? "record" : jugada.paga > 1 ? "ganar" : "pareja");
    if (jugada.paga > 1) Efectos.confeti(jugada.paga >= 25 ? 200 : jugada.paga >= 4 ? 100 : 50);
    if (jugada.paga >= 25) { Efectos.sacudir(); Efectos.vibrar(150); }
    decir((Idioma.codigo === "es" ? "¡" : "") + jugada.nombre + "! " + (jugada.paga > 1 ? "+" + ganado : "Recuperas tu apuesta") + (nuevoRecord ? " · ¡Récord de fichas! 🏆" : ""));
    if (nueva && jugada.paga > 1) {
      const r = premioEl.getBoundingClientRect();
      Efectos.chispas(r.left + r.width / 2, r.top + r.height / 2, "#ffd23f");
      decir("⭐ Jugada nueva: " + jugada.nombre);
    }
  } else {
    Efectos.sonido("perder");
    decir("Sin jugada. ¿Otra mano?");
  }
  estado = "apostar";
  if (Casino.rescatar()) decir("Te has quedado sin fichas. ¡Te regalamos otras 1000! 🎁");
  if (apuesta > Casino.fichas()) apuesta = 10;
  guardadas = [false, false, false, false, false];
  pintarMano(cartasDe(mano, j));
  pintar();
}

/* ---------- Consejo: qué cartas conviene guardar ---------- */

const PAGA = {};
JUGADAS.forEach(function (j) { PAGA[j.id] = j.paga; });

// Lo que se gana de media guardando esas cartas. Con 3 o más guardadas se miran
// todas las posibilidades; con menos hay demasiadas y se prueban unas cuantas al azar.
function valorDe(guardo, resto) {
  const faltan = 5 - guardo.length;
  let suma = 0, n = 0;
  const probar = function (m) { const j = evaluar(m); if (j) suma += PAGA[j]; n++; };
  if (faltan === 0) probar(guardo);
  else if (faltan === 1) resto.forEach(function (a) { probar(guardo.concat(a)); });
  else if (faltan === 2) { for (let a = 0; a < resto.length; a++) for (let b = a + 1; b < resto.length; b++) probar(guardo.concat(resto[a], resto[b])); }
  else {
    const r = resto.slice();
    for (let k = 0; k < 1500; k++) {
      for (let q = 0; q < faltan; q++) { const z = q + Math.floor(Math.random() * (r.length - q)); const t = r[q]; r[q] = r[z]; r[z] = t; }
      probar(guardo.concat(r.slice(0, faltan)));
    }
  }
  return suma / n;
}

function mejorGuardar() {
  const resto = [];
  PALOS.forEach(function (palo) {
    for (let v = 2; v <= 14; v++) if (!mano.some(function (c) { return c.palo === palo && c.valor === v; })) resto.push({ valor: v, palo: palo });
  });
  let mejor = null, max = -1;
  for (let k = 0; k < 32; k++) {
    const g = [0, 1, 2, 3, 4].map(function (i) { return !!(k & (1 << i)); });
    const v = valorDe(mano.filter(function (c, i) { return g[i]; }), resto);
    if (v > max) { max = v; mejor = g; }
  }
  return mejor;
}

function darConsejo() {
  if (estado !== "elegir") return;
  guardadas = mejorGuardar();
  Efectos.sonido("poder");
  decir(guardadas.some(Boolean) ? "Lo mejor: guardar las marcadas" : "Lo mejor: cambiarlas todas");
  pintarMano();
}

/* ---------- Montar la mesa ---------- */
for (let i = 0; i < 5; i++) {
  const b = document.createElement("button");
  b.type = "button";
  b.className = "carta";
  const cara = Baraja.poner(document.createElement("span"));
  cara.classList.add("tapada");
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
  const e = document.createElement("i"); // la estrella de «conseguida»
  e.textContent = "★";
  e.setAttribute("aria-hidden", "true");
  const v = document.createElement("b");
  fila.append(e, s, v);
  tablaEl.appendChild(fila);
});

document.querySelectorAll(".ficha-boton").forEach(function (b) {
  b.style.backgroundImage = Baraja.ficha(Number(b.dataset.valor));
  b.addEventListener("click", function () {
    if (estado !== "apostar") return;
    apuesta = Number(b.dataset.valor);
    Efectos.sonido("clic");
    pintarTabla(null);
    pintar();
  });
});
botonAccion.addEventListener("click", function () { if (estado === "elegir") cambiar(); else repartir(); });
botonConsejo.addEventListener("click", darConsejo);
document.addEventListener("keydown", function (e) {
  if (e.key.toLowerCase() === "c" && !e.ctrlKey && !e.metaKey) { darConsejo(); return; }
  if (e.key >= "1" && e.key <= "5" && estado === "elegir") { manoEl.children[Number(e.key) - 1].click(); return; }
  if ((e.key === "Enter" || e.code === "Space") && !e.target.closest("a, select, input")) { e.preventDefault(); botonAccion.click(); }
});

if (Casino.huboRegalo()) decir("Te has quedado sin fichas. ¡Te regalamos otras 1000! 🎁");
pintarTabla(null);
pintarMano();
pintarMeta();
pintar();
