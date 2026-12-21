/* =========================================================
   CARRILES
   - Tu coche va solo por una carretera de 3 carriles.
   - Cambias de carril para no chocar con el tráfico.
   - Una sola vida. La velocidad sube sin parar.
   - Si esquivas un coche en el último momento: "¡Rozando!" +50 m.
   - Si tienes un coche muy cerca delante, salta la alarma.
   - Siempre queda al menos un carril libre en cada fila de coches.
   ========================================================= */

const ANCHO = 360;
const ALTO = 600;
const CARRILES = [80, 180, 280];     // centro de cada carril
const BORDE_IZQ = 30;
const BORDE_DER = 330;
const COCHE_ANCHO = 46;
const COCHE_ALTO = 80;
const COCHE_Y = 490;                 // posición de tu coche
const VEL_INICIAL = 6;
const VEL_MAXIMA = 17;
const CLAVE_RECORD = "carriles-record";

const COLORES_TRAFICO = [
  [255, 138, 61], [45, 252, 155], [255, 225, 77], [163, 92, 255], [51, 240, 255],
];

// Elementos de la página
const lienzo = document.getElementById("lienzo");
const ctx = Lienzo.preparar(lienzo, ANCHO, ALTO);
const distanciaEl = document.getElementById("distancia");
const velocidadEl = document.getElementById("velocidad");
const recordEl = document.getElementById("record");
const cartelEl = document.getElementById("cartel");
const cartelTextoEl = document.getElementById("cartel-texto");

// Estado
let estado = "inicio"; // "inicio", "jugando", "pausa", "fin"
let carril, cocheX, velocidad, metros, desplazamiento, trafico, hastaProximaFila, textos;
let alarmaSonando = false;
let record = Number(localStorage.getItem(CLAVE_RECORD)) || 0;
recordEl.textContent = record.toFixed(2);

function prepararPartida() {
  carril = 1;
  cocheX = CARRILES[1];
  velocidad = VEL_INICIAL;
  metros = 0;
  desplazamiento = 0;
  trafico = [];
  textos = [];
  hastaProximaFila = 200;
  alarmaSonando = false;
  pintarMarcador();
}

let finEn = -9999;
function empezar() {
  if (estado === "fin" && performance.now() - finEn < 800) return; // si tocabas rápido al perder, que se vea el resultado
  if (estado === "inicio" || estado === "fin") prepararPartida();
  estado = "jugando";
  cartelEl.classList.add("oculto");
}

function pausar() {
  if (estado !== "jugando") return;
  estado = "pausa";
  mostrarCartel("Pausa\nToca para seguir");
}

function mostrarCartel(texto) {
  cartelTextoEl.textContent = texto;
  cartelEl.classList.remove("oculto");
}

function pintarMarcador() {
  distanciaEl.textContent = (metros / 1000).toFixed(2);
  velocidadEl.textContent = Math.round(velocidad * 21.6);
}

/* ---------- Tráfico ---------- */

// Crea una fila de 1 o 2 coches, dejando siempre al menos un carril libre
function crearFila() {
  const nivel = (velocidad - VEL_INICIAL) / (VEL_MAXIMA - VEL_INICIAL);
  const cuantos = Math.random() < 0.3 + nivel * 0.45 ? 2 : 1;
  const libres = [0, 1, 2].sort(function () { return Math.random() - 0.5; });
  for (let i = 0; i < cuantos; i++) {
    trafico.push({
      carril: libres[i],
      y: -COCHE_ALTO,
      color: COLORES_TRAFICO[Math.floor(Math.random() * COLORES_TRAFICO.length)],
      avisado: false,
    });
  }
  // Distancia hasta la siguiente fila: más espacio cuanto más rápido vas,
  // para que siempre dé tiempo a cambiar dos carriles
  hastaProximaFila = 190 + velocidad * 13 + Math.random() * 90;
}

/* ---------- Actualizar ---------- */

