/* =========================================================
   ROMPEBLOQUES (muro de bolitas)
   - Casi toda la pantalla es un muro de bolitas de neón.
     Solo queda un hueco pequeño abajo, donde está tu pala.
   - Cada golpe rompe la bolita y agrieta las de alrededor: te vas abriendo paso
     hasta meter la bola dentro del muro… y entonces arrasa.
   - Bolitas cian (1 golpe), ámbar (2) y rosa (3).
   - 8 niveles, 3 vidas. La bola acelera poco a poco.
   - A veces cae un poder: G (pala grande), M (multibola),
     F (fuego: atraviesa el muro sin rebotar).
   - Cuando queda muy poco muro, lo que queda explota solo.
   ========================================================= */

const ANCHO = 400;
const ALTO = 560;
const PALA_Y = 515;
const PALA_ALTO = 10;
const PALA_NORMAL = 74;
const PALA_GRANDE = 124;
const BOLA_R = 5;
const CELDA = 10;                 // separación entre bolitas
const COLUMNAS = ANCHO / CELDA;   // 40
const MURO_ARRIBA = 34;           // dónde empieza el muro
const R_PUNTO = 3.4;              // radio de cada bolita
const VIDAS = 3;
const PROB_PODER = 0.008;
const FINAL_AUTOMATICO = 0.02;    // con el 2 % del muro en pie, explota solo
const CLAVE_RECORD = "rompebloques-record";
const CLAVE_NIVEL = "rompebloques-nivel";

// Cada nivel: cuántas filas tiene el muro y cuántos golpes aguanta cada bolita (0 = hueco)
const NIVELES = [
  { filas: 28, golpes: function () { return 1; } },
  { filas: 31, golpes: function (c, f) { return f >= 12 && f <= 15 ? 2 : 1; } },
  { filas: 33, golpes: function (c, f) { return Math.abs(c - 19.5) + Math.abs(f - 16) < 9 ? 2 : 1; } },
  // Coraza dura abajo: cuesta entrar, pero dentro es blando
  { filas: 33, golpes: function (c, f) { return f >= 29 ? 2 : 1; } },
  { filas: 34, golpes: function (c, f) { return Math.hypot(c - 10, f - 14) < 5 || Math.hypot(c - 29, f - 14) < 5 ? 3 : 1; } },
  { filas: 35, golpes: function (c, f) { return (f + Math.round(Math.sin(c / 3) * 2) + 40) % 8 < 2 ? 2 : 1; } },
  // Caja fuerte: muro duro con una cámara vacía dentro
  { filas: 35, golpes: function (c, f) {
    if (f >= 8 && f <= 22 && c >= 12 && c <= 27) return f >= 11 && f <= 19 && c >= 15 && c <= 24 ? 0 : 3;
    return 1;
  } },
  { filas: 36, golpes: function (c, f) { return 1 + (Math.floor(f / 4) % 3); } },
];

const COLOR_GOLPES = { 1: [51, 240, 255], 2: [255, 176, 32], 3: [255, 61, 139] };

const PODERES = {
  grande: { letra: "G", color: [45, 252, 155], texto: "¡Pala grande!" },
  multi: { letra: "M", color: [51, 240, 255], texto: "¡Multibola!" },
  fuego: { letra: "F", color: [255, 138, 61], texto: "¡Bola de fuego!" },
};

// Elementos de la página
const lienzo = document.getElementById("lienzo");
const ctx = Lienzo.preparar(lienzo, ANCHO, ALTO);
const puntosEl = document.getElementById("puntos");
const nivelEl = document.getElementById("nivel");
const vidasEl = document.getElementById("vidas");
const recordEl = document.getElementById("record");
const cartelEl = document.getElementById("cartel");
const cartelTextoEl = document.getElementById("cartel-texto");
const cartelAyudaEl = document.getElementById("cartel-ayuda");

// El muro se dibuja en un lienzo aparte y solo se retoca cuando se rompe algo
// (dibujar mil bolitas en cada fotograma sería muy lento en el móvil)
const lienzoMuro = document.createElement("canvas");
const ctxMuro = Lienzo.preparar(lienzoMuro, ANCHO, ALTO);

