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
   Los hoyos y la física están en fisica.js; los dibujos, en dibujos.js.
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
const lienzo = el("lienzo"), ctx = Vida.lienzo(lienzo, ANCHO, ALTO);
const particulas = Vida.particulas(200), temblor = Vida.temblor(), D = GolfDibujos;
const COLORES_RGB = ["51,240,255", "255,61,139", "45,252,155", "255,176,32"];
const hoyoEl = el("hoyo"), golpesEl = el("golpes"), parEl = el("par"), recordEl = el("record"), mensajeEl = el("mensaje");
const cartelEl = el("cartel"), cartelTextoEl = el("cartel-texto"), camposEl = el("campos"), tarjetaEl = el("tarjeta"), tablaEl = el("tabla");

let estado = "inicio";   // "inicio", "apuntar", "rodando", "dentro", "fin"
let numCampo = 0, numHoyo = 0;
let jugadores = 1, actual = 0; // actual: jugador al que le toca
let golpes = 0;
let tarjeta = [[]];      // tarjeta[jugador][hoyo] = golpes
let bola, salida, apunte = null, teclas = null;
let giro = D.sinGiro(), golpeados = [];  // giro de la bola al rodar; rebotadores recién tocados
let ondas = [], rastro = [], rotulo = null, espera = null;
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
  cartelEl.classList.remove("terminada");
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
  cartelEl.classList.remove("terminada");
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
  particulas.vaciar();
  golpeados = [];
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
  // Saltan unas briznas del suelo hacia atrás
  for (let i = 0; i < 4 + potencia * 10; i++) particulas.lanzar({ tipo: "trozo", x: bola.x, y: bola.y, vx: -Math.cos(angulo) * Math.random() * 3 * potencia + (Math.random() - 0.5) * 2, vy: -Math.sin(angulo) * Math.random() * 3 * potencia - Math.random() * 1.6, tam: 2 + Math.random() * 2, vida: 24, color: numCampo ? "190,140,255" : "110,220,120", gravedad: 0.12 });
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
    if (tiempo - ultimaPared > 3) {
      Efectos.sonido("rebote");
      particulas.explotar(bola.x, bola.y, Math.min(9, 2 + Math.round(v)), numCampo ? "215,180,255" : "215,235,240", 1.5 + v * 0.3);
      if (v > 7) temblor.dar(3);
    }
    ultimaPared = tiempo;
  } else if (que === "bumper") {
    Efectos.sonido("salto");
    golpeados.push({ q: v, t: 1 });
    particulas.explotar(bola.x, bola.y, 10, "255,210,90", 4.5);
    temblor.dar(3);
    ondas.push({ x: v[0], y: v[1], r: v[2], t: 0, color: "#ffc83d" });
  } else {
    Efectos.sonido("estrella");
    particulas.explotar(v[0], v[1], 16, "120,230,255", 4);
    ondas.push({ x: v[0], y: v[1], r: 8, t: 0, color: "#33f0ff" });
    rastro = [];
  }
}

