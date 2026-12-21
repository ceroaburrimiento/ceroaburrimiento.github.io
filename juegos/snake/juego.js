/* =========================================================
   SNAKE
   - La serpiente avanza sola; tú eliges la dirección.
   - Cada manzana da 1 punto, la hace crecer y la acelera un poco.
   - Pierdes si chocas con la pared o contigo misma.
   - Cuanto más grande, más se "calienta" la pantalla:
     azul → morado → naranja → rojo.
   - Si vas a chocar en el siguiente paso, la casilla brilla en rojo.
   Controles: flechas o WASD, deslizar el dedo, o la cruceta.
   Espacio o el botón de pausa para pausar.
   ========================================================= */

const CASILLAS = 20;              // el tablero es de 20 x 20
const VELOCIDAD_INICIAL = 150;    // milisegundos entre pasos (menos = más rápido)
const VELOCIDAD_MAXIMA = 60;
const PUNTOS_MAX_TENSION = 35;    // con estos puntos la tensión llega al máximo
const CLAVE_RECORD = "snake-record";

const DIRECCIONES = {
  arriba: { x: 0, y: -1 },
  abajo: { x: 0, y: 1 },
  izquierda: { x: -1, y: 0 },
  derecha: { x: 1, y: 0 },
};

// Colores del "calor" de la pantalla, de tranquilo a tenso
const COLORES_CALOR = [
  [61, 169, 255],  // azul
  [163, 92, 255],  // morado
  [255, 138, 61],  // naranja
  [255, 59, 78],   // rojo
];

const ICONO_PAUSA = '<svg viewBox="0 0 24 24"><path d="M9 6v12M15 6v12"/></svg>';
const ICONO_SEGUIR = '<svg viewBox="0 0 24 24"><path d="M8 5l11 7-11 7z"/></svg>';

// Elementos de la página
const lienzo = document.getElementById("lienzo");
const ctx = lienzo.getContext("2d");
const puntosEl = document.getElementById("puntos");
const velocidadEl = document.getElementById("velocidad");
const recordEl = document.getElementById("record");
const avisoEl = document.getElementById("aviso");
const avisoTextoEl = document.getElementById("aviso-texto");
const botonPausa = document.getElementById("pausa");

const TAM = lienzo.width / CASILLAS; // tamaño de cada casilla en píxeles

// Estado del juego
let serpiente, direccion, colaDirecciones, manzana, puntos, velocidad;
let estela = [];       // trozos de cola que se desvanecen (estela de luz)
let peligro = null;    // casilla donde vas a chocar, o null
let estado = "inicio"; // "inicio", "jugando", "pausa" o "fin"
let temporizador = null;
let record = Number(localStorage.getItem(CLAVE_RECORD)) || 0;
recordEl.textContent = record;

function prepararPartida() {
  // La serpiente empieza con 3 trozos en el centro, mirando a la derecha
  serpiente = [
    { x: 9, y: 10 },
    { x: 8, y: 10 },
    { x: 7, y: 10 },
  ];
  direccion = DIRECCIONES.derecha;
  colaDirecciones = []; // giros pendientes (para que no se pierdan pulsaciones rápidas)
  puntos = 0;
  velocidad = VELOCIDAD_INICIAL;
  estela = [];
  peligro = null;
  puntosEl.textContent = "0";
  ponerManzana();
  actualizarMarcador();
  actualizarAmbiente();
}

function ponerManzana() {
  // Busca una casilla al azar que no esté ocupada por la serpiente
  do {
    manzana = {
      x: Math.floor(Math.random() * CASILLAS),
      y: Math.floor(Math.random() * CASILLAS),
    };
  } while (serpiente.some(function (t) { return t.x === manzana.x && t.y === manzana.y; }));
}

/* ---------- Bucle del juego ---------- */

