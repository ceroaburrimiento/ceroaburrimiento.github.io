/* =========================================================
   ESQUIVA
   - Pilotas una nave por casi toda la pantalla y esquivas meteoros.
   - 10 puntos por segundo, +50 por estrella y +25 por pasar rozando
     (si encadenas varias pasadas: +35, +45… hasta +65).
   - Un toque y se acaba… salvo que lleves escudo.
   - Con el tiempo caen más, más rápido y de tipos nuevos:
       rápidos (desde 15 s, avisan antes), en zigzag (30 s), de lava (45 s).
   - Cada 30 segundos se entra en un sector nuevo: un respiro con
     una lluvia de estrellas y otro color de espacio.
   - Ayudas: escudo, imán (atrae las estrellas) y onda (limpia la pantalla).
   Los dibujos están en dibujos.js.
   ========================================================= */

const ANCHO = 360;
const ALTO = 540;
const NAVE_RADIO = 12;       // tamaño de choque de la nave (más pequeño que el dibujo)
const MARGEN_ROZAR = 17;     // distancia extra que cuenta como "¡Por los pelos!"
const SEGUNDOS_MAX_CALOR = 90;
const SECTOR = 30;           // segundos que dura cada sector
const CLAVE_RECORD = "esquiva-record";
const D = EsquivaDibujos;

// Elementos de la página
const lienzo = document.getElementById("lienzo");
const ctx = Vida.lienzo(lienzo, ANCHO, ALTO);
const puntosEl = document.getElementById("puntos");
const tiempoEl = document.getElementById("tiempo");
const recordEl = document.getElementById("record");
const cartelEl = document.getElementById("cartel");
const cartelTextoEl = document.getElementById("cartel-texto");

const particulas = Vida.particulas(260);
const textos = Vida.textos();
const temblor = Vida.temblor();

// Estado
let estado = "inicio"; // "inicio", "jugando", "pausa", "fin"
let nave, objetivo, meteoros, estrellas, ayudas, ondas;
let segundos, puntos, proximoMeteoro, proximaEstrella, proximaAyuda, camaraLenta, sector, respiro;
let escudo, iman, intocable, combo, comboQueda, mejorCombo, cogidas, superado;
let reloj = 0, scroll = 0, mezcla = 1, sectorAntes = 0;
const teclas = { izquierda: false, derecha: false, arriba: false, abajo: false };
let record = Number(localStorage.getItem(CLAVE_RECORD)) || 0;
recordEl.textContent = record;

// Estrellitas en tres capas: cuanto más cerca, más deprisa
const fondo = [];
for (let i = 0; i < 64; i++) fondo.push({ x: Math.random() * ANCHO, y: Math.random() * ALTO, capa: i % 3, s: 0.7 + Math.random() * 0.7 });
const planeta = { d: D.planetas[0], n: 0, x: 280, y: 130 };

function prepararPartida() {
  nave = { x: ANCHO / 2, y: 440, ladeo: 0 };
  objetivo = { x: ANCHO / 2, y: 440 };
  meteoros = [];
  estrellas = [];
  ayudas = [];
  ondas = [];
  segundos = 0;
  puntos = 0;
  proximoMeteoro = 0.6;
  proximaEstrella = 2;
  proximaAyuda = 9;
  camaraLenta = 0;
  sector = 0;
  sectorAntes = 0;
  mezcla = 1;
  respiro = 0;
  escudo = false;
  iman = 0;
  intocable = 0;
  combo = 0;
  comboQueda = 0;
  mejorCombo = 0;
  cogidas = 0;
  superado = false;
  particulas.vaciar();
  textos.vaciar();
  pintarMarcador();
}

let finEn = -9999;
function empezar() {
  if (estado === "fin" && performance.now() - finEn < 1300) return; // si tocabas rápido al perder, que se vea el resultado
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
  const p = String(Math.floor(puntos)), s = String(Math.floor(segundos));
  if (puntosEl.textContent !== p) puntosEl.textContent = p;
  if (tiempoEl.textContent !== s) tiempoEl.textContent = s;
}

/* ---------- Dificultad según el tiempo ---------- */

