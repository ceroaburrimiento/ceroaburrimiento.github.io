/* =========================================================
   MINIGOLF
   - 9 hoyos (par 28) con paredes, agua, arena, rampas,
     molinos que giran y bloques que se mueven.
   - Apuntas arrastrando hacia atrás (como un tirachinas) y sueltas.
   - De 1 a 4 jugadores pasando el móvil: cada uno juega el hoyo
     entero y después le toca al siguiente.
   - Agua: +1 golpe y vuelves a donde tiraste.
   - Máximo 8 golpes por hoyo.
   - Récord (1 jugador): menos golpes en los 9 hoyos.
   ========================================================= */

const ANCHO = 360;
const ALTO = 560;
const BORDE = 16;
const RADIO = 6;
const RADIO_HOYO = 10;
const ROCE = 0.984;          // la bola frena un poco en cada fotograma
const ROCE_ARENA = 0.93;
const REBOTE = 0.78;
const ESTIRON_MAX = 120;     // lo que hay que estirar para el tiro más fuerte
const VEL_MAX = 13;
const MAX_GOLPES = 8;
const CLAVE_RECORD = "minigolf-record";
const CLAVE_HOYOS_EN_UNO = "minigolf-hoyos-en-uno";
const CLAVE_PARTIDAS = "minigolf-partidas";
const COLORES = ["#33f0ff", "#ff3d8b", "#2dfc9b", "#ffb020"];

// Cada hoyo: inicio, hoyo, par y obstáculos.
// muros/agua/arena: [x, y, ancho, alto] · rampas: [x, y, ancho, alto, empujeX, empujeY]
// molinos: { x, y, largo, vel } · moviles: { x, y, w, h, desde, hasta, vel }
const HOYOS = [
  { par: 2, inicio: [180, 480], hoyo: [180, 110], muros: [[70, 280, 50, 14], [240, 280, 50, 14]] },
  { par: 3, inicio: [90, 480], hoyo: [90, 110], muros: [[BORDE, 290, 240, 16]] },
  { par: 3, inicio: [300, 490], hoyo: [60, 80], muros: [[BORDE, 200, 240, 16], [104, 360, 240, 16]] },
  { par: 3, inicio: [180, 490], hoyo: [180, 95], muros: [[BORDE, 280, 114, 30], [230, 280, 114, 30]], molinos: [{ x: 180, y: 295, largo: 62, vel: 0.025 }] },
  { par: 3, inicio: [80, 490], hoyo: [80, 100], agua: [[BORDE, 220, 236, 120]], muros: [[252, 220, 10, 40], [252, 300, 10, 40]] },
  { par: 3, inicio: [180, 495], hoyo: [270, 110], arena: [[210, 60, 120, 40], [210, 140, 120, 30]], rampas: [[BORDE, 240, 328, 90, 0.09, 0]], muros: [[BORDE, 180, 150, 14]] },
  { par: 3, inicio: [180, 495], hoyo: [180, 90], muros: [[BORDE, 270, 120, 20], [224, 270, 120, 20]], moviles: [{ x: 136, y: 220, w: 88, h: 16, desde: 70, hasta: 202, vel: 1.3 }] },
  { par: 4, inicio: [50, 500], hoyo: [310, 70], muros: [[90, 380, 254, 14], [BORDE, 270, 254, 14], [90, 160, 254, 14]], arena: [[250, 410, 94, 40]], rampas: [[BORDE, 290, 70, 80, 0, 0.06]] },
  { par: 4, inicio: [180, 505], hoyo: [180, 70], agua: [[BORDE, 330, 110, 70], [234, 330, 110, 70]], molinos: [{ x: 180, y: 200, largo: 70, vel: -0.03 }], muros: [[BORDE, 190, 100, 20], [244, 190, 100, 20]], rampas: [[126, 400, 108, 70, 0, -0.05]] },
];

const lienzo = document.getElementById("lienzo");
const ctx = Lienzo.preparar(lienzo, ANCHO, ALTO);
const hoyoEl = document.getElementById("hoyo");
const golpesEl = document.getElementById("golpes");
const parEl = document.getElementById("par");
const recordEl = document.getElementById("record");
const mensajeEl = document.getElementById("mensaje");
const cartelEl = document.getElementById("cartel");
const cartelTextoEl = document.getElementById("cartel-texto");
const tarjetaEl = document.getElementById("tarjeta");
const tablaEl = document.getElementById("tabla");