let finEn = -9999;
function empezar() {
  if (estado === "fin" && performance.now() - finEn < 800) return; // si tocabas rápido al perder, que se vea el resultado
  if (estado === "fin" || estado === "inicio") prepararPartida();
  estado = "jugando";
  avisoEl.classList.add("oculto");
  botonPausa.innerHTML = ICONO_PAUSA;
  programarPaso();
}

function programarPaso() {
  clearTimeout(temporizador);
  temporizador = setTimeout(paso, velocidad);
}

function chocaria(casilla) {
  const fuera = casilla.x < 0 || casilla.y < 0 || casilla.x >= CASILLAS || casilla.y >= CASILLAS;
  // La cola se mueve en el mismo paso, así que el último trozo no cuenta
  const contraSiMisma = serpiente.slice(0, -1).some(function (t) {
    return t.x === casilla.x && t.y === casilla.y;
  });
  return fuera || contraSiMisma;
}

function paso() {
  if (estado !== "jugando") return;

  // Aplicar el siguiente giro pendiente, si lo hay
  if (colaDirecciones.length) direccion = colaDirecciones.shift();

  const cabeza = serpiente[0];
  const nueva = { x: cabeza.x + direccion.x, y: cabeza.y + direccion.y };

  if (chocaria(nueva)) {
    peligro = nueva;
    finPartida();
    return;
  }

  serpiente.unshift(nueva);

  if (nueva.x === manzana.x && nueva.y === manzana.y) {
    comer();
    if (estado !== "jugando") return; // ha llenado el tablero
  } else {
    // Avanza: quitamos el último trozo y lo dejamos como estela
    const cola = serpiente.pop();
    estela.push({ x: cola.x, y: cola.y, vida: 1 });
  }

  estela.forEach(function (e) { e.vida -= 0.25; });
  estela = estela.filter(function (e) { return e.vida > 0; });

  comprobarPeligro();
  actualizarAmbiente();
  programarPaso();
}

function comer() {
  puntos++;
  puntosEl.textContent = puntos;
  velocidad = Math.max(VELOCIDAD_MAXIMA, velocidad - 4);
  actualizarMarcador();
  Efectos.sonido("comer", puntos);
  Efectos.vibrar(15);

  // Chispas en la posición de la manzana (pasando de casillas a la pantalla)
  const caja = lienzo.getBoundingClientRect();
  const escala = caja.width / lienzo.width;
  Efectos.chispas(
    caja.left + (manzana.x + 0.5) * TAM * escala,
    caja.top + (manzana.y + 0.5) * TAM * escala,
    "#ff3b4e"
  );

  if (serpiente.length === CASILLAS * CASILLAS) {
    finPartida(true);
    return;
  }
  ponerManzana();
}

// ¿Vas a chocar en el siguiente paso? Entonces se ilumina esa casilla
function comprobarPeligro() {
  const d = colaDirecciones.length ? colaDirecciones[0] : direccion;
  const cabeza = serpiente[0];
  const siguiente = { x: cabeza.x + d.x, y: cabeza.y + d.y };
  const antes = peligro;
  peligro = chocaria(siguiente) ? siguiente : null;
  if (peligro && !antes) Efectos.sonido("peligro");
}

function finPartida(haGanado) {
  estado = "fin";
  finEn = performance.now();
  clearTimeout(temporizador);
  let texto = haGanado ? "¡Has llenado el tablero! 🏆" : "¡Fin! " + puntos + " puntos";

  if (puntos > record) {
    record = puntos;
    localStorage.setItem(CLAVE_RECORD, record);
    recordEl.textContent = record;
    texto = "¡Nuevo récord! " + puntos + " 🏆";
    Efectos.sonido("record");
    Efectos.confeti(150);
  } else {
    Efectos.sonido("perder");
    Efectos.sacudir();
    Efectos.vibrar([90, 50, 160]);
  }
  if (typeof Ranking !== "undefined") Ranking.mostrar("snake", puntos);
  actualizarAmbiente();
  mostrarAviso(texto + "\nPulsa para jugar otra vez");
}