function crearMeteoro() {
  const t = segundos;
  let tipo = "normal";
  const azar = Math.random();
  if (t > 45 && azar < 0.12) tipo = "grande";
  else if (t > 30 && azar < 0.3) tipo = "zigzag";
  else if (t > 15 && azar < 0.45) tipo = "rapido";

  const base = 2.3 + Math.min(t, 110) * 0.041 + Math.max(0, t - 110) * 0.008; // sube con el tiempo, cada vez menos
  const m = { tipo: tipo, y: -45, fase: Math.random() * 6, contado: false, giro: Math.random() * 6, vg: (Math.random() - 0.5) * 0.08, espera: 0 };
  if (tipo === "normal") { m.r = 11 + Math.random() * 11; m.v = base + Math.random(); }
  if (tipo === "rapido") { m.r = 8 + Math.random() * 3; m.v = base * 1.8; m.espera = 34; }
  if (tipo === "zigzag") { m.r = 13; m.v = base * 0.9; m.amplitud = 40 + Math.random() * 30; }
  if (tipo === "grande") { m.r = 30 + Math.random() * 8; m.v = base * 0.7; m.vg *= 0.4; }
  const dibujos = D.TIPOS[tipo].d;
  m.d = dibujos[Math.floor(Math.random() * dibujos.length)];
  // Uno de cada cuatro va hacia ti: así no vale quedarse quieto en una esquina
  m.x0 = Math.random() < 0.25 ? nave.x + (Math.random() - 0.5) * 50 : Math.random() * ANCHO;
  m.x0 = Math.max(m.r, Math.min(ANCHO - m.r, m.x0));
  m.x = m.x0;
  meteoros.push(m);
}

function tiempoEntreMeteoros() {
  // Al principio cada ~0.8 s; con el tiempo, hasta 4-5 por segundo
  return Math.max(0.21, 0.78 - segundos * 0.0095) * (0.6 + Math.random() * 0.8);
}

function nuevoSector() {
  sectorAntes = sector;
  sector++;
  mezcla = 0;
  respiro = 2.6;
  textos.decir(ANCHO / 2, 190, "Sector " + (sector + 1), "#33f0ff", 34);
  Efectos.sonido("poder");
  // Lluvia de estrellas para cogerlas en fila
  const x0 = 70 + Math.random() * (ANCHO - 140), lado = Math.random() < 0.5 ? 1 : -1;
  for (let i = 0; i < 7; i++) estrellas.push({ x: x0 + Math.sin(i * 0.7) * 46 * lado, y: -20 - i * 38, v: 3.4, giro: i, vale: 15 });
}

/* ---------- Actualizar (lógica) ---------- */

