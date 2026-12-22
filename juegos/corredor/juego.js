/* =========================================================
   CORREDOR
   - Un corredor de neón cruza solo la ciudad de noche.
   - Saltar: tocar / espacio / ↑ (mantener = salto más alto).
     Si tocas un pelín antes de caer, el salto sale al tocar el suelo.
   - Agacharse: deslizar hacia abajo / ↓ (en el aire, cae rápido).
   - Obstáculos: pinchos (saltar), cajas y barreras (saltar alto) y
     drones (agacharse para pasar por debajo).
   - Las chispas llenan el escudo: con 20, el primer golpe no cuenta.
   - La velocidad sube poco a poco. Saltar en el último momento:
     "¡Justo!" +5 m.
   Los dibujos están en dibujos.js.
   ========================================================= */

const D = CorredorDibujos;
const ANCHO = D.ANCHO;
const ALTO = D.ALTO;
const SUELO = D.SUELO;
const CUBO_X = 84;                // dónde corre
const DE_PIE = { ancho: 20, alto: 44 };
const AGACHADO = { ancho: 34, alto: 20 };
const GRAVEDAD = 0.85;
const IMPULSO = -11.6;
const VEL_INICIAL = 6;
const VEL_MAXIMA = 14;
const CHISPAS_ESCUDO = 20;
const CLAVE_RECORD = "corredor-record";

// Elementos de la página
const lienzo = document.getElementById("lienzo");
const ctx = Vida.lienzo(lienzo, ANCHO, ALTO);
const metrosEl = document.getElementById("metros");
const velocidadEl = document.getElementById("velocidad");
const recordEl = document.getElementById("record");
const cartelEl = document.getElementById("cartel");
const cartelTextoEl = document.getElementById("cartel-texto");

const particulas = Vida.particulas(220);
const textos = Vida.textos();
const temblor = Vida.temblor();

// Estado
let estado = "inicio"; // "inicio", "jugando", "pausa", "fin"
let cubo, velocidad, metros, obstaculos, chispas, hastaProximo, avance, tiempo, bufanda;
let energia, escudo, intocable, cogidas, justos, superado, proximoCartel, reloj = 0;
let saltoPulsado = false;
let quiereSaltar = 0;            // salto pedido un pelín antes de tocar el suelo
let agacharTeclado = false;
let agacharQueda = 0;            // para el deslizamiento (dura un momento)
let record = Number(localStorage.getItem(CLAVE_RECORD)) || 0;
recordEl.textContent = record;

function prepararPartida() {
  cubo = { y: SUELO, vy: 0, enSuelo: true, fase: 0, tiempoSalto: 0, golpe: 0, giro: 0 };
  velocidad = VEL_INICIAL;
  metros = 0;
  avance = 0;
  tiempo = 0;
  obstaculos = [];
  chispas = [];
  hastaProximo = 560;               // un momento para situarse antes del primer obstáculo
  energia = 0;
  escudo = false;
  intocable = 0;
  cogidas = 0;
  justos = 0;
  superado = false;
  proximoCartel = 250;
  quiereSaltar = 0;
  agacharQueda = 0;
  bufanda = [];
  for (let i = 0; i < 8; i++) bufanda.push({ x: CUBO_X - i * 5, y: SUELO - 38 });
  particulas.vaciar();
  textos.vaciar();
  pintarMarcador();
}

let finEn = -9999;
function empezar() {
  if (estado === "fin" && performance.now() - finEn < 1200) return; // si tocabas rápido al perder, que se vea el resultado
  if (estado === "jugando") return;
  if (estado === "inicio" || estado === "fin") prepararPartida();
  estado = "jugando";
  Vida.quitarFinal(cartelEl);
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
  const m = String(Math.floor(metros)), v = (velocidad / VEL_INICIAL).toFixed(1) + "x";
  if (metrosEl.textContent !== m) metrosEl.textContent = m;
  if (velocidadEl.textContent !== v) velocidadEl.textContent = v;
}

function estaAgachado() {
  return agacharTeclado || agacharQueda > 0;
}

