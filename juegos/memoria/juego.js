/* =========================================================
   MEMORIA (parejas)
   - Pulsa dos cartas. Si son iguales, se quedan boca arriba.
   - Si no, se vuelven a girar.
   - Fácil: sin reloj, para jugar tranquilo.
   - Normal, Difícil y Experto: contrarreloj. Cada pareja da +1 segundo
     y los combos (parejas seguidas sin fallar) dan más.
   - El récord (menos movimientos) se guarda por nivel y da
     hasta tres estrellas.
   - Los dibujos de las cartas están en dibujos.js.
   ========================================================= */

// Configuración de cada nivel
// metas = movimientos para la 2.ª y la 3.ª estrella (la 1.ª es acabar)
const NIVELES = {
  facil: { parejas: 6, segundos: null, clave: "memoria-record-6", metas: [15, 11], ancho: 4 },
  normal: { parejas: 8, segundos: 70, clave: "memoria-record-8", metas: [20, 14], ancho: 4 },
  dificil: { parejas: 10, segundos: 90, clave: "memoria-record-10", metas: [25, 18], ancho: 5 },
  experto: { parejas: 12, segundos: 110, clave: "memoria-record-12", metas: [31, 22], ancho: 6 },
};
const VER_FALLO = 850; // ms que se ven dos cartas distintas (tocar otra carta lo acorta)

// Elementos de la página
const tableroEl = document.getElementById("tablero");
const mensajeEl = document.getElementById("mensaje");
const movimientosEl = document.getElementById("movimientos");
const tiempoEl = document.getElementById("tiempo");
const etiquetaTiempoEl = document.getElementById("etiqueta-tiempo");
const cajaTiempoEl = document.getElementById("caja-tiempo");
const recordEl = document.getElementById("record");
const comboEl = document.getElementById("combo");
const nivelEl = document.getElementById("nivel");
const botonReiniciar = document.getElementById("reiniciar");
const resultadoEl = document.getElementById("resultado");
const estrellasEl = document.getElementById("estrellas");
const metaEl = document.getElementById("meta");

// Estado del juego
let nivel;                // configuración del nivel actual
let primera = null;       // primera carta girada del turno
let fallada = null;       // las dos cartas distintas que se están viendo
let mejorCombo = 0;
let terminado = false;
let movimientos = 0;
let parejasEncontradas = 0;
let combo = 0;            // parejas seguidas sin fallar
let segundos = 0;         // tiempo jugado (Fácil) o tiempo que queda (contrarreloj)
let partidaId = 0;        // cambia en cada partida nueva

const reloj = Vida.reloj(document.getElementById("pausa"), document.getElementById("cartel"), pasaUnSegundo);

// Baraja una lista (algoritmo de Fisher-Yates)
function barajar(lista) {
  for (let i = lista.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [lista[i], lista[j]] = [lista[j], lista[i]];
  }
  return lista;
}

function formatoTiempo(s) {
  return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
}

/* ---------- Estrellas ---------- */

function estrellasDe(movs) {
  if (!movs) return 0;
  return 1 + (movs <= nivel.metas[0] ? 1 : 0) + (movs <= nivel.metas[1] ? 1 : 0);
}

function pintarMetas() {
  const n = estrellasDe(Number(localStorage.getItem(nivel.clave)));
  Vida.estrellas(estrellasEl, n);
  metaEl.textContent = n === 0 ? "Encuentra todas para la primera estrella"
    : n === 3 ? "¡Nivel dominado!"
    : "Hazlo en " + nivel.metas[n - 1] + " movimientos para otra estrella";
}

function esContrarreloj() {
  return nivel.segundos !== null;
}

/* ---------- Nueva partida ---------- */

function nuevaPartida() {
  partidaId++;
  reloj.parar();
  nivel = NIVELES[nivelEl.value];
  primera = null;
  fallada = null;
  terminado = false;
  movimientos = 0;
  parejasEncontradas = 0;
  combo = 0;
  mejorCombo = 0;
  resultadoEl.hidden = true;
  segundos = esContrarreloj() ? nivel.segundos : 0;

  movimientosEl.textContent = "0";
  etiquetaTiempoEl.textContent = esContrarreloj() ? "Quedan" : "Tiempo";
  tiempoEl.textContent = formatoTiempo(segundos);
  mensajeEl.textContent = esContrarreloj()
    ? "Toca una carta para empezar"
    : "Da la vuelta a dos cartas";
  const record = localStorage.getItem(nivel.clave);
  recordEl.textContent = record ? record : "—";
  estrellasEl.classList.remove("nuevas");
  pintarMetas();
  actualizarAmbiente();

  // Elegir símbolos, duplicarlos (parejas) y barajar
  tableroEl.style.setProperty("--ancho", nivel.ancho);
  tableroEl.style.setProperty("--alto", nivel.parejas * 2 / nivel.ancho);
  tableroEl.style.setProperty("--filas-movil", nivel.parejas / 2);
  const elegidos = barajar(SIMBOLOS.slice()).slice(0, nivel.parejas);
  const cartas = barajar(elegidos.concat(elegidos));

  tableroEl.innerHTML = "";
  cartas.forEach(function (simbolo, i) {
    const carta = document.createElement("button");
    carta.className = "carta";
    carta.dataset.simbolo = simbolo.nombre;
    carta.style.setProperty("--c", simbolo.color);
    carta.setAttribute("aria-label", "Carta boca abajo");
    carta.style.setProperty("--i", i);
    carta.style.setProperty("--torcida", ((i * 37) % 5 - 2) * 0.5 + "deg"); // nadie reparte perfecto
    carta.innerHTML =
      '<span class="carta-interior"><span class="cara atras"></span>' +
      '<span class="cara delante" style="background-image:var(--cara-' + simbolo.id + ')"></span></span>';
    carta.addEventListener("click", function () {
      girar(carta);
    });
    tableroEl.appendChild(carta);
  });
}