function actualizar(dt) {
  // Cámara lenta breve tras rozar un meteoro
  let escala = 1;
  if (camaraLenta > 0) {
    camaraLenta -= dt / 60;
    escala = 0.4;
  }
  const paso = dt * escala;
  const segundosPaso = paso / 60;

  segundos += segundosPaso;
  puntos += segundosPaso * 10;
  if (Math.floor(segundos / SECTOR) > sector) nuevoSector();
  if (iman > 0) iman -= segundosPaso;
  if (intocable > 0) intocable -= dt;
  if (comboQueda > 0) { comboQueda -= segundosPaso; if (comboQueda <= 0) combo = 0; }

  // Mover la nave: con teclas o hacia donde manda el dedo / ratón
  const v = 6.2 * dt;
  if (teclas.izquierda) objetivo.x -= v;
  if (teclas.derecha) objetivo.x += v;
  if (teclas.arriba) objetivo.y -= v;
  if (teclas.abajo) objetivo.y += v;
  limitarObjetivo();
  const antes = nave.x;
  const k = 1 - Math.pow(0.62, dt);
  nave.x += (objetivo.x - nave.x) * k;
  nave.y += (objetivo.y - nave.y) * k;
  nave.ladeo += (Math.max(-1, Math.min(1, (nave.x - antes) / dt * 0.16)) - nave.ladeo) * Math.min(1, 0.25 * dt);

  // Fuego de los motores
  for (const d of [-7.5, 7.5]) {
    particulas.lanzar({ tipo: "luz", x: nave.x + d * (1 - Math.abs(nave.ladeo) * 0.4), y: nave.y + 22, vx: (Math.random() - 0.5) * 0.5, vy: 3 + Math.random() * 2.4, tam: 9, vida: 11, color: Math.random() < 0.7 ? "70,200,255" : "170,110,255" });
  }

  // Crear meteoros, estrellas y ayudas
  if (respiro > 0) respiro -= segundosPaso;
  else {
    proximoMeteoro -= segundosPaso;
    if (proximoMeteoro <= 0) {
      crearMeteoro();
      proximoMeteoro = tiempoEntreMeteoros();
    }
  }
  proximaEstrella -= segundosPaso;
  if (proximaEstrella <= 0) {
    estrellas.push({ x: 24 + Math.random() * (ANCHO - 48), y: -20, v: 2 + Math.min(3, segundos * 0.02), giro: 0 });
    proximaEstrella = (3 + Math.random() * 3) * (iman > 0 ? 0.45 : 1);
  }
  proximaAyuda -= segundosPaso;
  if (proximaAyuda <= 0) {
    const cuales = escudo ? ["iman", "onda"] : ["escudo", "iman", "onda"];
    ayudas.push({ tipo: cuales[Math.floor(Math.random() * cuales.length)], x: 40 + Math.random() * (ANCHO - 80), y: -24, fase: Math.random() * 6 });
    proximaAyuda = 14 + Math.random() * 6;
  }

  if (moverMeteoros(paso, dt)) return; // te han dado
  moverPremios(paso);

  for (const o of ondas) {
    o.r += 11 * dt;
    if (o.rompe) for (const m of meteoros) if (!m.roto && m.espera <= 0 && Math.hypot(m.x - o.x, m.y - o.y) < o.r) romper(m, 10);
  }
  ondas = ondas.filter(function (o) { return o.r < 640; });
  meteoros = meteoros.filter(function (m) { return !m.roto && m.y < ALTO + 60; });

  if (!superado && record > 0 && puntos > record) {
    superado = true;
    textos.decir(ANCHO / 2, 230, "¡Récord superado!", "#ffd54a", 25);
    Efectos.sonido("estrella");
  }

  // Ambiente: calor según el tiempo; más tensión si hay meteoros cerca
  const calor = Math.min(1, segundos / SEGUNDOS_MAX_CALOR);
  const cerca = meteoros.some(function (m) { return Math.abs(m.y - nave.y) < 70 && Math.abs(m.x - nave.x) < m.r + 40; });
  Efectos.ambiente("rgb(" + Lienzo.calor(calor).join(",") + ")", 0.08 + calor * 0.5 + (cerca ? 0.12 : 0));

  pintarMarcador();
}

function limitarObjetivo() {
  objetivo.x = Math.max(18, Math.min(ANCHO - 18, objetivo.x));
  objetivo.y = Math.max(190, Math.min(ALTO - 34, objetivo.y));
}

function moverMeteoros(paso, dt) {
  for (const m of meteoros) {
    if (m.roto) continue;
    if (m.espera > 0) { m.espera -= paso; if (m.espera <= 0) Efectos.sonido("peligro"); continue; } // los rápidos avisan antes de salir
    m.y += m.v * paso;
    m.giro += m.vg * paso;
    if (m.tipo === "zigzag") {
      m.fase += 0.05 * paso;
      m.x = Math.max(m.r, Math.min(ANCHO - m.r, m.x0 + Math.sin(m.fase) * m.amplitud));
    }
    if (Math.random() < 0.16 * dt && m.y > 0) particulas.lanzar({ tipo: "luz", x: m.x + (Math.random() - 0.5) * m.r, y: m.y - m.r, vy: m.v * 0.3, vx: (Math.random() - 0.5), tam: 3 + m.r * 0.25, vida: 20, color: D.TIPOS[m.tipo].rgb });
    const distancia = Math.hypot(m.x - nave.x, m.y - nave.y);
    if (distancia < m.r + NAVE_RADIO - 3 && intocable <= 0) {
      if (escudo) { gastarEscudo(m); continue; }
      finPartida(m);
      return true;
    }
    // ¿Ha pasado muy cerca sin tocar? → ¡Por los pelos!
    if (!m.contado && distancia < m.r + NAVE_RADIO + MARGEN_ROZAR) m.cerca = true;
    if (!m.contado && m.y > nave.y + m.r) {
      m.contado = true;
      if (m.cerca && intocable <= 0) porLosPelos(m);
    }
  }
  return false;
}