function mostrarAviso(texto) {
  avisoTextoEl.textContent = texto;
  avisoEl.classList.remove("oculto");
}

function alternarPausa() {
  if (estado === "jugando") {
    estado = "pausa";
    clearTimeout(temporizador);
    botonPausa.innerHTML = ICONO_SEGUIR;
    mostrarAviso("Pausa");
  } else {
    empezar();
  }
}

/* ---------- Ambiente: el "calor" según el tamaño ---------- */

function nivelTension() {
  return Math.min(1, puntos / PUNTOS_MAX_TENSION);
}

// Mezcla los colores de calor según la tensión (0 → azul, 1 → rojo)
function colorCalor(t) {
  const tramo = t * (COLORES_CALOR.length - 1);
  const i = Math.min(COLORES_CALOR.length - 2, Math.floor(tramo));
  const f = tramo - i;
  const a = COLORES_CALOR[i];
  const b = COLORES_CALOR[i + 1];
  return [0, 1, 2].map(function (k) { return Math.round(a[k] + (b[k] - a[k]) * f); });
}

function actualizarAmbiente() {
  const t = nivelTension();
  const c = colorCalor(t);
  let tension = 0.05 + t * 0.55;
  if (estado === "jugando" && peligro) tension += 0.2;
  if (estado !== "jugando") tension = Math.min(tension, 0.25);
  Efectos.ambiente("rgb(" + c.join(",") + ")", tension);
}

function actualizarMarcador() {
  velocidadEl.textContent = (VELOCIDAD_INICIAL / velocidad).toFixed(1) + "x";
}

/* ---------- Dibujar (60 veces por segundo, para las animaciones) ---------- */

function dibujar(tiempo) {
  const t = nivelTension();
  const c = colorCalor(t);
  const rgb = c.join(",");

  // Fondo
  ctx.fillStyle = "#0b0b1d";
  ctx.fillRect(0, 0, lienzo.width, lienzo.height);

  // Cuadrícula: más visible y con más pulso cuanto más tensión
  const pulso = Math.sin(tiempo / (700 - t * 450)) * 0.5 + 0.5;
  // (damero suave, como un jardín de noche)
  ctx.fillStyle = "rgba(" + rgb + "," + (0.1 + t * 0.1 + pulso * t * 0.08) + ")";
  for (let y = 0; y < CASILLAS; y++) {
    for (let x = y % 2; x < CASILLAS; x += 2) ctx.fillRect(x * TAM, y * TAM, TAM, TAM);
  }

  // Estela de luz que deja la cola
  estela.forEach(function (e) {
    ctx.fillStyle = "rgba(45,252,155," + e.vida * 0.18 + ")";
    ctx.fillRect(e.x * TAM + 4, e.y * TAM + 4, TAM - 8, TAM - 8);
  });

  dibujarManzana(tiempo);
  dibujarPeligro(tiempo);
  dibujarSerpiente();
}

function centro(casilla) {
  return { x: casilla.x * TAM + TAM / 2, y: casilla.y * TAM + TAM / 2 };
}

