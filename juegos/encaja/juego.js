/* =========================================================
   ENCAJA (bloques que caen)
   - Tablero de 10 x 20. Las piezas caen; gíralas y colócalas.
   - Una fila completa se borra. 1/2/3/4 filas a la vez:
     100/300/500/800 puntos x nivel.
   - Cada 10 líneas sube el nivel y todo cae más rápido.
   - Ves las 3 siguientes piezas y puedes guardar una para luego.
   ========================================================= */

const COLS = 10;
const FILAS = 20;
const C = 24;                 // tamaño de una casilla
const ANCHO = 360;
const ALTO = FILAS * C;       // 480
const PANEL_X = COLS * C + 12;
const RETARDO_FIJAR = 450;    // ms que tienes para mover la pieza al tocar el suelo
const CLAVE_RECORD = "encaja-record";
const PUNTOS_LINEAS = [0, 100, 300, 500, 800];

// Formas (cada una con su color neón)
const PIEZAS = {
  I: { color: [51, 240, 255], forma: [[0, 0, 0, 0], [1, 1, 1, 1], [0, 0, 0, 0], [0, 0, 0, 0]] },
  O: { color: [255, 210, 63], forma: [[1, 1], [1, 1]] },
  T: { color: [163, 92, 255], forma: [[0, 1, 0], [1, 1, 1], [0, 0, 0]] },
  S: { color: [45, 252, 155], forma: [[0, 1, 1], [1, 1, 0], [0, 0, 0]] },
  Z: { color: [255, 61, 139], forma: [[1, 1, 0], [0, 1, 1], [0, 0, 0]] },
  J: { color: [61, 169, 255], forma: [[1, 0, 0], [1, 1, 1], [0, 0, 0]] },
  L: { color: [255, 138, 61], forma: [[0, 0, 1], [1, 1, 1], [0, 0, 0]] },
};
const TIPOS = Object.keys(PIEZAS);

const lienzo = document.getElementById("lienzo");
const ctx = Lienzo.preparar(lienzo, ANCHO, ALTO);
const puntosEl = document.getElementById("puntos");
const lineasEl = document.getElementById("lineas");
const recordEl = document.getElementById("record");
const cartelEl = document.getElementById("cartel");
const cartelTextoEl = document.getElementById("cartel-texto");
const cartelAyudaEl = document.getElementById("cartel-ayuda");

let estado = "inicio"; // inicio, jugando, pausa, fin
let tablero, pieza, siguientes, bolsa, guardada, yaGuardo;
let puntos, lineas, nivel, caida, fijando, movimientosSuelo, borrando, textos;
let record = Number(localStorage.getItem(CLAVE_RECORD)) || 0;
recordEl.textContent = record;

/* ---------- Piezas ---------- */

function sacarDeBolsa() {
  // Bolsa de 7: salen todas antes de repetir (así no hay rachas imposibles)
  if (!bolsa.length) {
    bolsa = TIPOS.slice();
    for (let i = bolsa.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const t = bolsa[i];
      bolsa[i] = bolsa[j];
      bolsa[j] = t;
    }
  }
  return bolsa.pop();
}

function crearPieza(tipo) {
  const forma = PIEZAS[tipo].forma.map(function (f) { return f.slice(); });
  return { tipo: tipo, forma: forma, x: Math.floor((COLS - forma.length) / 2), y: tipo === "I" ? -1 : 0 };
}

function girarForma(forma, sentido) {
  const n = forma.length;
  const nueva = [];
  for (let y = 0; y < n; y++) {
    nueva.push([]);
    for (let x = 0; x < n; x++) {
      nueva[y][x] = sentido > 0 ? forma[n - 1 - x][y] : forma[x][n - 1 - y];
    }
  }
  return nueva;
}

function choca(forma, px, py) {
  for (let y = 0; y < forma.length; y++) {
    for (let x = 0; x < forma.length; x++) {
      if (!forma[y][x]) continue;
      const tx = px + x;
      const ty = py + y;
      if (tx < 0 || tx >= COLS || ty >= FILAS) return true;
      if (ty >= 0 && tablero[ty][tx]) return true;
    }
  }
  return false;
}