// Estado
// "inicio", "listo" (bola en la pala), "jugando", "pausa", "pausaListo", "entreNiveles", "fin"
let estado = "inicio";
let pala, objetivoX, bolas, capsulas, particulas, textos;
let muro, filas, total, restantes;
let nivel, vidas, puntos, velBase, tiempoGrande, tiempoFuego, ultimoSonido = 0;
let teclas = { izquierda: false, derecha: false };
let record = Number(localStorage.getItem(CLAVE_RECORD)) || 0;
recordEl.textContent = record;

/* ---------- El muro ---------- */

function centroX(c) { return c * CELDA + CELDA / 2; }
function centroY(f) { return MURO_ARRIBA + f * CELDA + CELDA / 2; }

function cargarNivel() {
  const datos = NIVELES[nivel];
  filas = datos.filas;
  muro = new Int8Array(COLUMNAS * filas);
  total = 0;
  for (let f = 0; f < filas; f++) {
    for (let c = 0; c < COLUMNAS; c++) {
      const g = datos.golpes(c, f);
      muro[f * COLUMNAS + c] = g;
      if (g > 0) total++;
    }
  }
  restantes = total;
  velBase = 5.3 + nivel * 0.3;
  dibujarMuroEntero();
  ponerBolaEnPala();
  pintarMarcador();
}

function dibujarMuroEntero() {
  ctxMuro.clearRect(0, 0, ANCHO, ALTO);
  for (let f = 0; f < filas; f++) {
    for (let c = 0; c < COLUMNAS; c++) dibujarPunto(c, f);
  }
}

// Dibuja (o borra) una sola bolita en el lienzo del muro
function dibujarPunto(c, f) {
  const x = centroX(c);
  const y = centroY(f);
  ctxMuro.clearRect(x - CELDA / 2, y - CELDA / 2, CELDA, CELDA);
  const g = muro[f * COLUMNAS + c];
  if (g <= 0) return;
  const color = COLOR_GOLPES[g];
  ctxMuro.fillStyle = Lienzo.rgba(color, 0.16);   // halo suave
  ctxMuro.beginPath();
  ctxMuro.arc(x, y, CELDA / 2, 0, Math.PI * 2);
  ctxMuro.fill();
  ctxMuro.fillStyle = Lienzo.rgba(color, 0.95);   // bolita
  ctxMuro.beginPath();
  ctxMuro.arc(x, y, R_PUNTO, 0, Math.PI * 2);
  ctxMuro.fill();
}

/* ---------- Preparar ---------- */

function nuevaPartida() {
  nivel = 0;
  vidas = VIDAS;
  puntos = 0;
  pala = { x: ANCHO / 2, ancho: PALA_NORMAL };
  objetivoX = ANCHO / 2;
  cargarNivel();
}

function ponerBolaEnPala() {
  bolas = [{ x: pala.x, y: PALA_Y - BOLA_R - 1, vx: 0, vy: 0, rastro: [] }];
  capsulas = [];
  particulas = [];
  textos = [];
  tiempoGrande = 0;
  tiempoFuego = 0;
  estado = "listo";
  Efectos.alarma(vidas === 1);
}

function lanzar() {
  if (estado !== "listo") return;
  const angulo = (Math.random() - 0.5) * 0.8;
  bolas[0].vx = Math.sin(angulo) * velBase;
  bolas[0].vy = -Math.cos(angulo) * velBase;
  estado = "jugando";
  Efectos.sonido("rebote");
}

function pintarMarcador() {
  puntosEl.textContent = puntos;
  nivelEl.textContent = nivel + 1 + "/" + NIVELES.length;
  vidasEl.textContent = vidas;
}

function mostrarCartel(texto, ayuda) {
  cartelTextoEl.textContent = texto;
  cartelAyudaEl.textContent = ayuda || "";
  cartelEl.classList.remove("oculto");
}

function ocultarCartel() {
  cartelEl.classList.add("oculto");
}

/* ---------- Actualizar ---------- */

