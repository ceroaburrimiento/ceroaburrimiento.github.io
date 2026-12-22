/* =========================================================
   MAYOR O MENOR
   - Ves una carta. ¿La siguiente será mayor o menor?
   - Cada acierto suma 1 a la racha. Un fallo y se acaba.
   - Si sale igual, te salvas pero no sumas.
   - Se juega con una baraja de 52 cartas: puedes ir contando
     las que han salido. Cuando se acaba, se baraja de nuevo.
   - Cuanto más larga es la racha, más tensión (y más suspense).
   - Medallas por racha: bronce, plata, oro y diamante.
   - Las cartas las pinta js/baraja.js.
   ========================================================= */

const NOMBRES = { 11: "J", 12: "Q", 13: "K", 14: "A" };
const PALOS = {
  corazones: { roja: true, signo: "♥" },
  diamantes: { roja: true, signo: "♦" },
  picas: { roja: false, signo: "♠" },
  treboles: { roja: false, signo: "♣" },
};
const MEDALLAS = [[5, "🥉", "Bronce"], [10, "🥈", "Plata"], [15, "🥇", "Oro"], [20, "💎", "Diamante"]];
const CLAVE_RECORD = "mayor-menor-record";
const RACHA_SUSPENSE = 5; // desde esta racha, la carta tarda un poco más en girarse

// Elementos de la página
const rachaEl = document.getElementById("racha");
const mazoEl = document.getElementById("mazo");
const recordEl = document.getElementById("record");
const mensajeEl = document.getElementById("mensaje");
const actualEl = document.getElementById("actual");
const siguienteEl = document.getElementById("siguiente");
const siguienteFrenteEl = document.getElementById("siguiente-frente");
const botonMayor = document.getElementById("mayor");
const botonMenor = document.getElementById("menor");
const mesaEl = document.getElementById("mesa");
const flechaEl = document.getElementById("flecha");
const eleccionEl = document.getElementById("eleccion");
const resultadoEl = document.getElementById("resultado");
const medallasEl = document.getElementById("medallas");
const metaEl = document.getElementById("meta");
const historialEl = document.getElementById("historial");

// Estado
let mazo, actual, racha, ocupado, historial, terminado;
let partidaId = 0;
let record = Number(localStorage.getItem(CLAVE_RECORD)) || 0;
recordEl.textContent = record;

/* ---------- Baraja ---------- */

function barajar() {
  mazo = [];
  Object.keys(PALOS).forEach(function (palo) {
    for (let v = 2; v <= 14; v++) mazo.push({ valor: v, palo: palo });
  });
  // Mezcla de Fisher-Yates: todas las órdenes igual de probables
  for (let i = mazo.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const t = mazo[i];
    mazo[i] = mazo[j];
    mazo[j] = t;
  }
}

function robar() {
  if (!mazo.length) {
    barajar();
    mensajeEl.textContent = "🔀 Baraja nueva";
    historial = [];
    pintarHistorial();
  }
  return mazo.pop();
}

function nombreCarta(c) {
  return NOMBRES[c.valor] || String(c.valor);
}

function pintarCarta(el, c) {
  el.style.backgroundImage = Baraja.cara(c.valor, c.palo);
  el.setAttribute("role", "img");
  el.setAttribute("aria-label", nombreCarta(c) + " de " + c.palo);
}

/* ---------- Partida ---------- */

function nuevaPartida() {
  partidaId++;
  terminado = false;
  barajar();
  historial = [];
  racha = 0;
  ocupado = false;
  actual = robar();
  pintarCarta(actualEl, actual);
  resultadoEl.hidden = true;
  eleccionEl.hidden = false;
  taparSiguiente();
  mensajeEl.textContent = "¿La siguiente será mayor o menor?";
  botonMayor.disabled = false;
  botonMenor.disabled = false;
  pintarMarcador();
  pintarHistorial();
  actualizarAmbiente();
}

function taparSiguiente() {
  // Se tapa sin animación para que no se vea la carta nueva
  siguienteEl.classList.add("sin-animacion");
  siguienteEl.classList.remove("girada", "acierto", "fallo", "suspense", "vuela");
  flechaEl.textContent = "?";
  flechaEl.className = "signo";
  void siguienteEl.offsetWidth;
  siguienteEl.classList.remove("sin-animacion");
}

function pintarMarcador() {
  rachaEl.textContent = racha;
  mazoEl.textContent = mazo.length;
  mesaEl.style.setProperty("--quedan", mazo.length); // el mazo va adelgazando
  pintarMedallas();
}