// Caja de choque (más pequeña que el dibujo, y más baja si se desliza)
function cajaCubo() {
  if (estaAgachado() && cubo.enSuelo) {
    return { x: CUBO_X - AGACHADO.ancho / 2, y: cubo.y - AGACHADO.alto, ancho: AGACHADO.ancho, alto: AGACHADO.alto };
  }
  return { x: CUBO_X - DE_PIE.ancho / 2, y: cubo.y - DE_PIE.alto, ancho: DE_PIE.ancho, alto: DE_PIE.alto };
}

/* ---------- Obstáculos y chispas ---------- */

function crearObstaculo() {
  const opciones = ["pinchos"];
  if (metros > 120) opciones.push("muro");
  if (metros > 250) opciones.push("drone", "pinchos");
  if (metros > 450) opciones.push("muroAlto", "drone");
  const tipo = opciones[Math.floor(Math.random() * opciones.length)];

  const o = { tipo: tipo, x: ANCHO + 30, fase: Math.random() * 6 };
  if (tipo === "pinchos") {
    const cuantos = metros > 150 ? 1 + Math.floor(Math.random() * 3) : 1 + Math.floor(Math.random() * 2);
    o.ancho = 20 * cuantos;
    o.alto = 22;
    o.cuantos = cuantos;
  } else if (tipo === "muro") {
    o.ancho = 22; o.alto = 44;
  } else if (tipo === "muroAlto") {
    o.ancho = 22; o.alto = 62;
  } else if (tipo === "drone") {
    // Vuela a la altura de la cabeza: hay que agacharse (o saltarlo con un buen salto)
    o.ancho = 42; o.alto = 18;
  }
  o.y = SUELO - o.alto - (tipo === "drone" ? 26 : 0);
  obstaculos.push(o);

  // Hueco hasta el siguiente: más grande cuanto más rápido, para que siempre se pueda
  hastaProximo = velocidad * 32 + 140 + Math.random() * 260;

  // Chispas: en arco por encima, por debajo del drone o en fila en el hueco
  const centro = o.x + o.ancho / 2;
  if (Math.random() < 0.62) {
    if (tipo === "drone") for (let i = -1; i <= 1; i++) chispas.push({ x: centro + i * 24, y: SUELO - 11 });
    else for (let i = -2; i <= 2; i++) chispas.push({ x: centro + i * velocidad * 4.4, y: SUELO - 100 + i * i * 9 });
  } else if (hastaProximo > velocidad * 32 + 240) {
    const x = o.x + o.ancho + velocidad * 17;
    for (let i = 0; i < 4; i++) chispas.push({ x: x + i * 24, y: SUELO - 24 });
  }
}

/* ---------- Actualizar ---------- */

function saltar() {
  if (estado !== "jugando") {
    if (estado !== "fin") empezar();
    return;
  }
  if (!cubo.enSuelo) { quiereSaltar = 9; return; } // aún en el aire: se guarda un momento
  quiereSaltar = 0;
  cubo.vy = IMPULSO;
  cubo.enSuelo = false;
  cubo.tiempoSalto = 0;
  agacharQueda = 0;
  Efectos.sonido("salto");
  levantarPolvo(7);

  // ¿Saltas en el último momento? → ¡Justo!
  const delante = obstaculos.find(function (o) { return o.x + o.ancho > CUBO_X - DE_PIE.ancho / 2 && o.tipo !== "drone"; });
  if (delante) {
    const distancia = delante.x - (CUBO_X + DE_PIE.ancho / 2);
    if (distancia > 0 && distancia < velocidad * 6) {
      metros += 5;
      justos++;
      Efectos.sonido("rozar");
      Efectos.vibrar(15);
      textos.decir(CUBO_X + 20, cubo.y - 70, "¡Justo! +5 m", "#ffb020", 19);
    }
  }
}

function levantarPolvo(cuanto) {
  for (let i = 0; i < cuanto; i++) particulas.lanzar({ tipo: "humo", x: CUBO_X - 12 + Math.random() * 22, y: SUELO - 2, vx: -1.5 - Math.random() * 2.4, vy: -Math.random() * 1.3, tam: 2 + Math.random() * 3, vida: 24, color: "196,176,230", alfa: 0.35 });
}

