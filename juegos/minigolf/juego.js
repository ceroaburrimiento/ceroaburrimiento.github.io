/* =========================================================
   MINIGOLF
   - 2 campos de 9 hoyos: Clásico (par 28) y Cósmico (par 29).
   - Apuntas arrastrando hacia atrás (como un tirachinas) y sueltas.
     Con teclado: flechas y espacio (con el campo seleccionado).
   - De 1 a 4 jugadores pasando el móvil: cada uno juega el hoyo
     entero y después le toca al siguiente.
   - Agua: +1 golpe y vuelves a donde tiraste. Máximo 8 golpes.
   - Solo: estrellas por hoyo (3 bajo par, 2 en par, 1 por meterla),
     récord y ranking de cada campo.
   Los hoyos y la física están en fisica.js.
   ========================================================= */
const { W: ANCHO, H: ALTO, EDGE: BORDE, R: RADIO, CUP: RADIO_HOYO, STEP: PASO, VMAX: VEL_MAX, MAX_STROKES: MAX_GOLPES, CAMPOS } = Golf;
const ESTIRON_MAX = 120;     // lo que hay que estirar para el tiro más fuerte
const CLAVES_RECORD = ["minigolf-record", "minigolf-record-cosmico"];
const RANKINGS = ["minigolf", "minigolf-cosmico"];
const CLAVE_ESTRELLAS = "minigolf-estrellas";
const CLAVE_HOYOS_EN_UNO = "minigolf-hoyos-en-uno";
const CLAVE_PARTIDAS = "minigolf-partidas";
const COLORES = ["#33f0ff", "#ff3d8b", "#2dfc9b", "#ffb020"];
// Consejo corto cuando sale algo nuevo: [campo-hoyo]
const CONSEJOS = {
  "0-3": "Pasa el molino a tiempo", "0-4": "El agua cuesta 1 golpe más", "0-5": "Las flechas empujan la bola", "0-6": "Espera a que se abra el hueco",
  "1-0": "Los rebotadores lanzan la bola", "1-2": "El portal te lleva al otro lado",
};

const el = (id) => document.getElementById(id);
const lienzo = el("lienzo"), ctx = Lienzo.preparar(lienzo, ANCHO, ALTO);
const hoyoEl = el("hoyo"), golpesEl = el("golpes"), parEl = el("par"), recordEl = el("record"), mensajeEl = el("mensaje");
const cartelEl = el("cartel"), cartelTextoEl = el("cartel-texto"), camposEl = el("campos"), tarjetaEl = el("tarjeta"), tablaEl = el("tabla");

let estado = "inicio";   // "inicio", "apuntar", "rodando", "dentro", "fin"
let numCampo = 0, numHoyo = 0;
let jugadores = 1, actual = 0; // actual: jugador al que le toca
let golpes = 0;
let tarjeta = [[]];      // tarjeta[jugador][hoyo] = golpes
let bola, salida, apunte = null, teclas = null;
let ondas = [], chispas = [], rastro = [], rotulo = null, espera = null;
let tiempo = 0;          // reloj del dibujo
let tiempoHoyo = 0;      // reloj de molinos y bloques (empieza igual para todos)
let deuda = 0, ultimaPared = 0, fondo = null;
const leerNumero = (c) => Number(localStorage.getItem(c)) || 0;
const records = CLAVES_RECORD.map(leerNumero);
let haTirado = leerNumero(CLAVE_PARTIDAS) > 0; // hasta el primer tiro se enseña cómo se apunta
let estrellas = CAMPOS.map((c) => c.hoyos.map(() => 0));
try {
  const g = JSON.parse(localStorage.getItem(CLAVE_ESTRELLAS));
  if (g) estrellas = estrellas.map((fila, c) => fila.map((_, h) => Math.max(0, Math.min(3, Number((g[c] || [])[h]) || 0))));
} catch (e) {}

