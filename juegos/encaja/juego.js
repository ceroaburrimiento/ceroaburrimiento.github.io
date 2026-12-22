/* =========================================================
   ENCAJA (bloques que caen)
   - Tablero de 10 x 20. Las piezas caen; gíralas y colócalas.
   - Una fila completa se borra. 1/2/3/4 filas a la vez:
     100/300/500/800 puntos x nivel.
   - Cada 10 líneas sube el nivel y todo cae más rápido.
   - Ves las 3 siguientes piezas y puedes guardar una para luego.
   - Borrar con varias piezas seguidas da racha: 50 puntos extra
     por cada una, x nivel. El paisaje cambia con el nivel.
   Los bloques y paisajes están en dibujos.js.
   ========================================================= */

const COLS = 10;
const FILAS = 20;
const C = 24;                 // tamaño de una casilla
const ANCHO = 360;
const ALTO = FILAS * C;       // 480
const RETARDO_REPETIR = 170;  // ms con la tecla pulsada hasta que se repite
const PASO_REPETIR = 42;      // y cada cuánto se repite después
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
const ctx = Vida.lienzo(lienzo, ANCHO, ALTO);
const puntosEl = document.getElementById("puntos");
const lineasEl = document.getElementById("lineas");
const recordEl = document.getElementById("record");
const cartelEl = document.getElementById("cartel");
const cartelTextoEl = document.getElementById("cartel-texto");
const cartelAyudaEl = document.getElementById("cartel-ayuda");

let estado = "inicio"; // inicio, jugando, pausa, fin
let tablero, pieza, siguientes, bolsa, guardada, yaGuardo;
let puntos, lineas, nivel, caida, fijando, movimientosSuelo, borrando;
let racha, mejorRacha, superado;
let vistaX = 0, vistaY = 0;     // dónde se ve la pieza (sigue a la de verdad muy de cerca)
let desniveles = [];            // filas que aún están cayendo tras borrar (solo dibujo)
let destellos = [];             // bloques recién colocados
let estelas = [];               // columnas de luz al soltar
let fondoAntes = 0, mezclaFondo = 1, apagadas = 0;
const particulas = Vida.particulas(320);
const textos = Vida.textos();
const temblor = Vida.temblor();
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
  racha = 0;
  mejorRacha = 0;
  superado = false;
  desniveles = Array(FILAS).fill(0);
  destellos = [];
  estelas = [];
  fondoAntes = 0;
  mezclaFondo = 1;
  apagadas = 0;
  particulas.vaciar();
  textos.vaciar();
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
  vistaX = pieza.x;
  vistaY = pieza.y - 0.6;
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
  Vida.quitarFinal(cartelEl);
  cartelEl.classList.add("oculto");
  Efectos.sonido("ya");
}

function pausar() {
  if (estado !== "jugando") return;
  estado = "pausa";
  pulsada = null;
  bajando = 0;
  toque = null;
  Vida.quitarFinal(cartelEl);
  cartelTextoEl.textContent = "Pausa";
  cartelAyudaEl.textContent = "Toca para seguir";
  cartelEl.classList.remove("oculto");
}