let estado = "inicio";   // "inicio", "apuntar", "rodando", "dentro", "fin"
let jugadores = 1;
let actual = 0;          // jugador al que le toca
let numHoyo = 0;
let golpes = 0;
let tarjeta = [];        // tarjeta[jugador][hoyo] = golpes
let bola, ultimoTiro, apunte, angulos, posMoviles, ondas, tiempo;
let rastro = [];         // por dónde acaba de pasar la bola
let rotulo = null;       // «¡Birdie!» en grande sobre el campo
let haTirado = false;    // hasta el primer tiro se enseña cómo se apunta
let record = Number(localStorage.getItem(CLAVE_RECORD)) || 0;

function hoyo() {
  return HOYOS[numHoyo];
}

/* ---------- Partida ---------- */

function empezarPartida(n) {
  jugadores = n;
  tarjeta = [];
  for (let j = 0; j < n; j++) tarjeta.push([]);
  numHoyo = 0;
  actual = 0;
  cartelEl.classList.add("oculto");
  prepararHoyo();
}

function prepararHoyo() {
  const h = hoyo();
  bola = { x: h.inicio[0], y: h.inicio[1], vx: 0, vy: 0, escala: 1 };
  ultimoTiro = { x: bola.x, y: bola.y };
  golpes = 0;
  apunte = null;
  ondas = [];
  rastro = [];
  rotulo = null;
  angulos = (h.molinos || []).map(function () { return 0; });
  posMoviles = (h.moviles || []).map(function (m) { return { x: m.x, sentido: 1 }; });
  estado = "apuntar";
  const quien = jugadores > 1 ? Idioma.t("Jugador") + " " + (actual + 1) + ": " : "";
  decir(quien + Idioma.t(quien ? "hoyo" : "Hoyo") + " " + (numHoyo + 1) + " · par " + h.par);
  pintarMarcador();
}

function siguienteTurno() {
  if (actual < jugadores - 1) {
    actual++;
  } else {
    actual = 0;
    numHoyo++;
  }
  if (numHoyo >= HOYOS.length) {
    numHoyo = HOYOS.length - 1; // se queda dibujado el último hoyo
    return finPartida();
  }
  prepararHoyo();
}

function pintarMarcador() {
  hoyoEl.textContent = numHoyo + 1 + "/" + HOYOS.length;
  golpesEl.textContent = golpes;
  golpesEl.style.color = COLORES[actual];
  parEl.textContent = hoyo().par;
  recordEl.textContent = record || "—";
  Efectos.ambiente(COLORES[actual], Math.min(0.5, 0.05 + Math.max(0, golpes - hoyo().par) * 0.12));
}

function decir(t) {
  mensajeEl.textContent = t;
}

function totalDe(j) {
  return tarjeta[j].reduce(function (s, g) { return s + g; }, 0);
}

function nombreResultado(g, par) {
  if (g === 1) return "¡HOYO EN UNO! 🏆";
  const d = g - par;
  if (d <= -2) return "¡Eagle! 🦅";
  if (d === -1) return "¡Birdie! 🐦";
  if (d === 0) return "Par 👍";
  if (d === 1) return "Bogey";
  return "+" + d;
}

/* ---------- Tirar ---------- */

function puntoDe(e) {
  return Lienzo.aLogico(lienzo, ANCHO, ALTO, e.clientX, e.clientY);
}

lienzo.addEventListener("pointerdown", function (e) {
  if (estado !== "apuntar") return;
  const p = puntoDe(e);
  apunte = { desde: p, hasta: p };
  lienzo.setPointerCapture(e.pointerId);
});

lienzo.addEventListener("pointermove", function (e) {
  if (!apunte) return;
  apunte.hasta = puntoDe(e);
});

lienzo.addEventListener("pointerup", function () {
  if (!apunte) return;
  const f = fuerza();
  apunte = null;
  if (f.potencia < 0.06 || estado !== "apuntar") return; // muy flojito: se cancela
  ultimoTiro = { x: bola.x, y: bola.y };
  bola.vx = Math.cos(f.angulo) * f.potencia * VEL_MAX;
  bola.vy = Math.sin(f.angulo) * f.potencia * VEL_MAX;
  golpes++;
  haTirado = true;
  rastro = [];
  estado = "rodando";
  Efectos.vibrar(10 + Math.round(f.potencia * 20));
  Efectos.sonido("golpe", f.potencia);
  pintarMarcador();
});

