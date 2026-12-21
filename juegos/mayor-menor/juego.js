/* =========================================================
   MAYOR O MENOR
   - Ves una carta. ¿La siguiente será mayor o menor?
   - Cada acierto suma 1 a la racha. Un fallo y se acaba.
   - Si sale igual, te salvas pero no sumas.
   - Se juega con una baraja de 52 cartas: puedes ir contando
     las que han salido. Cuando se acaba, se baraja de nuevo.
   - Cuanto más larga es la racha, más tensión (y más suspense).
   ========================================================= */

const NOMBRES = { 11: "J", 12: "Q", 13: "K", 14: "A" };
const PALOS = {
  corazones: { roja: true, svg: '<path d="M12 21s-8-5.2-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 5.8-8 11-8 11z"/>' },
  diamantes: { roja: true, svg: '<path d="M12 2l8 10-8 10-8-10z"/>' },
  picas: { roja: false, svg: '<path d="M12 2s-8 6.5-8 11.5a4 4 0 0 0 7 2.6L10 21h4l-1-4.9a4 4 0 0 0 7-2.6C20 8.5 12 2 12 2z"/>' },
  treboles: { roja: false, svg: '<path d="M12 3a3.6 3.6 0 0 1 3.4 4.8A3.6 3.6 0 1 1 13 14.2L14 21h-4l1-6.8A3.6 3.6 0 1 1 8.6 7.8 3.6 3.6 0 0 1 12 3z"/>' },
};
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
const botonOtra = document.getElementById("otra");
const historialEl = document.getElementById("historial");

// Estado
let mazo, actual, racha, ocupado, historial;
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

function htmlCarta(c) {
  const palo = PALOS[c.palo];
  const svg = '<svg viewBox="0 0 24 24" aria-hidden="true">' + palo.svg + "</svg>";
  return (
    '<span class="esquina arriba">' + nombreCarta(c) + svg + "</span>" +
    '<svg class="palo-grande" viewBox="0 0 24 24" aria-hidden="true">' + palo.svg + "</svg>" +
    '<span class="esquina abajo">' + nombreCarta(c) + svg + "</span>"
  );
}

function pintarCarta(el, c) {
  el.innerHTML = htmlCarta(c);
  el.classList.toggle("roja", PALOS[c.palo].roja);
  el.setAttribute("aria-label", nombreCarta(c) + " de " + c.palo);
}

/* ---------- Partida ---------- */

function nuevaPartida() {
  barajar();
  historial = [];
  racha = 0;
  ocupado = false;
  actual = robar();
  pintarCarta(actualEl, actual);
  actualEl.classList.remove("acierto");
  taparSiguiente();
  mensajeEl.textContent = "¿La siguiente será mayor o menor?";
  botonOtra.hidden = true;
  botonMayor.disabled = false;
  botonMenor.disabled = false;
  pintarMarcador();
  pintarHistorial();
  actualizarAmbiente();
}

function taparSiguiente() {
  // Se tapa sin animación para que no se vea la carta nueva
  siguienteEl.classList.add("sin-animacion");
  siguienteEl.classList.remove("girada", "acierto", "fallo", "suspense");
  void siguienteEl.offsetWidth;
  siguienteEl.classList.remove("sin-animacion");
}

function pintarMarcador() {
  rachaEl.textContent = racha;
  mazoEl.textContent = mazo.length;
}

function pintarHistorial() {
  historialEl.innerHTML = "";
  historial.slice(-12).forEach(function (c) {
    const li = document.createElement("li");
    li.textContent = nombreCarta(c);
    if (PALOS[c.palo].roja) li.className = "roja";
    historialEl.appendChild(li);
  });
}

function elegir(apuesta) {
  if (ocupado || !botonOtra.hidden) return;
  ocupado = true;
  botonMayor.disabled = true;
  botonMenor.disabled = true;
  Efectos.sonido("carta");

  const nueva = robar();
  pintarCarta(siguienteFrenteEl, nueva);
  siguienteFrenteEl.className = "cara frente carta" + (PALOS[nueva.palo].roja ? " roja" : "");
  pintarMarcador();

  // Con racha larga: suspense con latido antes de girar
  const suspense = racha >= RACHA_SUSPENSE;
  if (suspense) {
    siguienteEl.classList.add("suspense");
    Efectos.sonido("latido");
    Efectos.vibrar(30);
  }
  setTimeout(function () {
    siguienteEl.classList.remove("suspense");
    siguienteEl.classList.add("girada");
    setTimeout(function () { resolver(apuesta, nueva); }, 470);
  }, suspense ? 700 : 80);
}

function resolver(apuesta, nueva) {
  historial.push(actual);
  pintarHistorial();

  if (nueva.valor === actual.valor) {
    mensajeEl.textContent = "¡Igual! Te salvas 😅";
    Efectos.sonido("empate");
    siguiente(nueva, 900);
    return;
  }

  const acierto = (apuesta === "mayor") === (nueva.valor > actual.valor);
  if (acierto) {
    racha++;
    if (racha > record) localStorage.setItem(CLAVE_RECORD, racha); // por si cierras la web con la racha en marcha
    siguienteEl.classList.add("acierto");
    pintarMarcador();
    if (racha % 5 === 0) {
      mensajeEl.textContent = "🔥 ¡Racha de " + racha + "!";
      Efectos.sonido("combo", racha / 5);
      Efectos.confeti(40 + racha * 4);
    } else {
      mensajeEl.textContent = ["¡Bien!", "¡Acertaste!", "¡Sigue así!", "¡Eso es!"][racha % 4];
      Efectos.sonido("pareja");
    }
    siguiente(nueva, 650);
  } else {
    perder(nueva);
  }
}

// La carta que ha salido pasa a ser la actual y se tapa una nueva
function siguiente(nueva, espera) {
  actualizarAmbiente();
  setTimeout(function () {
    actual = nueva;
    pintarCarta(actualEl, actual);
    actualEl.classList.remove("entra");
    void actualEl.offsetWidth;
    actualEl.classList.add("entra");
    taparSiguiente();
    ocupado = false;
    botonMayor.disabled = false;
    botonMenor.disabled = false;
    if (racha >= RACHA_SUSPENSE) mensajeEl.textContent = "Racha de " + racha + "… no la pierdas";
  }, espera);
}

function perder(nueva) {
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
  botonOtra.hidden = false;
  botonOtra.focus();
  ocupado = false;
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
botonOtra.addEventListener("click", function () {
  Efectos.sonido("clic");
  nuevaPartida();
});

document.addEventListener("keydown", function (e) {
  if (e.key === "ArrowUp") { e.preventDefault(); elegir("mayor"); }
  else if (e.key === "ArrowDown") { e.preventDefault(); elegir("menor"); }
  else if ((e.key === "Enter" || e.key === " ") && !botonOtra.hidden && document.activeElement !== botonOtra) {
    e.preventDefault();
    nuevaPartida();
  }
});

nuevaPartida();
