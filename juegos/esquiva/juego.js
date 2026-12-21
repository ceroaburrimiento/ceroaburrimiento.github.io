/* =========================================================
   ESQUIVA
   - Manejas una nave en la parte de abajo y esquivas meteoros.
   - 10 puntos por segundo, +50 por estrella, +25 por pasar rozando.
   - Una sola vida: un toque y se acaba.
   - Con el tiempo caen más, más rápido y de tipos nuevos:
       rápidos (desde 15 s), en zigzag (desde 30 s), grandes (desde 45 s).
   - La pantalla se "calienta" con el tiempo (azul → rojo).
   ========================================================= */

const ANCHO = 360;
const ALTO = 540;
const NAVE_Y = 480;
const NAVE_RADIO = 13;       // tamaño de choque de la nave
const MARGEN_ROZAR = 16;     // distancia extra que cuenta como "¡Por los pelos!"
const SEGUNDOS_MAX_CALOR = 75;
const CLAVE_RECORD = "esquiva-record";

// Elementos de la página
const lienzo = document.getElementById("lienzo");
const ctx = Lienzo.preparar(lienzo, ANCHO, ALTO);
const puntosEl = document.getElementById("puntos");
const tiempoEl = document.getElementById("tiempo");
const recordEl = document.getElementById("record");
const cartelEl = document.getElementById("cartel");
const cartelTextoEl = document.getElementById("cartel-texto");

// Estado
let estado = "inicio"; // "inicio", "jugando", "pausa", "fin"
let nave, objetivoX, meteoros, estrellas, textos, fondo;
let segundos, puntos, bonus, proximoMeteoro, proximaEstrella, camaraLenta;
let teclas = { izquierda: false, derecha: false };
let record = Number(localStorage.getItem(CLAVE_RECORD)) || 0;
recordEl.textContent = record;

// Estrellitas del fondo (decorado que baja despacio)
fondo = [];
for (let i = 0; i < 70; i++) {
  fondo.push({ x: Math.random() * ANCHO, y: Math.random() * ALTO, v: 0.3 + Math.random() * 1.2, r: Math.random() * 1.4 + 0.3 });
}

function prepararPartida() {
  nave = { x: ANCHO / 2, inclinacion: 0 };
  objetivoX = ANCHO / 2;
  meteoros = [];
  estrellas = [];
  textos = [];
  segundos = 0;
  puntos = 0;
  bonus = 0;
  proximoMeteoro = 0.6;
  proximaEstrella = 3;
  camaraLenta = 0;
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
  puntosEl.textContent = Math.floor(puntos);
  tiempoEl.textContent = Math.floor(segundos);
}

/* ---------- Dificultad según el tiempo ---------- */

function crearMeteoro() {
  const t = segundos;
  let tipo = "normal";
  const azar = Math.random();
  if (t > 45 && azar < 0.12) tipo = "grande";
  else if (t > 30 && azar < 0.3) tipo = "zigzag";
  else if (t > 15 && azar < 0.45) tipo = "rapido";

  const base = 2.4 + t * 0.045; // velocidad: sube con el tiempo
  const m = { tipo: tipo, y: -40, fase: Math.random() * 6, contado: false, giro: Math.random() * 6 };
  if (tipo === "normal") { m.r = 11 + Math.random() * 10; m.v = base + Math.random(); m.color = [255, 138, 61]; }
  if (tipo === "rapido") { m.r = 7 + Math.random() * 3; m.v = base * 1.8; m.color = [51, 240, 255]; }
  if (tipo === "zigzag") { m.r = 12; m.v = base * 0.9; m.color = [45, 252, 155]; m.amplitud = 40 + Math.random() * 30; }
  if (tipo === "grande") { m.r = 30 + Math.random() * 8; m.v = base * 0.7; m.color = [255, 59, 78]; }
  m.x0 = m.r + Math.random() * (ANCHO - m.r * 2);
  m.x = m.x0;
  meteoros.push(m);
}