function actualizar(dt) {
  if (teclas.izquierda) objetivoX -= 8 * dt;
  if (teclas.derecha) objetivoX += 8 * dt;
  const anchoDeseado = tiempoGrande > 0 ? PALA_GRANDE : PALA_NORMAL;
  pala.ancho += (anchoDeseado - pala.ancho) * Math.min(1, 0.15 * dt);
  objetivoX = Math.max(pala.ancho / 2, Math.min(ANCHO - pala.ancho / 2, objetivoX));
  pala.x += (objetivoX - pala.x) * Math.min(1, 0.45 * dt);

  if (estado === "listo") {
    bolas[0].x = pala.x;
    bolas[0].y = PALA_Y - BOLA_R - 1;
    actualizarEfectos(dt);
    return;
  }

  tiempoGrande = Math.max(0, tiempoGrande - dt / 60);
  tiempoFuego = Math.max(0, tiempoFuego - dt / 60);

  for (const bola of bolas) moverBola(bola, dt);
  bolas = bolas.filter(function (b) { return b.y < ALTO + BOLA_R * 2; });
  if (!bolas.length) {
    perderVida();
    return;
  }

  for (const c of capsulas) {
    c.y += 2.6 * dt;
    if (c.y + 9 >= PALA_Y && c.y - 9 <= PALA_Y + PALA_ALTO && Math.abs(c.x - pala.x) < pala.ancho / 2 + 14) {
      c.cogida = true;
      activarPoder(c.tipo);
    }
  }
  capsulas = capsulas.filter(function (c) { return !c.cogida && c.y < ALTO + 20; });

  actualizarEfectos(dt);

  if (restantes <= Math.ceil(total * FINAL_AUTOMATICO)) barridoFinal();
  else actualizarAmbiente();
}

function moverBola(bola, dt) {
  const velocidad = Math.hypot(bola.vx, bola.vy);
  // A pasitos pequeños, para no saltarse ninguna bolita
  const pasos = Math.max(1, Math.ceil((velocidad * dt) / 3));
  for (let p = 0; p < pasos; p++) {
    bola.x += (bola.vx * dt) / pasos;
    bola.y += (bola.vy * dt) / pasos;

    if (bola.x < BOLA_R) { bola.x = BOLA_R; bola.vx = Math.abs(bola.vx); Efectos.sonido("rebote"); }
    if (bola.x > ANCHO - BOLA_R) { bola.x = ANCHO - BOLA_R; bola.vx = -Math.abs(bola.vx); Efectos.sonido("rebote"); }
    if (bola.y < BOLA_R) { bola.y = BOLA_R; bola.vy = Math.abs(bola.vy); }

    // Pala
    if (bola.vy > 0 && bola.y + BOLA_R >= PALA_Y && bola.y < PALA_Y + PALA_ALTO && Math.abs(bola.x - pala.x) <= pala.ancho / 2 + BOLA_R) {
      const golpe = Math.max(-1, Math.min(1, (bola.x - pala.x) / (pala.ancho / 2)));
      const angulo = golpe * 1.05;
      const v = Math.hypot(bola.vx, bola.vy);
      bola.vx = Math.sin(angulo) * v;
      bola.vy = -Math.cos(angulo) * v;
      bola.y = PALA_Y - BOLA_R;
      Efectos.sonido("rebote");
    }

    chocarConMuro(bola);
  }

  bola.rastro.push({ x: bola.x, y: bola.y });
  if (bola.rastro.length > 9) bola.rastro.shift();
}

