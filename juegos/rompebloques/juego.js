/* =========================================================
   ROMPEBLOQUES
   - Casi toda la pantalla es un muro de ladrillitos.
     Solo queda un hueco pequeño abajo, donde está tu pala.
   - Cada golpe rompe el ladrillo y agrieta los de alrededor: te vas
     abriendo paso hasta meter la bola dentro del muro… y entonces arrasa.
   - Cristal (1 golpe), metal (2) y rubí (3).
   - Detrás de cada muro hay un paisaje escondido.
   - 8 niveles, 3 vidas. La bola acelera poco a poco.
   - A veces cae un poder: G (pala grande), M (multibola), F (fuego:
     atraviesa el muro), L (láser) y B (bola explosiva).
   - Cuando queda muy poco muro, lo que queda explota solo.
   Los dibujos están en dibujos.js.
   ========================================================= */

const ANCHO = 400;
const ALTO = 560;
const PALA_Y = 515;
const PALA_ALTO = 13;
const PALA_NORMAL = 74;
const PALA_GRANDE = 124;
const BOLA_R = 5;
const CELDA = 10;                 // separación entre bolitas
const COLUMNAS = ANCHO / CELDA;   // 40
const MURO_ARRIBA = 34;           // dónde empieza el muro
const R_PUNTO = 3.4;              // radio de choque de cada ladrillito
const VIDAS = 3;
const PROB_PODER = 0.009;
const FINAL_AUTOMATICO = 0.02;    // con el 2 % del muro en pie, explota solo
const CLAVE_RECORD = "rompebloques-record";
const CLAVE_NIVEL = "rompebloques-nivel";
const D = RompeDibujos;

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
  laser: { letra: "L", color: [255, 80, 120], texto: "¡Láser!" },
  bomba: { letra: "B", color: [176, 112, 255], texto: "¡Bola explosiva!" },
};

// Elementos de la página
const lienzo = document.getElementById("lienzo");
const ctx = Vida.lienzo(lienzo, ANCHO, ALTO);
const particulas = Vida.particulas(280);
const textos = Vida.textos();
const temblor = Vida.temblor();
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
const ctxMuro = Vida.lienzo(lienzoMuro, ANCHO, ALTO);
const lienzoSombra = document.createElement("canvas"); // la silueta del muro, para su sombra
lienzoSombra.width = ANCHO; lienzoSombra.height = ALTO;
const ctxSombra = lienzoSombra.getContext("2d");
const empiezaEl = document.getElementById("empieza");

// Estado
// "inicio", "listo" (bola en la pala), "jugando", "pausa", "pausaListo", "entreNiveles", "fin"
let estado = "inicio";
let pala, objetivoX, bolas, capsulas, disparos = [], ondas = [];
let material, tocadas, reloj = 0, golpePala = 0, revela = 0;
let racha = 0, mejorRacha = 0, rotos = 0, tiempoLaser = 0, tiempoBomba = 0, recarga = 0;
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
  tocadas = new Uint8Array(COLUMNAS * filas);
  material = D.materiales(nivel, ANCHO, filas * CELDA);
  revela = 0;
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
  ctxSombra.clearRect(0, 0, ANCHO, ALTO);
  ctxSombra.fillStyle = "#02020e";
  for (let f = 0; f < filas; f++) {
    for (let c = 0; c < COLUMNAS; c++) dibujarPunto(c, f);
  }
}

function hay(c, f) { return c >= 0 && c < COLUMNAS && f >= 0 && f < filas && muro[f * COLUMNAS + c] > 0; }

