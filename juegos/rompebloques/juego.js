/* =========================================================
   ROMPEBLOQUES
   - Mueve la pala y rebota la bola para romper todos los bloques.
   - 8 niveles. 3 vidas. La bola acelera un poco con cada golpe.
   - Bloques de 1, 2 o 3 golpes (cian, ámbar, rosa).
   - A veces cae un poder: G (pala grande), M (multibola), F (fuego:
     la bola atraviesa y rompe todo lo que toca).
   - Cuantos menos bloques quedan, más agudo suena cada golpe.
   - En la última vida la pantalla se pone en alarma.
   ========================================================= */

const ANCHO = 400;
const ALTO = 560;
const PALA_Y = 515;
const PALA_ALTO = 12;
const PALA_NORMAL = 80;
const PALA_GRANDE = 130;
const BOLA_R = 7;
const COLUMNAS = 10;
const LADRILLO_ANCHO = 36;
const LADRILLO_ALTO = 16;
const HUECO = 4;
const MARGEN_X = 2;
const MARGEN_Y = 56;
const VIDAS = 3;
const PROB_PODER = 0.13;
const CLAVE_RECORD = "rompebloques-record";
const CLAVE_NIVEL = "rompebloques-nivel";

// Cada nivel es un dibujo: el número es cuántos golpes aguanta el bloque, "." es hueco
const NIVELES = [
  ["..........", "1111111111", "1111111111", "1111111111"],
  ["2222222222", "1111111111", "1111111111", "2222222222"],
  ["....22....", "...2112...", "..211112..", ".21111112.", "2111111112"],
  ["1.2.1.2.1.", ".1.2.1.2.1", "2.1.3.1.2.", ".2.1.1.2.1", "1.2.1.2.1."],
  ["3333333333", "..........", "2222222222", "1111111111", "..........", "2222222222"],
  ["....33....", "...3223...", "..322223..", ".32211223.", "..322223..", "...3223...", "....33...."],
  ["3.3.33.3.3", "3333333333", "2112..2112", "2112..2112", "1111111111"],
  ["3333333333", "3222222223", "3211111123", "3211331123", "3211111123", "3222222223", "3333333333"],
];

const COLOR_LADRILLO = { 1: [51, 240, 255], 2: [255, 176, 32], 3: [255, 61, 139] };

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

// Estado
// "inicio", "listo" (bola en la pala), "jugando", "pausa", "entreNiveles", "fin"
let estado = "inicio";
let pala, objetivoX, bolas, ladrillos, capsulas, particulas, textos;
let nivel, vidas, puntos, velBase, restantes, total, tiempoGrande, tiempoFuego;
let teclas = { izquierda: false, derecha: false };
let record = Number(localStorage.getItem(CLAVE_RECORD)) || 0;
recordEl.textContent = record;

/* ---------- Preparar ---------- */

function nuevaPartida() {
  nivel = 0;
  vidas = VIDAS;
  puntos = 0;
  pala = { x: ANCHO / 2, ancho: PALA_NORMAL };
  objetivoX = ANCHO / 2;
  cargarNivel();
}

function cargarNivel() {
  ladrillos = [];
  NIVELES[nivel].forEach(function (fila, f) {
    for (let c = 0; c < COLUMNAS; c++) {
      const hp = Number(fila[c]) || 0;
      if (!hp) continue;
      ladrillos.push({
        x: MARGEN_X + c * (LADRILLO_ANCHO + HUECO),
        y: MARGEN_Y + f * (LADRILLO_ALTO + HUECO),
        hp: hp,
        max: hp,
        brillo: 0,
      });
    }
  });
  total = ladrillos.length;
  restantes = total;
  velBase = 4.8 + nivel * 0.35;
  ponerBolaEnPala();
  pintarMarcador();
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
  const angulo = (Math.random() - 0.5) * 0.8; // un poco torcida, al azar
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
  // Pala: va hacia el dedo / ratón, o se mueve con las teclas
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

  // Cápsulas de poder que caen
  for (const c of capsulas) {
    c.y += 2.6 * dt;
    if (c.y + 9 >= PALA_Y && c.y - 9 <= PALA_Y + PALA_ALTO && Math.abs(c.x - pala.x) < pala.ancho / 2 + 14) {
      c.cogida = true;
      activarPoder(c.tipo);
    }
  }
  capsulas = capsulas.filter(function (c) { return !c.cogida && c.y < ALTO + 20; });

  actualizarEfectos(dt);

  if (restantes === 0) nivelSuperado();
  else actualizarAmbiente();
}