// Busca la bolita más cercana (solo mira las casillas de alrededor)
function chocarConMuro(bola) {
  const muroAbajo = MURO_ARRIBA + filas * CELDA;
  if (bola.y - BOLA_R > muroAbajo || bola.y + BOLA_R < MURO_ARRIBA) return;
  const alcance = BOLA_R + R_PUNTO;
  const c0 = Math.max(0, Math.floor((bola.x - alcance) / CELDA));
  const c1 = Math.min(COLUMNAS - 1, Math.floor((bola.x + alcance) / CELDA));
  const f0 = Math.max(0, Math.floor((bola.y - alcance - MURO_ARRIBA) / CELDA));
  const f1 = Math.min(filas - 1, Math.floor((bola.y + alcance - MURO_ARRIBA) / CELDA));

  let mejor = -1;
  let mejorD2 = alcance * alcance;
  for (let f = f0; f <= f1; f++) {
    for (let c = c0; c <= c1; c++) {
      if (muro[f * COLUMNAS + c] <= 0) continue;
      const dx = bola.x - centroX(c);
      const dy = bola.y - centroY(f);
      const d2 = dx * dx + dy * dy;
      if (d2 < mejorD2) { mejorD2 = d2; mejor = f * COLUMNAS + c; }
    }
  }
  if (mejor < 0) return;

  const c = mejor % COLUMNAS;
  const f = Math.floor(mejor / COLUMNAS);
  const fuego = tiempoFuego > 0;
  if (!fuego) {
    // Rebote contra una bolita redonda: sale en ángulos variados
    const d = Math.sqrt(mejorD2) || 1;
    const nx = (bola.x - centroX(c)) / d;
    const ny = (bola.y - centroY(f)) / d;
    const vn = bola.vx * nx + bola.vy * ny;
    if (vn < 0) {
      bola.vx -= 2 * vn * nx;
      bola.vy -= 2 * vn * ny;
    }
    bola.x = centroX(c) + nx * alcance;
    bola.y = centroY(f) + ny * alcance;
    // Que nunca vaya casi en horizontal (se quedaría dando vueltas)
    const v = Math.hypot(bola.vx, bola.vy);
    if (Math.abs(bola.vy) < v * 0.3) {
      bola.vy = (bola.vy < 0 ? -1 : 1) * v * 0.3;
      bola.vx = (bola.vx < 0 ? -1 : 1) * Math.sqrt(v * v - bola.vy * bola.vy);
    }
  }
  // Cada golpe agrieta un trocito: la bolita tocada y las de alrededor
  for (let df = -1; df <= 1; df++) {
    for (let dc = -1; dc <= 1; dc++) {
      const cc = c + dc;
      const ff = f + df;
      if (cc < 0 || cc >= COLUMNAS || ff < 0 || ff >= filas) continue;
      if (muro[ff * COLUMNAS + cc] > 0) golpearPunto(cc, ff, fuego);
    }
  }

  // Cada golpe acelera un pelín las bolas (con un límite)
  const maxima = Math.min(9.5, velBase * 1.7);
  for (const b of bolas) {
    const v = Math.hypot(b.vx, b.vy);
    if (v > 0 && v < maxima) {
      b.vx *= 1.01;
      b.vy *= 1.01;
    }
  }
}

function golpearPunto(c, f, fuego) {
  const i = f * COLUMNAS + c;
  const antes = muro[i];
  muro[i] = fuego ? 0 : antes - 1;
  puntos += 5;
  dibujarPunto(c, f);

  const ahora = performance.now();
  if (muro[i] > 0) {
    if (ahora - ultimoSonido > 45) { Efectos.sonido("duro"); ultimoSonido = ahora; }
    return;
  }
  restantes--;
  puntos += 5 * antes;
  // Muchos golpes seguidos: el sonido se limita para que no sature
  if (ahora - ultimoSonido > 45) {
    Efectos.sonido("ladrillo", 1 - restantes / total);
    ultimoSonido = ahora;
  }
  explotar(centroX(c), centroY(f), COLOR_GOLPES[antes], 3);

  if (Math.random() < PROB_PODER && capsulas.length < 2) {
    const tipos = Object.keys(PODERES);
    capsulas.push({ x: centroX(c), y: centroY(f), tipo: tipos[Math.floor(Math.random() * tipos.length)] });
  }
  pintarMarcador();
}

// Cuando casi no queda muro, lo que queda explota de golpe
function barridoFinal() {
  for (let f = 0; f < filas; f++) {
    for (let c = 0; c < COLUMNAS; c++) {
      const i = f * COLUMNAS + c;
      if (muro[i] > 0) {
        explotar(centroX(c), centroY(f), COLOR_GOLPES[muro[i]], 8);
        puntos += 5 * muro[i];
        muro[i] = 0;
        dibujarPunto(c, f);
      }
    }
  }
  restantes = 0;
  nivelSuperado();
}