lienzo.addEventListener("pointercancel", function () { apunte = null; });

// Tirachinas: la bola sale hacia el lado contrario de donde estiras
function fuerza() {
  const dx = apunte.desde.x - apunte.hasta.x;
  const dy = apunte.desde.y - apunte.hasta.y;
  const largo = Math.hypot(dx, dy);
  return { angulo: Math.atan2(dy, dx), potencia: Math.min(1, largo / ESTIRON_MAX) };
}

/* ---------- Física ---------- */

function dentroRect(x, y, r) {
  return x >= r[0] && x <= r[0] + r[2] && y >= r[1] && y <= r[1] + r[3];
}

// Choque de la bola con un rectángulo: la saca fuera y la hace rebotar
function chocarRect(r, vxRect) {
  const cx = Math.max(r[0], Math.min(bola.x, r[0] + r[2]));
  const cy = Math.max(r[1], Math.min(bola.y, r[1] + r[3]));
  let dx = bola.x - cx;
  let dy = bola.y - cy;
  let d = Math.hypot(dx, dy);
  if (d >= RADIO) return false;
  if (d === 0) {
    // El centro está dentro: se empuja por el lado más cercano
    const izq = bola.x - r[0], der = r[0] + r[2] - bola.x, arr = bola.y - r[1], aba = r[1] + r[3] - bola.y;
    const m = Math.min(izq, der, arr, aba);
    dx = m === izq ? -1 : m === der ? 1 : 0;
    dy = m === arr ? -1 : m === aba ? 1 : 0;
    d = 0;
    bola.x += dx * (m + RADIO);
    bola.y += dy * (m + RADIO);
  } else {
    dx /= d;
    dy /= d;
    bola.x += dx * (RADIO - d);
    bola.y += dy * (RADIO - d);
  }
  const vn = bola.vx * dx + bola.vy * dy;
  if (vn < 0) {
    bola.vx -= (1 + REBOTE) * vn * dx;
    bola.vy -= (1 + REBOTE) * vn * dy;
    if (Math.abs(vn) > 0.8) Efectos.sonido("rebote");
  }
  if (vxRect) bola.vx += vxRect * 0.8;
  return true;
}

// Choque con una aspa del molino (un segmento que gira)
function chocarSegmento(x1, y1, x2, y2, grosor) {
  const sx = x2 - x1, sy = y2 - y1;
  const t = Math.max(0, Math.min(1, ((bola.x - x1) * sx + (bola.y - y1) * sy) / (sx * sx + sy * sy)));
  const px = x1 + sx * t, py = y1 + sy * t;
  let dx = bola.x - px, dy = bola.y - py;
  const d = Math.hypot(dx, dy) || 0.001;
  if (d >= RADIO + grosor) return;
  dx /= d;
  dy /= d;
  bola.x = px + dx * (RADIO + grosor);
  bola.y = py + dy * (RADIO + grosor);
  const vn = bola.vx * dx + bola.vy * dy;
  if (vn < 0) {
    bola.vx -= (1 + REBOTE) * vn * dx;
    bola.vy -= (1 + REBOTE) * vn * dy;
  }
  // El aspa empuja la bola
  bola.vx += dx * 1.2;
  bola.vy += dy * 1.2;
  Efectos.sonido("rebote");
}

function aspas(i) {
  const m = hoyo().molinos[i];
  const lista = [];
  for (let k = 0; k < 2; k++) {
    const a = angulos[i] + k * Math.PI / 2;
    lista.push([m.x - Math.cos(a) * m.largo, m.y - Math.sin(a) * m.largo, m.x + Math.cos(a) * m.largo, m.y + Math.sin(a) * m.largo]);
  }
  return lista;
}

function rectMovil(i) {
  const m = hoyo().moviles[i];
  return [posMoviles[i].x, m.y, m.w, m.h];
}