function agacharDeslizando() {
  if (estado !== "jugando") return;
  agacharQueda = 34;
  quiereSaltar = 0;
  // Si acababa de saltar con este mismo dedo, cancelamos el salto
  if (!cubo.enSuelo && cubo.tiempoSalto < 10) cubo.vy = 10;
  Efectos.sonido("agachar");
}

function actualizar(dt) {
  tiempo += dt;
  velocidad = VEL_INICIAL + (VEL_MAXIMA - VEL_INICIAL) * (1 - Math.exp(-tiempo / 3000)); // sube rápido al principio y luego cada vez menos
  const paso = velocidad * dt;
  avance += paso;
  metros += paso / 25;
  if (quiereSaltar > 0) quiereSaltar -= dt;
  if (agacharQueda > 0) agacharQueda -= dt;
  if (intocable > 0) intocable -= dt;

  // Física del salto
  if (!cubo.enSuelo) {
    let g = GRAVEDAD;
    if (saltoPulsado && cubo.vy < 0 && cubo.tiempoSalto < 14) g *= 0.45; // mantener = más alto
    if (estaAgachado()) g *= 2.6;                                         // agachado en el aire = cae rápido
    cubo.vy += g * dt;
    cubo.y += cubo.vy * dt;
    cubo.tiempoSalto += dt;
    if (cubo.y >= SUELO) {
      cubo.y = SUELO;
      cubo.vy = 0;
      cubo.enSuelo = true;
      levantarPolvo(9);
      if (quiereSaltar > 0) saltar();
    }
  } else {
    const antes = Math.floor(cubo.fase / Math.PI);
    cubo.fase += paso * 0.056;
    if (Math.floor(cubo.fase / Math.PI) !== antes && !estaAgachado()) levantarPolvo(1); // cada pisada
    if (estaAgachado()) {
      particulas.lanzar({ x: CUBO_X + 6, y: SUELO - 2, vx: -3 - Math.random() * 4, vy: -Math.random() * 2.6, tam: 1.8, vida: 14, color: "255,190,90", gravedad: 0.16 });
    }
  }

  // Obstáculos
  hastaProximo -= paso;
  if (hastaProximo <= 0) crearObstaculo();

  const c = cajaCubo();
  let cerca = false;
  for (const o of obstaculos) {
    o.x -= paso;
    const margen = 4; // un poquito de perdón en los bordes
    if (intocable <= 0 && c.x + margen < o.x + o.ancho && c.x + c.ancho - margen > o.x && c.y + margen < o.y + o.alto && c.y + c.alto - margen > o.y) {
      if (escudo) { gastarEscudo(o); continue; }
      finPartida(o);
      return;
    }
    if (o.x > CUBO_X && o.x - CUBO_X < 120) cerca = true;
  }
  obstaculos = obstaculos.filter(function (o) { return !o.roto && o.x + o.ancho > -30; });

  // Chispas
  for (const k of chispas) {
    k.x -= paso;
    const cy = c.y + c.alto / 2;
    if (Math.abs(k.x - CUBO_X) < 23 && Math.abs(k.y - cy) < c.alto / 2 + 13) {
      k.cogida = true;
      cogidas++;
      particulas.explotar(k.x, k.y, 5, "120,235,255", 3);
      Efectos.sonido("comer", Math.min(20, energia));
      if (!escudo && ++energia >= CHISPAS_ESCUDO) {
        energia = 0;
        escudo = true;
        Efectos.sonido("poder");
        Efectos.vibrar(30);
        textos.decir(CUBO_X + 40, SUELO - 90, "¡Escudo!", "#8fe9ff", 24);
        particulas.explotar(CUBO_X, cubo.y - 22, 20, "120,235,255", 6);
      }
    }
  }
  chispas = chispas.filter(function (k) { return !k.cogida && k.x > -20; });

  // Carteles: cada 250 m, y al pasar tu récord
  if (metros >= proximoCartel) {
    textos.decir(ANCHO / 2, 120, proximoCartel + " m", "#ffffff", 34);
    Efectos.sonido("estrella");
    proximoCartel += 250;
  }
  if (!superado && record > 0 && metros > record) {
    superado = true;
    textos.decir(ANCHO / 2, 158, "¡Récord superado!", "#ffd54a", 25);
    Efectos.sonido("poder");
  }

  const calor = (velocidad - VEL_INICIAL) / (VEL_MAXIMA - VEL_INICIAL);
  Efectos.ambiente("rgb(" + Lienzo.calor(calor).join(",") + ")", 0.08 + calor * 0.5 + (cerca ? 0.08 : 0));
  pintarMarcador();
}