function finDePartida() {
  estado = "fin";
  finEn = performance.now();
  const antes = record;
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
  temblor.dar(9);
  if (typeof Ranking !== "undefined") Ranking.mostrar("encaja", puntos);
  Efectos.ambiente("var(--cian)", 0);
  const falta = antes - puntos;
  const quedan = 10 - (lineas % 10);
  Vida.final(cartelEl, {
    datos: [["Líneas", lineas], ["Nivel", nivel], ["Récord", record]],
    nota: falta > 0 && falta <= Math.max(150, antes * 0.2) ? "¡Casi! Te han faltado " + falta + " puntos"
      : quedan === 1 ? "Te faltaba 1 línea para el nivel " + (nivel + 1)
      : "Te faltaban " + quedan + " líneas para el nivel " + (nivel + 1),
    alPulsar: empezar,
  });
  cartelTextoEl.textContent = (nuevo && puntos > 0 ? "¡Nuevo récord! 🏆\n" : "¡Se llenó!\n") + puntos + " puntos";
  cartelAyudaEl.textContent = "";
  setTimeout(function () { if (estado === "fin") cartelEl.classList.remove("oculto"); }, Vida.reducido ? 300 : 850);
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
  const desdeY = pieza.y;
  while (!choca(pieza.forma, pieza.x, pieza.y + 1)) {
    pieza.y++;
    n++;
  }
  if (n > 1) dejarEstela(desdeY);
  temblor.dar(Math.min(5, 1 + n * 0.25));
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
  let fuera = false;
  pieza.forma.forEach(function (fila, y) {
    fila.forEach(function (v, x) {
      if (!v) return;
      if (pieza.y + y < 0) fuera = true;
      else {
        tablero[pieza.y + y][pieza.x + x] = pieza.tipo;
        destellos.push({ x: pieza.x + x, y: pieza.y + y, t: 0 });
        if (choca([[1]], pieza.x + x, pieza.y + y + 1)) polvo(pieza.x + x, pieza.y + y + 1);
      }
    });
  });
  if (fuera) {
    finDePartida();
    return;
  }
  const llenas = [];
  for (let y = 0; y < FILAS; y++) if (tablero[y].every(Boolean)) llenas.push(y);
  if (llenas.length) {
    borrando = { filas: llenas, desde: performance.now(), rotas: 0 };
    destellos = [];
    racha++;
    mejorRacha = Math.max(mejorRacha, racha);
    const extra = racha > 1 ? 50 * (racha - 1) * nivel : 0;
    const ganados = PUNTOS_LINEAS[llenas.length] * nivel + extra;
    puntos += ganados;
    const nombres = ["", "", "¡Doble!", "¡Triple!", "¡ENCAJA! ×4"];
    const medio = (llenas[0] + llenas.length / 2) * C;
    textos.decir(COLS * C / 2, medio, (nombres[llenas.length] ? nombres[llenas.length] + " " : "") + "+" + ganados, llenas.length >= 4 ? "#2dfc9b" : "#ffd23f", llenas.length >= 4 ? 25 : 20);
    if (racha > 1) textos.decir(COLS * C / 2, medio + 28, "Racha ×" + racha, "#ff8ac0", 17);
    if (!superado && record > 0 && puntos > record) {
      superado = true;
      textos.decir(COLS * C / 2, 90, "¡Récord superado!", "#2dfc9b", 21);
    }
    Efectos.sonido(llenas.length >= 4 ? "record" : "combo", llenas.length + Math.min(6, racha - 1));
    Efectos.vibrar(llenas.length >= 4 ? [40, 30, 40] : 25);
    temblor.dar(2 + llenas.length * 2);
  } else {
    racha = 0;
    Efectos.sonido("pieza");
    nuevaPieza();
  }
  pintarMarcador();
}

// Polvillo donde la pieza se apoya
function polvo(x, y) {
  for (let i = 0; i < 2; i++) {
    particulas.lanzar({ tipo: "humo", x: (x + Math.random()) * C, y: y * C - 1, vx: (Math.random() - 0.5) * 1.6, vy: -Math.random() * 0.5, color: "210,225,255", tam: 2.4, vida: 18, alfa: 0.22, roce: 0.92 });
  }
}

// Columnas de luz al soltar la pieza de golpe
function dejarEstela(desdeY) {
  for (let x = 0; x < pieza.forma.length; x++) {
    for (let y = 0; y < pieza.forma.length; y++) {
      if (!pieza.forma[y][x]) continue;
      estelas.push({ x: pieza.x + x, y0: Math.max(0, desdeY + y), y1: pieza.y + y, color: PIEZAS[pieza.tipo].color, t: 0 });
      break;
    }
  }
}

