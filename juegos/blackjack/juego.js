/* =========================================================
   BLACKJACK (21)
   - Contra la banca. Empiezas con 1000 fichas de mentira.
   - Pides cartas para acercarte a 21 sin pasarte.
   - La banca pide hasta tener 17 o más.
   - Blackjack (As + carta de 10 en las dos primeras) paga 3 a 2.
   - Doblar: doblas la apuesta, recibes una sola carta y te plantas.
   - Si te quedas sin fichas, vuelves a empezar con 1000.
   - Récord: el máximo de fichas que has llegado a tener.
   - Consejo: la mejor jugada según las matemáticas (estrategia básica).
     Si juegas bien la mano sin ayuda, sube tu racha de manos bien jugadas.
   - Cartas y fichas: js/baraja.js.
   ========================================================= */

const FICHAS_INICIO = 1000;
const APUESTA_MINIMA = 10;  // la ficha más pequeña
const CLAVE_FICHAS = "blackjack-fichas";
const CLAVE_RECORD = "blackjack-record";
const CLAVE_GANADAS = "blackjack-ganadas";
const CLAVE_BJ = "blackjack-naturales";
const CLAVE_PERFECTAS = "blackjack-perfectas";
const PAUSA_CARTA = 260;   // entre carta y carta al repartir
const PAUSA_BANCA = 520;   // lo que tarda la banca en pedir cada carta
const MEDALLAS = [[1500, "🥉", "Bronce"], [2500, "🥈", "Plata"], [5000, "🥇", "Oro"], [10000, "💎", "Diamante"]];

const PALOS = ["corazones", "diamantes", "picas", "treboles"];

const fichasEl = document.getElementById("fichas");
const apuestaEl = document.getElementById("apuesta");
const recordEl = document.getElementById("record");
const mensajeEl = document.getElementById("mensaje");
const manoBancaEl = document.getElementById("mano-banca");
const manoTuEl = document.getElementById("mano-tu");
const totalBancaEl = document.getElementById("total-banca");
const totalTuEl = document.getElementById("total-tu");
const zonaApuesta = document.getElementById("zona-apuesta");
const zonaJugar = document.getElementById("zona-jugar");
const botonRepartir = document.getElementById("repartir");
const botonBorrar = document.getElementById("borrar");
const veredictoEl = document.getElementById("veredicto");
const botonPedir = document.getElementById("pedir");
const botonPlantarse = document.getElementById("plantarse");
const botonDoblar = document.getElementById("doblar");
const botonConsejo = document.getElementById("consejo");
const circuloEl = document.getElementById("circulo");
const notaEl = document.getElementById("nota");
const barraEl = document.getElementById("barra");
const metaEl = document.getElementById("meta");

let fichas = Number(localStorage.getItem(CLAVE_FICHAS)) || FICHAS_INICIO;
if (fichas < APUESTA_MINIMA) fichas = FICHAS_INICIO; // con menos no se puede apostar
let record = Math.max(FICHAS_INICIO, Number(localStorage.getItem(CLAVE_RECORD)) || 0);
let apuesta = 0;
let ultimaApuesta = 0;
let mazo = [];
let banca = [];
let tu = [];
let estado = "apostar"; // "apostar", "repartiendo", "turno", "banca", "fin"
let tapada = true;      // la segunda carta de la banca está boca abajo
let fallo = null;       // la primera decisión que se podía mejorar en esta mano
let decisiones = 0;     // cuántas has tomado en esta mano
let ayudado = false;    // has pedido consejo en esta mano
let perfectas = 0;      // manos seguidas bien jugadas
let mejorPerfectas = Number(localStorage.getItem(CLAVE_PERFECTAS)) || 0;

/* ---------- Baraja (2 barajas juntas, se mezcla cuando quedan pocas) ---------- */

function mezclar() {
  mazo = [];
  for (let b = 0; b < 2; b++) {
    PALOS.forEach(function (palo) {
      for (let v = 1; v <= 13; v++) mazo.push({ valor: v, palo: palo });
    });
  }
  for (let i = mazo.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const t = mazo[i];
    mazo[i] = mazo[j];
    mazo[j] = t;
  }
}

function robar() {
  if (mazo.length < 15) mezclar();
  return mazo.pop();
}

// Valor de la mano: el As vale 11 si no te pasas, si no 1
function total(mano) {
  let suma = 0;
  let ases = 0;
  mano.forEach(function (c) {
    if (c.valor === 1) { ases++; suma += 11; }
    else suma += Math.min(10, c.valor);
  });
  while (suma > 21 && ases) { suma -= 10; ases--; }
  return suma;
}