function romper(o) {
  o.roto = true;
  const color = { pinchos: "170,180,210", muro: "190,120,60", muroAlto: "150,152,180", drone: "130,140,185" }[o.tipo];
  for (let i = 0; i < 18; i++) particulas.lanzar({ tipo: "trozo", x: o.x + Math.random() * o.ancho, y: o.y + Math.random() * o.alto, vx: 1 + Math.random() * 7, vy: -2 - Math.random() * 6, tam: 3 + Math.random() * 6, vida: 46, color: color, gravedad: 0.35 });
  particulas.explotar(o.x + 6, o.y + o.alto / 2, 14, "255,210,140", 7);
}

function gastarEscudo(o) {
  escudo = false;
  intocable = 45;
  romper(o);
  temblor.dar(12);
  Efectos.sonido("tocado");
  Efectos.vibrar([40, 30, 40]);
  textos.decir(CUBO_X + 50, cubo.y - 76, "¡Uf! Sin escudo", "#8fe9ff", 19);
}

function finPartida(o) {
  estado = "fin";
  finEn = performance.now();
  cubo.golpe = 1;
  cubo.vy = -7;
  cubo.vx = -2.4;
  Efectos.sonido("choque");
  temblor.dar(20);
  Efectos.vibrar([90, 50, 160]);
  particulas.explotar(CUBO_X + 10, cubo.y - 24, 26, "255,170,90", 8);

  const final = Math.floor(metros);
  const antes = record;
  let texto = "¡Plaf! " + final + " m";
  if (final > record) {
    record = final;
    localStorage.setItem(CLAVE_RECORD, record);
    recordEl.textContent = record;
    texto = "¡Nuevo récord! " + final + " m 🏆";
    if (antes) setTimeout(function () { Efectos.sonido("record"); Efectos.confeti(120); }, 500);
  }
  Efectos.ambiente(null, 0.2);
  if (typeof Ranking !== "undefined") Ranking.mostrar("corredor", final);
  setTimeout(function () {
    if (estado !== "fin") return;
    const falta = antes - final;
    Vida.final(cartelEl, {
      datos: [["Chispas", cogidas], ["Saltos justos", justos], ["Récord (m)", record]],
      nota: falta > 0 && falta < Math.max(60, antes * 0.25) ? "¡Casi! Te han faltado " + falta + " m" : "",
      alPulsar: empezar,
    });
    mostrarCartel(texto);
  }, 850);
}

/* ---------- Dibujar ---------- */

// Copia una capa que se repite, movida `x` píxeles
function repetir(d, x, y) {
  const an = d.ancho;
  let px = -(x % an);
  while (px < ANCHO) { ctx.drawImage(d.c, px, y, an + 0.5, d.alto); px += an; }
}