/* ---------- Partida ---------- */

function prepararPartida() {
  tablero = [];
  for (let y = 0; y < FILAS; y++) tablero.push(Array(COLS).fill(null));
  bolsa = [];
  siguientes = [sacarDeBolsa(), sacarDeBolsa(), sacarDeBolsa()];
  guardada = null;
  puntos = 0;
  lineas = 0;
  nivel = 1;
  caida = 0;
  borrando = null;
  textos = [];
  nuevaPieza();
  pintarMarcador();
}

function nuevaPieza(tipo) {
  if (!tipo) {
    tipo = siguientes.shift();
    siguientes.push(sacarDeBolsa());
  }
  pieza = crearPieza(tipo);
  fijando = 0;
  movimientosSuelo = 0;
  yaGuardo = false;
  if (choca(pieza.forma, pieza.x, pieza.y)) {
    pieza.y--;
    if (choca(pieza.forma, pieza.x, pieza.y)) finDePartida();
  }
}

function velocidad() {
  // ms que tarda en bajar una casilla
  return Math.max(55, 800 * Math.pow(0.84, nivel - 1));
}

let finEn = -9999;
function empezar() {
  if (estado === "fin" && performance.now() - finEn < 800) return; // si tocabas rápido al perder, que se vea el resultado
  if (estado === "inicio" || estado === "fin") prepararPartida();
  estado = "jugando";
  cartelEl.classList.add("oculto");
  Efectos.sonido("ya");
}

function pausar() {
  if (estado !== "jugando") return;
  estado = "pausa";
  cartelTextoEl.textContent = "Pausa";
  cartelAyudaEl.textContent = "Toca para seguir";
  cartelEl.classList.remove("oculto");
}

function finDePartida() {
  estado = "fin";
  finEn = performance.now();
  const nuevo = puntos > record;
  if (nuevo) {
    record = puntos;
    localStorage.setItem(CLAVE_RECORD, record);
    recordEl.textContent = record;
    Efectos.sonido("record");
    Efectos.confeti(160);
  } else {
    Efectos.sonido("perder");
    Efectos.sacudir();
  }
  Efectos.vibrar([60, 40, 60]);
  if (typeof Ranking !== "undefined") Ranking.mostrar("encaja", puntos);
  Efectos.ambiente("var(--cian)", 0);
  cartelTextoEl.textContent = (nuevo && puntos > 0 ? "¡Nuevo récord! 🏆\n" : "¡Se llenó!\n") + puntos + " puntos";
  cartelAyudaEl.textContent = lineas + " líneas · nivel " + nivel + " · Toca para jugar otra vez";
  setTimeout(function () { if (estado === "fin") cartelEl.classList.remove("oculto"); }, 400);
}

function pintarMarcador() {
  puntosEl.textContent = puntos;
  lineasEl.textContent = lineas;
}

/* ---------- Acciones ---------- */

function puedeActuar() {
  return estado === "jugando" && !borrando;
}

function mover(dx) {
  if (!puedeActuar()) return;
  if (!choca(pieza.forma, pieza.x + dx, pieza.y)) {
    pieza.x += dx;
    tocarSuelo();
    Efectos.sonido("carril");
  }
}

function girar(sentido) {
  if (!puedeActuar() || pieza.tipo === "O") return;
  const forma = girarForma(pieza.forma, sentido || 1);
  // Si no cabe, prueba a empujarla un poco (contra paredes y suelo)
  const empujes = [[0, 0], [-1, 0], [1, 0], [-2, 0], [2, 0], [0, -1], [-1, -1], [1, -1]];
  for (let i = 0; i < empujes.length; i++) {
    const nx = pieza.x + empujes[i][0];
    const ny = pieza.y + empujes[i][1];
    if (!choca(forma, nx, ny)) {
      pieza.forma = forma;
      pieza.x = nx;
      pieza.y = ny;
      tocarSuelo();
      Efectos.sonido("tic");
      return;
    }
  }
}