function pintarMedallas() {
  const mejor = Math.max(record, racha);
  medallasEl.innerHTML = "";
  MEDALLAS.forEach(function (m, i) {
    const li = document.createElement("li");
    const desde = i ? MEDALLAS[i - 1][0] : 0;
    li.style.setProperty("--lleno", Math.max(0, Math.min(1, (racha - desde) / (m[0] - desde))));
    li.className = racha >= m[0] ? "si" : mejor >= m[0] ? "ya" : "";
    li.textContent = m[1];
    medallasEl.appendChild(li);
  });
  const sig = MEDALLAS.find(function (m) { return racha < m[0]; });
  metaEl.textContent = !sig ? "¡Todas las medallas! Ahora, a por el récord"
    : sig[0] - racha === 1 ? "Uno más y llegas a " + sig[2]
    : "Te faltan " + (sig[0] - racha) + " para " + sig[2];
}

function pintarHistorial() {
  historialEl.innerHTML = "";
  historial.slice(-12).forEach(function (c) {
    const li = document.createElement("li");
    li.textContent = nombreCarta(c) + PALOS[c.palo].signo;
    if (PALOS[c.palo].roja) li.className = "roja";
    historialEl.appendChild(li);
  });
}

function elegir(apuesta) {
  if (ocupado || terminado) return;
  ocupado = true;
  botonMayor.disabled = true;
  botonMenor.disabled = true;
  Efectos.sonido("carta");

  const nueva = robar();
  pintarCarta(siguienteFrenteEl, nueva);
  flechaEl.textContent = apuesta === "mayor" ? "▲" : "▼";
  flechaEl.className = "signo " + apuesta;
  pintarMarcador();

  // Con racha larga: suspense con latido antes de girar
  const id = partidaId;
  const suspense = racha >= RACHA_SUSPENSE;
  if (suspense) {
    siguienteEl.classList.add("suspense");
    Efectos.sonido("latido");
    Efectos.vibrar(30);
  }
  setTimeout(function () {
    if (id !== partidaId) return;
    siguienteEl.classList.remove("suspense");
    siguienteEl.classList.add("girada");
    setTimeout(function () { if (id === partidaId) resolver(apuesta, nueva); }, 330);
  }, suspense ? 560 : 20);
}

function resolver(apuesta, nueva) {
  historial.push(actual);
  pintarHistorial();

  if (nueva.valor === actual.valor) {
    mensajeEl.textContent = "¡Igual! Te salvas 😅";
    Efectos.sonido("empate");
    siguiente(nueva, 700);
    return;
  }

  const acierto = (apuesta === "mayor") === (nueva.valor > actual.valor);
  if (acierto) {
    racha++;
    if (racha > record) localStorage.setItem(CLAVE_RECORD, racha); // por si cierras la web con la racha en marcha
    siguienteEl.classList.add("acierto");
    pintarMarcador();
    saltaRacha();
    const medalla = MEDALLAS.find(function (m) { return m[0] === racha; });
    if (medalla) {
      mensajeEl.textContent = medalla[1] + " ¡Medalla de " + medalla[2] + "!";
      Efectos.sonido("combo", racha / 5);
      Efectos.confeti(40 + racha * 4);
    } else if (racha % 5 === 0) {
      mensajeEl.textContent = "🔥 ¡Racha de " + racha + "!";
      Efectos.sonido("combo", racha / 5);
      Efectos.confeti(40 + racha * 4);
    } else {
      mensajeEl.textContent = ["¡Bien!", "¡Acertaste!", "¡Sigue así!", "¡Eso es!"][racha % 4];
      Efectos.sonido("pareja");
    }
    Efectos.vibrar(12);
    siguiente(nueva, racha % 5 === 0 ? 650 : 330);
  } else {
    perder(nueva);
  }
}

// El número de la racha da un salto
function saltaRacha() {
  rachaEl.classList.remove("salta");
  void rachaEl.offsetWidth;
  rachaEl.classList.add("salta");
}

// La carta que ha salido vuela encima de la actual y queda otra tapada en el mazo
function siguiente(nueva, espera) {
  const id = partidaId;
  actualizarAmbiente();
  setTimeout(function () {
    if (id !== partidaId) return;
    siguienteEl.classList.add("vuela");
  }, espera);
  setTimeout(function () {
    if (id !== partidaId) return;
    actual = nueva;
    pintarCarta(actualEl, actual);
    taparSiguiente();
    ocupado = false;
    botonMayor.disabled = false;
    botonMenor.disabled = false;
    if (racha >= RACHA_SUSPENSE) mensajeEl.textContent = "Racha de " + racha + "… no la pierdas";
  }, espera + (Vida.reducido ? 0 : 230));
}