const campo = () => CAMPOS[numCampo];
const hoyo = () => campo().hoyos[numHoyo];
const suma = (a) => a.reduce((s, x) => s + (x || 0), 0);
const parDe = (c) => suma(CAMPOS[c].hoyos.map((h) => h.par));
const totalDe = (j) => suma(tarjeta[j]);
const decir = (t) => { mensajeEl.textContent = t; };

/* ---------- Partida ---------- */

function pintarCampos() {
  camposEl.innerHTML = "";
  CAMPOS.forEach(function (c, i) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "campo-golf";
    b.style.setProperty("--c", c.color);
    b.setAttribute("aria-pressed", i === numCampo);
    b.innerHTML = "<b></b><span></span><small></small>";
    b.children[0].textContent = Idioma.t(c.nombre);
    b.children[1].textContent = "★ " + suma(estrellas[i]) + "/" + c.hoyos.length * 3;
    b.children[2].textContent = records[i] ? Idioma.t("Récord") + " " + records[i] : "Par " + parDe(i);
    b.addEventListener("click", function (e) { e.stopPropagation(); elegirCampo(i); });
    camposEl.appendChild(b);
  });
}

function elegirCampo(i) {
  numCampo = i;
  numHoyo = 0;
  tarjeta = [[]];
  jugadores = 1;
  actual = 0;
  prepararHoyo();
  estado = "inicio";
  cartelTextoEl.textContent = "Minigolf";
  decir("Elige campo y jugadores");
  pintarCampos();
  camposEl.children[i].focus({ preventScroll: true });
  if (typeof Ranking !== "undefined" && Ranking.elegir) Ranking.elegir(RANKINGS[i], Idioma.t(CAMPOS[i].nombre));
}

function empezarPartida(n) {
  jugadores = n;
  tarjeta = [];
  for (let j = 0; j < n; j++) tarjeta.push([]);
  numHoyo = 0;
  actual = 0;
  cartelEl.classList.add("oculto");
  prepararHoyo();
  lienzo.focus({ preventScroll: true });
}

function prepararHoyo() {
  const h = hoyo();
  clearTimeout(espera);
  bola = { x: h.start[0], y: h.start[1], vx: 0, vy: 0, escala: 1 };
  salida = { x: bola.x, y: bola.y };
  golpes = 0;
  tiempoHoyo = 0;
  apunte = teclas = rotulo = null;
  ondas = [];
  chispas = [];
  rastro = [];
  estado = "apuntar";
  prepararFondo();
  const quien = jugadores > 1 ? Idioma.t("Jugador") + " " + (actual + 1) + ": " : "";
  const consejo = CONSEJOS[numCampo + "-" + numHoyo];
  if (!quien && !haTirado) decir("Arrastra atrás y suelta");
  else if (!quien && consejo) decir(consejo);
  else decir(quien + Idioma.t(quien ? "hoyo" : "Hoyo") + " " + (numHoyo + 1) + " · par " + h.par);
  pintarMarcador();
}

function siguienteTurno() {
  if (actual < jugadores - 1) {
    actual++;
  } else if (numHoyo >= campo().hoyos.length - 1) {
    return finPartida();
  } else {
    actual = 0;
    numHoyo++;
  }
  prepararHoyo();
}