// Si la pieza está apoyada y la mueves, te da un poco más de tiempo (hasta 15 veces)
function tocarSuelo() {
  if (fijando && movimientosSuelo < 15) {
    fijando = performance.now();
    movimientosSuelo++;
  }
}

function bajar(blanda) {
  if (!puedeActuar()) return false;
  if (!choca(pieza.forma, pieza.x, pieza.y + 1)) {
    pieza.y++;
    caida = 0;
    if (blanda) {
      puntos += 1;
      pintarMarcador();
    }
    return true;
  }
  return false;
}

function soltar() {
  if (!puedeActuar()) return;
  let n = 0;
  while (!choca(pieza.forma, pieza.x, pieza.y + 1)) {
    pieza.y++;
    n++;
  }
  puntos += n * 2;
  Efectos.sonido("pieza");
  Efectos.vibrar(15);
  fijar();
}

function guardar() {
  if (!puedeActuar() || yaGuardo) return;
  const actual = pieza.tipo;
  if (guardada) nuevaPieza(guardada);
  else nuevaPieza();
  guardada = actual;
  yaGuardo = true;
  Efectos.sonido("deslizar");
}

function fijar() {
  const color = PIEZAS[pieza.tipo].color;
  let fuera = false;
  pieza.forma.forEach(function (fila, y) {
    fila.forEach(function (v, x) {
      if (!v) return;
      if (pieza.y + y < 0) fuera = true;
      else tablero[pieza.y + y][pieza.x + x] = color;
    });
  });
  if (fuera) {
    finDePartida();
    return;
  }
  const llenas = [];
  for (let y = 0; y < FILAS; y++) if (tablero[y].every(Boolean)) llenas.push(y);
  if (llenas.length) {
    borrando = { filas: llenas, desde: performance.now() };
    const ganados = PUNTOS_LINEAS[llenas.length] * nivel;
    puntos += ganados;
    const nombres = ["", "", "¡Doble!", "¡Triple!", "¡ENCAJA! ×4"];
    textos.push({ texto: (nombres[llenas.length] ? nombres[llenas.length] + " " : "") + "+" + ganados, y: llenas[0] * C, vida: 1 });
    Efectos.sonido(llenas.length >= 4 ? "record" : "combo", llenas.length);
    Efectos.vibrar(llenas.length >= 4 ? [40, 30, 40] : 25);
    if (llenas.length >= 4) Efectos.sacudir();
    chispasEnFilas(llenas);
  } else {
    Efectos.sonido("pieza");
    nuevaPieza();
  }
  pintarMarcador();
}

function chispasEnFilas(llenas) {
  const caja = lienzo.getBoundingClientRect();
  const escala = caja.width / ANCHO;
  llenas.forEach(function (fy) {
    for (let x = 0; x < COLS; x += 3) {
      Efectos.chispas(caja.left + (x * C + C) * escala, caja.top + (fy * C + C / 2) * escala, "#33f0ff");
    }
  });
}

function terminarBorrado() {
  const llenas = borrando.filas;
  llenas.forEach(function (fy) {
    tablero.splice(fy, 1);
    tablero.unshift(Array(COLS).fill(null));
  });
  const antes = nivel;
  lineas += llenas.length;
  nivel = Math.floor(lineas / 10) + 1;
  if (nivel > antes) {
    textos.push({ texto: "¡Nivel " + nivel + "!", y: 200, vida: 1.4, grande: true });
    Efectos.sonido("poder");
  }
  borrando = null;
  pintarMarcador();
  nuevaPieza();
}

/* ---------- Bucle ---------- */