function perder(nueva) {
  terminado = true;
  const anterior = record;
  siguienteEl.classList.add("fallo");
  Efectos.sonido("perder");
  Efectos.sacudir();
  Efectos.vibrar([80, 40, 120]);
  let texto = "Era " + (nueva.valor === 14 ? "un As" : "un " + nombreCarta(nueva)) + ". ";
  if (racha > record) {
    record = racha;
    localStorage.setItem(CLAVE_RECORD, record);
    recordEl.textContent = record;
    texto += "¡Pero has hecho récord: " + racha + "! 🏆";
    setTimeout(function () {
      Efectos.sonido("record");
      Efectos.confeti(150);
    }, 400);
  } else {
    texto += racha ? "Racha de " + racha + "." : "¡A la próxima!";
  }
  if (typeof Ranking !== "undefined") Ranking.mostrar("mayor-menor", racha);
  mensajeEl.textContent = texto;
  ocupado = false;
  const id = partidaId;
  const sig = MEDALLAS.find(function (m) { return racha < m[0]; });
  const falta = sig ? sig[0] - racha : 0;
  setTimeout(function () {
    if (id !== partidaId) return;
    resultadoEl.innerHTML = "<h2></h2>";
    resultadoEl.firstChild.textContent = racha > anterior ? "¡Nuevo récord! 🏆" : racha >= 5 ? "¡Buena racha!" : "Fin de la racha";
    Vida.final(resultadoEl, {
      datos: [["Racha", racha], ["Récord", record]],
      nota: racha <= anterior && anterior - racha <= 2 && anterior ? (anterior === racha ? "¡Has igualado tu récord!" : "¡Casi! A " + (anterior - racha) + " de tu récord")
        : !sig ? "¡Todas las medallas! Ahora, a por el récord"
        : falta === 1 ? "¡Qué rabia! Te faltaba 1 para " + sig[2] : "Te faltaban " + falta + " para " + sig[2],
      alPulsar: otraVez,
    });
    resultadoEl.classList.remove("vida-final");
    eleccionEl.hidden = true;
    resultadoEl.hidden = false;
    resultadoEl.querySelector(".vida-otra").focus({ preventScroll: true });
    Vida.aLaVista(resultadoEl);
  }, Vida.reducido ? 200 : 650);
  Efectos.ambiente("var(--rojo)", 0.2);
  setTimeout(function () { Efectos.ambiente("var(--cian)", 0.05); }, 1500);
}

// Cuanto más larga la racha, más se calienta la pantalla
function actualizarAmbiente() {
  const color = racha >= 8 ? "var(--rojo)" : racha >= 4 ? "var(--ambar)" : "var(--verde)";
  Efectos.ambiente(color, Math.min(0.7, 0.05 + racha * 0.06));
}

/* ---------- Controles ---------- */

botonMayor.addEventListener("click", function () { elegir("mayor"); });
botonMenor.addEventListener("click", function () { elegir("menor"); });
function otraVez() {
  Efectos.sonido("clic");
  nuevaPartida();
}

// Deslizar el dedo sobre la mesa: arriba = mayor, abajo = menor
let dedo = null;
mesaEl.addEventListener("pointerdown", function (e) { dedo = { x: e.clientX, y: e.clientY }; try { mesaEl.setPointerCapture(e.pointerId); } catch (err) {} });
mesaEl.addEventListener("pointercancel", function () { dedo = null; });
mesaEl.addEventListener("pointerup", function (e) {
  if (!dedo) return;
  const dy = e.clientY - dedo.y, dx = e.clientX - dedo.x;
  dedo = null;
  if (Math.abs(dy) > 34 && Math.abs(dy) > Math.abs(dx)) elegir(dy < 0 ? "mayor" : "menor");
});

document.addEventListener("keydown", function (e) {
  if (e.key === "ArrowUp") { e.preventDefault(); if (!e.repeat) elegir("mayor"); }
  else if (e.key === "ArrowDown") { e.preventDefault(); if (!e.repeat) elegir("menor"); }
  else if ((e.key === "Enter" || e.key === " ") && terminado && !resultadoEl.hidden && !document.activeElement.closest("button, a, input, select")) {
    e.preventDefault();
    otraVez();
  }
});

siguienteEl.querySelector(".dorso").style.backgroundImage = Baraja.dorso();
Baraja.alCambiar(function () { pintarCarta(actualEl, actual); });
nuevaPartida();