function pintarMarcador() {
  hoyoEl.textContent = numHoyo + 1 + "/" + campo().hoyos.length;
  golpesEl.textContent = golpes;
  golpesEl.style.color = COLORES[actual];
  parEl.textContent = hoyo().par;
  recordEl.textContent = records[numCampo] || "—";
  Efectos.ambiente(campo().color, Math.min(0.5, 0.05 + Math.max(0, golpes - hoyo().par) * 0.12));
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

const puntoDe = (e) => Lienzo.aLogico(lienzo, ANCHO, ALTO, e.clientX, e.clientY);

// Tirachinas: la bola sale hacia el lado contrario de donde estiras
function fuerza() {
  const dx = apunte.desde.x - apunte.hasta.x;
  const dy = apunte.desde.y - apunte.hasta.y;
  return { angulo: Math.atan2(dy, dx), potencia: Math.min(1, Math.hypot(dx, dy) / ESTIRON_MAX) };
}

function tirar(angulo, potencia) {
  if (estado !== "apuntar" || potencia < 0.06) return; // muy flojito: se cancela
  salida = { x: bola.x, y: bola.y };
  Object.assign(bola, { vx: Math.cos(angulo) * potencia * VEL_MAX, vy: Math.sin(angulo) * potencia * VEL_MAX, time: 0, rest: null, bumps: 0 });
  golpes++;
  haTirado = true;
  rastro = [];
  estado = "rodando";
  Efectos.vibrar(10 + Math.round(potencia * 20));
  Efectos.sonido("golpe", potencia);
  pintarMarcador();
}

lienzo.addEventListener("pointerdown", function (e) {
  if (estado !== "apuntar") return;
  const p = puntoDe(e);
  teclas = null;
  apunte = { id: e.pointerId, desde: p, hasta: p };
  lienzo.setPointerCapture(e.pointerId);
});
lienzo.addEventListener("pointermove", function (e) { if (apunte && apunte.id === e.pointerId) apunte.hasta = puntoDe(e); });
lienzo.addEventListener("pointerup", function (e) {
  if (!apunte || apunte.id !== e.pointerId) return;
  const f = fuerza();
  apunte = null;
  tirar(f.angulo, f.potencia);
});
lienzo.addEventListener("pointercancel", function () { apunte = null; });

lienzo.addEventListener("keydown", function (e) {
  if (estado !== "apuntar" || e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.key === " " && teclas) { e.preventDefault(); const t = teclas; teclas = null; return tirar(t.angulo, t.potencia); }
  if (!/^Arrow/.test(e.key)) return;
  e.preventDefault();
  if (!teclas) teclas = { angulo: Math.atan2(hoyo().cup[1] - bola.y, hoyo().cup[0] - bola.x), potencia: 0.5 };
  const giro = e.shiftKey ? 0.01 : 0.05;
  if (e.key === "ArrowLeft") teclas.angulo -= giro;
  if (e.key === "ArrowRight") teclas.angulo += giro;
  if (e.key === "ArrowUp") teclas.potencia = Math.min(1, teclas.potencia + 0.05);
  if (e.key === "ArrowDown") teclas.potencia = Math.max(0.1, teclas.potencia - 0.05);
  decir("Flechas: apuntar · Espacio: tirar");
});

/* ---------- La bola rueda ---------- */

function alChocar(que, v) {
  if (que === "wall") {
    if (tiempo - ultimaPared > 3) Efectos.sonido("rebote");
    ultimaPared = tiempo;
  } else if (que === "bumper") {
    Efectos.sonido("salto");
    ondas.push({ x: v[0], y: v[1], r: v[2], t: 0, color: "#ffc83d" });
  } else {
    Efectos.sonido("estrella");
    ondas.push({ x: v[0], y: v[1], r: 8, t: 0, color: "#33f0ff" });
    rastro = [];
  }
}

function avanzar() {
  tiempoHoyo += PASO;
  if (estado !== "rodando") return;
  rastro.push({ x: bola.x, y: bola.y });
  if (rastro.length > 34) rastro.shift();
  const que = Golf.step(bola, hoyo(), tiempoHoyo, alChocar);
  if (que === "water") {
    Efectos.sonido("agua");
    ondas.push({ x: bola.x, y: bola.y, r: 4, t: 0, color: "#6cc4ff" }, { x: bola.x, y: bola.y, r: 4, t: -8, color: "#6cc4ff" });
    golpes++;
    decir("💦 ¡Al agua! +1 golpe");
    bola = { x: salida.x, y: salida.y, vx: 0, vy: 0, escala: 1 };
    rastro = [];
    paradaTrasTiro();
  } else if (que === "stop") paradaTrasTiro();
  else if (que === "cup") meterEnHoyo();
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
  const h = hoyo(), par = h.par;
  golpes = Math.min(golpes, MAX_GOLPES);
  bola.metida = true;
  Efectos.sonido(golpes === 1 ? "record" : golpes <= par ? "ganar" : "pareja");
  if (golpes === 1) localStorage.setItem(CLAVE_HOYOS_EN_UNO, leerNumero(CLAVE_HOYOS_EN_UNO) + 1);
  for (let i = 0; i < 3; i++) ondas.push({ x: h.cup[0], y: h.cup[1], r: 6, t: -i * 9, color: "#ffffff" });
  for (let i = 0; i < (golpes <= par ? 26 : 10); i++) {
    const a = Math.random() * 6.3, v = 1 + Math.random() * 3;
    chispas.push({ x: h.cup[0], y: h.cup[1], vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, color: [campo().color, "#ffc83d", "#ffffff"][i % 3] });
  }
  const ganadas = golpes < par ? 3 : golpes === par ? 2 : 1;
  if (jugadores === 1 && ganadas > estrellas[numCampo][numHoyo]) {
    estrellas[numCampo][numHoyo] = ganadas;
    localStorage.setItem(CLAVE_ESTRELLAS, JSON.stringify(estrellas));
  }
  rotulo = { texto: nombreResultado(golpes, par), estrellas: ganadas, t: 0, color: golpes < par || golpes === 1 ? "#2dfc9b" : golpes === par ? "#33f0ff" : "#ffb020" };
  Efectos.vibrar(40);
  decir(nombreResultado(golpes, par) + " · " + golpes + (golpes === 1 ? " golpe" : " golpes"));
  terminarHoyo(golpes);
}

function terminarHoyo(g) {
  estado = "dentro";
  tarjeta[actual][numHoyo] = g;
  pintarMarcador();
  clearTimeout(espera);
  espera = setTimeout(siguienteTurno, 1900);
}

function finPartida() {
  estado = "fin";
  localStorage.setItem(CLAVE_PARTIDAS, leerNumero(CLAVE_PARTIDAS) + 1);
  let texto;
  if (jugadores === 1) {
    const t = totalDe(0);
    const nuevo = !records[numCampo] || t < records[numCampo];
    if (nuevo) {
      records[numCampo] = t;
      localStorage.setItem(CLAVES_RECORD[numCampo], t);
    }
    if (typeof Ranking !== "undefined") Ranking.mostrar(RANKINGS[numCampo], 200 - t);
    texto = t + " golpes (par " + parDe(numCampo) + ")" + (nuevo ? "\n¡Nuevo récord! 🏆" : "");
    Efectos.sonido(nuevo ? "record" : "ganar");
    const faltan = estrellas[numCampo].map((s, i) => (s < 3 ? i + 1 : 0)).filter(Boolean);
    decir(faltan.length ? "Te faltan estrellas en: " + faltan.join(", ") : "¡Tienes todas las estrellas de este campo! ⭐");
  } else {
    // Gana quien menos golpes haya dado
    const totales = tarjeta.map((_, j) => totalDe(j));
    const mejor = Math.min.apply(null, totales);
    const ganadores = totales.map((t, j) => (t === mejor ? j + 1 : 0)).filter(Boolean);
    texto = ganadores.length > 1
      ? "¡Empate! " + mejor + " golpes"
      : "¡Gana el jugador " + ganadores[0] + "!\n" + mejor + " golpes";
    Efectos.sonido("ganar");
  }
  pintarMarcador();
  pintarCampos();
  cartelTextoEl.textContent = texto;
  cartelEl.classList.remove("oculto");
  espera = setTimeout(function () { if (estado === "fin") abrirTarjeta(); }, 1500);
}

/* ---------- Tarjeta de puntos ---------- */

function pintarTarjeta() {
  const hoyos = campo().hoyos;
  const celdas = (f) => hoyos.map(f).join("");
  let html = "<thead><tr><th>" + Idioma.t("Hoyo") + "</th>" + celdas((_, i) => "<th>" + (i + 1) + "</th>") + "<th>Total</th></tr>" +
    "<tr class='fila-par'><td>Par</td>" + celdas((h) => "<td>" + h.par + "</td>") + "<td>" + parDe(numCampo) + "</td></tr></thead><tbody>";
  tarjeta.forEach(function (fila, j) {
    html += "<tr><td style='color:" + COLORES[j] + "'>" + (jugadores > 1 ? "J" + (j + 1) : Idioma.t("Tú")) + "</td>" + celdas(function (h, i) {
      const g = fila[i];
      return "<td class='" + (g === undefined ? "" : g < h.par ? "bajo" : g > h.par ? "alto" : "igual") + "'>" + (g === undefined ? "·" : g) + "</td>";
    }) + "<td><b>" + totalDe(j) + "</b></td></tr>";
  });
  if (jugadores === 1) html += "<tr class='fila-estrellas'><td>★</td>" + celdas((_, i) => "<td>" + (estrellas[numCampo][i] || "·") + "</td>") + "<td>" + suma(estrellas[numCampo]) + "</td></tr>";
  tablaEl.innerHTML = html + "</tbody>";
}

function abrirTarjeta() {
  pintarTarjeta();
  if (tarjetaEl.showModal && !tarjetaEl.open) tarjetaEl.showModal();
}

el("ver-tarjeta").addEventListener("click", abrirTarjeta);
el("cerrar-tarjeta").addEventListener("click", function () { tarjetaEl.close(); });
el("reiniciar").addEventListener("click", function () {
  clearTimeout(espera);
  elegirCampo(numCampo);
  cartelEl.classList.remove("oculto");
});
document.querySelectorAll("[data-jugadores]").forEach(function (b) {
  b.addEventListener("click", function (e) {
    e.stopPropagation();
    empezarPartida(Number(b.dataset.jugadores));
  });
});

/* ---------- Dibujo ---------- */

function circulo(c, x, y, r) { c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); }