function actualizar(dt, ahora) {
  if (estado !== "jugando") return;
  if (borrando) {
    if (ahora - borrando.desde > 260) terminarBorrado();
    return;
  }
  caida += dt * 16.667;
  if (caida >= velocidad()) {
    caida = 0;
    if (!choca(pieza.forma, pieza.x, pieza.y + 1)) {
      pieza.y++;
    }
  }
  // ¿Está apoyada? Espera un poco y la fija
  if (choca(pieza.forma, pieza.x, pieza.y + 1)) {
    if (!fijando) fijando = ahora;
    else if (ahora - fijando > RETARDO_FIJAR) fijar();
  } else {
    fijando = 0;
  }
  // La pantalla se pone tensa cuando el montón sube
  let alto = 0;
  for (let y = 0; y < FILAS; y++) if (tablero[y].some(Boolean)) { alto = FILAS - y; break; }
  Efectos.ambiente(alto > 14 ? "var(--rojo)" : "var(--cian)", Math.max(0, (alto - 10) / 10));
}

/* ---------- Dibujo ---------- */

function bloque(x, y, color, alfa, tam) {
  tam = tam || C;
  const r = 4;
  ctx.globalAlpha = alfa === undefined ? 1 : alfa;
  ctx.fillStyle = Lienzo.rgba(color, 0.28);
  ctx.strokeStyle = Lienzo.rgba(color, 1);
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(x + 2, y + 2, tam - 4, tam - 4, r);
  ctx.fill();
  ctx.stroke();
  // brillo de arriba
  ctx.fillStyle = Lienzo.rgba([255, 255, 255], 0.18);
  ctx.fillRect(x + 5, y + 5, tam - 10, Math.max(2, tam * 0.12));
  ctx.globalAlpha = 1;
}

function dibujarForma(tipo, cx, cy, tam) {
  const forma = PIEZAS[tipo].forma;
  let minX = 9, maxX = -1, minY = 9, maxY = -1;
  forma.forEach(function (f, y) { f.forEach(function (v, x) {
    if (v) { minX = Math.min(minX, x); maxX = Math.max(maxX, x); minY = Math.min(minY, y); maxY = Math.max(maxY, y); }
  }); });
  const w = (maxX - minX + 1) * tam;
  const h = (maxY - minY + 1) * tam;
  forma.forEach(function (f, y) { f.forEach(function (v, x) {
    if (v) bloque(cx - w / 2 + (x - minX) * tam, cy - h / 2 + (y - minY) * tam, PIEZAS[tipo].color, 1, tam);
  }); });
}