function moverPremios(paso) {
  for (const e of estrellas) {
    e.y += e.v * paso;
    e.giro += 0.04 * paso;
    const dx = nave.x - e.x, dy = nave.y - e.y, d = Math.hypot(dx, dy) || 1;
    const alcance = iman > 0 ? 220 : 38;
    if (d < alcance && e.y > -10) { const f = (iman > 0 ? 7 : 3) * paso; e.x += (dx / d) * f; e.y += (dy / d) * f; }
    if (d < 26) {
      e.cogida = true;
      cogidas++;
      puntos += e.vale || 50;
      Efectos.sonido("estrella");
      textos.decir(e.x, e.y - 14, "+" + (e.vale || 50), "#ffe14d", e.vale ? 14 : 17);
      particulas.explotar(e.x, e.y, 9, "255,225,90", 4);
    }
  }
  estrellas = estrellas.filter(function (e) { return !e.cogida && e.y < ALTO + 20; });

  for (const a of ayudas) {
    a.y += 1.9 * paso;
    a.fase += 0.05 * paso;
    if (Math.hypot(a.x + Math.sin(a.fase) * 14 - nave.x, a.y - nave.y) < 34) { a.cogida = true; usarAyuda(a); }
  }
  ayudas = ayudas.filter(function (a) { return !a.cogida && a.y < ALTO + 30; });
}

function usarAyuda(a) {
  Efectos.sonido("poder");
  Efectos.vibrar(30);
  particulas.explotar(nave.x, nave.y, 16, D.ayudas[a.tipo].rgb, 6);
  if (a.tipo === "escudo") { escudo = true; textos.decir(nave.x, nave.y - 44, "¡Escudo!", "#8fd8ff", 20); }
  if (a.tipo === "iman") { iman = 8; proximaEstrella = 0.2; textos.decir(nave.x, nave.y - 44, "¡Imán!", "#ff8fc0", 20); }
  if (a.tipo === "onda") { ondas.push({ x: nave.x, y: nave.y, r: 12, rompe: true, rgb: "255,190,60" }); textos.decir(nave.x, nave.y - 44, "¡Onda!", "#ffd070", 20); temblor.dar(8); }
}

function romper(m, premio) {
  m.roto = true;
  const rgb = D.TIPOS[m.tipo].rgb;
  particulas.explotar(m.x, m.y, 8, rgb, 5);
  particulas.explotar(m.x, m.y, Math.min(14, 4 + m.r / 3), "120,104,100", 3.6, "trozo", { tam: 3 + m.r * 0.16 });
  if (premio) puntos += premio;
}

function gastarEscudo(m) {
  escudo = false;
  intocable = 60;
  romper(m, 0);
  ondas.push({ x: nave.x, y: nave.y, r: 20, rompe: false, rgb: "80,190,255" });
  temblor.dar(12);
  Efectos.sonido("tocado");
  Efectos.vibrar([40, 30, 40]);
  textos.decir(nave.x, nave.y - 44, "¡Uf! Sin escudo", "#8fd8ff", 18);
}

function porLosPelos(m) {
  combo = Math.min(5, combo + 1);
  comboQueda = 4;
  mejorCombo = Math.max(mejorCombo, combo);
  const premio = 15 + 10 * combo;
  puntos += premio;
  camaraLenta = 0.32;
  Efectos.sonido("rozar");
  Efectos.vibrar(20);
  const lado = m.x > nave.x ? 1 : -1;
  particulas.explotar(nave.x + lado * 16, nave.y, 8, "255,190,90", 4);
  textos.decir(nave.x, nave.y - 40, "¡Por los pelos! +" + premio, combo > 2 ? "#ff6fae" : "#ffb020", 16 + combo * 1.5);
}