function actualizar(dt) {
  velocidad = Math.min(VEL_MAXIMA, velocidad + 0.0035 * dt);
  const avance = velocidad * dt;
  metros += avance * 0.1;
  desplazamiento = (desplazamiento + avance) % 60;

  // El tráfico va más lento que tú, así que "baja" por la pantalla
  const relativa = avance * 0.62;
  hastaProximaFila -= relativa;
  if (hastaProximaFila <= 0) crearFila();

  // Mover tu coche hacia su carril
  cocheX += (CARRILES[carril] - cocheX) * Math.min(1, 0.32 * dt);

  let peligroDelante = false;
  for (const c of trafico) {
    c.y += relativa;
    // ¿Choque? (cajas un poco más pequeñas que el dibujo, para ser justos)
    const x = CARRILES[c.carril];
    if (Math.abs(x - cocheX) < COCHE_ANCHO - 8 && Math.abs(c.y - COCHE_Y) < COCHE_ALTO - 10) {
      finPartida();
      return;
    }
    // ¿Coche muy cerca delante en tu carril?
    if (c.carril === carril && c.y < COCHE_Y && COCHE_Y - c.y < COCHE_ALTO + 150) peligroDelante = true;
  }
  trafico = trafico.filter(function (c) { return c.y < ALTO + COCHE_ALTO; });

  if (peligroDelante && !alarmaSonando) Efectos.sonido("peligro");
  alarmaSonando = peligroDelante;

  for (const t of textos) {
    t.y -= 0.7 * dt;
    t.vida -= 0.02 * dt;
  }
  textos = textos.filter(function (t) { return t.vida > 0; });

  const calor = (velocidad - VEL_INICIAL) / (VEL_MAXIMA - VEL_INICIAL);
  Efectos.ambiente("rgb(" + Lienzo.calor(calor).join(",") + ")", 0.08 + calor * 0.5 + (peligroDelante ? 0.2 : 0));
  pintarMarcador();
}

function cambiarCarril(direccion) {
  if (estado !== "jugando") {
    if (estado !== "fin") empezar();
    return;
  }
  const nuevo = Math.max(0, Math.min(2, carril + direccion));
  if (nuevo === carril) return;

  // ¿Esquivas en el último momento un coche del carril que dejas? → ¡Rozando!
  const anterior = carril;
  const rozado = trafico.some(function (c) {
    return c.carril === anterior && c.y < COCHE_Y && COCHE_Y - c.y < COCHE_ALTO + 45;
  });
  carril = nuevo;
  Efectos.sonido("carril");
  if (rozado) {
    metros += 50;
    Efectos.sonido("rozar");
    Efectos.vibrar(20);
    textos.push({ x: CARRILES[nuevo], y: COCHE_Y - 50, texto: "¡Rozando! +50 m", vida: 1.2 });
  }
}

function finPartida() {
  estado = "fin";
  finEn = performance.now();
  pintarMarcador();
  Efectos.sonido("choque");
  Efectos.sacudir();
  Efectos.vibrar([100, 50, 180]);
  const caja = lienzo.getBoundingClientRect();
  Efectos.chispas(caja.left + (cocheX / ANCHO) * caja.width, caja.top + (COCHE_Y / ALTO) * caja.height, "#ff3b4e");

  const km = Math.round(metros) / 1000;
  let texto = "¡Choque! " + km.toFixed(2) + " km";
  if (km > record) {
    record = km;
    localStorage.setItem(CLAVE_RECORD, record);
    recordEl.textContent = record.toFixed(2);
    texto = "¡Nuevo récord! " + km.toFixed(2) + " km 🏆";
    Efectos.sonido("record");
    Efectos.confeti(150);
  }
  Efectos.ambiente(null, 0.2);
  if (typeof Ranking !== "undefined") Ranking.mostrar("carriles", Math.floor(km * 100));
  mostrarCartel(texto + "\nToca para jugar otra vez");
}