function moverObstaculos(dt) {
  const h = hoyo();
  (h.molinos || []).forEach(function (m, i) { angulos[i] += m.vel * dt; });
  (h.moviles || []).forEach(function (m, i) {
    const p = posMoviles[i];
    p.x += m.vel * p.sentido * dt;
    if (p.x > m.hasta) { p.x = m.hasta; p.sentido = -1; }
    if (p.x < m.desde) { p.x = m.desde; p.sentido = 1; }
  });
}

function fisica(dt) {
  const h = hoyo();
  const pasos = Math.max(1, Math.ceil((Math.hypot(bola.vx, bola.vy) * dt) / 3));
  for (let s = 0; s < pasos; s++) {
    bola.x += (bola.vx * dt) / pasos;
    bola.y += (bola.vy * dt) / pasos;
    // Bordes del campo
    chocarRect([-100, -100, ANCHO + 200, 100 + BORDE]);
    chocarRect([-100, ALTO - BORDE, ANCHO + 200, 100 + BORDE]);
    chocarRect([-100, -100, 100 + BORDE, ALTO + 200]);
    chocarRect([ANCHO - BORDE, -100, 100 + BORDE, ALTO + 200]);
    (h.muros || []).forEach(function (r) { chocarRect(r); });
    (h.moviles || []).forEach(function (m, i) { chocarRect(rectMovil(i), m.vel * posMoviles[i].sentido); });
    (h.molinos || []).forEach(function (m, i) {
      aspas(i).forEach(function (a) { chocarSegmento(a[0], a[1], a[2], a[3], 4); });
    });
  }

  // Rampas: empujan; arena: frena más
  let roce = ROCE;
  (h.rampas || []).forEach(function (r) {
    if (dentroRect(bola.x, bola.y, r)) { bola.vx += r[4] * dt; bola.vy += r[5] * dt; }
  });
  (h.arena || []).forEach(function (r) { if (dentroRect(bola.x, bola.y, r)) roce = ROCE_ARENA; });
  const f = Math.pow(roce, dt);
  bola.vx *= f;
  bola.vy *= f;

  // ¿Al agua?
  if ((h.agua || []).some(function (r) { return dentroRect(bola.x, bola.y, r); })) {
    Efectos.sonido("agua");
    ondas.push({ x: bola.x, y: bola.y, t: 0 });
    golpes++;
    decir("💦 ¡Al agua! +1 golpe");
    bola = { x: ultimoTiro.x, y: ultimoTiro.y, vx: 0, vy: 0, escala: 1 };
    return paradaTrasTiro();
  }

  // ¿Al hoyo? Si va despacio entra; si va muy rápido, pasa por encima
  const dh = Math.hypot(bola.x - h.hoyo[0], bola.y - h.hoyo[1]);
  const vel = Math.hypot(bola.vx, bola.vy);
  if (dh < RADIO_HOYO - 2 && vel < 7) return meterEnHoyo();
  if (dh < RADIO_HOYO + 4 && vel < 3) {
    // El hoyo "atrae" un poco la bola cuando pasa cerca y despacio
    bola.vx += ((h.hoyo[0] - bola.x) / dh) * 0.12 * dt;
    bola.vy += ((h.hoyo[1] - bola.y) / dh) * 0.12 * dt;
  }

  // Se para cuando va muy despacio, o si lleva un rato sin moverse del sitio
  // (por ejemplo, empujada por una rampa contra una pared)
  const enRampa = (h.rampas || []).some(function (r) { return dentroRect(bola.x, bola.y, r); });
  if (!bola.ancla || Math.hypot(bola.x - bola.ancla.x, bola.y - bola.ancla.y) > 4) bola.ancla = { x: bola.x, y: bola.y, t: 0 };
  bola.ancla.t += dt;
  if (vel < (enRampa ? 0.03 : 0.07) || bola.ancla.t > 70) {
    bola.ancla = null;
    bola.vx = 0;
    bola.vy = 0;
    paradaTrasTiro();
  }
}

function paradaTrasTiro() {
  if (golpes >= MAX_GOLPES) {
    decir("Máximo de golpes: te apuntas " + MAX_GOLPES);
    return terminarHoyo(MAX_GOLPES);
  }
  estado = "apuntar";
  pintarMarcador();
}