// El cristal de una casilla salta en trozos
function romper(x, y) {
  const tipo = tablero[y][x];
  if (!tipo) return;
  const rgb = PIEZAS[tipo].color.join(",");
  const cx = (x + 0.5) * C;
  const cy = (y + 0.5) * C;
  for (let i = 0; i < 4; i++) {
    particulas.lanzar({ tipo: "trozo", x: cx, y: cy, vx: (Math.random() - 0.5) * 5, vy: -Math.random() * 3.6, color: i ? rgb : "255,255,255", tam: 3 + Math.random() * 5, vida: 30 + Math.random() * 22, gravedad: 0.24 });
  }
  particulas.lanzar({ tipo: "luz", x: cx, y: cy, color: rgb, tam: 30, vida: 14 });
}

function terminarBorrado() {
  const llenas = borrando.filas;
  llenas.forEach(function (fy) {
    tablero.splice(fy, 1);
    tablero.unshift(Array(COLS).fill(null));
  });
  // Las filas de arriba caen a su sitio con un pequeño bote
  desniveles = desniveles.map(function (v, y) {
    let baja = 0;
    let destino = y;
    for (let k = llenas.length - 1; k >= 0; k--) if (llenas[k] + baja >= destino) baja++;
    return Vida.reducido ? 0 : baja * C;
  });
  const antes = nivel;
  lineas += llenas.length;
  nivel = Math.floor(lineas / 10) + 1;
  if (nivel > antes) {
    fondoAntes = antes - 1;
    mezclaFondo = Vida.reducido ? 1 : 0;
    textos.decir(COLS * C / 2, 200, "¡Nivel " + nivel + "!", "#2dfc9b", 28);
    Efectos.sonido("poder");
    for (let i = 0; i < 26; i++) particulas.lanzar({ tipo: "chispa", x: Math.random() * COLS * C, y: ALTO, vx: 0, vy: -4 - Math.random() * 7, color: DibujosEncaja.luz(nivel - 1), tam: 2, vida: 40 });
  }
  borrando = null;
  pintarMarcador();
  nuevaPieza();
}

/* ---------- Bucle ---------- */