function dibujar(dt) {
  const calor = (velocidad - VEL_INICIAL) / (VEL_MAXIMA - VEL_INICIAL);
  const color = Lienzo.calor(calor);
  const rgb = color.join(",");
  ctx.save();
  temblor.aplicar(ctx, dt);

  // Ciudad por capas: cuanto más lejos, más despacio
  ctx.drawImage(D.cielo.c, 0, 0, ANCHO, SUELO);
  repetir(D.lejos, avance * 0.06, SUELO - 200);
  Vida.luz(ctx, ANCHO * 0.5, SUELO, 330, rgb, 0.2 + calor * 0.25);
  repetir(D.medio, avance * 0.24, SUELO - 260);
  repetir(D.cerca, avance * 0.6, SUELO - 150);

  // Suelo mojado, con la luz de la velocidad en el bordillo
  repetir(D.suelo, avance, SUELO);
  ctx.fillStyle = "rgba(" + rgb + ",.95)"; ctx.fillRect(0, SUELO, ANCHO, 2);
  ctx.fillStyle = "rgba(" + rgb + ",.22)"; ctx.fillRect(0, SUELO - 5, ANCHO, 12);

  // Líneas de velocidad
  if (estado === "jugando" && calor > 0.25 && !Vida.reducido) {
    ctx.strokeStyle = "rgba(255,255,255," + 0.17 * calor + ")";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const y = 30 + ((i * 53) % (SUELO - 50));
      const x = ANCHO - ((avance * 1.5 + i * 97) % (ANCHO + 90));
      ctx.moveTo(x, y);
      ctx.lineTo(x + 30 + calor * 60, y);
    }
    ctx.stroke();
  }

  for (const k of chispas) {
    const y = k.y + Math.sin(reloj / 9 + k.x / 40) * 2.4;
    Vida.luz(ctx, k.x, y, 19, "70,220,255", 0.55);
    Vida.poner(ctx, D.chispa, k.x, y, 0, 0.88 + Math.sin(reloj / 6 + k.x / 30) * 0.1);
  }
  for (const o of obstaculos) if (!o.roto) dibujarObstaculo(o);
  dibujarCorredor(dt);
  particulas.dibujar(ctx);
  textos.dibujar(ctx, ANCHO);
  if (estado === "jugando" || estado === "pausa") dibujarEscudo();
  ctx.restore();
}

function dibujarObstaculo(o) {
  // Sombra y resplandor de aviso en el suelo
  const m = o.x + o.ancho / 2;
  ctx.fillStyle = "rgba(0,0,10,.5)";
  ctx.beginPath(); ctx.ellipse(m + 3, SUELO + 5, o.ancho / 2 + 6, 4, 0, 0, Math.PI * 2); ctx.fill();
  if (o.tipo === "pinchos") {
    Vida.luz(ctx, m, SUELO - 4, o.ancho / 2 + 26, "255,40,80", 0.6);
    for (let i = 0; i < o.cuantos; i++) ctx.drawImage(D.pincho.c, o.x + i * 20 - 2, o.y - 4, 24, 30);
  } else if (o.tipo === "muro") {
    Vida.luz(ctx, o.x, o.y + 18, 40, "255,160,80", 0.32);
    ctx.drawImage(D.cajas.c, o.x - 2, o.y - 2, 26, 48);
  } else if (o.tipo === "muroAlto") {
    ctx.drawImage(D.barrera.c, o.x - 3, o.y - 8, 28, 72);
    if (Math.floor(reloj / 14) % 2) Vida.luz(ctx, m, o.y - 5, 34, "255,90,50", 1);
  } else {
    const y = o.y + Math.sin(reloj / 8 + o.fase) * 1.5;
    // Foco del drone hacia el suelo
    ctx.fillStyle = "rgba(255,60,90,.13)";
    ctx.beginPath(); ctx.moveTo(o.x + 10, y + 14); ctx.lineTo(o.x + 22, y + 14); ctx.lineTo(o.x + 30, SUELO); ctx.lineTo(o.x - 16, SUELO); ctx.fill();
    ctx.drawImage(D.drone.c, o.x - 4, y - 6, 50, 30);
    // Hélices girando
    ctx.fillStyle = "rgba(210,235,255,.5)";
    const h = 9 + Math.sin(reloj * 1.7) * 3;
    ctx.beginPath(); ctx.ellipse(o.x + 5, y - 1, h, 1.7, 0, 0, Math.PI * 2); ctx.ellipse(o.x + 37, y - 1, h, 1.7, 0, 0, Math.PI * 2); ctx.fill();
    Vida.luz(ctx, o.x + 12, y + 12, 17, "255,40,70", 0.9);
  }
}