function meterEnHoyo() {
  estado = "dentro";
  bola.metida = true;
  bola.vx = 0;
  bola.vy = 0;
  const h = hoyo();
  Efectos.sonido(golpes === 1 ? "record" : golpes <= h.par ? "ganar" : "pareja");
  if (golpes <= h.par) Efectos.confeti(golpes === 1 ? 200 : 70);
  if (golpes === 1) {
    localStorage.setItem(CLAVE_HOYOS_EN_UNO, (Number(localStorage.getItem(CLAVE_HOYOS_EN_UNO)) || 0) + 1);
  }
  for (let i = 0; i < 3; i++) ondas.push({ x: h.hoyo[0], y: h.hoyo[1], t: -i * 9, color: "255,255,255" });
  rotulo = { texto: nombreResultado(golpes, h.par), t: 0, color: golpes < h.par || golpes === 1 ? "#2dfc9b" : golpes === h.par ? "#33f0ff" : "#ffb020" };
  Efectos.vibrar(40);
  decir(nombreResultado(golpes, h.par) + " · " + golpes + (golpes === 1 ? " golpe" : " golpes"));
  terminarHoyo(golpes);
}

function terminarHoyo(g) {
  estado = "dentro";
  tarjeta[actual][numHoyo] = g;
  pintarMarcador();
  setTimeout(siguienteTurno, 1900);
}

function finPartida() {
  estado = "fin";
  localStorage.setItem(CLAVE_PARTIDAS, (Number(localStorage.getItem(CLAVE_PARTIDAS)) || 0) + 1);
  const par = HOYOS.reduce(function (s, h) { return s + h.par; }, 0);
  let texto;
  if (jugadores === 1) {
    const t = totalDe(0);
    const nuevo = !record || t < record;
    if (nuevo) {
      record = t;
      localStorage.setItem(CLAVE_RECORD, record);
    }
    if (typeof Ranking !== "undefined") Ranking.mostrar("minigolf", 200 - t);
    texto = t + " golpes (par " + par + ")" + (nuevo ? "\n¡Nuevo récord! 🏆" : "");
    Efectos.sonido(nuevo ? "record" : "ganar");
  } else {
    // Gana quien menos golpes haya dado
    const totales = tarjeta.map(function (_, j) { return totalDe(j); });
    const mejor = Math.min.apply(null, totales);
    const ganadores = totales.map(function (t, j) { return t === mejor ? j + 1 : 0; }).filter(Boolean);
    texto = ganadores.length > 1
      ? "¡Empate! " + mejor + " golpes"
      : "¡Gana el jugador " + ganadores[0] + "!\n" + mejor + " golpes";
    Efectos.sonido("ganar");
  }
  Efectos.confeti(150);
  pintarMarcador();
  cartelTextoEl.textContent = texto;
  cartelEl.classList.remove("oculto");
  pintarTarjeta();
  setTimeout(function () { if (estado === "fin") abrirTarjeta(); }, 1500);
}

/* ---------- Tarjeta de puntos ---------- */

function pintarTarjeta() {
  let html = "<thead><tr><th>" + Idioma.t("Hoyo") + "</th>";
  HOYOS.forEach(function (_, i) { html += "<th>" + (i + 1) + "</th>"; });
  html += "<th>Total</th></tr><tr class='fila-par'><td>Par</td>";
  HOYOS.forEach(function (h) { html += "<td>" + h.par + "</td>"; });
  html += "<td>" + HOYOS.reduce(function (s, h) { return s + h.par; }, 0) + "</td></tr></thead><tbody>";
  tarjeta.forEach(function (fila, j) {
    html += "<tr><td style='color:" + COLORES[j] + "'>" + (jugadores > 1 ? "J" + (j + 1) : Idioma.t("Tú")) + "</td>";
    HOYOS.forEach(function (h, i) {
      const g = fila[i];
      const clase = g === undefined ? "" : g < h.par ? "bajo" : g > h.par ? "alto" : "igual";
      html += "<td class='" + clase + "'>" + (g === undefined ? "·" : g) + "</td>";
    });
    html += "<td><b>" + totalDe(j) + "</b></td></tr>";
  });
  tablaEl.innerHTML = html + "</tbody>";
}

function abrirTarjeta() {
  pintarTarjeta();
  if (tarjetaEl.showModal) tarjetaEl.showModal();
}