// Lo que no se mueve se dibuja una sola vez por hoyo (va más fluido)
function prepararFondo() {
  const h = hoyo(), k = campo(), ancho = ANCHO - BORDE * 2, alto = ALTO - BORDE * 2;
  fondo = document.createElement("canvas");
  const c = Lienzo.preparar(fondo, ANCHO, ALTO);
  c.fillStyle = k.cesped;
  c.fillRect(BORDE, BORDE, ancho, alto);
  c.fillStyle = k.raya;
  for (let y = BORDE; y < ALTO - BORDE; y += 40) c.fillRect(BORDE, y, ancho, 20);
  c.strokeStyle = c.shadowColor = k.color;
  c.lineWidth = 3;
  c.shadowBlur = 20;
  c.strokeRect(BORDE - 1.5, BORDE - 1.5, ancho + 3, alto + 3);
  c.shadowBlur = 0;
  c.fillStyle = "rgba(163,92,255,0.2)";
  (h.slopes || []).forEach((r) => c.fillRect(r[0], r[1], r[2], r[3]));
  (h.sand || []).forEach(function (r) {
    c.fillStyle = "#6b5120";
    c.beginPath();
    c.roundRect(r[0], r[1], r[2], r[3], 12);
    c.fill();
    c.fillStyle = "rgba(255,214,120,0.5)";
    for (let i = 0; i < r[2] * r[3] / 80; i++) c.fillRect(r[0] + 6 + ((i * 37) % (r[2] - 12)), r[1] + 6 + ((i * 53) % (r[3] - 12)), 1.6, 1.6);
  });
  (h.water || []).forEach(function (r) {
    c.fillStyle = "#0a3f86";
    c.fillRect(...r);
    c.strokeStyle = "#4db4ff";
    c.lineWidth = 2;
    c.strokeRect(...r);
  });
  c.fillStyle = "#020806";
  circulo(c, h.cup[0], h.cup[1], RADIO_HOYO);
  c.fill();
  c.strokeStyle = "rgba(255,255,255,0.7)";
  c.lineWidth = 2;
  c.stroke();
  (h.walls || []).forEach(function (r) {
    c.fillStyle = k.muroDentro;
    c.shadowColor = c.strokeStyle = k.muro;
    c.shadowBlur = 16;
    c.fillRect(...r);
    c.strokeRect(r[0] + 1, r[1] + 1, r[2] - 2, r[3] - 2);
    c.shadowBlur = 0;
  });
}