function dibujarCorredor(dt) {
  let x = CUBO_X;
  let postura = "correr";
  if (estado === "fin") { // sale rebotado y cae rodando
    postura = "golpe";
    if (cubo.golpe) {
      cubo.golpe += dt;
      cubo.vy += 0.5 * dt;
      cubo.y = Math.min(SUELO, cubo.y + cubo.vy * dt);
      cubo.vx *= Math.pow(0.97, dt);
      if (cubo.y >= SUELO) { if (cubo.vy > 2) cubo.vy *= -0.35; else cubo.vy = 0; cubo.vx *= Math.pow(0.85, dt); }
      cubo.dx = (cubo.dx || 0) + cubo.vx * dt;
      cubo.giro += (-Math.PI / 2 - cubo.giro) * Math.min(1, 0.09 * dt);
    }
    x += cubo.dx || 0;
  } else if (!cubo.enSuelo) postura = cubo.vy < 1.5 ? "saltar" : "caer";
  else if (estaAgachado() && estado === "jugando") postura = "deslizar";

  // Sombra en el suelo: más pequeña cuanto más alto
  const alto = Math.min(1, (SUELO - cubo.y) / 120);
  ctx.fillStyle = "rgba(0,0,10," + (0.55 - alto * 0.35) + ")";
  ctx.beginPath(); ctx.ellipse(x, SUELO + 5, 19 - alto * 9, 4 - alto * 1.6, 0, 0, Math.PI * 2); ctx.fill();
  Vida.luz(ctx, x, cubo.y - 22, 46, "255,130,60", 0.36);

  dibujarBufanda();
  if (intocable > 0 && Math.floor(reloj / 5) % 2) ctx.globalAlpha = 0.45;
  const fase = estado === "inicio" ? reloj * 0.17 : cubo.fase;
  const cuello = D.corredor(ctx, x, cubo.y + 1, fase, postura, cubo.giro);
  ctx.globalAlpha = 1;
  if (cubo.giro) { cuello.x = x - 14; cuello.y = cubo.y - 10; }
  moverBufanda(cuello, dt);

  if (escudo) {
    const r = 31 + Math.sin(reloj / 8) * 1.5;
    Vida.luz(ctx, x, cubo.y - 23, 54, "80,210,255", 0.45);
    ctx.strokeStyle = "rgba(170,240,255,.85)"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(x, cubo.y - 23, r * 0.86, r, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = "rgba(255,255,255,.8)"; ctx.lineWidth = 3; ctx.lineCap = "round";
    ctx.beginPath(); ctx.ellipse(x, cubo.y - 23, r * 0.7, r * 0.82, 0, Math.PI * 1.1, Math.PI * 1.4); ctx.stroke();
  }
}

// Bufanda de luz: cada trozo sigue al anterior, empujado por el viento
function moverBufanda(cuello, dt) {
  bufanda[0].x = cuello.x; bufanda[0].y = cuello.y;
  const viento = estado === "jugando" || estado === "inicio" ? 2.4 + velocidad * 0.35 : 0.3;
  for (let i = 1; i < bufanda.length; i++) {
    const a = bufanda[i - 1], b = bufanda[i];
    b.x -= viento * dt;
    b.y += (0.5 + Math.sin(reloj / 5 - i * 0.9) * (estado === "fin" ? 0.1 : 0.9)) * dt;
    const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, largo = 5.4;
    if (d > largo) { b.x = a.x + (dx / d) * largo; b.y = a.y + (dy / d) * largo; }
    b.y = Math.min(b.y, SUELO - 1);
  }
}
function dibujarBufanda() {
  ctx.lineCap = "round"; ctx.lineJoin = "round";
  [[7.4, "rgba(255,40,120,.35)"], [4.8, "#ff3d8b"], [1.6, "#ffc1dc"]].forEach(function (k) {
    ctx.strokeStyle = k[1]; ctx.lineWidth = k[0]; ctx.beginPath();
    bufanda.forEach(function (p, i) { i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y); });
    ctx.stroke();
  });
}

// Lo que falta para el escudo (arriba a la izquierda)
function dibujarEscudo() {
  const x = 14, y = 14, an = 108, al = 22;
  ctx.fillStyle = "rgba(8,7,24,.72)"; Vida.redondo(ctx, x, y, an, al, 11); ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,.25)"; ctx.lineWidth = 1; ctx.stroke();
  const f = escudo ? 1 : energia / CHISPAS_ESCUDO;
  if (f > 0) { ctx.fillStyle = escudo ? "#48cfff" : "rgba(51,200,240,.75)"; Vida.redondo(ctx, x + 3, y + 3, Math.max(16, (an - 6) * f), al - 6, 8); ctx.fill(); }
  ctx.font = "900 13px 'Exo 2', sans-serif"; ctx.textAlign = "center"; ctx.lineWidth = 3; ctx.strokeStyle = "rgba(8,7,24,.75)";
  const t = escudo ? "Escudo listo" : "Escudo " + energia + "/" + CHISPAS_ESCUDO;
  ctx.strokeText(t, x + an / 2, y + 15.6); ctx.fillStyle = "#fff"; ctx.fillText(t, x + an / 2, y + 15.6);
}