function activarPoder(tipo) {
  Efectos.sonido("poder");
  Efectos.vibrar(25);
  puntos += 25;
  textos.push({ x: pala.x, y: PALA_Y - 30, texto: PODERES[tipo].texto, vida: 1.3, color: "rgb(" + PODERES[tipo].color.join(",") + ")" });
  if (tipo === "grande") tiempoGrande = 12;
  if (tipo === "fuego") tiempoFuego = 6;
  if (tipo === "multi") {
    const nuevas = [];
    bolas.slice(0, 3).forEach(function (b) {
      [-0.4, 0.4].forEach(function (giro) {
        const c = Math.cos(giro);
        const s = Math.sin(giro);
        nuevas.push({ x: b.x, y: b.y, vx: b.vx * c - b.vy * s, vy: b.vx * s + b.vy * c, rastro: [] });
      });
    });
    bolas = bolas.concat(nuevas);
  }
  pintarMarcador();
}

function explotar(x, y, color, cantidad) {
  if (particulas.length > 400) return;
  for (let i = 0; i < cantidad; i++) {
    const a = Math.random() * Math.PI * 2;
    const v = 0.8 + Math.random() * 2.5;
    particulas.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, vida: 1, color: color });
  }
}

function actualizarEfectos(dt) {
  for (const p of particulas) {
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 0.08 * dt;
    p.vida -= 0.04 * dt;
  }
  particulas = particulas.filter(function (p) { return p.vida > 0; });
  for (const t of textos) {
    t.y -= 0.5 * dt;
    t.vida -= 0.018 * dt;
  }
  textos = textos.filter(function (t) { return t.vida > 0; });
}

function actualizarAmbiente() {
  const hecho = 1 - restantes / total;
  const bola = bolas[0];
  const rapidez = bola ? (Math.hypot(bola.vx, bola.vy) - velBase) / (velBase * 0.7) : 0;
  const calor = Math.max(0, Math.min(1, rapidez * 0.6 + hecho * 0.4));
  let tension = 0.08 + hecho * 0.3 + (vidas === 1 ? 0.25 : 0);
  if (bolas.some(function (b) { return b.vy > 0 && b.y > PALA_Y - 80 && Math.abs(b.x - pala.x) > pala.ancho / 2 + 20; })) tension += 0.1;
  Efectos.ambiente("rgb(" + Lienzo.calor(calor).join(",") + ")", tension);
}

/* ---------- Vidas, niveles y final ---------- */

function perderVida() {
  vidas--;
  pintarMarcador();
  Efectos.sonido("vida");
  Efectos.sacudir();
  Efectos.vibrar([80, 40, 80]);
  if (vidas <= 0) {
    finPartida(false);
    return;
  }
  ponerBolaEnPala();
  textos.push({ x: ANCHO / 2, y: PALA_Y - 70, texto: vidas === 1 ? "¡Última vida!" : "Te quedan " + vidas + " vidas", vida: 1.6, color: vidas === 1 ? "#ff3b4e" : "#ffb020" });
}

function nivelSuperado() {
  const extra = 250 + vidas * 50;
  puntos += extra;
  guardarNivel(nivel + 2);
  pintarMarcador();
  Efectos.alarma(false);
  if (nivel + 1 >= NIVELES.length) {
    finPartida(true);
    return;
  }
  estado = "entreNiveles";
  finEn = performance.now();
  Efectos.sonido("ganar");
  Efectos.confeti(70);
  Efectos.ambiente("var(--verde)", 0.1);
  mostrarCartel("¡Muro " + (nivel + 1) + " derribado!\n+" + extra + " puntos", "Toca para ir al nivel " + (nivel + 2));
}

function guardarNivel(n) {
  const alcanzado = Math.min(n, NIVELES.length);
  if (alcanzado > (Number(localStorage.getItem(CLAVE_NIVEL)) || 0)) localStorage.setItem(CLAVE_NIVEL, alcanzado);
}