/* ---------- Jugar ---------- */

function girar(carta) {
  if (terminado || reloj.pausado || carta === primera || carta.classList.contains("encontrada")) return;

  // Si aún se ven dos cartas falladas, se tapan ya: no hace falta esperar
  if (fallada) {
    const eraFallada = fallada.includes(carta);
    taparFallo();
    if (eraFallada) return;
  }

  // El reloj empieza con la primera carta
  if (!reloj.andando) {
    reloj.empezar();
    if (esContrarreloj()) mensajeEl.textContent = "¡Encuentra las parejas!";
  }

  carta.classList.add("girada");
  carta.setAttribute("aria-label", "Carta " + carta.dataset.simbolo);
  Efectos.sonido("carta");

  if (!primera) {
    primera = carta;
    return;
  }

  // Segunda carta: cuenta un movimiento y compara
  movimientos++;
  movimientosEl.textContent = movimientos;

  if (primera.dataset.simbolo === carta.dataset.simbolo) {
    acierto(primera, carta);
  } else {
    fallo(primera, carta);
  }
}

function acierto(a, b) {
  [a, b].forEach(function (c) {
    c.classList.add("encontrada");
    c.disabled = true;
    const caja = c.getBoundingClientRect();
    Efectos.chispas(caja.left + caja.width / 2, caja.top + caja.height / 2, getComputedStyle(c).getPropertyValue("--c"));
  });
  primera = null;
  parejasEncontradas++;
  combo++;
  mejorCombo = Math.max(mejorCombo, combo);
  Efectos.vibrar(20);

  if (parejasEncontradas === nivel.parejas) {
    victoria();
    return;
  }

  Efectos.sonido("pareja");

  if (esContrarreloj()) {
    // Cada pareja +1 s; los combos dan más (x2 = +2 s, x3 = +3 s…)
    const extra = combo >= 2 ? combo : 1;
    segundos += extra;
    tiempoEl.textContent = formatoTiempo(segundos);
    actualizarAmbiente();
    if (combo >= 2) mostrarCombo("¡Combo x" + combo + "!  +" + extra + "s");
  } else if (combo >= 2) {
    mostrarCombo("¡Combo x" + combo + "!");
  }
}

function fallo(a, b) {
  combo = 0;
  primera = null;
  const estas = fallada = [a, b];
  a.classList.add("fallo");
  b.classList.add("fallo");
  Efectos.sonido("fallo");
  setTimeout(function () { if (fallada === estas) taparFallo(); }, VER_FALLO);
}

function taparFallo() {
  fallada.forEach(function (c) {
    c.classList.remove("girada", "fallo");
    c.setAttribute("aria-label", "Carta boca abajo");
  });
  fallada = null;
}

function mostrarCombo(texto) {
  comboEl.textContent = texto;
  comboEl.classList.remove("visible");
  void comboEl.offsetWidth; // reinicia la animación
  comboEl.classList.add("visible");
  Efectos.sonido("combo", combo);
}

/* ---------- Reloj y tensión ---------- */

function pasaUnSegundo() {
  if (!esContrarreloj()) {
    segundos++;
    tiempoEl.textContent = formatoTiempo(segundos);
    return;
  }

  segundos--;
  tiempoEl.textContent = formatoTiempo(Math.max(0, segundos));
  actualizarAmbiente();

  if (segundos === 10) mensajeEl.textContent = "¡Date prisa! ⏱️";
  if (segundos <= 10 && segundos > 0) {
    Efectos.sonido("tic");
    if (segundos <= 5) Efectos.vibrar(30);
  }
  if (segundos <= 0) tiempoAgotado();
}

