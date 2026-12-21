/* =========================================================
   MEMORIA (parejas)
   - Pulsa dos cartas. Si son iguales, se quedan boca arriba.
   - Si no, se vuelven a girar.
   - Fácil: sin reloj, para jugar tranquilo.
   - Normal y Difícil: contrarreloj. Cada pareja da +1 segundo
     y los combos (parejas seguidas sin fallar) dan más.
   - El récord (menos movimientos) se guarda por nivel.
   ========================================================= */

// Configuración de cada nivel
const NIVELES = {
  facil: { parejas: 6, segundos: null, clave: "memoria-record-6" },
  normal: { parejas: 8, segundos: 70, clave: "memoria-record-8" },
  dificil: { parejas: 10, segundos: 90, clave: "memoria-record-10" },
};

// Símbolos dibujados en SVG (líneas de neón), cada uno con su color
const SIMBOLOS = [
  { nombre: "estrella", color: "#ff8a3d", svg: '<path d="M32 7l7.6 15.4 17 2.5-12.3 12 2.9 16.9L32 45.8l-15.2 8 2.9-16.9-12.3-12 17-2.5z"/>' },
  { nombre: "corazón", color: "#ff3d8b", svg: '<path d="M32 54S8 40 8 23a12 12 0 0 1 24-4 12 12 0 0 1 24 4c0 17-24 31-24 31z"/>' },
  { nombre: "rayo", color: "#ffe14d", svg: '<path d="M37 6L14 36h16l-4 22 24-32H34z"/>' },
  { nombre: "diamante", color: "#33f0ff", svg: '<path d="M18 10h28l12 14-26 32L6 24z"/><path d="M6 24h52M24 10l8 14 8-14M32 24v32" opacity=".6"/>' },
  { nombre: "luna", color: "#a35cff", svg: '<path d="M42 8a25 25 0 1 0 14 36A20 20 0 0 1 42 8z"/><circle cx="50" cy="16" r="1.5"/>' },
  { nombre: "corona", color: "#ffb020", svg: '<path d="M8 46l4-28 12 12 8-18 8 18 12-12 4 28z"/><path d="M10 54h44"/>' },
  { nombre: "planeta", color: "#2dfc9b", svg: '<circle cx="32" cy="32" r="13"/><ellipse cx="32" cy="32" rx="28" ry="8" transform="rotate(-20 32 32)"/>' },
  { nombre: "nota", color: "#ff6bd5", svg: '<path d="M25 46V14l25-6v30"/><circle cx="18" cy="46" r="7"/><circle cx="43" cy="38" r="7"/>' },
  { nombre: "fuego", color: "#ff3b4e", svg: '<path d="M32 6c4 12 16 18 16 32a16 16 0 0 1-32 0c0-8 5-12 8-18 2 6 4 8 6 8 0-8-2-14 2-22z"/>' },
  { nombre: "trébol", color: "#7dff5c", svg: '<circle cx="32" cy="19" r="10"/><circle cx="20" cy="36" r="10"/><circle cx="44" cy="36" r="10"/><path d="M32 40v16"/>' },
];

// Dibujo del reverso de las cartas (el anillo del logo)
const REVERSO = '<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="22"/><path d="M27 22l15 10-15 10z" fill="currentColor" stroke="none"/></svg>';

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

// Estado del juego
let nivel;                // configuración del nivel actual
let primera = null;       // primera carta girada del turno
let bloqueado = false;    // true mientras se giran dos cartas falladas
let terminado = false;
let movimientos = 0;
let parejasEncontradas = 0;
let combo = 0;            // parejas seguidas sin fallar
let segundos = 0;         // tiempo jugado (Fácil) o tiempo que queda (contrarreloj)
let reloj = null;         // el temporizador del tiempo
let partidaId = 0;        // cambia en cada partida nueva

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

function esContrarreloj() {
  return nivel.segundos !== null;
}

/* ---------- Nueva partida ---------- */

function nuevaPartida() {
  partidaId++;
  clearInterval(reloj);
  reloj = null;
  nivel = NIVELES[nivelEl.value];
  primera = null;
  bloqueado = false;
  terminado = false;
  movimientos = 0;
  parejasEncontradas = 0;
  combo = 0;
  segundos = esContrarreloj() ? nivel.segundos : 0;

  movimientosEl.textContent = "0";
  etiquetaTiempoEl.textContent = esContrarreloj() ? "Quedan" : "Tiempo";
  tiempoEl.textContent = formatoTiempo(segundos);
  mensajeEl.textContent = esContrarreloj()
    ? "El reloj empieza con la primera carta"
    : "Da la vuelta a dos cartas";
  const record = localStorage.getItem(nivel.clave);
  recordEl.textContent = record ? record : "—";
  actualizarAmbiente();

  // Elegir símbolos, duplicarlos (parejas) y barajar
  const elegidos = barajar(SIMBOLOS.slice()).slice(0, nivel.parejas);
  const cartas = barajar(elegidos.concat(elegidos));

  tableroEl.innerHTML = "";
  cartas.forEach(function (simbolo) {
    const carta = document.createElement("button");
    carta.className = "carta";
    carta.dataset.simbolo = simbolo.nombre;
    carta.style.setProperty("--c", simbolo.color);
    carta.setAttribute("aria-label", "Carta boca abajo");
    carta.innerHTML =
      '<div class="carta-interior">' +
      '<div class="cara atras">' + REVERSO + "</div>" +
      '<div class="cara delante"><svg viewBox="0 0 64 64" aria-hidden="true">' + simbolo.svg + "</svg></div>" +
      "</div>";
    carta.addEventListener("click", function () {
      girar(carta);
    });
    tableroEl.appendChild(carta);
  });
}

/* ---------- Jugar ---------- */

function girar(carta) {
  if (terminado || bloqueado || carta === primera || carta.classList.contains("encontrada")) return;

  // El reloj empieza con la primera carta
  if (!reloj) {
    reloj = setInterval(pasaUnSegundo, 1000);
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
  bloqueado = true;
  a.classList.add("fallo");
  b.classList.add("fallo");
  Efectos.sonido("fallo");
  const id = partidaId;
  setTimeout(function () {
    // Ya empezaste otra partida, o se acabó el tiempo mientras tanto
    if (id !== partidaId || terminado) return;
    [a, b].forEach(function (c) {
      c.classList.remove("girada", "fallo");
      c.setAttribute("aria-label", "Carta boca abajo");
    });
    primera = null;
    bloqueado = false;
  }, 800);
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
  if (document.hidden) return; // si no miras, el reloj se para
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
  clearInterval(reloj);
  actualizarAmbiente();
}

function victoria() {
  terminar();
  const record = Number(localStorage.getItem(nivel.clave));
  if (!record || movimientos < record) {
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
}

botonReiniciar.addEventListener("click", nuevaPartida);
nivelEl.addEventListener("change", nuevaPartida);

nuevaPartida();