function esBlando(mano) {
  let suma = 0;
  let ases = 0;
  mano.forEach(function (c) { if (c.valor === 1) ases++; suma += Math.min(10, c.valor); });
  return ases > 0 && suma + 10 <= 21;
}

function esBlackjack(mano) {
  return mano.length === 2 && total(mano) === 21;
}

/* ---------- Pintar ---------- */

function pintarMano(el, mano, esBanca) {
  // Solo se añaden las cartas nuevas, para que entren con animación
  while (el.children.length > mano.length) el.lastChild.remove();
  mano.forEach(function (c, i) {
    let carta = el.children[i];
    if (!carta) {
      carta = Baraja.poner(document.createElement("div"));
      carta.classList.add("carta-bj", "tapada");
      carta.setAttribute("role", "img");
      el.appendChild(carta);
      void carta.offsetWidth; // para que se vea darse la vuelta al llegar
    }
    const oculta = esBanca && i === 1 && tapada;
    if (oculta) carta.setAttribute("aria-label", "Carta boca abajo");
    else if (carta.dataset.id !== c.palo + c.valor) {
      const v = c.valor === 1 ? 14 : c.valor;
      carta.dataset.id = c.palo + c.valor;
      Baraja.poner(carta, v, c.palo);
      carta.setAttribute("aria-label", Baraja.letra(v) + " de " + c.palo);
      carta.classList.remove("tapada");
    }
  });
}

// La apuesta, en fichas apiladas dentro del círculo
function pintarMonton() {
  let resto = apuesta;
  const lista = [];
  [100, 50, 25, 10].forEach(function (v) { while (resto >= v && lista.length < 9) { lista.push(v); resto -= v; } });
  if (resto > 0 && lista.length < 9) lista.push(10);
  while (circuloEl.children.length > lista.length) circuloEl.lastChild.remove();
  lista.forEach(function (v, i) {
    let f = circuloEl.children[i];
    if (!f) { f = document.createElement("i"); circuloEl.appendChild(f); }
    f.style.backgroundImage = Baraja.ficha(v);
    f.style.setProperty("--n", i);
  });
}

// Una ficha vuela de un sitio a otro
function volarFicha(de, a, valor, espera) {
  if (Vida.reducido) return;
  const r = de.getBoundingClientRect(), q = a.getBoundingClientRect();
  const f = document.createElement("i");
  f.className = "ficha-vuela";
  f.style.backgroundImage = Baraja.ficha(valor);
  f.style.left = r.left + r.width / 2 - 21 + "px";
  f.style.top = r.top + r.height / 2 - 21 + "px";
  document.body.appendChild(f);
  const x = q.left + q.width / 2 - r.left - r.width / 2, y = q.top + q.height / 2 - r.top - r.height / 2;
  f.animate([{ transform: "none", opacity: 1 }, { transform: "translate(" + x * 0.55 + "px," + (y * 0.55 - 26) + "px) rotate(200deg) scale(1.2)", offset: 0.55 }, { transform: "translate(" + x + "px," + y + "px) rotate(360deg)", opacity: 1 }], { duration: 330, delay: espera || 0, easing: "ease-out", fill: "backwards" }).onfinish = function () { f.remove(); };
}

function pintarMeta() {
  const total = fichas + apuesta;
  const k = MEDALLAS.findIndex(function (m) { return record < m[0]; });
  if (k < 0) { barraEl.style.setProperty("--lleno", 1); metaEl.textContent = "¡Todas las medallas! Ahora, a por el récord"; return; }
  const desde = k ? MEDALLAS[k - 1][0] : FICHAS_INICIO;
  barraEl.style.setProperty("--lleno", Math.max(0, Math.min(1, (total - desde) / (MEDALLAS[k][0] - desde))));
  metaEl.textContent = (k ? MEDALLAS[k - 1][1] + " " : "") + "Te faltan " + (MEDALLAS[k][0] - total) + " para " + MEDALLAS[k][2];
}

function textoTotal(mano, esBanca) {
  if (!mano.length) return "";
  if (esBanca && tapada) {
    const vista = [mano[0]];
    return total(vista);
  }
  const t = total(mano);
  if (esBlackjack(mano)) return "21 ★";
  return esBlando(mano) && t < 21 ? t - 10 + " / " + t : String(t);
}