function avanzar() {
  tiempoHoyo += PASO;
  if (estado !== "rodando") return;
  rastro.push({ x: bola.x, y: bola.y });
  if (rastro.length > 34) rastro.shift();
  const antes = { x: bola.x, y: bola.y };
  const que = Golf.step(bola, hoyo(), tiempoHoyo, alChocar);
  giro = D.rodar(giro, bola.x - antes.x, bola.y - antes.y);
  // En la arena va soltando granos
  if (Math.hypot(bola.vx, bola.vy) > 0.8 && Math.random() < 0.45 && (hoyo().sand || []).some((r) => bola.x > r[0] && bola.x < r[0] + r[2] && bola.y > r[1] && bola.y < r[1] + r[3]))
    particulas.lanzar({ tipo: "trozo", x: bola.x, y: bola.y, vx: (Math.random() - 0.5) * 2.4, vy: -Math.random() * 1.8, tam: 1.6 + Math.random() * 1.8, vida: 22, color: numCampo ? "210,180,245" : "240,205,135", gravedad: 0.12 });
  if (que === "water") {
    Efectos.sonido("agua");
    for (let i = 0; i < 20; i++) particulas.lanzar({ tipo: i % 3 ? "luz" : "trozo", x: bola.x, y: bola.y, vx: (Math.random() - 0.5) * 4, vy: -1 - Math.random() * 4, tam: 3 + Math.random() * 4, vida: 34, color: "150,225,255", gravedad: 0.22 });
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
  ["255,200,61", numCampo ? "255,110,180" : "70,255,170", "255,255,255"].forEach((c) => particulas.explotar(h.cup[0], h.cup[1], golpes <= par ? 12 : 4, c, 5));
  if (golpes < par) Efectos.confeti(golpes === 1 ? 150 : 60);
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
  cartelEl.classList.add("terminada"); // sale «Jugar otra vez»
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
  cartelEl.classList.remove("oculto", "terminada");
});
el("otra").addEventListener("click", function (e) {
  e.stopPropagation();
  clearTimeout(espera);
  empezarPartida(jugadores);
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
function prepararFondo() { fondo = D.fondo(hoyo(), numCampo).c; }

function dibujarObstaculos(h) {
  // Rampas: flechas que se mueven hacia donde empujan
  (h.slopes || []).forEach(function (r) {
    const a = Math.atan2(r[5], r[4]), avance = (tiempo * 0.6) % 26;
    ctx.save();
    ctx.beginPath();
    ctx.rect(r[0], r[1], r[2], r[3]);
    ctx.clip();
    ctx.beginPath();
    for (let x = r[0] - 13; x < r[0] + r[2] + 26; x += 26) for (let y = r[1] - 13; y < r[1] + r[3] + 26; y += 26) {
      const px = x + Math.cos(a) * avance, py = y + Math.sin(a) * avance;
      ctx.moveTo(px - Math.cos(a - 0.7) * 7, py - Math.sin(a - 0.7) * 7);
      ctx.lineTo(px, py);
      ctx.lineTo(px - Math.cos(a + 0.7) * 7, py - Math.sin(a + 0.7) * 7);
    }
    ctx.lineJoin = ctx.lineCap = "round";
    ctx.strokeStyle = "rgba(20,4,60,.55)"; ctx.lineWidth = 5; ctx.stroke();
    ctx.strokeStyle = "rgba(235,215,255,.9)"; ctx.lineWidth = 2.4; ctx.stroke();
    ctx.restore();
  });
  (h.water || []).forEach((r) => D.agua(ctx, r, tiempo, numCampo === 1));
  // Portales: se entra por uno y se sale por el otro
  (h.portals || []).forEach(function (p) { D.portal(ctx, p[0], p[1], "51,240,255", tiempo); D.portal(ctx, p[2], p[3], "255,176,32", tiempo); });
  (h.bumpers || []).forEach(function (q) { const g = golpeados.find((x) => x.q === q); D.rebotador(ctx, q, g ? g.t : 0, tiempo); });
  (h.movers || []).forEach(function (m) { const p = Golf.mover(m, tiempoHoyo); D.bloque(ctx, p.x, m.y, m.w, m.h, p.v); });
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

function dibujar(dt) {
  const h = hoyo();
  ctx.save();
  temblor.aplicar(ctx, dt);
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

  // Bola, y los molinos por encima
  if (bola.escala > 0.05) D.bola(ctx, bola.x, bola.y, bola.escala, COLORES_RGB[actual], giro);
  (h.mills || []).forEach((m) => D.molino(ctx, m, Golf.blades(m, tiempoHoyo), numCampo === 1));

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

  // La banderita se aparta cuando la bola llega
  if (estado !== "dentro") {
    ctx.globalAlpha = Math.max(0.3, Math.min(1, (Math.hypot(bola.x - h.cup[0], bola.y - (h.cup[1] - 18)) - 14) / 30));
    D.bandera(ctx, h.cup[0], h.cup[1], tiempo);
    ctx.globalAlpha = 1;
  }

  ondas.forEach(function (o) {
    if (o.t < 0) return;
    ctx.globalAlpha = 1 - o.t / 40;
    ctx.strokeStyle = o.color;
    ctx.lineWidth = 2.5;
    circulo(ctx, o.x, o.y, o.r + o.t * 0.7);
    ctx.stroke();
  });
  ctx.globalAlpha = 1;
  particulas.dibujar(ctx);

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
  ctx.restore();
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
  golpeados.forEach(function (o) { o.t -= 0.07 * dt; });
  golpeados = golpeados.filter((o) => o.t > 0);
  particulas.actualizar(dt);
  if (estado === "rodando") Vida.medir(dt);
  dibujar(dt);
});