/* ---------- Bucle principal ---------- */

prepararPartida();
Efectos.ambiente("rgb(61,169,255)", 0.08);

Lienzo.bucle(function (dt) {
  if (estado !== "pausa") reloj += dt;
  if (estado === "jugando") { actualizar(dt); Vida.medir(dt); }
  else if (estado === "inicio" && !Vida.reducido) avance += 2.4 * dt; // la ciudad ya se mueve detrás del cartel
  if (estado !== "pausa") { particulas.actualizar(dt); textos.actualizar(dt); }
  dibujar(dt);
});

/* ---------- Controles ---------- */

// Tocar el tablero = saltar (mantener = más alto); deslizar abajo = agacharse
let toque = null;

lienzo.addEventListener("pointerdown", function (e) {
  try { lienzo.setPointerCapture(e.pointerId); } catch (err) { /* no pasa nada */ }
  toque = { y: e.clientY, agachado: false };
  saltoPulsado = true;
  saltar();
});
lienzo.addEventListener("pointermove", function (e) {
  if (toque && !toque.agachado && e.clientY - toque.y > 22) {
    toque.agachado = true;
    saltoPulsado = false;
    agacharDeslizando();
  }
});
["pointerup", "pointercancel"].forEach(function (evento) {
  lienzo.addEventListener(evento, function () {
    toque = null;
    saltoPulsado = false;
  });
});

cartelEl.addEventListener("pointerdown", function (e) {
  e.preventDefault();
  if (estado !== "jugando") empezar();
});

Vida.botonPausa(pausar);

// Botones táctiles
const botonSaltar = document.getElementById("boton-saltar");
const botonAgachar = document.getElementById("boton-agachar");

botonSaltar.addEventListener("pointerdown", function (e) {
  e.preventDefault();
  saltoPulsado = true;
  saltar();
});
botonAgachar.addEventListener("pointerdown", function (e) {
  e.preventDefault();
  if (estado !== "jugando") return;
  agacharTeclado = true;
  Efectos.sonido("agachar");
});
["pointerup", "pointercancel", "pointerleave"].forEach(function (evento) {
  botonSaltar.addEventListener(evento, function () { saltoPulsado = false; });
  botonAgachar.addEventListener(evento, function () { agacharTeclado = false; });
});

// Teclado
document.addEventListener("keydown", function (e) {
  if (e.target && e.target.closest && e.target.closest("input, select, textarea, a, button:not(.vida-otra):not(.vida-pausa)")) return;
  if (e.key === "Enter" || (estado === "fin" && e.key === " ")) { // volver a jugar
    e.preventDefault();
    if (!e.repeat) empezar();
  } else if (e.key === " " || e.key === "ArrowUp" || e.key === "w" || e.key === "W") {
    e.preventDefault();
    if (e.repeat) return;
    saltoPulsado = true;
    saltar();
  } else if (e.key === "ArrowDown" || e.key === "s" || e.key === "S") {
    e.preventDefault();
    if (!agacharTeclado && estado === "jugando") Efectos.sonido("agachar");
    agacharTeclado = true;
  } else if (e.key === "p" || e.key === "P" || e.key === "Escape") {
    if (estado === "pausa") empezar(); else pausar();
  }
});
document.addEventListener("keyup", function (e) {
  if (e.key === " " || e.key === "ArrowUp" || e.key === "w" || e.key === "W") saltoPulsado = false;
  if (e.key === "ArrowDown" || e.key === "s" || e.key === "S") agacharTeclado = false;
});

document.addEventListener("visibilitychange", function () {
  if (document.hidden) { pausar(); agacharTeclado = saltoPulsado = false; }
});