function tiempoEntreMeteoros() {
  // Al principio cada ~0.8 s; con el tiempo, hasta 4-5 por segundo
  return Math.max(0.2, 0.8 - segundos * 0.011) * (0.6 + Math.random() * 0.8);
}

/* ---------- Actualizar (lógica) ---------- */

function actualizar(dt) {
  // Cámara lenta breve tras rozar un meteoro
  let escala = 1;
  if (camaraLenta > 0) {
    camaraLenta -= dt / 60;
    escala = 0.35;
  }
  const paso = dt * escala;
  const segundosPaso = paso / 60;

  segundos += segundosPaso;
  puntos += segundosPaso * 10;

  // Mover la nave: con teclas o hacia donde está el dedo / ratón
  if (teclas.izquierda) objetivoX -= 6.5 * dt;
  if (teclas.derecha) objetivoX += 6.5 * dt;
  objetivoX = Math.max(NAVE_RADIO, Math.min(ANCHO - NAVE_RADIO, objetivoX));
  const antes = nave.x;
  nave.x += (objetivoX - nave.x) * Math.min(1, 0.28 * dt);
  nave.inclinacion = Math.max(-0.5, Math.min(0.5, (nave.x - antes) * 0.08));

  // Crear meteoros y estrellas
  proximoMeteoro -= segundosPaso;
  if (proximoMeteoro <= 0) {
    crearMeteoro();
    proximoMeteoro = tiempoEntreMeteoros();
  }
  proximaEstrella -= segundosPaso;
  if (proximaEstrella <= 0) {
    estrellas.push({ x: 20 + Math.random() * (ANCHO - 40), y: -20, v: 2 + segundos * 0.02, giro: 0 });
    proximaEstrella = 3 + Math.random() * 3;
  }

  // Mover meteoros, comprobar choques y roces
  for (const m of meteoros) {
    m.y += m.v * paso;
    m.giro += 0.03 * paso;
    if (m.tipo === "zigzag") {
      m.fase += 0.05 * paso;
      m.x = Math.max(m.r, Math.min(ANCHO - m.r, m.x0 + Math.sin(m.fase) * m.amplitud));
    }
    const distancia = Math.hypot(m.x - nave.x, m.y - NAVE_Y);
    if (distancia < m.r + NAVE_RADIO - 3) {
      finPartida();
      return;
    }
    // ¿Ha pasado muy cerca sin tocar? → ¡Por los pelos!
    if (!m.contado && distancia < m.r + NAVE_RADIO + MARGEN_ROZAR) m.cerca = true;
    if (!m.contado && m.y > NAVE_Y + m.r) {
      m.contado = true;
      if (m.cerca) porLosPelos(m);
    }
  }
  meteoros = meteoros.filter(function (m) { return m.y < ALTO + 50; });

  // Estrellas
  for (const e of estrellas) {
    e.y += e.v * paso;
    e.giro += 0.05 * paso;
    if (Math.hypot(e.x - nave.x, e.y - NAVE_Y) < 24) {
      e.cogida = true;
      puntos += 50;
      Efectos.sonido("estrella");
      textos.push({ x: e.x, y: e.y - 10, texto: "+50", vida: 1, color: "#ffe14d" });
      chispasEn(e.x, e.y, "#ffe14d");
    }
  }
  estrellas = estrellas.filter(function (e) { return !e.cogida && e.y < ALTO + 20; });

  // Textos flotantes
  for (const t of textos) {
    t.y -= 0.6 * dt;
    t.vida -= 0.02 * dt;
  }
  textos = textos.filter(function (t) { return t.vida > 0; });

  // Ambiente: calor según el tiempo; más tensión si hay meteoros cerca
  const calor = Math.min(1, segundos / SEGUNDOS_MAX_CALOR);
  const cerca = meteoros.some(function (m) { return Math.abs(m.y - NAVE_Y) < 70 && Math.abs(m.x - nave.x) < m.r + 40; });
  Efectos.ambiente("rgb(" + Lienzo.calor(calor).join(",") + ")", 0.08 + calor * 0.55 + (cerca ? 0.12 : 0));

  pintarMarcador();
}

