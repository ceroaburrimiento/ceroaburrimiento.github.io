/* =========================================================
   BLACKJACK (21)
   - Contra la banca. Empiezas con 1000 fichas de mentira.
   - Pides cartas para acercarte a 21 sin pasarte.
   - La banca pide hasta tener 17 o más.
   - Blackjack (As + carta de 10 en las dos primeras) paga 3 a 2.
   - Doblar: doblas la apuesta, recibes una sola carta y te plantas.
   - Si te quedas sin fichas, vuelves a empezar con 1000.
   - Récord: el máximo de fichas que has llegado a tener.
   ========================================================= */

const FICHAS_INICIO = 1000;
const APUESTA_MINIMA = 10;  // la ficha más pequeña
const CLAVE_FICHAS = "blackjack-fichas";
const CLAVE_RECORD = "blackjack-record";
const CLAVE_GANADAS = "blackjack-ganadas";
const CLAVE_BJ = "blackjack-naturales";
const PAUSA_CARTA = 650;   // entre carta y carta al repartir
const PAUSA_BANCA = 1100;  // lo que tarda la banca en pedir cada carta

const PALOS = {
  corazones: { roja: true, svg: '<path d="M12 21s-8-5.2-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 5.8-8 11-8 11z"/>' },
  diamantes: { roja: true, svg: '<path d="M12 2l8 10-8 10-8-10z"/>' },
  picas: { roja: false, svg: '<path d="M12 2s-8 6.5-8 11.5a4 4 0 0 0 7 2.6L10 21h4l-1-4.9a4 4 0 0 0 7-2.6C20 8.5 12 2 12 2z"/>' },
  treboles: { roja: false, svg: '<path d="M12 3a3.6 3.6 0 0 1 3.4 4.8A3.6 3.6 0 1 1 13 14.2L14 21h-4l1-6.8A3.6 3.6 0 1 1 8.6 7.8 3.6 3.6 0 0 1 12 3z"/>' },
};
const NOMBRES = { 1: "A", 11: "J", 12: "Q", 13: "K" };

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

/* ---------- Baraja (2 barajas juntas, se mezcla cuando quedan pocas) ---------- */

function mezclar() {
  mazo = [];
  for (let b = 0; b < 2; b++) {
    Object.keys(PALOS).forEach(function (palo) {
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

function htmlCarta(c) {
  const palo = PALOS[c.palo];
  const nombre = NOMBRES[c.valor] || String(c.valor);
  const svg = '<svg viewBox="0 0 24 24" aria-hidden="true">' + palo.svg + "</svg>";
  return '<span class="esquina arriba">' + nombre + svg + "</span>" +
    '<svg class="palo-grande" viewBox="0 0 24 24" aria-hidden="true">' + palo.svg + "</svg>" +
    '<span class="esquina abajo">' + nombre + svg + "</span>";
}

function pintarMano(el, mano, esBanca) {
  // Solo se añaden las cartas nuevas, para que entren con animación
  while (el.children.length > mano.length) el.lastChild.remove();
  mano.forEach(function (c, i) {
    let carta = el.children[i];
    const oculta = esBanca && i === 1 && tapada;
    if (!carta) {
      carta = document.createElement("div");
      carta.className = "carta-bj entra";
      el.appendChild(carta);
    }
    if (oculta) {
      carta.className = carta.className.replace(/ roja/, "") + (carta.classList.contains("dorso") ? "" : " dorso");
      carta.innerHTML = "";
      carta.setAttribute("aria-label", "Carta boca abajo");
    } else if (carta.dataset.id !== c.palo + c.valor || carta.classList.contains("dorso")) {
      if (carta.classList.contains("dorso")) {
        carta.classList.remove("dorso");
        carta.classList.add("gira");
      }
      carta.dataset.id = c.palo + c.valor;
      carta.innerHTML = htmlCarta(c);
      carta.classList.toggle("roja", PALOS[c.palo].roja);
      carta.setAttribute("aria-label", (NOMBRES[c.valor] || c.valor) + " de " + c.palo);
    }
  });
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

  zonaApuesta.hidden = estado !== "apostar";
  zonaJugar.hidden = estado === "apostar";
  const jugando = estado === "turno";
  botonPedir.disabled = !jugando;
  botonPlantarse.disabled = !jugando;
  botonDoblar.disabled = !jugando || tu.length !== 2 || fichas < apuesta;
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
  if (!tu.length && !banca.length) {} // mesa limpia
  limpiarMesa();
  fichas -= n;
  apuesta += n;
  Efectos.sonido("clic");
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
  ultimaApuesta = apuesta;
  estado = "repartiendo";
  tapada = true;
  decir("Repartiendo…");
  pintar();
  for (let i = 0; i < 4; i++) {
    await esperar(i ? PAUSA_CARTA : 250);
    (i % 2 === 0 ? tu : banca).push(robar());
    Efectos.sonido("carta");
    pintar();
  }
  await esperar(500);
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

async function pedir() {
  if (estado !== "turno") return;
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
    await esperar(700);
    return turnoBanca();
  }
  estado = "turno";
  decir("Tienes " + textoTotal(tu) + ". ¿Otra?");
  pintar();
}

function plantarse() {
  if (estado !== "turno") return;
  Efectos.sonido("tic");
  turnoBanca();
}

async function doblar() {
  if (estado !== "turno" || tu.length !== 2 || fichas < apuesta) return;
  fichas -= apuesta;
  apuesta *= 2;
  decir("¡Doblas! Una carta más y te plantas");
  Efectos.sonido("poder");
  estado = "repartiendo";
  pintar();
  await esperar(700);
  tu.push(robar());
  Efectos.sonido("carta");
  pintar();
  await esperar(700);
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
  await esperar(700);
}

async function turnoBanca() {
  estado = "banca";
  pintar();
  decir("Juega la banca…");
  await esperar(500);
  await destapar();
  while (total(banca) < 17) {
    decir("La banca tiene " + total(banca) + " y pide…");
    await esperar(PAUSA_BANCA);
    banca.push(robar());
    Efectos.sonido("carta");
    pintar();
    await esperar(400);
  }
  const b = total(banca);
  const t = total(tu);
  await esperar(500);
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
  apuesta = 0;
  const nuevoRecord = guardar();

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
  }, 1600);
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

document.addEventListener("keydown", function (e) {
  if (e.target.tagName === "INPUT" || e.target.tagName === "SELECT") return;
  const k = e.key.toLowerCase();
  if (k === "p") pedir();
  else if (k === "d") doblar();
  else if (k === " ") { e.preventDefault(); plantarse(); }
  else if (k === "enter" && estado === "apostar") { e.preventDefault(); repartir(); }
});

mezclar();
pintar();