function pintar() {
  pintarMano(manoBancaEl, banca, true);
  pintarMano(manoTuEl, tu, false);
  totalBancaEl.textContent = textoTotal(banca, true);
  totalTuEl.textContent = textoTotal(tu, false);
  totalTuEl.classList.toggle("pasado", total(tu) > 21);
  totalBancaEl.classList.toggle("pasado", !tapada && total(banca) > 21);
  fichasEl.textContent = fichas;
  apuestaEl.textContent = apuesta;
  recordEl.textContent = record;
  pintarMonton();
  pintarMeta();

  zonaApuesta.hidden = estado !== "apostar";
  zonaJugar.hidden = estado === "apostar";
  const jugando = estado === "turno";
  botonPedir.disabled = !jugando;
  botonPlantarse.disabled = !jugando;
  botonDoblar.disabled = !jugando || !puedesDoblar();
  botonConsejo.disabled = !jugando;
  [botonPedir, botonPlantarse, botonDoblar].forEach(function (b) { b.classList.remove("mejor"); });
  // Sin apuesta puesta, el mismo botón reparte otra mano con la apuesta de antes
  const otra = !apuesta && ultimaApuesta > 0 && ultimaApuesta <= fichas;
  botonRepartir.disabled = apuesta <= 0 && !otra;
  botonRepartir.textContent = otra ? "Otra mano · " + ultimaApuesta : "Repartir";
  botonBorrar.disabled = apuesta <= 0;
  document.querySelectorAll(".ficha-boton").forEach(function (b) {
    b.disabled = Number(b.dataset.valor) > fichas;
  });
  // La tensión sube con lo que te juegas
  Efectos.ambiente(estado === "turno" && total(tu) >= 17 ? "var(--ambar)" : "var(--verde)", Math.min(0.6, apuesta / Math.max(fichas + apuesta, 1)));
}

function decir(t) {
  mensajeEl.textContent = t;
}

function guardar() {
  localStorage.setItem(CLAVE_FICHAS, fichas);
  if (fichas > record) {
    record = fichas;
    localStorage.setItem(CLAVE_RECORD, record);
    return true;
  }
  return false;
}

/* ---------- Apostar ---------- */

function sumarFichas(n) {
  if (estado !== "apostar" || n > fichas) return;
  limpiarMesa();
  fichas -= n;
  apuesta += n;
  Efectos.sonido("clic");
  const boton = document.querySelector('.ficha-boton[data-valor="' + n + '"]');
  if (boton) volarFicha(boton, circuloEl, n);
  decir("Apuesta: " + apuesta + ". ¿Repartimos?");
  pintar();
}

function limpiarMesa() {
  if (tu.length || banca.length) {
    tu = [];
    banca = [];
    manoTuEl.innerHTML = "";
    manoBancaEl.innerHTML = "";
  }
  veredictoEl.className = "veredicto";
  notaEl.textContent = "";
}

function quitarApuesta() {
  if (estado !== "apostar") return;
  fichas += apuesta;
  apuesta = 0;
  decir("Elige tu apuesta y reparte");
  pintar();
}

function repetir() {
  if (estado !== "apostar" || !ultimaApuesta) return;
  fichas += apuesta;
  apuesta = 0;
  if (ultimaApuesta > fichas) return;
  sumarFichas(ultimaApuesta);
}

/* ---------- La mano ---------- */

let temporizadores = [];
function esperar(ms) {
  return new Promise(function (ok) { temporizadores.push(setTimeout(ok, ms)); });
}

async function repartir() {
  if (estado === "apostar" && !apuesta) repetir();
  if (estado !== "apostar" || apuesta <= 0) return;
  limpiarMesa();
  fallo = null;
  decisiones = 0;
  ayudado = false;
  ultimaApuesta = apuesta;
  estado = "repartiendo";
  tapada = true;
  decir("Repartiendo…");
  pintar();
  for (let i = 0; i < 4; i++) {
    await esperar(i ? PAUSA_CARTA : 120);
    (i % 2 === 0 ? tu : banca).push(robar());
    Efectos.sonido("carta");
    pintar();
  }
  await esperar(380);
  // Blackjack de salida
  if (esBlackjack(tu) || esBlackjack(banca)) {
    await destapar();
    if (esBlackjack(tu) && esBlackjack(banca)) return terminar("empate", "Los dos tenéis Blackjack. Empate");
    if (esBlackjack(tu)) return terminar("blackjack", "¡BLACKJACK! 🃏");
    return terminar("pierdes", "La banca tiene Blackjack");
  }
  estado = "turno";
  decir("Tienes " + textoTotal(tu) + ". ¿Pides o te plantas?");
  pintar();
}

/* ---------- La mejor jugada (estrategia básica, para una banca que se planta en 17) ---------- */