function dibujarObstaculos(h) {
  // Rampas: flechas que se mueven hacia donde empujan
  (h.slopes || []).forEach(function (r) {
    const a = Math.atan2(r[5], r[4]), avance = (tiempo * 0.6) % 26;
    ctx.save();
    ctx.beginPath();
    ctx.rect(r[0], r[1], r[2], r[3]);
    ctx.clip();
    ctx.strokeStyle = "rgba(190,140,255,0.75)";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    for (let x = r[0] - 13; x < r[0] + r[2] + 26; x += 26) for (let y = r[1] - 13; y < r[1] + r[3] + 26; y += 26) {
      const px = x + Math.cos(a) * avance, py = y + Math.sin(a) * avance;
      ctx.moveTo(px - Math.cos(a - 0.7) * 7, py - Math.sin(a - 0.7) * 7);
      ctx.lineTo(px, py);
      ctx.lineTo(px - Math.cos(a + 0.7) * 7, py - Math.sin(a + 0.7) * 7);
    }
    ctx.stroke();
    ctx.restore();
  });
  // Agua con ondas
  (h.water || []).forEach(function (r) {
    ctx.strokeStyle = "rgba(120,200,255,0.55)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    for (let y = r[1] + 12; y < r[1] + r[3] - 4; y += 16) for (let x = r[0] + 3; x <= r[0] + r[2] - 3; x += 7) {
      const yy = y + Math.sin(x / 14 + tiempo / 20 + y) * 2.5;
      if (x === r[0] + 3) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  });
  // Portales: se entra por uno y se sale por el otro
  (h.portals || []).forEach((p) => [[p[0], p[1], "#33f0ff"], [p[2], p[3], "#ffb020"]].forEach(function (q) {
    ctx.fillStyle = "rgba(0,0,0,0.55)";
    circulo(ctx, q[0], q[1], 14);
    ctx.fill();
    ctx.strokeStyle = q[2];
    ctx.lineWidth = 2.5;
    for (let i = 0; i < 3; i++) {
      const s = tiempo * 0.06 + i * 1.4;
      ctx.globalAlpha = 1 - i * 0.28;
      ctx.beginPath();
      ctx.arc(q[0], q[1], 14 - i * 4, s, s + 4.6);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }));
  // Rebotadores
  (h.bumpers || []).forEach(function (q) {
    ctx.fillStyle = "#4a3408";
    circulo(ctx, q[0], q[1], q[2]);
    ctx.fill();
    ctx.strokeStyle = "#ffc83d";
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = "#ffc83d";
    circulo(ctx, q[0], q[1], q[2] * 0.42 + Math.sin(tiempo / 12) * 1.2);
    ctx.fill();
  });
  // Bloques que se mueven
  (h.movers || []).forEach(function (m) {
    const p = Golf.mover(m, tiempoHoyo);
    ctx.fillStyle = "#3a2a0c";
    ctx.fillRect(p.x, m.y, m.w, m.h);
    ctx.strokeStyle = "#ffb020";
    ctx.lineWidth = 2.5;
    ctx.strokeRect(p.x + 1, m.y + 1, m.w - 2, m.h - 2);
  });
  // Molinos
  (h.mills || []).forEach(function (m) {
    const aspas = Golf.blades(m, tiempoHoyo);
    ctx.lineCap = "round";
    [["rgba(255,61,139,0.28)", 14], ["#ff3d8b", 8], ["#ffc1d9", 2]].forEach(function (c) {
      ctx.strokeStyle = c[0];
      ctx.lineWidth = c[1];
      ctx.beginPath();
      aspas.forEach(function (a) { ctx.moveTo(a[0], a[1]); ctx.lineTo(a[2], a[3]); });
      ctx.stroke();
    });
    ctx.lineCap = "butt";
    ctx.fillStyle = "#fff";
    circulo(ctx, m.x, m.y, 5);
    ctx.fill();
  });
}

// Puntos que siguen el camino de la bola (con el primer rebote) y aro de fuerza
function dibujarPunteria(h) {
  const f = apunte ? fuerza() : teclas;
  if (!f || f.potencia < 0.06) return;
  const cos = Math.cos(f.angulo), sen = Math.sin(f.angulo), color = Lienzo.rgba(Lienzo.calor(f.potencia), 1);
  if (apunte) {
    ctx.strokeStyle = "rgba(255,255,255,0.45)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(bola.x, bola.y);
    ctx.lineTo(bola.x - cos * f.potencia * 46, bola.y - sen * f.potencia * 46);
    ctx.stroke();
  }
  const g = { x: bola.x, y: bola.y, vx: cos * f.potencia * VEL_MAX, vy: sen * f.potencia * VEL_MAX }, lejos = 40 + f.potencia * 150;
  let camino = 0, hueco = 0;
  for (let i = 0; i < 240 && camino < lejos; i++) {
    const x = g.x, y = g.y, que = Golf.step(g, h, tiempoHoyo, function () {}), d = Math.hypot(g.x - x, g.y - y);
    if (que || d > 25) break;
    camino += d;
    hueco += d;
    if (hueco > 11) {
      hueco = 0;
      ctx.fillStyle = "rgba(0,0,0,0.55)";
      circulo(ctx, g.x, g.y, 4.4);
      ctx.fill();
      ctx.fillStyle = "#fff";
      circulo(ctx, g.x, g.y, 3 - camino / lejos * 1.2);
      ctx.fill();
    }
  }
  ctx.strokeStyle = "rgba(255,255,255,0.18)";
  ctx.lineWidth = 4;
  circulo(ctx, bola.x, bola.y, 17);
  ctx.stroke();
  ctx.strokeStyle = color;
  ctx.beginPath();
  ctx.arc(bola.x, bola.y, 17, -Math.PI / 2, -Math.PI / 2 + f.potencia * Math.PI * 2);
  ctx.stroke();
  // Barra de fuerza: arriba, donde no la tapa el dedo
  ctx.fillStyle = "rgba(0,0,0,0.55)";
  ctx.fillRect(ANCHO / 2 - 82, BORDE + 8, 164, 14);
  ctx.fillStyle = color;
  ctx.fillRect(ANCHO / 2 - 80, BORDE + 10, 160 * f.potencia, 10);
}

function dibujar() {
  const h = hoyo();
  ctx.clearRect(0, 0, ANCHO, ALTO);
  ctx.drawImage(fondo, 0, 0, ANCHO, ALTO);
  dibujarObstaculos(h);
  if (estado === "apuntar") dibujarPunteria(h);

  // Rastro
  ctx.lineCap = "round";
  ctx.strokeStyle = COLORES[actual];
  for (let i = 1; i < rastro.length; i++) {
    ctx.globalAlpha = (i / rastro.length) * 0.5;
    ctx.lineWidth = RADIO * 1.6 * i / rastro.length;
    ctx.beginPath();
    ctx.moveTo(rastro[i - 1].x, rastro[i - 1].y);
    ctx.lineTo(rastro[i].x, rastro[i].y);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  ctx.lineCap = "butt";

  // Bola
  if (bola.escala > 0.05) {
    ctx.fillStyle = COLORES[actual];
    ctx.globalAlpha = 0.3;
    circulo(ctx, bola.x, bola.y, RADIO * 1.9 * bola.escala);
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.fillStyle = "#fff";
    circulo(ctx, bola.x, bola.y, RADIO * bola.escala);
    ctx.fill();
  }

  // Aviso de que puedes tirar
  if (estado === "apuntar" && !apunte && !teclas) {
    ctx.strokeStyle = "rgba(255,255,255," + (0.5 + Math.sin(tiempo / 9) * 0.3) + ")";
    ctx.lineWidth = 2;
    circulo(ctx, bola.x, bola.y, RADIO + 8 + Math.sin(tiempo / 9) * 2);
    ctx.stroke();
    // La primera vez, un «dedo» enseña el gesto: hacia atrás y soltar
    if (!haTirado) {
      const f = Math.min(1, ((tiempo % 110) / 110) * 1.5), y = bola.y + 10 + f * 42;
      ctx.globalAlpha = f < 1 ? 0.95 : 0.3;
      ctx.strokeStyle = "#fff";
      ctx.setLineDash([4, 5]);
      ctx.beginPath();
      ctx.moveTo(bola.x, bola.y + 10);
      ctx.lineTo(bola.x, y);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = "rgba(255,255,255,0.4)";
      circulo(ctx, bola.x, y, 12);
      ctx.fill();
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
  }

  // Banderita
  if (estado !== "dentro") {
    const x = h.cup[0], y = h.cup[1];
    ctx.strokeStyle = "#eef0ff";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x, y - 36);
    ctx.stroke();
    ctx.fillStyle = "#ff3d8b";
    ctx.beginPath();
    ctx.moveTo(x, y - 36);
    ctx.lineTo(x + 22, y - 29 + Math.sin(tiempo / 10) * 3);
    ctx.lineTo(x, y - 22);
    ctx.fill();
  }

  ondas.forEach(function (o) {
    if (o.t < 0) return;
    ctx.globalAlpha = 1 - o.t / 40;
    ctx.strokeStyle = o.color;
    ctx.lineWidth = 2.5;
    circulo(ctx, o.x, o.y, o.r + o.t * 0.7);
    ctx.stroke();
  });
  chispas.forEach(function (o) {
    ctx.globalAlpha = 1 - o.t / 50;
    ctx.fillStyle = o.color;
    circulo(ctx, o.x, o.y, 2.4);
    ctx.fill();
  });
  ctx.globalAlpha = 1;

  // Resultado del hoyo, en grande
  if (rotulo) {
    const f = Math.min(1, rotulo.t / 14);
    ctx.save();
    ctx.translate(ANCHO / 2, ALTO / 2);
    ctx.scale(0.5 + f * 0.5, 0.5 + f * 0.5);
    ctx.globalAlpha = f;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.lineJoin = "round";
    ctx.strokeStyle = "rgba(4,10,16,0.85)";
    ctx.lineWidth = 8;
    ctx.font = "900 34px 'Exo 2', sans-serif";
    ctx.strokeText(rotulo.texto, 0, 0);
    ctx.fillStyle = rotulo.color;
    ctx.fillText(rotulo.texto, 0, 0);
    if (jugadores === 1) {
      ctx.font = "900 38px 'Exo 2', sans-serif";
      for (let i = 0; i < 3; i++) {
        ctx.strokeText("★", (i - 1) * 42, 44);
        ctx.fillStyle = i < rotulo.estrellas ? "#ffc83d" : "#5a5a78";
        ctx.fillText("★", (i - 1) * 42, 44);
      }
    }
    ctx.restore();
  }
}

/* ---------- Bucle: la física va a pasos fijos; el dibujo, a lo que dé la pantalla ---------- */

prepararHoyo();
estado = "inicio";
decir("Elige campo y jugadores");
pintarCampos();

Lienzo.bucle(function (dt) {
  tiempo += dt;
  deuda += dt;
  while (deuda >= PASO) { deuda -= PASO; avanzar(); }
  if (estado !== "rodando" && rastro.length) rastro.shift();
  if (rotulo) rotulo.t += dt;
  if (estado === "dentro" && bola.metida) {
    // La bola se cuela en el hoyo
    bola.x += (hoyo().cup[0] - bola.x) * 0.2;
    bola.y += (hoyo().cup[1] - bola.y) * 0.2;
    bola.escala = Math.max(0, bola.escala - 0.06 * dt);
  }
  ondas.forEach(function (o) { o.t += dt; });
  ondas = ondas.filter((o) => o.t < 40);
  chispas.forEach(function (o) { o.t += dt; o.x += o.vx * dt; o.y += o.vy * dt; o.vx *= 0.96; o.vy *= 0.96; });
  chispas = chispas.filter((o) => o.t < 50);
  dibujar();
});