function moverBola(bola, dt) {
  const velocidad = Math.hypot(bola.vx, bola.vy);
  // Se mueve a pasitos para no atravesar bloques cuando va muy rápido
  const pasos = Math.max(1, Math.ceil((velocidad * dt) / 4));
  for (let p = 0; p < pasos; p++) {
    bola.x += (bola.vx * dt) / pasos;
    bola.y += (bola.vy * dt) / pasos;

    // Paredes
    if (bola.x < BOLA_R) { bola.x = BOLA_R; bola.vx = Math.abs(bola.vx); Efectos.sonido("rebote"); }
    if (bola.x > ANCHO - BOLA_R) { bola.x = ANCHO - BOLA_R; bola.vx = -Math.abs(bola.vx); Efectos.sonido("rebote"); }
    if (bola.y < BOLA_R) { bola.y = BOLA_R; bola.vy = Math.abs(bola.vy); Efectos.sonido("rebote"); }

    // Pala: según dónde golpee, la bola sale más o menos torcida
    if (bola.vy > 0 && bola.y + BOLA_R >= PALA_Y && bola.y < PALA_Y + PALA_ALTO && Math.abs(bola.x - pala.x) <= pala.ancho / 2 + BOLA_R) {
      const golpe = Math.max(-1, Math.min(1, (bola.x - pala.x) / (pala.ancho / 2)));
      const angulo = golpe * 1.05; // hasta 60 grados
      const v = Math.hypot(bola.vx, bola.vy);
      bola.vx = Math.sin(angulo) * v;
      bola.vy = -Math.cos(angulo) * v;
      bola.y = PALA_Y - BOLA_R;
      Efectos.sonido("rebote");
    }

    // Bloques
    for (const l of ladrillos) {
      if (l.hp <= 0) continue;
      const cx = Math.max(l.x, Math.min(bola.x, l.x + LADRILLO_ANCHO));
      const cy = Math.max(l.y, Math.min(bola.y, l.y + LADRILLO_ALTO));
      const dx = bola.x - cx;
      const dy = bola.y - cy;
      if (dx * dx + dy * dy > BOLA_R * BOLA_R) continue;

      if (tiempoFuego > 0) {
        golpearLadrillo(l, true); // la bola de fuego atraviesa
      } else {
        // Rebota por el lado donde ha tocado
        const centroX = l.x + LADRILLO_ANCHO / 2;
        const centroY = l.y + LADRILLO_ALTO / 2;
        const lx = (bola.x - centroX) / (LADRILLO_ANCHO / 2);
        const ly = (bola.y - centroY) / (LADRILLO_ALTO / 2);
        if (Math.abs(lx) > Math.abs(ly)) {
          bola.vx = Math.sign(lx) * Math.abs(bola.vx);
          bola.x = lx > 0 ? l.x + LADRILLO_ANCHO + BOLA_R : l.x - BOLA_R;
        } else {
          bola.vy = (ly >= 0 ? 1 : -1) * Math.abs(bola.vy);
          bola.y = ly >= 0 ? l.y + LADRILLO_ALTO + BOLA_R : l.y - BOLA_R;
        }
        golpearLadrillo(l, false);
        break;
      }
    }
  }

  // Estela cuando va rápida
  bola.rastro.push({ x: bola.x, y: bola.y });
  if (bola.rastro.length > 9) bola.rastro.shift();
}

function golpearLadrillo(l, fuego) {
  l.hp = fuego ? 0 : l.hp - 1;
  l.brillo = 1;
  puntos += 10;

  // Cada golpe acelera un poquito todas las bolas (con un límite)
  const maxima = Math.min(11, velBase * 1.8);
  for (const b of bolas) {
    const v = Math.hypot(b.vx, b.vy);
    if (v > 0 && v < maxima) {
      b.vx *= 1.012;
      b.vy *= 1.012;
    }
  }

  if (l.hp > 0) {
    Efectos.sonido("duro");
    return;
  }
  restantes--;
  puntos += 10 * l.max;
  Efectos.sonido("ladrillo", 1 - restantes / total);
  explotar(l.x + LADRILLO_ANCHO / 2, l.y + LADRILLO_ALTO / 2, COLOR_LADRILLO[l.max]);

  if (Math.random() < PROB_PODER && capsulas.length < 2) {
    const tipos = Object.keys(PODERES);
    capsulas.push({ x: l.x + LADRILLO_ANCHO / 2, y: l.y + LADRILLO_ALTO / 2, tipo: tipos[Math.floor(Math.random() * tipos.length)] });
  }
  pintarMarcador();
}