function puedesDoblar() { return tu.length === 2 && fichas >= apuesta; }

function mejorJugada() {
  const t = total(tu);
  const b = banca[0].valor === 1 ? 11 : Math.min(10, banca[0].valor);
  const entre = function (x, y) { return b >= x && b <= y; };
  let doblo = false, me;
  if (esBlando(tu)) {
    me = t >= 19 || (t === 18 && b <= 8) ? "plantarse" : "pedir";
    doblo = t <= 14 ? entre(5, 6) : t <= 16 ? entre(4, 6) : t <= 18 && entre(3, 6);
  } else {
    me = t >= 17 || (t >= 13 && b <= 6) || (t === 12 && entre(4, 6)) ? "plantarse" : "pedir";
    doblo = t === 11 || (t === 10 && b <= 9) || (t === 9 && entre(2, 6));
  }
  return doblo && puedesDoblar() ? "doblar" : me;
}

function anotar(jugada) {
  const mejor = mejorJugada();
  decisiones++;
  if (jugada !== mejor && !fallo) fallo = { t: total(tu), b: textoTotal(banca, true), mejor: mejor };
}

function darConsejo() {
  if (estado !== "turno") return;
  ayudado = true;
  const m = mejorJugada();
  ({ pedir: botonPedir, plantarse: botonPlantarse, doblar: botonDoblar })[m].classList.add("mejor");
  Efectos.sonido("clic");
  notaEl.textContent = { pedir: "Lo mejor ahora: pedir", plantarse: "Lo mejor ahora: plantarse", doblar: "Lo mejor ahora: doblar" }[m];
}

// Al acabar la mano: ¿la has jugado bien?
function valorarMano() {
  if (!decisiones) return;
  if (fallo) {
    perfectas = 0;
    notaEl.textContent = "Con " + fallo.t + " contra " + fallo.b + ", lo mejor era " + fallo.mejor;
  } else if (!ayudado) {
    perfectas++;
    if (perfectas > mejorPerfectas) { mejorPerfectas = perfectas; localStorage.setItem(CLAVE_PERFECTAS, mejorPerfectas); }
    notaEl.textContent = "✔ Mano bien jugada · seguidas: " + perfectas + " · mejor: " + mejorPerfectas;
  }
}

async function pedir() {
  if (estado !== "turno") return;
  anotar("pedir");
  notaEl.textContent = "";
  estado = "repartiendo";
  tu.push(robar());
  Efectos.sonido("carta");
  pintar();
  await esperar(450);
  const t = total(tu);
  if (t > 21) {
    await destapar();
    return terminar("pierdes", "Te has pasado con " + t + " 💥");
  }
  if (t === 21) {
    decir("¡21! Te plantas");
    await esperar(450);
    return turnoBanca();
  }
  estado = "turno";
  decir("Tienes " + textoTotal(tu) + ". ¿Otra?");
  pintar();
}

function plantarse() {
  if (estado !== "turno") return;
  anotar("plantarse");
  notaEl.textContent = "";
  Efectos.sonido("tic");
  turnoBanca();
}

async function doblar() {
  if (estado !== "turno" || !puedesDoblar()) return;
  anotar("doblar");
  notaEl.textContent = "";
  volarFicha(fichasEl, circuloEl, 100);
  fichas -= apuesta;
  apuesta *= 2;
  decir("¡Doblas! Una carta más y te plantas");
  Efectos.sonido("poder");
  estado = "repartiendo";
  pintar();
  await esperar(420);
  tu.push(robar());
  Efectos.sonido("carta");
  pintar();
  await esperar(560);
  if (total(tu) > 21) {
    await destapar();
    return terminar("pierdes", "Te has pasado con " + total(tu) + " 💥");
  }
  turnoBanca();
}

async function destapar() {
  if (!tapada) return;
  tapada = false;
  Efectos.sonido("carta");
  pintar();
  await esperar(480);
}

async function turnoBanca() {
  estado = "banca";
  pintar();
  decir("Juega la banca…");
  await esperar(260);
  await destapar();
  while (total(banca) < 17) {
    decir("La banca tiene " + total(banca) + " y pide…");
    await esperar(PAUSA_BANCA);
    banca.push(robar());
    Efectos.sonido("carta");
    pintar();
    await esperar(380);
  }
  const b = total(banca);
  const t = total(tu);
  await esperar(260);
  if (b > 21) return terminar("ganas", "¡La banca se pasa con " + b + "! Ganas");
  if (t > b) return terminar("ganas", "¡Ganas! " + t + " contra " + b);
  if (t < b) return terminar("pierdes", "Gana la banca: " + b + " contra " + t);
  return terminar("empate", "Empate a " + t + ". Recuperas tu apuesta");
}