function finPartida(m) {
  estado = "fin";
  finEn = performance.now();
  romper(m, 0);
  Efectos.sonido("choque");
  temblor.dar(24);
  Efectos.vibrar([90, 50, 160]);
  ondas.push({ x: nave.x, y: nave.y, r: 6, rgb: "255,150,90" }, { x: nave.x, y: nave.y, r: -60, rgb: "255,90,170" });
  particulas.explotar(nave.x, nave.y, 46, "255,180,80", 10);
  particulas.explotar(nave.x, nave.y, 16, "170,150,240", 6, "trozo", { tam: 6 });
  particulas.explotar(nave.x, nave.y, 10, "255,120,60", 3, "luz", { tam: 34, vida: 40 });

  const final = Math.floor(puntos);
  const antes = record;
  let texto = "¡Boom! " + final + " puntos";
  if (final > record) {
    record = final;
    localStorage.setItem(CLAVE_RECORD, record);
    recordEl.textContent = record;
    texto = "¡Nuevo récord! " + final + " 🏆";
    if (antes) setTimeout(function () { Efectos.sonido("record"); Efectos.confeti(120); }, 600);
  }
  Efectos.ambiente(null, 0.2);
  if (typeof Ranking !== "undefined") Ranking.mostrar("esquiva", final);
  setTimeout(function () {
    if (estado !== "fin") return;
    const falta = antes - final;
    Vida.final(cartelEl, {
      datos: [["Segundos", Math.floor(segundos)], ["Estrellas", cogidas], ["Mejor racha", "x" + mejorCombo]],
      nota: falta > 0 && falta < antes * 0.25 ? "¡Casi! Te han faltado " + falta + " puntos" : "",
      alPulsar: empezar,
    });
    mostrarCartel(texto);
  }, 950);
}

/* ---------- Dibujar ---------- */