// La luz y la tensión dependen del tiempo que queda
function actualizarAmbiente() {
  if (!esContrarreloj()) {
    // Fácil: azul tranquilo, sin presión
    Efectos.ambiente("var(--azul)", 0.05);
    Efectos.alarma(false);
    cajaTiempoEl.classList.remove("urgente");
    return;
  }
  const parte = Math.max(0, Math.min(1, segundos / nivel.segundos)); // 1 = lleno, 0 = vacío
  let color = "var(--cian)";
  if (parte < 0.5) color = "var(--ambar)";
  if (segundos <= 15) color = "var(--rojo)";

  const urgente = !terminado && segundos <= 10;
  Efectos.ambiente(color, terminado ? 0.1 : 0.1 + (1 - parte) * 0.6);
  Efectos.alarma(urgente);
  cajaTiempoEl.classList.toggle("urgente", urgente);
}

/* ---------- Final de partida ---------- */

function terminar() {
  terminado = true;
  reloj.parar();
  fallada = null;
  actualizarAmbiente();
}

// Resultado encima de las cartas, después de que se vea el final
function mostrarResultado(titulo, datos, nota, espera) {
  const id = partidaId;
  setTimeout(function () {
    if (id !== partidaId) return;
    resultadoEl.innerHTML = "<h2></h2>";
    resultadoEl.firstChild.textContent = titulo;
    Vida.final(resultadoEl, { datos: datos, nota: nota, alPulsar: function () { Efectos.sonido("clic"); nuevaPartida(); } });
    resultadoEl.classList.remove("vida-final");
    resultadoEl.hidden = false;
    resultadoEl.querySelector(".vida-otra").focus({ preventScroll: true });
    Vida.aLaVista(resultadoEl);
  }, Vida.reducido ? 300 : espera);
}

function victoria() {
  terminar();
  const record = Number(localStorage.getItem(nivel.clave));
  const antes = estrellasDe(record);
  const esRecord = !record || movimientos < record;
  tableroEl.querySelectorAll(".carta").forEach(function (c) { c.classList.add("fiesta"); });
  if (esRecord) {
    localStorage.setItem(nivel.clave, movimientos);
    recordEl.textContent = movimientos;
    mensajeEl.textContent = "¡Nuevo récord! " + movimientos + " movimientos 🏆";
    Efectos.sonido("record");
    Efectos.confeti(160);
  } else {
    mensajeEl.textContent = "¡Lo lograste en " + movimientos + " movimientos! 🎉";
    Efectos.sonido("ganar");
    Efectos.confeti();
  }
  pintarMetas();
  const n = estrellasDe(movimientos);
  if (estrellasDe(Number(localStorage.getItem(nivel.clave))) > antes) estrellasEl.classList.add("nuevas");
  mostrarResultado(esRecord ? "¡Nuevo récord! 🏆" : "¡Todas las parejas!", [
    ["Movimientos", movimientos], ["Récord", esRecord ? movimientos : record], ["Mejor combo", "x" + mejorCombo],
  ], n < 3 ? (movimientos - nivel.metas[n - 1] === 1 ? "Te ha sobrado 1 movimiento para otra estrella" : "Te han sobrado " + (movimientos - nivel.metas[n - 1]) + " movimientos para otra estrella")
    : nivelEl.value === "experto" ? "¡Tres estrellas! Memoria de elefante 🐘" : "¡Tres estrellas! Prueba un nivel más", 1200);
}

function tiempoAgotado() {
  terminar();
  mensajeEl.textContent = "¡Se acabó el tiempo! ⏱️";
  Efectos.sonido("perder");
  Efectos.sacudir();
  Efectos.vibrar([100, 60, 200]);
  // Enseñar las cartas que faltaban
  tableroEl.querySelectorAll(".carta:not(.encontrada)").forEach(function (c) {
    c.classList.add("girada", "perdida");
    c.disabled = true;
  });
  const faltan = nivel.parejas - parejasEncontradas;
  mostrarResultado("¡Se acabó el tiempo! ⏱️", [
    ["Parejas", parejasEncontradas + "/" + nivel.parejas], ["Movimientos", movimientos], ["Mejor combo", "x" + mejorCombo],
  ], faltan === 1 ? "¡Qué rabia! Solo te faltaba 1 pareja" : faltan <= 3 ? "¡Casi! Solo te faltaban " + faltan + " parejas" : "Truco: los combos te dan más segundos", 1500);
}

// Flechas para moverse por las cartas; Intro o espacio las gira
document.addEventListener("keydown", function (e) {
  const paso = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: "arriba", ArrowDown: "abajo" }[e.key];
  if (!paso || document.activeElement === nivelEl || !resultadoEl.hidden) return;
  e.preventDefault();
  const todas = [...tableroEl.children];
  const columnas = getComputedStyle(tableroEl).gridTemplateColumns.split(" ").length;
  const i = todas.indexOf(document.activeElement);
  const salto = paso === "arriba" ? -columnas : paso === "abajo" ? columnas : paso;
  let j = i < 0 ? 0 : i + salto;
  while (todas[j] && todas[j].disabled) j += salto; // se salta las que ya están
  if (todas[j]) todas[j].focus();
});

botonReiniciar.addEventListener("click", function () { Efectos.sonido("clic"); nuevaPartida(); });
nivelEl.addEventListener("change", nuevaPartida);

nuevaPartida();