function terminar(resultado, texto) {
  estado = "fin";
  let premio = 0;
  if (resultado === "blackjack") premio = apuesta + Math.floor(apuesta * 1.5);
  else if (resultado === "ganas") premio = apuesta * 2;
  else if (resultado === "empate") premio = apuesta;
  fichas += premio;
  const ganado = premio - apuesta;
  // Las fichas van a quien gana
  const cuantas = Math.min(7, circuloEl.children.length);
  for (let i = 0; i < cuantas; i++) {
    if (premio) volarFicha(circuloEl, fichasEl, [100, 50, 25, 10][i % 4], i * 55);
    else volarFicha(circuloEl, totalBancaEl, [100, 50, 25, 10][i % 4], i * 55);
    if (ganado > 0) volarFicha(totalBancaEl, fichasEl, [100, 50, 25, 10][i % 4], 150 + i * 55);
  }
  apuesta = 0;
  const antes = record;
  const nuevoRecord = guardar();
  const medalla = MEDALLAS.filter(function (m) { return antes < m[0] && record >= m[0]; }).pop();
  valorarMano();

  if (resultado === "ganas" || resultado === "blackjack") {
    localStorage.setItem(CLAVE_GANADAS, (Number(localStorage.getItem(CLAVE_GANADAS)) || 0) + 1);
    if (resultado === "blackjack") localStorage.setItem(CLAVE_BJ, (Number(localStorage.getItem(CLAVE_BJ)) || 0) + 1);
    Efectos.sonido(nuevoRecord ? "record" : "ganar");
    Efectos.confeti(resultado === "blackjack" || nuevoRecord ? 160 : 70);
    decir(texto + " (+" + ganado + ")" + (nuevoRecord ? " · ¡Récord de fichas! 🏆" : ""));
  } else if (resultado === "empate") {
    Efectos.sonido("empate");
    decir(texto);
  } else {
    Efectos.sonido("perder");
    Efectos.sacudir();
    decir(texto + " (" + ganado + ")");
  }
  if (medalla) { decir(medalla[1] + " ¡Medalla de " + medalla[2] + "!"); Efectos.confeti(180); }
  veredictoEl.textContent = ganado > 0 ? "+" + ganado : ganado < 0 ? "−" + -ganado : "=";
  veredictoEl.className = "veredicto ver " + (ganado > 0 ? "gana" : ganado < 0 ? "pierde" : "igual");
  manoTuEl.classList.add(resultado === "pierdes" ? "perdida" : resultado === "empate" ? "empatada" : "ganada");

  // Sin fichas (o sin llegar a la apuesta mínima): empiezas de nuevo
  if (fichas < APUESTA_MINIMA) {
    fichas = FICHAS_INICIO;
    guardar();
    setTimeout(function () { decir("Te has quedado sin fichas. ¡Te regalamos otras 1000! 🎁"); pintar(); }, 2200);
  }
  setTimeout(function () {
    manoTuEl.classList.remove("perdida", "empatada", "ganada");
    estado = "apostar";
    pintar();
  }, 1000);
  pintar();
}

/* ---------- Controles ---------- */

document.querySelectorAll(".ficha-boton").forEach(function (b) {
  b.addEventListener("click", function () { sumarFichas(Number(b.dataset.valor)); });
});
botonRepartir.addEventListener("click", repartir);
botonBorrar.addEventListener("click", quitarApuesta);
botonPedir.addEventListener("click", pedir);
botonPlantarse.addEventListener("click", plantarse);
botonDoblar.addEventListener("click", doblar);
botonConsejo.addEventListener("click", darConsejo);

document.addEventListener("keydown", function (e) {
  if (e.target.tagName === "INPUT" || e.target.tagName === "SELECT") return;
  const k = e.key.toLowerCase();
  if (k === "p") pedir();
  else if (k === "d") doblar();
  else if (k === "c" && !e.ctrlKey && !e.metaKey) darConsejo();
  else if (k === " ") { e.preventDefault(); plantarse(); }
  else if (k === "enter" && estado === "apostar") { e.preventDefault(); repartir(); }
});

document.querySelectorAll(".ficha-boton").forEach(function (b) { b.style.backgroundImage = Baraja.ficha(Number(b.dataset.valor)); });
document.querySelector(".zapato i").style.backgroundImage = Baraja.dorso();
mezclar();
pintar();