document.getElementById("ver-tarjeta").addEventListener("click", abrirTarjeta);
document.getElementById("cerrar-tarjeta").addEventListener("click", function () { tarjetaEl.close(); });
document.getElementById("reiniciar").addEventListener("click", function () {
  estado = "inicio";
  cartelTextoEl.textContent = "Minigolf";
  cartelEl.classList.remove("oculto");
});
document.querySelectorAll("[data-jugadores]").forEach(function (b) {
  b.addEventListener("click", function (e) {
    e.stopPropagation();
    empezarPartida(Number(b.dataset.jugadores));
  });
});

/* ---------- Dibujo ---------- */

function dibujar() {
  const h = hoyo();
  ctx.clearRect(0, 0, ANCHO, ALTO);

  // Césped con cuadros suaves
  ctx.fillStyle = "#0b2318";
  ctx.fillRect(BORDE, BORDE, ANCHO - BORDE * 2, ALTO - BORDE * 2);
  ctx.fillStyle = "rgba(45,252,155,0.035)";
  for (let y = BORDE; y < ALTO - BORDE; y += 40) {
    if (((y - BORDE) / 40) % 2 === 0) ctx.fillRect(BORDE, y, ANCHO - BORDE * 2, 20);
  }
  // Borde del campo
  ctx.strokeStyle = "#2dfc9b";
  ctx.lineWidth = 3;
  ctx.shadowColor = "#2dfc9b";
  ctx.shadowBlur = 10;
  ctx.strokeRect(BORDE - 1.5, BORDE - 1.5, ANCHO - BORDE * 2 + 3, ALTO - BORDE * 2 + 3);
  ctx.shadowBlur = 0;

  // Rampas: flechas que se mueven en la dirección del empuje
  (h.rampas || []).forEach(function (r) {
    ctx.fillStyle = "rgba(163,92,255,0.13)";
    ctx.fillRect(r[0], r[1], r[2], r[3]);
    const ang = Math.atan2(r[5], r[4]);
    const desp = (tiempo * 0.6) % 26;
    ctx.save();
    ctx.beginPath();
    ctx.rect(r[0], r[1], r[2], r[3]);
    ctx.clip();
    ctx.strokeStyle = "rgba(163,92,255,0.55)";
    ctx.lineWidth = 2;
    for (let x = r[0] - 26; x < r[0] + r[2] + 26; x += 26) {
      for (let y = r[1] - 26; y < r[1] + r[3] + 26; y += 26) {
        const cx = x + 13 + Math.cos(ang) * desp, cy = y + 13 + Math.sin(ang) * desp;
        ctx.beginPath();
        ctx.moveTo(cx - Math.cos(ang - 0.6) * 6, cy - Math.sin(ang - 0.6) * 6);
        ctx.lineTo(cx, cy);
        ctx.lineTo(cx - Math.cos(ang + 0.6) * 6, cy - Math.sin(ang + 0.6) * 6);
        ctx.stroke();
      }
    }
    ctx.restore();
  });

  // Arena
  (h.arena || []).forEach(function (r) {
    ctx.fillStyle = "rgba(255,176,32,0.22)";
    ctx.beginPath();
    ctx.roundRect(r[0], r[1], r[2], r[3], 12);
    ctx.fill();
    ctx.fillStyle = "rgba(255,176,32,0.35)";
    for (let i = 0; i < r[2] * r[3] / 90; i++) {
      const px = r[0] + 6 + ((i * 37) % (r[2] - 12)), py = r[1] + 6 + ((i * 53) % (r[3] - 12));
      ctx.fillRect(px, py, 1.6, 1.6);
    }
  });

  // Agua con ondas
  (h.agua || []).forEach(function (r) {
    ctx.fillStyle = "#06243d";
    ctx.fillRect(r[0], r[1], r[2], r[3]);
    ctx.strokeStyle = "rgba(61,169,255,0.5)";
    ctx.lineWidth = 1.5;
    for (let y = r[1] + 12; y < r[1] + r[3]; y += 16) {
      ctx.beginPath();
      for (let x = r[0]; x <= r[0] + r[2]; x += 6) {
        const yy = y + Math.sin(x / 14 + tiempo / 20 + y) * 2.5;
        if (x === r[0]) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
      }
      ctx.stroke();
    }
    ctx.strokeStyle = "#3da9ff";
    ctx.strokeRect(r[0], r[1], r[2], r[3]);
  });

  // Hoyo y banderita
  ctx.fillStyle = "#020806";
  ctx.beginPath();
  ctx.arc(h.hoyo[0], h.hoyo[1], RADIO_HOYO, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.5)";
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.strokeStyle = "#eef0ff";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(h.hoyo[0], h.hoyo[1]);
  ctx.lineTo(h.hoyo[0], h.hoyo[1] - 34);
  ctx.stroke();
  ctx.fillStyle = "#ff3d8b";
  ctx.shadowColor = "#ff3d8b";
  ctx.shadowBlur = 10;
  ctx.beginPath();
  const ondea = Math.sin(tiempo / 10) * 3;
  ctx.moveTo(h.hoyo[0], h.hoyo[1] - 34);
  ctx.lineTo(h.hoyo[0] + 20, h.hoyo[1] - 28 + ondea);
  ctx.lineTo(h.hoyo[0], h.hoyo[1] - 21);
  ctx.fill();
  ctx.shadowBlur = 0;

  // Muros
  ctx.shadowColor = "#33f0ff";
  ctx.shadowBlur = 8;
  ctx.fillStyle = "#12304a";
  ctx.strokeStyle = "#33f0ff";
  ctx.lineWidth = 2;
  (h.muros || []).forEach(function (r) {
    ctx.fillRect(r[0], r[1], r[2], r[3]);
    ctx.strokeRect(r[0] + 1, r[1] + 1, r[2] - 2, r[3] - 2);
  });
  // Bloques que se mueven
  ctx.shadowColor = "#ffb020";
  ctx.strokeStyle = "#ffb020";
  ctx.fillStyle = "#3a2a0c";
  (h.moviles || []).forEach(function (m, i) {
    const r = rectMovil(i);
    ctx.fillRect(r[0], r[1], r[2], r[3]);
    ctx.strokeRect(r[0] + 1, r[1] + 1, r[2] - 2, r[3] - 2);
  });
  // Molinos
  ctx.shadowColor = "#ff3d8b";
  ctx.strokeStyle = "#ff3d8b";
  ctx.lineWidth = 8;
  ctx.lineCap = "round";
  (h.molinos || []).forEach(function (m, i) {
    aspas(i).forEach(function (a) {
      ctx.beginPath();
      ctx.moveTo(a[0], a[1]);
      ctx.lineTo(a[2], a[3]);
      ctx.stroke();
    });
    ctx.fillStyle = "#ff3d8b";
    ctx.beginPath();
    ctx.arc(m.x, m.y, 7, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.shadowBlur = 0;
  ctx.lineCap = "butt";

  // Salpicaduras
  ondas.forEach(function (o) {
    if (o.t < 0) return;
    ctx.strokeStyle = "rgba(" + (o.color || "61,169,255") + "," + (1 - o.t / 40) + ")";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(o.x, o.y, 4 + o.t * 0.8, 0, Math.PI * 2);
    ctx.stroke();
  });

  // Línea de puntería
  if (apunte && estado === "apuntar") {
    const f = fuerza();
    const color = Lienzo.calor(f.potencia);
    const largo = 24 + f.potencia * 140;
    const cos = Math.cos(f.angulo), sen = Math.sin(f.angulo);
    const px = bola.x + cos * largo, py = bola.y + sen * largo;
    if (f.potencia >= 0.06) {
      // Goma del tirachinas, hacia atrás
      ctx.strokeStyle = "rgba(255,255,255,0.35)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(bola.x, bola.y);
      ctx.lineTo(bola.x - cos * f.potencia * 42, bola.y - sen * f.potencia * 42);
      ctx.stroke();
      // Flecha: primero un borde oscuro para que se vea sobre cualquier fondo
      [["rgba(0,0,0,0.6)", 9], [Lienzo.rgba(color, 1), 5]].forEach(function (c) {
        ctx.strokeStyle = c[0];
        ctx.lineWidth = c[1];
        ctx.lineCap = ctx.lineJoin = "round";
        ctx.beginPath();
        ctx.moveTo(bola.x + cos * 12, bola.y + sen * 12);
        ctx.lineTo(px, py);
        ctx.moveTo(px - Math.cos(f.angulo - 0.6) * 13, py - Math.sin(f.angulo - 0.6) * 13);
        ctx.lineTo(px, py);
        ctx.lineTo(px - Math.cos(f.angulo + 0.6) * 13, py - Math.sin(f.angulo + 0.6) * 13);
        ctx.stroke();
      });
      ctx.lineCap = "butt";
      ctx.lineJoin = "miter";
    }
    // Barra de fuerza: arriba, donde no la tapa el dedo
    ctx.fillStyle = "rgba(0,0,0,0.55)";
    ctx.fillRect(ANCHO / 2 - 82, BORDE + 8, 164, 14);
    ctx.fillStyle = Lienzo.rgba(color, 1);
    ctx.fillRect(ANCHO / 2 - 80, BORDE + 10, 160 * f.potencia, 10);
  }

  // Rastro de la bola
  rastro.forEach(function (p, i) {
    ctx.globalAlpha = (i / rastro.length) * 0.35;
    ctx.fillStyle = COLORES[actual];
    ctx.beginPath();
    ctx.arc(p.x, p.y, RADIO * (0.3 + 0.6 * i / rastro.length), 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.globalAlpha = 1;

  // Bola
  if (estado !== "dentro" || bola.escala > 0.05) {
    ctx.shadowColor = COLORES[actual];
    ctx.shadowBlur = 14;
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(bola.x, bola.y, RADIO * bola.escala, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = COLORES[actual];
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  // Aviso de que puedes tirar
  if (estado === "apuntar" && !apunte) {
    const pulso = 0.4 + Math.sin(tiempo / 8) * 0.25;
    ctx.strokeStyle = "rgba(255,255,255," + pulso + ")";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(bola.x, bola.y, RADIO + 7 + Math.sin(tiempo / 8) * 2, 0, Math.PI * 2);
    ctx.stroke();
    // La primera vez, un «dedo» enseña el gesto: hacia atrás y soltar
    if (!haTirado) {
      const f = Math.min(1, ((tiempo % 110) / 110) * 1.5);
      ctx.globalAlpha = f < 1 ? 0.8 : 0.25;
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 2;
      ctx.setLineDash([4, 5]);
      ctx.beginPath();
      ctx.moveTo(bola.x, bola.y + 10);
      ctx.lineTo(bola.x, bola.y + 10 + f * 42);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = "rgba(255,255,255,0.35)";
      ctx.beginPath();
      ctx.arc(bola.x, bola.y + 10 + f * 42, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
  }

  // Resultado del hoyo, en grande
  if (rotulo) {
    const f = Math.min(1, rotulo.t / 14);
    ctx.save();
    ctx.translate(ANCHO / 2, ALTO / 2);
    ctx.scale(0.5 + f * 0.5, 0.5 + f * 0.5);
    ctx.globalAlpha = f;
    ctx.font = "900 34px 'Exo 2', sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.lineWidth = 8;
    ctx.lineJoin = "round";
    ctx.strokeStyle = "rgba(4,16,12,0.85)";
    ctx.strokeText(rotulo.texto, 0, 0);
    ctx.fillStyle = rotulo.color;
    ctx.fillText(rotulo.texto, 0, 0);
    ctx.restore();
  }
}

/* ---------- Bucle ---------- */

tiempo = 0;
prepararHoyo();
estado = "inicio";

Lienzo.bucle(function (dt) {
  tiempo += dt;
  moverObstaculos(dt);
  if (estado === "rodando") {
    rastro.push({ x: bola.x, y: bola.y });
    fisica(dt);
  }
  if (rastro.length > 16 || (estado !== "rodando" && rastro.length)) rastro.shift();
  if (rotulo) rotulo.t += dt;
  if (estado === "dentro" && bola.metida) {
    // La bola se cuela en el hoyo
    const h = hoyo();
    bola.x += (h.hoyo[0] - bola.x) * 0.2;
    bola.y += (h.hoyo[1] - bola.y) * 0.2;
    bola.escala = Math.max(0, bola.escala - 0.06 * dt);
  }
  ondas.forEach(function (o) { o.t += dt; });
  ondas = ondas.filter(function (o) { return o.t < 40; });
  dibujar();
});