// Dibuja (o borra) un solo ladrillito en el lienzo del muro, con los cantos que quedan al aire
function dibujarPunto(c, f) {
  const x = c * CELDA;
  const y = MURO_ARRIBA + f * CELDA;
  ctxMuro.clearRect(x, y, CELDA, CELDA);
  const i = f * COLUMNAS + c, g = muro[i];
  if (g <= 0) { ctxSombra.clearRect(x, y, CELDA, CELDA); return; }
  ctxSombra.fillRect(x, y, CELDA, CELDA);
  ctxMuro.drawImage(material[g].c, x * 2, f * CELDA * 2, CELDA * 2, CELDA * 2, x, y, CELDA, CELDA);
  if (tocadas[i]) { // grietas de los que ya han recibido un golpe
    ctxMuro.strokeStyle = "rgba(10,2,20,.75)"; ctxMuro.lineWidth = 1;
    const k = (c * 7 + f * 13) % 4;
    ctxMuro.beginPath(); ctxMuro.moveTo(x + 1 + k, y); ctxMuro.lineTo(x + 5, y + 5); ctxMuro.lineTo(x + 2 + k, y + 10); ctxMuro.moveTo(x + 5, y + 5); ctxMuro.lineTo(x + 10, y + 3 + k); ctxMuro.stroke();
  }
  if (!hay(c, f - 1)) { ctxMuro.fillStyle = "rgba(255,255,255,.6)"; ctxMuro.fillRect(x, y, CELDA, 1.4); }
  if (!hay(c - 1, f) && c > 0) { ctxMuro.fillStyle = "rgba(255,255,255,.32)"; ctxMuro.fillRect(x, y, 1.4, CELDA); }
  if (!hay(c, f + 1)) { ctxMuro.fillStyle = "rgba(0,0,16,.62)"; ctxMuro.fillRect(x, y + CELDA - 2.4, CELDA, 2.4); }
  if (!hay(c + 1, f) && c < COLUMNAS - 1) { ctxMuro.fillStyle = "rgba(0,0,16,.45)"; ctxMuro.fillRect(x + CELDA - 1.8, y, 1.8, CELDA); }
}

// Al romper uno, los vecinos enseñan un canto nuevo
function repintar(c, f) {
  dibujarPunto(c, f);
  [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) { if (hay(c + d[0], f + d[1])) dibujarPunto(c + d[0], f + d[1]); });
}

/* ---------- Preparar ---------- */

function nuevaPartida() {
  nivel = Math.max(0, (Number(empiezaEl.value) || 1) - 1);
  vidas = VIDAS;
  puntos = 0;
  racha = mejorRacha = rotos = 0;
  pala = { x: ANCHO / 2, ancho: PALA_NORMAL };
  objetivoX = ANCHO / 2;
  cargarNivel();
}

function ponerBolaEnPala() {
  bolas = [{ x: pala.x, y: PALA_Y - BOLA_R - 1, vx: 0, vy: 0, rastro: [] }];
  capsulas = [];
  disparos = [];
  tiempoGrande = tiempoFuego = tiempoLaser = tiempoBomba = 0;
  racha = 0;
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
  const n = nivel + 1 + "/" + NIVELES.length;
  if (puntosEl.textContent !== String(puntos)) puntosEl.textContent = puntos;
  if (nivelEl.textContent !== n) nivelEl.textContent = n;
  if (vidasEl.textContent !== String(vidas)) vidasEl.textContent = vidas;
}

function mostrarCartel(texto, ayuda) {
  cartelTextoEl.textContent = texto;
  cartelAyudaEl.textContent = ayuda || "";
  cartelEl.classList.remove("oculto");
}

function ocultarCartel() {
  Vida.quitarFinal(cartelEl);
  cartelEl.classList.add("oculto");
}

/* ---------- Actualizar ---------- */