function activarPoder(tipo) {
  Efectos.sonido("poder");
  Efectos.vibrar(25);
  puntos += 25;
  textos.push({ x: pala.x, y: PALA_Y - 30, texto: PODERES[tipo].texto, vida: 1.3, color: "rgb(" + PODERES[tipo].color.join(",") + ")" });
  if (tipo === "grande") tiempoGrande = 12;
  if (tipo === "fuego") tiempoFuego = 8;
  if (tipo === "multi") {
    // Cada bola se divide en tres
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

function explotar(x, y, color) {
  for (let i = 0; i < 10; i++) {
    const a = Math.random() * Math.PI * 2;
    const v = 1 + Math.random() * 3;
    particulas.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, vida: 1, color: color });
  }
}

function actualizarEfectos(dt) {
  for (const p of particulas) {
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 0.08 * dt;
    p.vida -= 0.035 * dt;
  }
  particulas = particulas.filter(function (p) { return p.vida > 0; });
  for (const t of textos) {
    t.y -= 0.5 * dt;
    t.vida -= 0.018 * dt;
  }
  textos = textos.filter(function (t) { return t.vida > 0; });
  for (const l of ladrillos) l.brillo = Math.max(0, l.brillo - 0.08 * dt);
}

function actualizarAmbiente() {
  const hecho = 1 - restantes / total;              // cuánto del nivel llevas
  const bola = bolas[0];
  const rapidez = bola ? (Math.hypot(bola.vx, bola.vy) - velBase) / (velBase * 0.8) : 0;
  const calor = Math.max(0, Math.min(1, rapidez * 0.6 + hecho * 0.4));
  let tension = 0.08 + hecho * 0.35 + (vidas === 1 ? 0.25 : 0);
  // Si alguna bola va bajando cerca de la pala y lejos de ella, un poco más de tensión
  if (bolas.some(function (b) { return b.vy > 0 && b.y > PALA_Y - 90 && Math.abs(b.x - pala.x) > pala.ancho / 2 + 20; })) tension += 0.1;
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
  textos.push({ x: ANCHO / 2, y: ALTO / 2, texto: vidas === 1 ? "¡Última vida!" : "Te quedan " + vidas + " vidas", vida: 1.6, color: vidas === 1 ? "#ff3b4e" : "#ffb020" });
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
  Efectos.sonido("ganar");
  Efectos.confeti(70);
  Efectos.ambiente("var(--verde)", 0.1);
  mostrarCartel("¡Nivel " + (nivel + 1) + " superado!\n+" + extra + " puntos", "Toca para ir al nivel " + (nivel + 2));
}

function guardarNivel(n) {
  const alcanzado = Math.min(n, NIVELES.length);
  if (alcanzado > (Number(localStorage.getItem(CLAVE_NIVEL)) || 0)) localStorage.setItem(CLAVE_NIVEL, alcanzado);
}

function finPartida(ganada) {
  estado = "fin";
  Efectos.alarma(false);
  guardarNivel(nivel + 1);
  let texto = ganada ? "¡Has roto los 8 niveles!\n" + puntos + " puntos" : "Fin de la partida\n" + puntos + " puntos";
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
  mostrarCartel(texto, "Toca para jugar otra vez");
}

function pausar() {
  if (estado !== "jugando" && estado !== "listo") return;
  estado = estado === "jugando" ? "pausa" : "pausaListo";
  mostrarCartel("Pausa", "Toca para seguir");
}