function dibujar(dt) {
  const calor = Math.min(1, segundos / SEGUNDOS_MAX_CALOR || 0);
  const anda = estado === "jugando" ? (camaraLenta > 0 ? 0.4 : 1) * (1 + calor * 1.8) : estado === "pausa" || Vida.reducido ? 0 : 0.4;
  scroll += anda * dt;
  ctx.save();
  temblor.aplicar(ctx, dt);

  // Espacio: nebulosa del sector (se funde con la anterior), planeta y estrellas
  if (mezcla < 1) mezcla = Math.min(1, mezcla + 0.012 * dt);
  pintarNebulosa(mezcla < 1 ? sectorAntes : sector, 1);
  if (mezcla < 1) pintarNebulosa(sector, mezcla);
  planeta.y += 0.22 * anda * dt;
  if (planeta.y > ALTO + 150) { planeta.n++; planeta.d = D.planetas[planeta.n % 3]; planeta.y = -170; planeta.x = planeta.n % 2 ? 60 : 300; }
  ctx.globalAlpha = 0.85;
  Vida.poner(ctx, planeta.d, planeta.x, planeta.y);
  ctx.globalAlpha = 1;
  for (const s of fondo) {
    s.y += [0.5, 1.2, 2.6][s.capa] * anda * dt;
    if (s.y > ALTO) { s.y = -8; s.x = Math.random() * ANCHO; }
    ctx.fillStyle = ["rgba(170,190,255,.5)", "rgba(220,230,255,.7)", "rgba(235,242,255,.65)"][s.capa];
    ctx.fillRect(s.x, s.y, s.s * (0.7 + s.capa * 0.35), s.s * (0.8 + s.capa * (0.5 + anda * 1.2)));
  }

  for (const o of ondas) if (o.r > 0) {
    const f = Math.max(0, 1 - o.r / 420);
    ctx.globalCompositeOperation = "lighter";
    ctx.strokeStyle = "rgba(" + o.rgb + "," + 0.8 * f + ")"; ctx.lineWidth = 3 + f * 7;
    ctx.beginPath(); ctx.arc(o.x, o.y, o.r, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = "rgba(" + o.rgb + "," + 0.18 * f + ")"; ctx.lineWidth = 34; ctx.stroke();
    ctx.globalCompositeOperation = "source-over";
    if (estado === "fin") o.r += 7 * dt;
  }

  for (const e of estrellas) {
    Vida.luz(ctx, e.x, e.y, 26, "255,205,70", 0.45 + Math.sin(reloj / 8 + e.x) * 0.15);
    ctx.save(); ctx.translate(e.x, e.y); ctx.rotate(Math.sin(e.giro) * 0.3); ctx.scale(0.75 + Math.abs(Math.cos(e.giro * 1.6)) * 0.25, 1);
    ctx.drawImage(D.estrella.c, -16, -16, 32, 32); ctx.restore();
  }
  for (const a of ayudas) {
    const x = a.x + Math.sin(a.fase) * 14;
    Vida.luz(ctx, x, a.y, 38, D.ayudas[a.tipo].rgb, 0.7);
    Vida.poner(ctx, D.ayudas[a.tipo].d, x, a.y, 0, 1 + Math.sin(reloj / 10) * 0.06);
  }

  // Meteoros: cola de fuego, resplandor, roca que gira y sombra fija
  for (const m of meteoros) {
    if (m.roto) continue;
    const t = D.TIPOS[m.tipo];
    if (m.espera > 0) { // aviso de que viene uno rápido
      if (Math.floor(reloj / 5) % 2) {
        ctx.fillStyle = "#7fe6ff"; ctx.beginPath(); ctx.moveTo(m.x - 11, 8); ctx.lineTo(m.x + 11, 8); ctx.lineTo(m.x, 27); ctx.fill();
        ctx.fillStyle = "#06122a"; ctx.font = "900 13px 'Exo 2', sans-serif"; ctx.textAlign = "center"; ctx.fillText("!", m.x, 19);
      }
      ctx.fillStyle = "rgba(120,220,255,.07)"; ctx.fillRect(m.x - m.r, 0, m.r * 2, ALTO);
      continue;
    }
    const largo = m.r * 1.6 + m.v * 9;
    ctx.globalCompositeOperation = "lighter";
    ctx.drawImage(t.cola.c, m.x - m.r * 0.95, m.y - largo, m.r * 1.9, largo);
    ctx.globalCompositeOperation = "source-over";
    if (Vida.calidad === 1) Vida.luz(ctx, m.x, m.y, m.r * 1.9, t.rgb, 0.36);
    const e = m.r / D.R;
    Vida.poner(ctx, m.d, m.x, m.y, m.giro, e);
    Vida.poner(ctx, D.sombraRoca, m.x, m.y, 0, e);
  }

  particulas.dibujar(ctx);
  if (estado !== "fin") dibujarNave();
  textos.dibujar(ctx, ANCHO);
  dibujarAvisos();
  if (camaraLenta > 0 && estado === "jugando") { ctx.fillStyle = "rgba(255,176,32,0.07)"; ctx.fillRect(-20, -20, ANCHO + 40, ALTO + 40); }
  ctx.restore();
}

function pintarNebulosa(n, alfa) {
  const c = D.nebulosas[n % D.nebulosas.length].c;
  const y = (scroll * 0.45) % 720;
  ctx.globalAlpha = alfa;
  ctx.drawImage(c, 0, y - 720, ANCHO, 720.5);
  if (y < ALTO) ctx.drawImage(c, 0, y, ANCHO, 720);
  ctx.globalAlpha = 1;
}

function dibujarNave() {
  Vida.luz(ctx, nave.x, nave.y + 20, 30 + Math.sin(reloj / 2) * 4, "80,190,255", estado === "jugando" ? 0.8 : 0.4);
  ctx.save();
  ctx.translate(nave.x, nave.y);
  if (intocable > 0 && Math.floor(reloj / 5) % 2) ctx.globalAlpha = 0.45;
  ctx.rotate(nave.ladeo * 0.32);
  ctx.scale(1 - Math.abs(nave.ladeo) * 0.36, 1); // al girar se ve de lado
  ctx.drawImage(D.nave.c, -29, -29, 58, 58);
  ctx.restore();
  if (escudo) Vida.poner(ctx, D.burbuja, nave.x, nave.y, reloj * 0.03, 1 + Math.sin(reloj / 9) * 0.03);
  if (iman > 0) {
    ctx.strokeStyle = "rgba(255,110,170," + 0.35 * Math.min(1, iman) + ")"; ctx.lineWidth = 1.6;
    for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(nave.x, nave.y, 130 - ((reloj * 1.6 + i * 34) % 100), 0, Math.PI * 2); ctx.stroke(); }
  }
}

