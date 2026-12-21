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

/* ---------- Rodillos de verdad: una tira de símbolos que baja y frena ---------- */
const ALTO = 62; // % del rodillo que ocupa cada símbolo
function crearCasilla(x) {
  const s = document.createElement("span");
  s.className = "simbolo";
  pintarSimbolo(s, x);
  return s;
}
function medir(el, tira) {
  const alto = el.clientHeight * ALTO / 100;
  tira.style.setProperty("--alto", alto + "px");
  return alto;
}
function prepararRodillo(el, central) {
  el.textContent = "";
  const tira = document.createElement("div");
  tira.className = "tira";
  [azar(), central, azar()].forEach(function (x) { tira.appendChild(crearCasilla(x)); });
  el.appendChild(tira);
  const alto = medir(el, tira);
  tira.style.transform = "translateY(" + (el.clientHeight / 2 - alto * 1.5) + "px)";
  el._central = central;
}
// Desenfoque solo en vertical (como en una máquina de verdad)
document.body.insertAdjacentHTML("beforeend", '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><filter id="desenfoque-v"><feGaussianBlur stdDeviation="0 7"/></filter></svg>');
window.addEventListener("resize", function () { if (!girando) rodillos.forEach(function (el) { prepararRodillo(el, el._central); }); });
function girarRodillo(el, final, dura, cuantos) {
  // La tira empieza con lo que se ve ahora y termina en el símbolo que toca
  const tira = document.createElement("div");
  tira.className = "tira";
  const lista = [azar(), el._central || azar(), azar()];
  for (let k = 0; k < cuantos; k++) lista.push(azar());
  lista.push(azar(), final, azar());
  lista.reverse(); // gira hacia abajo: el final queda arriba de la tira
  lista.forEach(function (x) { tira.appendChild(crearCasilla(x)); });
  el.textContent = "";
  el.appendChild(tira);
  const n = lista.length;
  const alto = medir(el, tira);
  const centro = el.clientHeight / 2;
  const yInicio = centro - alto * (n - 2 + 0.5);
  const yFin = centro - alto * 1.5;
  tira.style.transition = "none";
  tira.style.transform = "translateY(" + yInicio + "px)";
  void tira.offsetHeight;
  el.classList.add("gira");
  tira.style.transition = "transform " + dura + "ms cubic-bezier(0.25, 0.1, 0.25, 1.06)";
  tira.style.transform = "translateY(" + yFin + "px)";
  setTimeout(function () { el.classList.remove("gira"); }, dura * 0.78);
  setTimeout(function () { prepararRodillo(el, final); }, dura + 60);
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

  // Se baja la palanca
  palanca.classList.remove("tirada");
  void palanca.offsetWidth;
  palanca.classList.add("tirada");

  const resultado = [azar(), azar(), azar()];
  rodillos.forEach(function (el, i) {
    // Tensión: si los dos primeros coinciden, el tercero tarda un poco más
    const dura = 900 + i * 450 + (i === 2 && resultado[0] === resultado[1] ? 700 : 0);
    girarRodillo(el, resultado[i], dura, 14 + i * 6);
    setTimeout(function () {
      Efectos.sonido("tic");
      Efectos.vibrar(10);
    }, dura);
    if (i === 2) setTimeout(function () { terminar(resultado); }, dura + 80); // cuando el rodillo ya está quieto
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

// Palanca a la derecha de la máquina (también se puede tirar de ella)
const palanca = document.createElement("button");
palanca.type = "button";
palanca.className = "palanca";
palanca.setAttribute("aria-label", "Palanca");
palanca.innerHTML = '<span class="palo-palanca"><span class="bola-palanca"></span></span>';
palanca.addEventListener("click", function () { if (!botonTirar.disabled) tirar(); });
document.getElementById("maquina").appendChild(palanca);
rodillos.forEach(function (el) { prepararRodillo(el, azar()); });
if (Casino.huboRegalo()) decir("Te has quedado sin fichas. ¡Te regalamos otras 1000! 🎁");
pintar();