function porLosPelos(m) {
  puntos += 25;
  camaraLenta = 0.45;
  Efectos.sonido("rozar");
  Efectos.vibrar(20);
  textos.push({ x: nave.x, y: NAVE_Y - 34, texto: "¡Por los pelos! +25", vida: 1.2, color: "#ffb020" });
}

function chispasEn(x, y, color) {
  const caja = lienzo.getBoundingClientRect();
  Efectos.chispas(caja.left + (x * caja.width) / ANCHO, caja.top + (y * caja.height) / ALTO, color);
}

function finPartida() {
  estado = "fin";
  finEn = performance.now();
  Efectos.sonido("choque");
  Efectos.sacudir();
  Efectos.vibrar([90, 50, 160]);
  chispasEn(nave.x, NAVE_Y, "#ff3d8b");

  const final = Math.floor(puntos);
  let texto = "¡Boom! " + final + " puntos";
  if (final > record) {
    record = final;
    localStorage.setItem(CLAVE_RECORD, record);
    recordEl.textContent = record;
    texto = "¡Nuevo récord! " + final + " 🏆";
    Efectos.sonido("record");
    Efectos.confeti(150);
  }
  Efectos.ambiente(null, 0.2);
  if (typeof Ranking !== "undefined") Ranking.mostrar("esquiva", final);
  mostrarCartel(texto + "\nToca para jugar otra vez");
}

/* ---------- Dibujar ---------- */

function dibujar(ahora) {
  const calor = Math.min(1, segundos / SEGUNDOS_MAX_CALOR || 0);
  const color = Lienzo.calor(calor);

  // Fondo
  ctx.fillStyle = "#0b0b1d";
  ctx.fillRect(0, 0, ANCHO, ALTO);
  const brillo = ctx.createRadialGradient(ANCHO / 2, ALTO, 20, ANCHO / 2, ALTO, ALTO);
  brillo.addColorStop(0, Lienzo.rgba(color, 0.12 + calor * 0.15));
  brillo.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = brillo;
  ctx.fillRect(0, 0, ANCHO, ALTO);

  // Estrellitas de fondo (bajan más rápido cuanto más tiempo llevas)
  const velFondo = estado === "jugando" ? 1 + calor * 3 : 0.3;
  ctx.fillStyle = "rgba(255,255,255,0.55)";
  for (const s of fondo) {
    s.y += s.v * velFondo * (camaraLenta > 0 ? 0.35 : 1);
    if (s.y > ALTO) { s.y = 0; s.x = Math.random() * ANCHO; }
    ctx.fillRect(s.x, s.y, s.r, s.r * (1 + calor * 3)); // se alargan con la velocidad
  }

  // Estrellas (premio)
  for (const e of estrellas) dibujarEstrella(e.x, e.y, 10, e.giro);

  // Meteoros
  for (const m of meteoros) {
    ctx.save();
    ctx.translate(m.x, m.y);
    ctx.rotate(m.giro);
    ctx.shadowColor = Lienzo.rgba(m.color, 1);
    ctx.shadowBlur = 14;
    ctx.strokeStyle = Lienzo.rgba(m.color, 1);
    ctx.fillStyle = Lienzo.rgba(m.color, 0.18);
    ctx.lineWidth = 2.5;
    // Roca irregular: un polígono con picos
    ctx.beginPath();
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2;
      const r = m.r * (0.82 + ((i * 37) % 7) / 30);
      ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
    // Estela del meteoro
    ctx.strokeStyle = Lienzo.rgba(m.color, 0.25);
    ctx.lineWidth = m.r * 0.8;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(m.x, m.y - m.r);
    ctx.lineTo(m.x, m.y - m.r - m.v * 6);
    ctx.stroke();
  }

  dibujarNave(ahora);

  // Textos flotantes
  ctx.textAlign = "center";
  ctx.font = "900 16px 'Exo 2', sans-serif";
  for (const t of textos) {
    ctx.globalAlpha = Math.min(1, t.vida);
    ctx.fillStyle = t.color;
    ctx.shadowColor = t.color;
    ctx.shadowBlur = 10;
    ctx.fillText(t.texto, t.x, t.y);
  }
  ctx.globalAlpha = 1;
  ctx.shadowBlur = 0;

  // Tinte de cámara lenta
  if (camaraLenta > 0) {
    ctx.fillStyle = "rgba(255,176,32,0.07)";
    ctx.fillRect(0, 0, ANCHO, ALTO);
  }
}