// Racha de pasadas y lo que queda de imán (arriba a la izquierda)
function dibujarAvisos() {
  if (estado !== "jugando" && estado !== "pausa") return;
  let y = 14;
  function barra(f, rgb, texto) {
    ctx.fillStyle = "rgba(8,7,24,.7)"; Vida.redondo(ctx, 12, y, 96, 20, 10); ctx.fill();
    ctx.fillStyle = "rgba(" + rgb + ",.85)"; Vida.redondo(ctx, 14, y + 2, Math.max(16, 92 * f), 16, 8); ctx.fill();
    ctx.fillStyle = "#fff"; ctx.font = "900 12px 'Exo 2', sans-serif"; ctx.textAlign = "center"; ctx.lineWidth = 3; ctx.strokeStyle = "rgba(8,7,24,.7)"; ctx.strokeText(texto, 60, y + 14.4); ctx.fillText(texto, 60, y + 14.4);
    y += 25;
  }
  if (combo > 1) barra(comboQueda / 4, "255,110,170", "Racha x" + combo);
  if (iman > 0) barra(iman / 8, "255,90,150", "Imán");
}

/* ---------- Bucle principal ---------- */

prepararPartida();
Efectos.ambiente("rgb(61,169,255)", 0.08);

Lienzo.bucle(function (dt) {
  if (estado !== "pausa") reloj += dt;
  if (estado === "jugando") { actualizar(dt); Vida.medir(dt); }
  if (estado !== "pausa") { particulas.actualizar(dt); textos.actualizar(dt); }
  dibujar(dt);
});

/* ---------- Controles ---------- */

// Ratón: la nave va donde apuntas. Dedo: arrastras desde cualquier sitio y la nave
// se mueve igual (un poco más), así el dedo no la tapa.
let dedo = null;
function mover(e) {
  if (e.pointerType === "mouse") {
    const p = Lienzo.aLogico(lienzo, ANCHO, ALTO, e.clientX, e.clientY);
    objetivo.x = p.x;
    objetivo.y = p.y;
  } else if (dedo && dedo.id === e.pointerId) {
    const escala = (ANCHO / lienzo.getBoundingClientRect().width) * 1.3;
    objetivo.x += (e.clientX - dedo.x) * escala;
    objetivo.y += (e.clientY - dedo.y) * escala;
    dedo.x = e.clientX;
    dedo.y = e.clientY;
  }
  limitarObjetivo();
}
function agarrar(e) {
  if (e.pointerType !== "mouse") dedo = { id: e.pointerId, x: e.clientX, y: e.clientY };
  try { lienzo.setPointerCapture(e.pointerId); } catch (err) { /* no pasa nada */ }
}

lienzo.addEventListener("pointermove", function (e) {
  if (estado === "jugando") mover(e);
});
lienzo.addEventListener("pointerdown", function (e) {
  agarrar(e);
  if (estado === "jugando") mover(e);
});
["pointerup", "pointercancel"].forEach(function (ev) {
  lienzo.addEventListener(ev, function (e) { if (dedo && dedo.id === e.pointerId) dedo = null; });
});

cartelEl.addEventListener("pointerdown", function (e) {
  e.preventDefault();
  if (estado === "jugando") return;
  empezar();
  if (estado === "jugando") agarrar(e); // se puede empezar a mover sin levantar el dedo
});

Vida.botonPausa(pausar);

// Teclado
const TECLAS = { arrowleft: "izquierda", a: "izquierda", arrowright: "derecha", d: "derecha", arrowup: "arriba", w: "arriba", arrowdown: "abajo", s: "abajo" };
function enOtroSitio(e) { return e.target && e.target.closest && e.target.closest("input, select, textarea, a, button:not(.vida-otra):not(.vida-pausa)"); }
document.addEventListener("keydown", function (e) {
  if (enOtroSitio(e)) return;
  const tecla = TECLAS[e.key.toLowerCase()];
  if (tecla) {
    e.preventDefault();
    teclas[tecla] = true;
    if (estado !== "jugando" && estado !== "fin" && !e.repeat) empezar();
  } else if ((e.key === " " || e.key === "Enter" || e.key === "p" || e.key === "P") && !e.repeat) {
    e.preventDefault();
    if (estado === "jugando") pausar();
    else empezar();
  }
});
document.addEventListener("keyup", function (e) {
  const tecla = TECLAS[e.key.toLowerCase()];
  if (tecla) teclas[tecla] = false;
});

// Si cambias de pestaña, se pausa solo
document.addEventListener("visibilitychange", function () {
  if (document.hidden) { pausar(); teclas.izquierda = teclas.derecha = teclas.arriba = teclas.abajo = false; }
});