function dibujar(ahora) {
  ctx.clearRect(0, 0, ANCHO, ALTO);

  // Fondo del tablero con rejilla
  ctx.fillStyle = "#0b0b1d";
  ctx.fillRect(0, 0, COLS * C, ALTO);
  ctx.strokeStyle = "rgba(255,255,255,0.045)";
  ctx.lineWidth = 1;
  for (let x = 1; x < COLS; x++) { ctx.beginPath(); ctx.moveTo(x * C + 0.5, 0); ctx.lineTo(x * C + 0.5, ALTO); ctx.stroke(); }
  for (let y = 1; y < FILAS; y++) { ctx.beginPath(); ctx.moveTo(0, y * C + 0.5); ctx.lineTo(COLS * C, y * C + 0.5); ctx.stroke(); }

  if (tablero) {
    // Bloques fijos
    for (let y = 0; y < FILAS; y++) {
      const brilla = borrando && borrando.filas.indexOf(y) >= 0;
      for (let x = 0; x < COLS; x++) {
        if (!tablero[y][x]) continue;
        bloque(x * C, y * C, brilla ? [255, 255, 255] : tablero[y][x]);
      }
      if (brilla) {
        const t = (ahora - borrando.desde) / 260;
        ctx.fillStyle = "rgba(255,255,255," + (0.7 * (1 - t)) + ")";
        ctx.fillRect(0, y * C, COLS * C, C);
      }
    }

    if (estado !== "fin" && !borrando && pieza) {
      // Sombra: dónde caerá
      let sy = pieza.y;
      while (!choca(pieza.forma, pieza.x, sy + 1)) sy++;
      const color = PIEZAS[pieza.tipo].color;
      pieza.forma.forEach(function (f, y) { f.forEach(function (v, x) {
        if (!v || sy + y < 0) return;
        ctx.strokeStyle = Lienzo.rgba(color, 0.35);
        ctx.lineWidth = 1.5;
        ctx.setLineDash([4, 3]);
        ctx.strokeRect((pieza.x + x) * C + 3, (sy + y) * C + 3, C - 6, C - 6);
        ctx.setLineDash([]);
      }); });
      // La pieza que cae, con brillo
      ctx.shadowColor = Lienzo.rgba(color, 0.9);
      ctx.shadowBlur = 12;
      pieza.forma.forEach(function (f, y) { f.forEach(function (v, x) {
        if (v && pieza.y + y >= 0) bloque((pieza.x + x) * C, (pieza.y + y) * C, color);
      }); });
      ctx.shadowBlur = 0;
    }
  }

  // Borde del tablero
  ctx.strokeStyle = "rgba(51,240,255,0.35)";
  ctx.lineWidth = 1.5;
  ctx.strokeRect(0.75, 0.75, COLS * C - 1.5, ALTO - 1.5);

  // Panel de la derecha
  const px = PANEL_X;
  const pw = ANCHO - PANEL_X - 6;
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  function titulo(t, y) {
    ctx.fillStyle = "#9aa0c8";
    ctx.font = "800 11px 'Exo 2', sans-serif";
    ctx.fillText(t, px + pw / 2, y);
  }
  function caja(y, h) {
    ctx.strokeStyle = "rgba(255,255,255,0.12)";
    ctx.fillStyle = "rgba(255,255,255,0.03)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(px, y, pw, h, 10);
    ctx.fill();
    ctx.stroke();
  }
  titulo("SIGUEN", 16);
  caja(22, 176);
  if (siguientes) {
    siguientes.forEach(function (t, i) { dibujarForma(t, px + pw / 2, 56 + i * 56, i === 0 ? 18 : 14); });
  }
  titulo("GUARDADA", 222);
  caja(228, 70);
  if (guardada) {
    ctx.globalAlpha = yaGuardo ? 0.35 : 1;
    dibujarForma(guardada, px + pw / 2, 263, 16);
    ctx.globalAlpha = 1;
  }
  titulo("NIVEL", 326);
  ctx.fillStyle = "#33f0ff";
  ctx.font = "900 30px 'Exo 2', sans-serif";
  ctx.shadowColor = "#33f0ff";
  ctx.shadowBlur = 10;
  ctx.fillText(nivel || 1, px + pw / 2, 362);
  ctx.shadowBlur = 0;
  if (lineas !== undefined) {
    titulo("PARA SUBIR", 396);
    ctx.fillStyle = "#eef0ff";
    ctx.font = "900 18px 'Exo 2', sans-serif";
    ctx.fillText(10 - (lineas % 10), px + pw / 2, 420);
  }

  // Textos flotantes (+puntos, ¡Nivel!)
  textos = (textos || []).filter(function (t) { return t.vida > 0; });
  textos.forEach(function (t) {
    t.vida -= 0.012;
    t.y -= 0.4;
    ctx.globalAlpha = Math.min(1, t.vida * 2);
    ctx.font = "900 " + (t.grande ? 26 : 18) + "px 'Exo 2', sans-serif";
    ctx.fillStyle = t.grande ? "#2dfc9b" : "#ffd23f";
    ctx.shadowColor = ctx.fillStyle;
    ctx.shadowBlur = 12;
    ctx.fillText(t.texto, (COLS * C) / 2, t.y + 16);
    ctx.shadowBlur = 0;
    ctx.globalAlpha = 1;
  });
}

Lienzo.bucle(function (dt, ahora) {
  actualizar(dt, ahora);
  dibujar(ahora);
});

/* ---------- Teclado ---------- */