/* ---------- Dibujar ---------- */

function dibujar() {
  const calor = (velocidad - VEL_INICIAL) / (VEL_MAXIMA - VEL_INICIAL);
  const color = Lienzo.calor(calor);

  // Fondo (arcén) y asfalto
  ctx.fillStyle = "#08081a";
  ctx.fillRect(0, 0, ANCHO, ALTO);
  ctx.fillStyle = "#111129";
  ctx.fillRect(BORDE_IZQ, 0, BORDE_DER - BORDE_IZQ, ALTO);

  // Líneas de velocidad a los lados
  if (estado === "jugando" && calor > 0.2) {
    ctx.strokeStyle = Lienzo.rgba(color, 0.25 * calor);
    ctx.lineWidth = 2;
    for (let i = 0; i < 6; i++) {
      const y = ((desplazamiento * 3 + i * 110) % (ALTO + 60)) - 60;
      ctx.beginPath();
      ctx.moveTo(i % 2 ? 8 : ANCHO - 8, y);
      ctx.lineTo(i % 2 ? 8 : ANCHO - 8, y + 40 + calor * 40);
      ctx.stroke();
    }
  }

  // Bordes de neón de la carretera
  ctx.save();
  ctx.shadowColor = Lienzo.rgba(color, 1);
  ctx.shadowBlur = 14;
  ctx.strokeStyle = Lienzo.rgba(color, 0.9);
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(BORDE_IZQ, 0);
  ctx.lineTo(BORDE_IZQ, ALTO);
  ctx.moveTo(BORDE_DER, 0);
  ctx.lineTo(BORDE_DER, ALTO);
  ctx.stroke();
  ctx.restore();

  // Líneas discontinuas entre carriles (se mueven con la velocidad)
  ctx.strokeStyle = "rgba(255,255,255,0.35)";
  ctx.lineWidth = 3;
  ctx.setLineDash([30, 30]);
  ctx.lineDashOffset = -desplazamiento;
  [130, 230].forEach(function (x) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, ALTO);
    ctx.stroke();
  });
  ctx.setLineDash([]);

  // Tráfico
  for (const c of trafico) {
    const cerca = c.carril === carril && c.y < COCHE_Y && COCHE_Y - c.y < COCHE_ALTO + 150 && estado === "jugando";
    dibujarCoche(CARRILES[c.carril], c.y, c.color, false, cerca);
  }

  dibujarCoche(cocheX, COCHE_Y, [255, 61, 139], true, false);

  // Textos flotantes
  ctx.textAlign = "center";
  ctx.font = "900 17px 'Exo 2', sans-serif";
  for (const t of textos) {
    ctx.globalAlpha = Math.min(1, t.vida);
    ctx.fillStyle = "#ffb020";
    ctx.shadowColor = "#ffb020";
    ctx.shadowBlur = 10;
    ctx.fillText(t.texto, t.x, t.y);
  }
  ctx.globalAlpha = 1;
  ctx.shadowBlur = 0;
}

