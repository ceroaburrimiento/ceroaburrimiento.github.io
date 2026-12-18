/* =========================================================
   TRAGAPERRAS NEÓN
   - 3 rodillos. Eliges apuesta y tiras.
   - 3 iguales: paga según la tabla. 2 iguales: 1,5 veces.
   - Fichas de mentira compartidas con el casino (js/casino.js).
   ========================================================= */

// Símbolos: cuántas veces sale en cada rodillo (de 32) y cuánto paga con 3 iguales
const SIMBOLOS = [
  { s: "🍒", peso: 8, paga: 4 },
  { s: "🍋", peso: 7, paga: 5 },
  { s: "🔔", peso: 6, paga: 10 },
  { s: "⭐", peso: 5, paga: 15 },
  { s: "💎", peso: 4, paga: 25 },
  { s: "7", peso: 2, paga: 50 },
];
const PAGA_PAREJA = 1.5;
const TOTAL_PESO = SIMBOLOS.reduce(function (a, b) { return a + b.peso; }, 0);
const CLAVE_JACKPOT = "tragaperras-jackpots";
const CLAVE_TIRADAS = "tragaperras-tiradas";

const fichasEl = document.getElementById("fichas");
const apuestaEl = document.getElementById("apuesta");
const recordEl = document.getElementById("record");
const mensajeEl = document.getElementById("mensaje");
const maquinaEl = document.getElementById("maquina");
const rodillos = Array.from(document.querySelectorAll(".rodillo"));
const botonTirar = document.getElementById("tirar");
const tablaEl = document.getElementById("tabla");

let apuesta = 10;
let girando = false;

function azar() {
  let r = Math.random() * TOTAL_PESO;
  for (const x of SIMBOLOS) { if ((r -= x.peso) < 0) return x; }
  return SIMBOLOS[0];
}

function pintarSimbolo(el, x) {
  el.textContent = x.s;
  el.classList.toggle("siete", x.s === "7");
}

function pintar() {
  fichasEl.textContent = Casino.fichas();
  apuestaEl.textContent = apuesta;
  recordEl.textContent = Casino.record();
  document.querySelectorAll(".ficha-boton").forEach(function (b) {
    const v = Number(b.dataset.valor);
    b.classList.toggle("elegida", v === apuesta);
    b.disabled = girando || v > Casino.fichas();
  });
  botonTirar.disabled = girando || apuesta > Casino.fichas();
}

function decir(t) { mensajeEl.textContent = t; }

function elegirApuesta(v) {
  if (girando || v > Casino.fichas()) return;
  apuesta = v;
  Efectos.sonido("clic");
  pintar();
}

function premio(r) {
  const [a, b, c] = r;
  if (a === b && b === c) return { veces: a.paga, tipo: a.s === "7" ? "jackpot" : "tres", simbolo: a.s };
  if (a === b || b === c || a === c) return { veces: PAGA_PAREJA, tipo: "pareja", simbolo: a === b || a === c ? a.s : b.s };
  return { veces: 0, tipo: "nada" };
}

function tirar() {
  if (girando) return;
  if (apuesta > Casino.fichas()) {
    // Ajusta la apuesta a lo que te queda
    const posibles = [100, 50, 20, 10].filter(function (v) { return v <= Casino.fichas(); });
    if (!posibles.length) return;
    apuesta = posibles[0];
  }
  girando = true;
  Casino.poner(Casino.fichas() - apuesta);
  localStorage.setItem(CLAVE_TIRADAS, (Number(localStorage.getItem(CLAVE_TIRADAS)) || 0) + 1);
  maquinaEl.classList.remove("gana", "jackpot");
  rodillos.forEach(function (r) { r.classList.remove("acierto"); });
  decir("¡Girando! 🎰");
  Efectos.sonido("dado");
  Efectos.vibrar(15);
  pintar();

  const resultado = [azar(), azar(), azar()];
  rodillos.forEach(function (el, i) {
    el.classList.add("gira");
    const cambio = setInterval(function () { pintarSimbolo(el.querySelector(".simbolo"), azar()); }, 70);
    setTimeout(function () {
      clearInterval(cambio);
      el.classList.remove("gira");
      pintarSimbolo(el.querySelector(".simbolo"), resultado[i]);
      Efectos.sonido("tic");
      Efectos.vibrar(10);
      if (i === 2) terminar(resultado);
      // Tensión: si los dos primeros coinciden, el tercero tarda un poco más
    }, 700 + i * 450 + (i === 2 && resultado[0] === resultado[1] ? 600 : 0));
  });
}

function terminar(r) {
  const p = premio(r);
  const ganado = Math.round(apuesta * p.veces);
  const nuevoRecord = Casino.poner(Casino.fichas() + ganado);
  girando = false;
  if (p.tipo === "nada") {
    Efectos.sonido("fallo");
    decir("Nada esta vez. ¿Otra? 🎰");
  } else {
    rodillos.forEach(function (el, i) {
      if (p.tipo !== "pareja" || r[i].s === p.simbolo) el.classList.add("acierto");
    });
    if (p.tipo === "jackpot") {
      localStorage.setItem(CLAVE_JACKPOT, (Number(localStorage.getItem(CLAVE_JACKPOT)) || 0) + 1);
      maquinaEl.classList.add("jackpot");
      Efectos.sonido("record");
      Efectos.confeti(220);
      Efectos.sacudir();
      Efectos.vibrar(200);
      decir("¡¡JACKPOT!! 7 7 7 · +" + ganado + " 🤑");
    } else if (p.tipo === "tres") {
      maquinaEl.classList.add("gana");
      Efectos.sonido(nuevoRecord ? "record" : "ganar");
      Efectos.confeti(p.veces >= 15 ? 140 : 70);
      decir("¡Tres iguales! +" + ganado + (nuevoRecord ? " · ¡Récord de fichas! 🏆" : ""));
    } else {
      Efectos.sonido("pareja");
      decir("Pareja: +" + ganado);
    }
  }
  if (Casino.rescatar()) decir("Te has quedado sin fichas. ¡Te regalamos otras 1000! 🎁");
  Efectos.ambiente(p.tipo === "nada" ? "var(--morado)" : "var(--ambar)", p.tipo === "jackpot" ? 0.7 : 0.25);
  pintar();
}

// Tabla de premios
SIMBOLOS.slice().reverse().forEach(function (x) {
  const fila = document.createElement("div");
  fila.className = "fila-premio";
  const s = document.createElement("span");
  s.className = "simbolos" + (x.s === "7" ? " siete" : "");
  s.textContent = x.s + " " + x.s + " " + x.s;
  const v = document.createElement("b");
  v.textContent = "×" + x.paga;
  fila.append(s, v);
  tablaEl.appendChild(fila);
});
const filaPareja = document.createElement("div");
filaPareja.className = "fila-premio";
const sp = document.createElement("span");
sp.textContent = "Dos iguales";
const vp = document.createElement("b");
vp.textContent = "×1,5";
filaPareja.append(sp, vp);
tablaEl.appendChild(filaPareja);

document.querySelectorAll(".ficha-boton").forEach(function (b) {
  b.addEventListener("click", function () { elegirApuesta(Number(b.dataset.valor)); });
});
botonTirar.addEventListener("click", tirar);
document.addEventListener("keydown", function (e) {
  if (e.code === "Space" || e.key === "Enter") { e.preventDefault(); tirar(); }
});

rodillos.forEach(function (el) { pintarSimbolo(el.querySelector(".simbolo"), azar()); });
if (Casino.huboRegalo()) decir("Te has quedado sin fichas. ¡Te regalamos otras 1000! 🎁");
pintar();