let bajandoTecla = null;
document.addEventListener("keydown", function (e) {
  const k = e.key;
  if (estado !== "jugando") {
    if (k === " " || k === "Enter") {
      e.preventDefault();
      empezar();
    }
    return;
  }
  if (k === "ArrowLeft" || k === "a" || k === "A") { e.preventDefault(); mover(-1); }
  else if (k === "ArrowRight" || k === "d" || k === "D") { e.preventDefault(); mover(1); }
  else if (k === "ArrowUp" || k === "x" || k === "X" || k === "w" || k === "W") { e.preventDefault(); girar(1); }
  else if (k === "z" || k === "Z") { girar(-1); }
  else if (k === "ArrowDown" || k === "s" || k === "S") { e.preventDefault(); bajar(true); }
  else if (k === " ") { e.preventDefault(); soltar(); }
  else if (k === "c" || k === "C" || k === "Shift") { guardar(); }
  else if (k === "p" || k === "P" || k === "Escape") { pausar(); }
});

/* ---------- Gestos en la pantalla ---------- */

let toque = null;
lienzo.addEventListener("pointerdown", function (e) {
  if (estado !== "jugando") return;
  const p = Lienzo.aLogico(lienzo, ANCHO, ALTO, e.clientX, e.clientY);
  toque = { x0: p.x, y0: p.y, x: p.x, y: p.y, t: performance.now(), movido: false };
  lienzo.setPointerCapture(e.pointerId);
});

lienzo.addEventListener("pointermove", function (e) {
  if (!toque || estado !== "jugando") return;
  const p = Lienzo.aLogico(lienzo, ANCHO, ALTO, e.clientX, e.clientY);
  // Cada casilla que arrastras de lado, la pieza se mueve una
  while (p.x - toque.x > C * 0.9) { mover(1); toque.x += C * 0.9; toque.movido = true; }
  while (toque.x - p.x > C * 0.9) { mover(-1); toque.x -= C * 0.9; toque.movido = true; }
  // Arrastrar despacio hacia abajo la baja poco a poco
  while (p.y - toque.y > C) { bajar(true); toque.y += C; toque.movido = true; }
});

lienzo.addEventListener("pointerup", function (e) {
  if (!toque) return;
  const p = Lienzo.aLogico(lienzo, ANCHO, ALTO, e.clientX, e.clientY);
  const tiempo = performance.now() - toque.t;
  const dy = p.y - toque.y0;
  const dx = p.x - toque.x0;
  if (tiempo < 260 && dy > 50 && Math.abs(dy) > Math.abs(dx) * 1.5) soltar();          // deslizar rápido abajo
  else if (tiempo < 260 && dy < -50 && Math.abs(dy) > Math.abs(dx) * 1.5) guardar();    // deslizar arriba
  else if (!toque.movido && Math.abs(dx) < 10 && Math.abs(dy) < 10) girar(1);           // toque: girar
  toque = null;
});

lienzo.addEventListener("pointercancel", function () { toque = null; });

/* ---------- Botones ---------- */

document.querySelectorAll(".botones-encaja .boton-tactil").forEach(function (b) {
  let repetir = null;
  const accion = b.dataset.accion;
  function hacer() {
    if (accion === "izquierda") mover(-1);
    else if (accion === "derecha") mover(1);
    else if (accion === "girar") girar(1);
    else if (accion === "soltar") soltar();
    else if (accion === "guardar") guardar();
  }
  b.addEventListener("pointerdown", function (e) {
    e.preventDefault();
    if (estado !== "jugando") { empezar(); return; }
    hacer();
    // Mantener pulsado izquierda/derecha: se sigue moviendo
    if (accion === "izquierda" || accion === "derecha") {
      repetir = setTimeout(function rep() { hacer(); repetir = setTimeout(rep, 55); }, 180);
    }
  });
  ["pointerup", "pointerleave", "pointercancel"].forEach(function (ev) {
    b.addEventListener(ev, function () { clearTimeout(repetir); repetir = null; });
  });
});

cartelEl.addEventListener("click", empezar);
document.addEventListener("visibilitychange", function () { if (document.hidden) pausar(); });

// Dibuja el tablero vacío de fondo mientras está el cartel de inicio
prepararPartida();