function actualizar(dt) {
  if (teclas.izquierda) objetivoX -= 8 * dt;
  if (teclas.derecha) objetivoX += 8 * dt;
  const anchoDeseado = tiempoGrande > 0 ? PALA_GRANDE : PALA_NORMAL;
  pala.ancho += (anchoDeseado - pala.ancho) * Math.min(1, 0.15 * dt);
  objetivoX = Math.max(pala.ancho / 2, Math.min(ANCHO - pala.ancho / 2, objetivoX));
  pala.x += (objetivoX - pala.x) * Math.min(1, 0.65 * dt);

  if (estado === "listo") {
    bolas[0].x = pala.x;
    bolas[0].y = PALA_Y - BOLA_R - 1;
    return;
  }

  tiempoGrande = Math.max(0, tiempoGrande - dt / 60);
  tiempoFuego = Math.max(0, tiempoFuego - dt / 60);
  tiempoBomba = Math.max(0, tiempoBomba - dt / 60);
  tiempoLaser = Math.max(0, tiempoLaser - dt / 60);
  if (tiempoLaser > 0 && (recarga -= dt) <= 0) {
    recarga = 15;
    [-1, 1].forEach(function (l) { disparos.push({ x: pala.x + l * (pala.ancho / 2 - 9), y: PALA_Y - 8 }); });
    Efectos.sonido("clic");
  }
  for (const d of disparos) {
    d.y -= 11 * dt;
    const c = Math.max(0, Math.min(COLUMNAS - 1, Math.floor(d.x / CELDA))), f = Math.floor((d.y - MURO_ARRIBA) / CELDA);
    for (let k = f + 1; k >= f; k--) if (!d.fuera && hay(c, k)) { d.fuera = true; romperAlrededor(c, k, false, 1); }
    if (d.y < 0) d.fuera = true;
  }
  disparos = disparos.filter(function (d) { return !d.fuera; });

  for (const bola of bolas) moverBola(bola, dt);
  bolas = bolas.filter(function (b) { return b.y < ALTO + BOLA_R * 2; });
  if (!bolas.length) {
    perderVida();
    return;
  }

  for (const c of capsulas) {
    c.y += 2.4 * dt;
    if (c.y + 9 >= PALA_Y && c.y - 9 <= PALA_Y + PALA_ALTO && Math.abs(c.x - pala.x) < pala.ancho / 2 + 14) {
      c.cogida = true;
      activarPoder(c.tipo);
    }
  }
  capsulas = capsulas.filter(function (c) { return !c.cogida && c.y < ALTO + 20; });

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
      golpePala = 1;
      racha = 0;
      particulas.explotar(bola.x, PALA_Y, 5, "150,240,255", 2.6);
      Efectos.sonido("rebote");
    }

    chocarConMuro(bola);
  }

  bola.rastro.push({ x: bola.x, y: bola.y });
  if (bola.rastro.length > 13) bola.rastro.shift();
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
  if (tiempoBomba > 0) {
    romperAlrededor(c, f, true, 3);
    ondas.push({ x: centroX(c), y: centroY(f), t: 0, rgb: "190,120,255" });
    temblor.dar(5);
  } else romperAlrededor(c, f, fuego, 1);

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

// Cada golpe agrieta un trocito: el ladrillo tocado y los de alrededor
function romperAlrededor(c, f, deGolpe, radio) {
  for (let df = -radio; df <= radio; df++) {
    for (let dc = -radio; dc <= radio; dc++) {
      if (radio > 1 && Math.hypot(df, dc) > radio + 0.3) continue;
      if (hay(c + dc, f + df)) golpearPunto(c + dc, f + df, deGolpe);
    }
  }
}

function golpearPunto(c, f, fuego) {
  const i = f * COLUMNAS + c;
  const antes = muro[i];
  muro[i] = fuego ? 0 : antes - 1;
  puntos += 5;
  tocadas[i] = 1;
  repintar(c, f);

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
  rotos++;
  racha++;
  mejorRacha = Math.max(mejorRacha, racha);
  if (racha === 60 || racha === 120 || racha === 250 || racha === 500) {
    textos.decir(ANCHO / 2, MURO_ARRIBA + filas * CELDA + 30, "¡Arrasas! " + racha, "#ffd54a", 27);
    Efectos.sonido("estrella");
  }
  explotar(centroX(c), centroY(f), colorDe(antes), 1.4);

  if (Math.random() < PROB_PODER && capsulas.length < 2) {
    const tipos = Object.keys(PODERES);
    capsulas.push({ x: centroX(c), y: centroY(f), tipo: tipos[Math.floor(Math.random() * tipos.length)] });
  }
  pintarMarcador();
}

function colorDe(g) { return g === 1 ? D.PAISAJES[nivel].muro : COLOR_GOLPES[g]; }