function dibujarManzana(tiempo) {
  const m = centro(manzana);
  const radio = TAM * 0.32 * (1 + Math.sin(tiempo / 180) * 0.08);
  ctx.save();
  ctx.shadowColor = "#ff3b4e";
  ctx.shadowBlur = 18;
  ctx.fillStyle = "#ff3b4e";
  ctx.beginPath();
  ctx.arc(m.x, m.y + 1, radio, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;
  // Brillo
  ctx.fillStyle = "rgba(255,255,255,0.55)";
  ctx.beginPath();
  ctx.arc(m.x - radio * 0.35, m.y - radio * 0.3, radio * 0.25, 0, Math.PI * 2);
  ctx.fill();
  // Hoja
  ctx.strokeStyle = "#2dfc9b";
  ctx.lineWidth = 2.5;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(m.x, m.y - radio + 1);
  ctx.quadraticCurveTo(m.x + 2, m.y - radio - 6, m.x + 7, m.y - radio - 6);
  ctx.stroke();
  ctx.restore();
}

function dibujarPeligro(tiempo) {
  if (!peligro || estado === "inicio") return;
  const intensidad = estado === "fin" ? 1 : 0.55 + Math.sin(tiempo / 70) * 0.45;
  ctx.save();
  ctx.shadowColor = "#ff3b4e";
  ctx.shadowBlur = 20;
  ctx.strokeStyle = "rgba(255,59,78," + intensidad + ")";
  ctx.fillStyle = "rgba(255,59,78," + intensidad * 0.3 + ")";
  ctx.lineWidth = 4;

  const dentro = peligro.x >= 0 && peligro.y >= 0 && peligro.x < CASILLAS && peligro.y < CASILLAS;
  if (dentro) {
    ctx.fillRect(peligro.x * TAM + 2, peligro.y * TAM + 2, TAM - 4, TAM - 4);
    ctx.strokeRect(peligro.x * TAM + 2, peligro.y * TAM + 2, TAM - 4, TAM - 4);
  } else {
    // La pared: se ilumina el trozo de borde contra el que vas
    const cab = serpiente[0];
    ctx.beginPath();
    if (peligro.x < 0) { ctx.moveTo(2, cab.y * TAM - TAM); ctx.lineTo(2, cab.y * TAM + 2 * TAM); }
    if (peligro.x >= CASILLAS) { ctx.moveTo(lienzo.width - 2, cab.y * TAM - TAM); ctx.lineTo(lienzo.width - 2, cab.y * TAM + 2 * TAM); }
    if (peligro.y < 0) { ctx.moveTo(cab.x * TAM - TAM, 2); ctx.lineTo(cab.x * TAM + 2 * TAM, 2); }
    if (peligro.y >= CASILLAS) { ctx.moveTo(cab.x * TAM - TAM, lienzo.height - 2); ctx.lineTo(cab.x * TAM + 2 * TAM, lienzo.height - 2); }
    ctx.lineWidth = 6;
    ctx.stroke();
  }
  ctx.restore();
}

function dibujarSerpiente() {
  ctx.save();
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.shadowColor = "#2dfc9b";
  ctx.shadowBlur = 10;

  // El cuerpo es un "tubo": una línea gruesa de centro a centro,
  // que se oscurece hacia la cola
  const n = serpiente.length;
  for (let i = n - 1; i > 0; i--) {
    const a = centro(serpiente[i]);
    const b = centro(serpiente[i - 1]);
    const luz = 1 - (i / n) * 0.55;
    ctx.strokeStyle = "rgb(" + Math.round(45 * luz) + "," + Math.round(252 * luz) + "," + Math.round(155 * luz) + ")";
    ctx.lineWidth = TAM * (0.62 - (i / n) * 0.18);
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.stroke();
  }

  // Manchas claras en el lomo
  ctx.shadowBlur = 0;
  ctx.fillStyle = "rgba(225,255,240,0.4)";
  for (let i = 2; i < n; i += 2) {
    const m = centro(serpiente[i]);
    ctx.beginPath();
    ctx.arc(m.x, m.y, TAM * (0.13 - (i / n) * 0.05), 0, Math.PI * 2);
    ctx.fill();
  }

  // Cabeza (con la lengua fuera de vez en cuando)
  const cab = centro(serpiente[0]);
  const lengua = Math.max(0, Math.sin(performance.now() / 260));
  if (lengua > 0.35 && estado !== "fin") {
    const px = cab.x + direccion.x * TAM * (0.4 + lengua * 0.35);
    const py = cab.y + direccion.y * TAM * (0.4 + lengua * 0.35);
    ctx.strokeStyle = "#ff5c8a";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(cab.x, cab.y);
    ctx.lineTo(px, py);
    [-1, 1].forEach(function (l) {
      ctx.moveTo(px, py);
      ctx.lineTo(px + direccion.x * 4 + direccion.y * l * 4, py + direccion.y * 4 + direccion.x * l * 4);
    });
    ctx.stroke();
  }
  ctx.fillStyle = "#b6ffe0";
  ctx.shadowBlur = 16;
  ctx.beginPath();
  ctx.arc(cab.x, cab.y, TAM * 0.46, 0, Math.PI * 2);
  ctx.fill();

  // Ojos, mirando hacia donde va
  ctx.shadowBlur = 0;
  ctx.fillStyle = "#0b0b1d";
  [-1, 1].forEach(function (lado) {
    const ox = direccion.y !== 0 ? lado * TAM * 0.17 : direccion.x * TAM * 0.14;
    const oy = direccion.x !== 0 ? lado * TAM * 0.17 : direccion.y * TAM * 0.14;
    ctx.beginPath();
    ctx.arc(cab.x + ox, cab.y + oy, TAM * 0.085, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.restore();
}

function bucleDibujo(tiempo) {
  dibujar(tiempo);
  requestAnimationFrame(bucleDibujo);
}

/* ---------- Controles ---------- */

function cambiarDireccion(nombre) {
  const nueva = DIRECCIONES[nombre];
  if (!nueva) return;
  if (estado !== "jugando") empezar();

  // Compara con el último giro pendiente (o la dirección actual)
  const ultima = colaDirecciones.length ? colaDirecciones[colaDirecciones.length - 1] : direccion;
  const esLaMisma = nueva === ultima;
  const esLaContraria = nueva.x === -ultima.x && nueva.y === -ultima.y;
  if (!esLaMisma && !esLaContraria && colaDirecciones.length < 3) {
    colaDirecciones.push(nueva);
    comprobarPeligro();
  }
}

// Teclado
const TECLAS = {
  ArrowUp: "arriba", w: "arriba", W: "arriba",
  ArrowDown: "abajo", s: "abajo", S: "abajo",
  ArrowLeft: "izquierda", a: "izquierda", A: "izquierda",
  ArrowRight: "derecha", d: "derecha", D: "derecha",
};

document.addEventListener("keydown", function (e) {
  if (TECLAS[e.key]) {
    e.preventDefault(); // que las flechas no muevan la página
    cambiarDireccion(TECLAS[e.key]);
  } else if (e.key === " " || e.key === "Enter") {
    e.preventDefault();
    alternarPausa();
  }
});

// Deslizar el dedo sobre el tablero
let inicioToque = null;
const zona = document.querySelector(".zona-juego");

zona.addEventListener("touchstart", function (e) {
  const t = e.touches[0];
  inicioToque = { x: t.clientX, y: t.clientY };
}, { passive: true });

zona.addEventListener("touchend", function (e) {
  if (!inicioToque) return;
  const t = e.changedTouches[0];
  const dx = t.clientX - inicioToque.x;
  const dy = t.clientY - inicioToque.y;
  inicioToque = null;

  if (Math.max(Math.abs(dx), Math.abs(dy)) < 20) {
    // Ha sido un toque, no un deslizamiento: empezar o seguir
    if (estado !== "jugando") empezar();
    return;
  }
  if (Math.abs(dx) > Math.abs(dy)) {
    cambiarDireccion(dx > 0 ? "derecha" : "izquierda");
  } else {
    cambiarDireccion(dy > 0 ? "abajo" : "arriba");
  }
  e.preventDefault(); // que no cuente también como clic
});

// Clic en el cartel (ordenador)
avisoEl.addEventListener("click", function () {
  if (estado !== "jugando") empezar();
});

// Cruceta
document.querySelectorAll(".flecha[data-dir]").forEach(function (boton) {
  boton.addEventListener("click", function () {
    cambiarDireccion(boton.dataset.dir);
  });
});
botonPausa.addEventListener("click", alternarPausa);

// Si cambias de pestaña, se pausa solo
document.addEventListener("visibilitychange", function () {
  if (document.hidden && estado === "jugando") alternarPausa();
});

prepararPartida();
requestAnimationFrame(bucleDibujo);