function dibujarCoche(x, y, color, esTuyo, peligro) {
  const izq = x - COCHE_ANCHO / 2;
  const arriba = y - COCHE_ALTO / 2;
  ctx.save();

  // Tu coche: haces de luz de los faros hacia delante
  if (esTuyo) {
    const luz = ctx.createLinearGradient(0, arriba, 0, arriba - 130);
    luz.addColorStop(0, "rgba(255,255,220,0.22)");
    luz.addColorStop(1, "rgba(255,255,220,0)");
    ctx.fillStyle = luz;
    ctx.beginPath();
    ctx.moveTo(izq + 6, arriba);
    ctx.lineTo(izq - 14, arriba - 130);
    ctx.lineTo(izq + COCHE_ANCHO + 14, arriba - 130);
    ctx.lineTo(izq + COCHE_ANCHO - 6, arriba);
    ctx.fill();
  }

  // Carrocería
  ctx.shadowColor = peligro ? "#ff3b4e" : Lienzo.rgba(color, 1);
  ctx.shadowBlur = peligro ? 24 : 14;
  ctx.strokeStyle = peligro ? "#ff3b4e" : Lienzo.rgba(color, 1);
  ctx.fillStyle = Lienzo.rgba(color, 0.2);
  ctx.lineWidth = 3;
  redondeado(izq, arriba, COCHE_ANCHO, COCHE_ALTO, 11);
  ctx.fill();
  ctx.stroke();

  // Cristales
  ctx.shadowBlur = 0;
  ctx.fillStyle = Lienzo.rgba(color, 0.45);
  redondeado(izq + 8, arriba + (esTuyo ? 16 : 46), COCHE_ANCHO - 16, 16, 4);
  ctx.fill();
  ctx.fillStyle = Lienzo.rgba(color, 0.25);
  redondeado(izq + 8, arriba + (esTuyo ? 50 : 14), COCHE_ANCHO - 16, 12, 4);
  ctx.fill();

  // Luces: tu coche lleva faros delante; el tráfico, pilotos rojos detrás
  ctx.shadowBlur = 10;
  if (esTuyo) {
    ctx.fillStyle = "#fffbe0";
    ctx.shadowColor = "#fffbe0";
    ctx.fillRect(izq + 5, arriba + 2, 9, 4);
    ctx.fillRect(izq + COCHE_ANCHO - 14, arriba + 2, 9, 4);
  } else {
    ctx.fillStyle = "#ff3b4e";
    ctx.shadowColor = "#ff3b4e";
    ctx.fillRect(izq + 5, arriba + COCHE_ALTO - 6, 10, 4);
    ctx.fillRect(izq + COCHE_ANCHO - 15, arriba + COCHE_ALTO - 6, 10, 4);
  }
  ctx.restore();
}

function redondeado(x, y, ancho, alto, radio) {
  ctx.beginPath();
  ctx.moveTo(x + radio, y);
  ctx.arcTo(x + ancho, y, x + ancho, y + alto, radio);
  ctx.arcTo(x + ancho, y + alto, x, y + alto, radio);
  ctx.arcTo(x, y + alto, x, y, radio);
  ctx.arcTo(x, y, x + ancho, y, radio);
  ctx.closePath();
}

/* ---------- Bucle principal ---------- */

prepararPartida();
Efectos.ambiente("rgb(61,169,255)", 0.08);

Lienzo.bucle(function (dt) {
  if (estado === "jugando") actualizar(dt);
  dibujar();
});

/* ---------- Controles ---------- */

// Deslizar o tocar a un lado del coche
let inicioToque = null;

lienzo.addEventListener("pointerdown", function (e) {
  inicioToque = { x: e.clientX, y: e.clientY };
});

lienzo.addEventListener("pointerup", function (e) {
  if (!inicioToque) return;
  const dx = e.clientX - inicioToque.x;
  inicioToque = null;
  if (Math.abs(dx) > 25) {
    cambiarCarril(dx > 0 ? 1 : -1); // deslizar
  } else {
    // Toque: hacia el lado donde tocas, respecto a tu coche
    const p = Lienzo.aLogico(lienzo, ANCHO, ALTO, e.clientX, e.clientY);
    cambiarCarril(p.x > cocheX ? 1 : -1);
  }
});

cartelEl.addEventListener("pointerdown", function (e) {
  e.preventDefault();
  if (estado !== "jugando") empezar();
});

document.addEventListener("keydown", function (e) {
  if (e.repeat) return;
  if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") {
    e.preventDefault();
    cambiarCarril(-1);
  } else if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") {
    e.preventDefault();
    cambiarCarril(1);
  } else if (e.key === " " || e.key === "Enter") {
    e.preventDefault();
    if (estado === "jugando") pausar();
    else empezar();
  }
});

document.addEventListener("visibilitychange", function () {
  if (document.hidden) pausar();
});