function finPartida(ganada) {
  estado = "fin";
  finEn = performance.now();
  Efectos.alarma(false);
  guardarNivel(nivel + 1);
  let texto = ganada ? "¡Has derribado los 8 muros!\n" + puntos + " puntos" : "Fin de la partida\n" + puntos + " puntos";
  if (puntos > record) {
    record = puntos;
    localStorage.setItem(CLAVE_RECORD, record);
    recordEl.textContent = record;
    texto += " 🏆 ¡Récord!";
    Efectos.sonido("record");
    Efectos.confeti(ganada ? 220 : 150);
  } else if (ganada) {
    Efectos.sonido("ganar");
    Efectos.confeti(200);
  } else {
    Efectos.sonido("perder");
  }
  Efectos.ambiente(null, 0.15);
  if (typeof Ranking !== "undefined") Ranking.mostrar("rompebloques", puntos);
  mostrarCartel(texto, "Toca para jugar otra vez");
}

function pausar() {
  if (estado !== "jugando" && estado !== "listo") return;
  estado = estado === "jugando" ? "pausa" : "pausaListo";
  mostrarCartel("Pausa", "Toca para seguir");
}

let finEn = -9999;
function continuar() {
  if ((estado === "fin" || estado === "entreNiveles") && performance.now() - finEn < 800) return; // si tocabas rápido al perder, que se vea el resultado
  if (estado === "inicio" || estado === "fin") {
    nuevaPartida();
    ocultarCartel();
  } else if (estado === "entreNiveles") {
    nivel++;
    cargarNivel();
    ocultarCartel();
  } else if (estado === "pausa") {
    estado = "jugando";
    ocultarCartel();
  } else if (estado === "pausaListo") {
    estado = "listo";
    ocultarCartel();
  }
}

/* ---------- Dibujar ---------- */