// Cuando casi no queda muro, lo que queda explota de golpe
function barridoFinal() {
  for (let f = 0; f < filas; f++) {
    for (let c = 0; c < COLUMNAS; c++) {
      const i = f * COLUMNAS + c;
      if (muro[i] > 0) {
        explotar(centroX(c), centroY(f), colorDe(muro[i]), 5);
        rotos++;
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
  const rgb = PODERES[tipo].color.join(",");
  textos.decir(pala.x, PALA_Y - 40, PODERES[tipo].texto, "rgb(" + rgb + ")", 23);
  particulas.explotar(pala.x, PALA_Y, 18, rgb, 6);
  ondas.push({ x: pala.x, y: PALA_Y, t: 0, rgb: rgb });
  if (tipo === "grande") tiempoGrande = 12;
  if (tipo === "fuego") tiempoFuego = 6;
  if (tipo === "laser") { tiempoLaser = 7; recarga = 0; }
  if (tipo === "bomba") tiempoBomba = 6;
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

// Trozos que caen y alguna chispa
function explotar(x, y, color, cuantos) {
  const rgb = color.join(",");
  for (let i = 0; i < cuantos; i++) {
    if (Math.random() > cuantos - i) break;
    particulas.lanzar({ tipo: "trozo", x: x, y: y, vx: (Math.random() - 0.5) * 5, vy: -Math.random() * 4, tam: 2.5 + Math.random() * 4.5, vida: 38, color: rgb, gravedad: 0.26 });
  }
  if (Math.random() < 0.4) particulas.explotar(x, y, 1, "255,255,255", 4);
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
  temblor.dar(16);
  Efectos.vibrar([80, 40, 80]);
  particulas.explotar(pala.x, PALA_Y + 20, 26, "255,80,100", 8);
  if (vidas <= 0) {
    finPartida(false);
    return;
  }
  ponerBolaEnPala();
  textos.decir(ANCHO / 2, PALA_Y - 60, vidas === 1 ? "¡Última vida!" : "Te quedan " + vidas + " vidas", vidas === 1 ? "#ff6b7a" : "#ffb020", 24);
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
  textos.decir(ANCHO / 2, 210, D.PAISAJES[nivel].nombre, "#ffffff", 40);
  Efectos.sonido("ganar");
  Efectos.confeti(70);
  Efectos.ambiente("var(--verde)", 0.1);
  // Primero se ve el paisaje entero un momento
  setTimeout(function () {
    if (estado !== "entreNiveles") return;
    Vida.final(cartelEl, { datos: [["Mejor racha", mejorRacha], ["Rotos", rotos], ["Puntos", puntos]], nota: "Siguiente: " + D.PAISAJES[nivel + 1].nombre, boton: "Nivel " + (nivel + 2), alPulsar: continuar });
    mostrarCartel("¡Muro " + (nivel + 1) + " derribado!\n+" + extra + " puntos");
  }, 1700);
}

function guardarNivel(n) {
  const alcanzado = Math.min(n, NIVELES.length);
  if (alcanzado > (Number(localStorage.getItem(CLAVE_NIVEL)) || 0)) localStorage.setItem(CLAVE_NIVEL, alcanzado);
  ponerNiveles();
}

// Puedes empezar en cualquier nivel al que ya hayas llegado
function ponerNiveles() {
  const n = Math.min(NIVELES.length, Number(localStorage.getItem(CLAVE_NIVEL)) || 1), antes = empiezaEl.value;
  empiezaEl.innerHTML = "";
  for (let i = 1; i <= n; i++) { const o = document.createElement("option"); o.value = i; o.textContent = i + " · " + D.PAISAJES[i - 1].nombre; empiezaEl.appendChild(o); }
  if (antes && antes <= n) empiezaEl.value = antes;
  empiezaEl.closest(".controles").hidden = n < 2;
}

function finPartida(ganada) {
  estado = "fin";
  finEn = performance.now();
  Efectos.alarma(false);
  guardarNivel(nivel + 1);
  const antes = record;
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
  setTimeout(function () {
    if (estado !== "fin") return;
    const falta = antes - puntos, queda = Math.ceil((restantes / total) * 100);
    Vida.final(cartelEl, { datos: [["Nivel", nivel + 1], ["Mejor racha", mejorRacha], ["Récord", record]], nota: ganada ? "" : queda <= 25 ? "¡Casi! Quedaba un " + queda + "% del muro" : falta > 0 && falta < antes * 0.15 ? "¡Casi! Te han faltado " + falta + " puntos" : "", alPulsar: continuar });
    mostrarCartel(texto);
  }, 900);
}

function pausar() {
  if (estado !== "jugando" && estado !== "listo") return;
  estado = estado === "jugando" ? "pausa" : "pausaListo";
  mostrarCartel("Pausa", "Toca para seguir");
}

let finEn = -9999;
function continuar() {
  if (estado === "jugando" || estado === "listo") return;
  if ((estado === "fin" || estado === "entreNiveles") && performance.now() - finEn < (estado === "fin" ? 1400 : 2200)) return; // si tocabas rápido al perder, que se vea el resultado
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

function dibujar(dt) {
  ctx.save();
  temblor.aplicar(ctx, dt);
  const hecho = 1 - restantes / total;
  // Paisaje: se va iluminando según cae el muro
  ctx.drawImage(D.fondo(nivel, ANCHO, ALTO).c, 0, 0, ANCHO, ALTO);
  revela += ((restantes === 0 ? 1 : hecho * 0.55) - revela) * Math.min(1, 0.05 * dt);
  ctx.fillStyle = "rgba(5,4,20," + 0.42 * (1 - revela) + ")"; ctx.fillRect(0, 0, ANCHO, ALTO);

  // Muro con su sombra (ya dibujados aparte)
  if (restantes > 0) {
    ctx.globalAlpha = 0.5; ctx.drawImage(lienzoSombra, 4, 6, ANCHO, ALTO); ctx.globalAlpha = 1;
    ctx.drawImage(lienzoMuro, 0, 0, ANCHO, ALTO);
  }

  const fuego = tiempoFuego > 0, bomba = tiempoBomba > 0;
  ondas.forEach(function (o) { ctx.strokeStyle = "rgba(" + o.rgb + "," + (1 - o.t) + ")"; ctx.lineWidth = 5 * (1 - o.t) + 0.5; ctx.beginPath(); ctx.arc(o.x, o.y, 8 + o.t * 58, 0, Math.PI * 2); ctx.stroke(); });
  disparos.forEach(function (d) { Vida.luz(ctx, d.x, d.y, 14, "255,60,110", 0.9); ctx.fillStyle = "#ffd6e2"; ctx.fillRect(d.x - 1.3, d.y - 8, 2.6, 15); });
  for (const c of capsulas) D.capsula(ctx, c, PODERES[c.tipo].color, PODERES[c.tipo].letra, reloj);

  D.pala(ctx, pala.x, PALA_Y, pala.ancho, PALA_ALTO, tiempoGrande > 0 ? "45,252,155" : "51,240,255", tiempoLaser > 0, golpePala);

  // Bolas con estela (la luz de la bola ilumina el muro)
  const rgb = fuego ? "255,120,40" : bomba ? "176,112,255" : "120,225,255";
  for (const b of bolas) {
    ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.lineCap = "round";
    for (let i = 1; i < b.rastro.length; i++) { const f = i / b.rastro.length, p = b.rastro[i - 1], q = b.rastro[i]; ctx.strokeStyle = "rgba(" + rgb + "," + f * 0.42 + ")"; ctx.lineWidth = BOLA_R * 1.9 * f; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke(); }
    ctx.restore();
    Vida.luz(ctx, b.x, b.y, fuego || bomba ? 40 : 30, rgb, 0.8);
    if (fuego && estado === "jugando") particulas.lanzar({ tipo: "luz", x: b.x, y: b.y, vx: (Math.random() - 0.5) * 1.4, vy: (Math.random() - 0.5) * 1.4, tam: 11, vida: 18, color: "255,110,30" });
    Vida.poner(ctx, D.bolas[fuego ? 1 : bomba ? 2 : 0], b.x, b.y, 0, (BOLA_R + 0.6) / 7);
  }
  particulas.dibujar(ctx);

  // Información arriba: poderes activos y lo que queda de muro
  ctx.fillStyle = "rgba(6,5,24,.66)"; ctx.fillRect(0, 0, ANCHO, MURO_ARRIBA - 4);
  let x = 10;
  [["F", tiempoFuego, 6, "255,138,61"], ["G", tiempoGrande, 12, "45,252,155"], ["L", tiempoLaser, 7, "255,80,120"], ["B", tiempoBomba, 6, "176,112,255"]].forEach(function (p) {
    if (p[1] <= 0) return;
    ctx.fillStyle = "rgb(" + p[3] + ")"; ctx.font = "900 13px 'Exo 2', sans-serif"; ctx.textAlign = "left"; ctx.fillText(p[0], x, 20);
    ctx.fillStyle = "rgba(255,255,255,.18)"; ctx.fillRect(x + 13, 13, 30, 5); ctx.fillStyle = "rgb(" + p[3] + ")"; ctx.fillRect(x + 13, 13, 30 * p[1] / p[2], 5);
    x += 52;
  });
  ctx.textAlign = "right"; ctx.fillStyle = "#e6e9ff"; ctx.font = "800 13px 'Exo 2', sans-serif";
  ctx.fillText("Muro: " + Math.ceil((restantes / total) * 100) + "%", ANCHO - 64, 20);

  if (estado === "listo") {
    ctx.textAlign = "center"; ctx.font = "800 15px 'Exo 2', sans-serif"; ctx.fillStyle = "#fff"; ctx.strokeStyle = "rgba(6,5,24,.8)"; ctx.lineWidth = 4; ctx.lineJoin = "round";
    ctx.strokeText("Toca o pulsa espacio para lanzar", ANCHO / 2, PALA_Y - 34); ctx.fillText("Toca o pulsa espacio para lanzar", ANCHO / 2, PALA_Y - 34);
  }
  textos.dibujar(ctx, ANCHO);
  ctx.restore();
}

/* ---------- Bucle principal ---------- */

ponerNiveles();
nuevaPartida();
estado = "inicio";
Efectos.ambiente("rgb(61,169,255)", 0.08);

Lienzo.bucle(function (dt) {
  if (estado === "jugando" || estado === "listo") { actualizar(dt); Vida.medir(dt); }
  if (estado !== "pausa" && estado !== "pausaListo") {
    reloj += dt;
    golpePala = Math.max(0, golpePala - 0.09 * dt);
    ondas.forEach(function (o) { o.t += 0.05 * dt; });
    ondas = ondas.filter(function (o) { return o.t < 1; });
    particulas.actualizar(dt);
    textos.actualizar(dt);
  }
  dibujar(dt);
});

/* ---------- Controles ---------- */

function apuntar(e) {
  objetivoX = Lienzo.aLogico(lienzo, ANCHO, ALTO, e.clientX, e.clientY).x;
}

lienzo.addEventListener("pointermove", function (e) {
  if (estado === "jugando" || estado === "listo") apuntar(e);
});
lienzo.addEventListener("pointerdown", function (e) {
  try { lienzo.setPointerCapture(e.pointerId); } catch (err) { /* no pasa nada */ }
  apuntar(e);
  if (estado === "listo") lanzar();
});

Vida.botonPausa(pausar);
empiezaEl.addEventListener("change", function () {
  empiezaEl.blur();
  Efectos.alarma(false);
  estado = "inicio";
  nuevaPartida();
  estado = "inicio";
  Vida.quitarFinal(cartelEl);
  mostrarCartel("Toca para empezar", "Nivel " + (nivel + 1) + ": " + D.PAISAJES[nivel].nombre);
});

cartelEl.addEventListener("pointerdown", function (e) {
  e.preventDefault();
  continuar();
});

const TECLAS = { ArrowLeft: "izquierda", a: "izquierda", A: "izquierda", ArrowRight: "derecha", d: "derecha", D: "derecha" };
document.addEventListener("keydown", function (e) {
  if (e.target.closest && e.target.closest("select, input, textarea, a, button:not(.vida-otra)")) return;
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
    if (estado === "pausa" || estado === "pausaListo") continuar(); else pausar();
  }
});
document.addEventListener("keyup", function (e) {
  if (TECLAS[e.key]) teclas[TECLAS[e.key]] = false;
});

document.addEventListener("visibilitychange", function () {
  if (document.hidden) pausar();
});