function actualizar(dt, ahora) {
  if (estado !== "jugando") return;
  if (borrando) {
    // Las filas se rompen del centro a los lados
    const van = Math.min(5, Math.floor((ahora - borrando.desde) / 38) + 1);
    while (borrando.rotas < van) {
      const k = borrando.rotas++;
      borrando.filas.forEach(function (fy) { romper(4 - k, fy); romper(5 + k, fy); });
    }
    if (ahora - borrando.desde > 260) terminarBorrado();
    return;
  }
  // Teclas mantenidas: izquierda y derecha se repiten; abajo baja seguido
  if (pulsada && ahora >= pulsada.sigue) {
    mover(pulsada.dx);
    pulsada.sigue = ahora + PASO_REPETIR;
  }
  if (bajando && ahora >= bajando) {
    bajar(true);
    bajando = ahora + PASO_REPETIR;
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

function ponerBloque(d, x, y) { ctx.drawImage(d.c, x, y, d.ancho, d.alto); }

function dibujarForma(tipo, cx, cy, tam) {
  const forma = PIEZAS[tipo].forma;
  const d = DibujosEncaja.bloque(PIEZAS[tipo].color, tam);
  let minX = 9, maxX = -1, minY = 9, maxY = -1;
  forma.forEach(function (f, y) { f.forEach(function (v, x) {
    if (v) { minX = Math.min(minX, x); maxX = Math.max(maxX, x); minY = Math.min(minY, y); maxY = Math.max(maxY, y); }
  }); });
  const x0 = cx - ((maxX - minX + 1) * tam) / 2;
  const y0 = cy - ((maxY - minY + 1) * tam) / 2;
  forma.forEach(function (f, y) { f.forEach(function (v, x) {
    if (v) ponerBloque(d, x0 + (x - minX) * tam, y0 + (y - minY) * tam);
  }); });
}

function alturaMonton() {
  for (let y = 0; y < FILAS; y++) if (tablero[y].some(Boolean)) return FILAS - y;
  return 0;
}

function dibujar(dt, ahora) {
  const an = COLS * C;
  const tema = nivel - 1;
  const rgb = DibujosEncaja.luz(tema);
  ctx.save();
  ctx.clearRect(0, 0, ANCHO, ALTO);

  /* El tablero */
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, an, ALTO);
  ctx.clip();
  if (mezclaFondo < 1) {
    ponerBloque(DibujosEncaja.fondo(fondoAntes), 0, 0);
    ctx.globalAlpha = mezclaFondo;
    mezclaFondo = Math.min(1, mezclaFondo + dt * 0.025);
  }
  ponerBloque(DibujosEncaja.fondo(tema), 0, 0);
  ctx.globalAlpha = 1;
  temblor.aplicar(ctx, dt);

  // Estelas de luz al soltar
  estelas.forEach(function (e) {
    e.t += dt;
    const f = 1 - e.t / 16;
    if (f <= 0) return;
    const g = ctx.createLinearGradient(0, e.y0 * C, 0, (e.y1 + 1) * C);
    g.addColorStop(0, Vida.css(e.color, 0));
    g.addColorStop(1, Vida.css(Vida.tono(e.color, 0.4), 0.55 * f));
    ctx.fillStyle = g;
    ctx.fillRect(e.x * C + 2, e.y0 * C, C - 4, (e.y1 - e.y0) * C);
  });
  estelas = estelas.filter(function (e) { return e.t < 16; });

  // Bloques colocados
  if (estado === "fin" && !Vida.reducido) apagadas = Math.min(FILAS, apagadas + dt * 0.5);
  for (let y = 0; y < FILAS; y++) {
    if (desniveles[y] > 0) desniveles[y] = Math.max(0, desniveles[y] - dt * (3 + (C * 4 - Math.min(C * 4, desniveles[y])) * 0.06));
    for (let x = 0; x < COLS; x++) {
      const tipo = tablero[y][x];
      if (!tipo) continue;
      if (borrando && borrando.filas.indexOf(y) >= 0) {
        const lejos = x < 5 ? 4 - x : x - 5;
        if (lejos < borrando.rotas) continue; // ya ha saltado
      }
      const d = FILAS - y <= apagadas ? DibujosEncaja.gris(C) : DibujosEncaja.bloque(PIEZAS[tipo].color, C);
      ponerBloque(d, x * C, y * C - desniveles[y]);
    }
    if (borrando && borrando.filas.indexOf(y) >= 0) {
      const t = Math.min(1, (ahora - borrando.desde) / 260);
      Vida.luz(ctx, an / 2, (y + 0.5) * C, 40 + t * 150, "255,255,255", 0.8 * (1 - t));
      ctx.fillStyle = "rgba(255,255,255," + 0.55 * (1 - t) + ")";
      ctx.fillRect(0, y * C + (C / 2) * t, an, C * (1 - t));
    }
  }
  // Brillo de la pieza recién puesta
  destellos.forEach(function (e) {
    e.t += dt;
    ctx.fillStyle = "rgba(255,255,255," + Math.max(0, 0.6 * (1 - e.t / 12)) + ")";
    Vida.redondo(ctx, e.x * C + 1, e.y * C + 1, C - 2, C - 2, 4);
    ctx.fill();
  });
  destellos = destellos.filter(function (e) { return e.t < 12; });

  // La pieza que cae y el sitio donde va a caer
  if (estado !== "fin" && !borrando && pieza) {
    const color = PIEZAS[pieza.tipo].color;
    let sy = pieza.y;
    while (!choca(pieza.forma, pieza.x, sy + 1)) sy++;
    const k = Vida.reducido ? 1 : 1 - Math.pow(0.42, dt);
    vistaX += (pieza.x - vistaX) * k;
    vistaY += (pieza.y - vistaY) * k;
    const sombra = DibujosEncaja.fantasma(color, C);
    const d = DibujosEncaja.bloque(color, C);
    let sx = 0, sumaY = 0, n = 0;
    pieza.forma.forEach(function (f, y) { f.forEach(function (v, x) {
      if (!v) return;
      if (sy + y >= 0) ponerBloque(sombra, (pieza.x + x) * C, (sy + y) * C);
      sx += x; sumaY += y; n++;
    }); });
    Vida.luz(ctx, (vistaX + sx / n + 0.5) * C, (vistaY + sumaY / n + 0.5) * C, 62, color.join(","), 0.5);
    pieza.forma.forEach(function (f, y) { f.forEach(function (v, x) {
      if (v) ponerBloque(d, (vistaX + x) * C, (vistaY + y) * C);
    }); });
    // Aviso: está apoyada y se va a quedar fija
    if (fijando && estado === "jugando") {
      const f = Math.min(1, (ahora - fijando) / RETARDO_FIJAR);
      ctx.fillStyle = "rgba(255,255,255," + 0.32 * f + ")";
      pieza.forma.forEach(function (fila, y) { fila.forEach(function (v, x) {
        if (v) ctx.fillRect((vistaX + x) * C + 2, (vistaY + y) * C + 2, C - 4, C - 4);
      }); });
    }
  }

  particulas.actualizar(dt);
  particulas.dibujar(ctx);

  // Luz roja arriba cuando el montón sube demasiado
  const alto = alturaMonton();
  if (alto > 13 && estado !== "inicio") {
    const pulso = Vida.reducido ? 0.7 : 0.6 + 0.4 * Math.sin(ahora / 170);
    const g = ctx.createLinearGradient(0, 0, 0, 130);
    g.addColorStop(0, "rgba(255,40,60," + Math.min(0.6, (alto - 13) * 0.09) * pulso + ")");
    g.addColorStop(1, "rgba(255,40,60,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, an, 130);
  }
  textos.actualizar(dt);
  textos.dibujar(ctx, an);
  ctx.restore();

  /* La caja de la derecha */
  ponerBloque(DibujosEncaja.panel(), an, 0);
  const g = ctx.createLinearGradient(an - 5, 0, an + 5, 0); // canto de luz entre tablero y caja
  g.addColorStop(0, "rgba(" + rgb + ",0)");
  g.addColorStop(0.5, "rgba(" + rgb + ",.95)");
  g.addColorStop(1, "rgba(" + rgb + ",0)");
  ctx.fillStyle = g;
  ctx.fillRect(an - 5, 0, 10, ALTO);

  const cx = 300;
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  function titulo(t, y) {
    ctx.fillStyle = "#b9bee6";
    ctx.font = "800 11px 'Exo 2', sans-serif";
    ctx.fillText(t, cx, y);
  }
  titulo("SIGUEN", 17);
  siguientes.forEach(function (t, i) { dibujarForma(t, cx, 56 + i * 50, i === 0 ? 19 : 14); });
  titulo("GUARDADA", 197);
  if (guardada) {
    ctx.globalAlpha = yaGuardo ? 0.35 : 1;
    dibujarForma(guardada, cx, 235, 16);
    ctx.globalAlpha = 1;
  }
  titulo("NIVEL", 288);
  Vida.luz(ctx, cx, 308, 36, rgb, 0.4);
  ctx.fillStyle = "#fff";
  ctx.font = "900 32px 'Exo 2', sans-serif";
  ctx.fillText(nivel, cx, 320);
  // Diez luces: cuántas líneas llevas para el siguiente nivel
  titulo("PARA SUBIR", 345);
  for (let i = 0; i < 10; i++) {
    const x = 255 + (i % 5) * 18.5;
    const y = 353 + Math.floor(i / 5) * 14;
    const puesta = i < lineas % 10;
    ctx.fillStyle = puesta ? "rgb(" + rgb + ")" : "rgba(0,0,0,.45)";
    Vida.redondo(ctx, x, y, 15.5, 10, 3);
    ctx.fill();
    ctx.strokeStyle = puesta ? "rgba(255,255,255,.55)" : "rgba(255,255,255,.13)";
    ctx.lineWidth = 1;
    ctx.stroke();
  }
  ctx.restore();
}

Lienzo.bucle(function (dt, ahora) {
  if (estado === "jugando") Vida.medir(dt);
  actualizar(dt, ahora);
  dibujar(dt, ahora);
});

Vida.botonPausa(pausar);

/* ---------- Teclado ---------- */

// Izquierda, derecha y abajo se repiten con el reloj del juego (así responden igual en
// todos los ordenadores). Girar y soltar hacen una sola cosa por pulsación.
let pulsada = null;    // { tecla, dx, sigue }
let bajando = 0;       // a partir de qué momento baja otra casilla
document.addEventListener("keydown", function (e) {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
  if (estado !== "jugando") {
    if ((k === " " || k === "Enter") && !(e.target.closest && e.target.closest("button, a, input, select"))) {
      e.preventDefault();
      if (!e.repeat) empezar();
    }
    return;
  }
  const usada = ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", " "].indexOf(k) >= 0;
  if (usada) e.preventDefault();
  if (e.repeat) return;
  if (k === "ArrowLeft" || k === "a" || k === "ArrowRight" || k === "d") {
    const dx = k === "ArrowLeft" || k === "a" ? -1 : 1;
    mover(dx);
    pulsada = { tecla: k, dx: dx, sigue: performance.now() + RETARDO_REPETIR };
  }
  else if (k === "ArrowUp" || k === "x" || k === "w") girar(1);
  else if (k === "z") girar(-1);
  else if (k === "ArrowDown" || k === "s") { bajar(true); bajando = performance.now() + PASO_REPETIR * 2; }
  else if (k === " ") soltar();
  else if (k === "c" || k === "Shift") guardar();
  else if (k === "p" || k === "Escape") pausar();
});
document.addEventListener("keyup", function (e) {
  const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
  if (pulsada && pulsada.tecla === k) pulsada = null;
  if (k === "ArrowDown" || k === "s") bajando = 0;
});
window.addEventListener("blur", function () { pulsada = null; bajando = 0; });

/* ---------- Gestos en la pantalla ---------- */

let toque = null;
lienzo.addEventListener("pointerdown", function (e) {
  if (estado !== "jugando") return;
  const p = Lienzo.aLogico(lienzo, ANCHO, ALTO, e.clientX, e.clientY);
  toque = { x0: p.x, y0: p.y, x: p.x, y: p.y, t: performance.now(), movido: false, pieza: pieza };
  lienzo.setPointerCapture(e.pointerId);
});

lienzo.addEventListener("pointermove", function (e) {
  if (!toque || estado !== "jugando") return;
  const p = Lienzo.aLogico(lienzo, ANCHO, ALTO, e.clientX, e.clientY);
  // Cada casilla que arrastras de lado, la pieza se mueve una
  while (p.x - toque.x > C * 0.9) { mover(1); toque.x += C * 0.9; toque.movido = true; }
  while (toque.x - p.x > C * 0.9) { mover(-1); toque.x -= C * 0.9; toque.movido = true; }
  // Arrastrar despacio hacia abajo la baja poco a poco
  // (si esa pieza ya se ha quedado fija, la siguiente no baja hasta que levantes el dedo)
  if (toque.pieza !== pieza) toque.y = Math.max(toque.y, p.y);
  while (p.y - toque.y > C) { bajar(true); toque.y += C; toque.movido = true; }
});

lienzo.addEventListener("pointerup", function (e) {
  if (!toque) return;
  const p = Lienzo.aLogico(lienzo, ANCHO, ALTO, e.clientX, e.clientY);
  const tiempo = performance.now() - toque.t;
  const dy = p.y - toque.y0;
  const dx = p.x - toque.x0;
  if (toque.pieza !== pieza) { /* gesto de la pieza anterior */ }
  else if (tiempo < 260 && dy > 50 && Math.abs(dy) > Math.abs(dx) * 1.5) soltar();          // deslizar rápido abajo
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