function dibujarNave(ahora) {
  ctx.save();
  ctx.translate(nave.x, NAVE_Y);
  ctx.rotate(nave.inclinacion);
  // Llama del motor
  if (estado === "jugando") {
    const llama = 10 + Math.sin(ahora / 40) * 4;
    ctx.fillStyle = "rgba(51,240,255,0.8)";
    ctx.shadowColor = "#33f0ff";
    ctx.shadowBlur = 16;
    ctx.beginPath();
    ctx.moveTo(-5, 12);
    ctx.lineTo(0, 12 + llama);
    ctx.lineTo(5, 12);
    ctx.fill();
  }
  // Cuerpo
  ctx.shadowColor = "#a35cff";
  ctx.shadowBlur = 18;
  ctx.strokeStyle = "#e3ccff";
  ctx.fillStyle = "rgba(163,92,255,0.35)";
  ctx.lineWidth = 3;
  ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.moveTo(0, -18);
  ctx.lineTo(15, 14);
  ctx.lineTo(0, 7);
  ctx.lineTo(-15, 14);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function dibujarEstrella(x, y, r, giro) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(giro);
  ctx.shadowColor = "#ffe14d";
  ctx.shadowBlur = 14;
  ctx.fillStyle = "#ffe14d";
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
    const rr = i % 2 === 0 ? r : r * 0.45;
    ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/* ---------- Bucle principal ---------- */

prepararPartida();
Efectos.ambiente("rgb(61,169,255)", 0.08);

Lienzo.bucle(function (dt, ahora) {
  if (estado === "jugando") actualizar(dt);
  dibujar(ahora);
});

/* ---------- Controles ---------- */

// Dedo o ratón: la nave va hacia donde apuntas
function apuntar(e) {
  const p = Lienzo.aLogico(lienzo, ANCHO, ALTO, e.clientX, e.clientY);
  objetivoX = p.x;
}

lienzo.addEventListener("pointermove", function (e) {
  if (estado === "jugando") apuntar(e);
});
lienzo.addEventListener("pointerdown", function (e) {
  apuntar(e);
  if (estado !== "jugando") empezar();
});

cartelEl.addEventListener("pointerdown", function (e) {
  e.preventDefault();
  if (estado !== "jugando") {
    apuntar(e);
    empezar();
  }
});

// Teclado
const TECLAS = { ArrowLeft: "izquierda", a: "izquierda", A: "izquierda", ArrowRight: "derecha", d: "derecha", D: "derecha" };
document.addEventListener("keydown", function (e) {
  if (TECLAS[e.key]) {
    e.preventDefault();
    teclas[TECLAS[e.key]] = true;
    if (estado !== "jugando" && estado !== "fin") empezar();
  } else if (e.key === " " || e.key === "Enter") {
    e.preventDefault();
    if (estado === "jugando") pausar();
    else empezar();
  }
});
document.addEventListener("keyup", function (e) {
  if (TECLAS[e.key]) teclas[TECLAS[e.key]] = false;
});

// Si cambias de pestaña, se pausa solo
document.addEventListener("visibilitychange", function () {
  if (document.hidden) pausar();
});