// Toque en el cartel: según en qué momento estemos
function continuar() {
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

  // Rejilla suave de fondo
  ctx.strokeStyle = "rgba(255,255,255,0.035)";
  ctx.lineWidth = 1;
  for (let x = 20; x < ANCHO; x += 40) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, ALTO); ctx.stroke();
  }
  for (let y = 20; y < ALTO; y += 40) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(ANCHO, y); ctx.stroke();
  }

  if (!ladrillos) return;

  // Bloques
  for (const l of ladrillos) {
    if (l.hp <= 0) continue;
    const color = COLOR_LADRILLO[l.max];
    ctx.save();
    ctx.shadowColor = Lienzo.rgba(color, 1);
    ctx.shadowBlur = 8 + l.brillo * 16;
    ctx.fillStyle = Lienzo.rgba(color, 0.12 + 0.12 * l.hp + l.brillo * 0.4);
    ctx.strokeStyle = Lienzo.rgba(color, 0.55 + 0.15 * l.hp);
    ctx.lineWidth = 2;
    redondeado(l.x + 1, l.y + 1, LADRILLO_ANCHO - 2, LADRILLO_ALTO - 2, 4);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
    // Rayitas: cuántos golpes le quedan
    if (l.hp > 1) {
      ctx.strokeStyle = Lienzo.rgba(color, 0.9);
      ctx.lineWidth = 2;
      for (let i = 0; i < l.hp; i++) {
        const x = l.x + LADRILLO_ANCHO / 2 + (i - (l.hp - 1) / 2) * 7;
        ctx.beginPath();
        ctx.moveTo(x, l.y + 5);
        ctx.lineTo(x, l.y + LADRILLO_ALTO - 5);
        ctx.stroke();
      }
    }
  }

  // Partículas
  for (const p of particulas) {
    ctx.fillStyle = Lienzo.rgba(p.color, p.vida);
    ctx.fillRect(p.x - 1.5, p.y - 1.5, 3, 3);
  }

  // Cápsulas de poder
  for (const c of capsulas) {
    const poder = PODERES[c.tipo];
    ctx.save();
    ctx.shadowColor = Lienzo.rgba(poder.color, 1);
    ctx.shadowBlur = 14;
    ctx.fillStyle = Lienzo.rgba(poder.color, 0.25);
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
  redondeado(pala.x - pala.ancho / 2, PALA_Y, pala.ancho, PALA_ALTO, 6);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Bolas (con estela si van rápidas)
  const fuego = tiempoFuego > 0;
  const colorBola = fuego ? [255, 138, 61] : [255, 255, 255];
  for (const b of bolas) {
    const v = Math.hypot(b.vx, b.vy);
    if (fuego || v > velBase * 1.25) {
      b.rastro.forEach(function (r, i) {
        const f = i / b.rastro.length;
        ctx.fillStyle = Lienzo.rgba(fuego ? [255, 90, 40] : [51, 240, 255], f * 0.35);
        ctx.beginPath();
        ctx.arc(r.x, r.y, BOLA_R * (0.4 + f * 0.6), 0, Math.PI * 2);
        ctx.fill();
      });
    }
    ctx.save();
    ctx.shadowColor = fuego ? "#ff8a3d" : "#33f0ff";
    ctx.shadowBlur = fuego ? 22 : 14;
    ctx.fillStyle = Lienzo.rgba(colorBola, 1);
    ctx.beginPath();
    ctx.arc(b.x, b.y, BOLA_R, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Tiempo que queda de cada poder
  ctx.font = "800 12px 'Exo 2', sans-serif";
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  let y = 20;
  if (tiempoFuego > 0) { ctx.fillStyle = "#ff8a3d"; ctx.fillText("FUEGO " + Math.ceil(tiempoFuego) + "s", 8, y); y += 16; }
  if (tiempoGrande > 0) { ctx.fillStyle = "#2dfc9b"; ctx.fillText("PALA GRANDE " + Math.ceil(tiempoGrande) + "s", 8, y); }
  ctx.textAlign = "right";
  ctx.fillStyle = "rgba(255,255,255,0.45)";
  ctx.fillText("Bloques: " + restantes, ANCHO - 8, 20);

  if (estado === "listo") {
    ctx.textAlign = "center";
    ctx.font = "800 14px 'Exo 2', sans-serif";
    ctx.fillStyle = "rgba(255,255,255,0.7)";
    ctx.fillText("Toca o pulsa espacio para lanzar", ANCHO / 2, PALA_Y - 40);
  }

  // Textos flotantes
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