function dibujar() {
  ctx.fillStyle = "#0b0b1d";
  ctx.fillRect(0, 0, ANCHO, ALTO);

  // El muro (ya dibujado aparte)
  ctx.drawImage(lienzoMuro, 0, 0, ANCHO, ALTO);

  // Línea que marca el hueco libre de abajo
  ctx.strokeStyle = "rgba(255,255,255,0.05)";
  ctx.setLineDash([4, 6]);
  ctx.beginPath();
  ctx.moveTo(0, PALA_Y + PALA_ALTO + 6);
  ctx.lineTo(ANCHO, PALA_Y + PALA_ALTO + 6);
  ctx.stroke();
  ctx.setLineDash([]);

  for (const p of particulas) {
    ctx.fillStyle = Lienzo.rgba(p.color, p.vida);
    ctx.fillRect(p.x - 1.2, p.y - 1.2, 2.4, 2.4);
  }

  for (const c of capsulas) {
    const poder = PODERES[c.tipo];
    ctx.save();
    ctx.shadowColor = Lienzo.rgba(poder.color, 1);
    ctx.shadowBlur = 14;
    ctx.fillStyle = Lienzo.rgba(poder.color, 0.3);
    ctx.strokeStyle = Lienzo.rgba(poder.color, 1);
    ctx.lineWidth = 2;
    redondeado(c.x - 15, c.y - 9, 30, 18, 9);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#fff";
    ctx.font = "900 13px 'Exo 2', sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(poder.letra, c.x, c.y + 1);
    ctx.restore();
  }

  // Pala
  const colorPala = tiempoGrande > 0 ? [45, 252, 155] : [51, 240, 255];
  ctx.save();
  ctx.shadowColor = Lienzo.rgba(colorPala, 1);
  ctx.shadowBlur = 18;
  ctx.fillStyle = Lienzo.rgba(colorPala, 0.3);
  ctx.strokeStyle = Lienzo.rgba(colorPala, 1);
  ctx.lineWidth = 3;
  redondeado(pala.x - pala.ancho / 2, PALA_Y, pala.ancho, PALA_ALTO, 5);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Bolas con estela
  const fuego = tiempoFuego > 0;
  for (const b of bolas) {
    b.rastro.forEach(function (r, i) {
      const f = i / b.rastro.length;
      ctx.fillStyle = Lienzo.rgba(fuego ? [255, 90, 40] : [51, 240, 255], f * (fuego ? 0.4 : 0.22));
      ctx.beginPath();
      ctx.arc(r.x, r.y, BOLA_R * (0.4 + f * 0.6), 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.save();
    ctx.shadowColor = fuego ? "#ff8a3d" : "#ffffff";
    ctx.shadowBlur = fuego ? 20 : 12;
    ctx.fillStyle = fuego ? "#ffb36b" : "#ffffff";
    ctx.beginPath();
    ctx.arc(b.x, b.y, BOLA_R, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Información arriba
  ctx.font = "800 12px 'Exo 2', sans-serif";
  ctx.textBaseline = "alphabetic";
  ctx.textAlign = "left";
  let y = 22;
  if (tiempoFuego > 0) { ctx.fillStyle = "#ff8a3d"; ctx.fillText("FUEGO " + Math.ceil(tiempoFuego) + "s", 8, y); y += 0; }
  if (tiempoGrande > 0) { ctx.fillStyle = "#2dfc9b"; ctx.fillText("PALA GRANDE " + Math.ceil(tiempoGrande) + "s", tiempoFuego > 0 ? 90 : 8, y); }
  ctx.textAlign = "right";
  ctx.fillStyle = "rgba(255,255,255,0.5)";
  ctx.fillText("Muro: " + Math.ceil((restantes / total) * 100) + "%", ANCHO - 8, 22);

  if (estado === "listo") {
    ctx.textAlign = "center";
    ctx.font = "800 13px 'Exo 2', sans-serif";
    ctx.fillStyle = "rgba(255,255,255,0.7)";
    ctx.fillText("Toca o pulsa espacio para lanzar", ANCHO / 2, PALA_Y - 30);
  }

  ctx.textAlign = "center";
  ctx.font = "900 17px 'Exo 2', sans-serif";
  for (const t of textos) {
    ctx.globalAlpha = Math.min(1, t.vida);
    ctx.fillStyle = t.color;
    ctx.shadowColor = t.color;
    ctx.shadowBlur = 10;
    ctx.fillText(t.texto, t.x, t.y);
  }
  ctx.globalAlpha = 1;
  ctx.shadowBlur = 0;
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

nuevaPartida();
estado = "inicio";
Efectos.ambiente("rgb(61,169,255)", 0.08);

Lienzo.bucle(function (dt) {
  if (estado === "jugando" || estado === "listo") actualizar(dt);
  dibujar();
});

/* ---------- Controles ---------- */

function apuntar(e) {
  objetivoX = Lienzo.aLogico(lienzo, ANCHO, ALTO, e.clientX, e.clientY).x;
}

lienzo.addEventListener("pointermove", function (e) {
  if (estado === "jugando" || estado === "listo") apuntar(e);
});
lienzo.addEventListener("pointerdown", function (e) {
  apuntar(e);
  if (estado === "listo") lanzar();
});

cartelEl.addEventListener("pointerdown", function (e) {
  e.preventDefault();
  continuar();
});

const TECLAS = { ArrowLeft: "izquierda", a: "izquierda", A: "izquierda", ArrowRight: "derecha", d: "derecha", D: "derecha" };
document.addEventListener("keydown", function (e) {
  if (TECLAS[e.key]) {
    e.preventDefault();
    teclas[TECLAS[e.key]] = true;
  } else if (e.key === " " || e.key === "Enter") {
    e.preventDefault();
    if (e.repeat) return;
    if (estado === "listo") lanzar();
    else if (estado === "jugando") pausar();
    else continuar();
  } else if (e.key === "p" || e.key === "P" || e.key === "Escape") {
    pausar();
  }
});
document.addEventListener("keyup", function (e) {
  if (TECLAS[e.key]) teclas[TECLAS[e.key]] = false;
});

document.addEventListener("visibilitychange", function () {
  if (document.hidden) pausar();
});
