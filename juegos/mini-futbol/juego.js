/* =========================================================
   MINI FÚTBOL 1 CONTRA 1
   - Campo visto desde arriba. Tú eres el jugador rosa (abajo).
   - Arrastras tu jugador por tu mitad y golpeas el balón:
     cuanto más rápido lo muevas, más fuerte sale.
   - Contra la máquina (3 niveles) o contra un amigo en la misma
     pantalla (cada uno en su mitad, cada uno con su dedo).
   - Gana quien llegue a 5 goles, o quien vaya ganando a los 90 segundos.
     Si hay empate al final: ¡gol de oro!
   - Tensión: último medio minuto, bola de partido y gol de oro.
   ========================================================= */

const ANCHO = 360;
const ALTO = 560;
const BORDE = 22;                       // espacio para las porterías
const CAMPO_ARRIBA = BORDE;
const CAMPO_ABAJO = ALTO - BORDE;
const MITAD = ALTO / 2;
const PORTERIA = 130;                   // ancho de la portería
const POSTE_IZQ = (ANCHO - PORTERIA) / 2;
const POSTE_DER = (ANCHO + PORTERIA) / 2;
const R_JUGADOR = 25;
const R_BALON = 12;
const VEL_MAX_BALON = 19;
const VEL_MAX_DEDO = 15;                // lo rápido que puede ir tu jugador
const GOLES_PARA_GANAR = 5;
const DURACION = 90;                    // segundos que dura el partido
const CLAVE_VICTORIAS = "mini-futbol-victorias";

// Cómo juega la máquina en cada nivel
const NIVELES_IA = {
  facil: { velocidad: 3.2, error: 45, reaccion: 14, anticipa: 0, adivinaTiros: false },
  normal: { velocidad: 5.8, error: 30, reaccion: 6, anticipa: 6, adivinaTiros: true },
  dificil: { velocidad: 8.2, error: 4, reaccion: 1, anticipa: 12, adivinaTiros: true },
};

// Elementos de la página
const lienzo = document.getElementById("lienzo");
const ctx = Lienzo.preparar(lienzo, ANCHO, ALTO);
const golesArribaEl = document.getElementById("goles-arriba");
const golesAbajoEl = document.getElementById("goles-abajo");
const nombreArribaEl = document.getElementById("nombre-arriba");
const nombreAbajoEl = document.getElementById("nombre-abajo");
const tiempoEl = document.getElementById("tiempo");
const cartelEl = document.getElementById("cartel");
const cartelTextoEl = document.getElementById("cartel-texto");
const cartelAyudaEl = document.getElementById("cartel-ayuda");
const modoEl = document.getElementById("modo");

// Estado
// "inicio", "jugando", "gol" (pausa tras un gol), "pausa", "fin"
let estado = "inicio";
let abajo, arriba, balon, goles, tiempo, golDeOro, pausaGol, textoGrande, rastro, ultimoTic;
let contadorIA = 0;
let balonQuieto = 0;                    // segundos que lleva el balón parado
let balonQueSaca = 0;                   // quién saca tras un gol
const teclasAbajo = { arriba: false, abajo: false, izquierda: false, derecha: false };
const teclasArriba = { arriba: false, abajo: false, izquierda: false, derecha: false };
const dedos = {}; // qué dedo (pointerId) mueve a qué jugador

function contraMaquina() {
  return modoEl.value !== "amigos";
}

function crearJugador(esAbajo) {
  const y = esAbajo ? CAMPO_ABAJO - 70 : CAMPO_ARRIBA + 70;
  return { x: ANCHO / 2, y: y, vx: 0, vy: 0, objX: ANCHO / 2, objY: y, abajo: esAbajo };
}

function nuevoPartido() {
  goles = { arriba: 0, abajo: 0 };
  tiempo = DURACION;
  golDeOro = false;
  ultimoTic = 0;
  nombreArribaEl.textContent = contraMaquina() ? "Máquina" : "Azul";
  nombreAbajoEl.textContent = contraMaquina() ? "Tú" : "Rosa";
  colocar(0);
  pintarMarcador();
}

// Coloca a todos para sacar. lado: 1 = saca el de abajo, -1 = el de arriba, 0 = centro
function colocar(lado) {
  abajo = crearJugador(true);
  arriba = crearJugador(false);
  balon = { x: ANCHO / 2, y: MITAD + lado * 50, vx: 0, vy: 0 };
  rastro = [];
  textoGrande = null;
  tiro = null;
  balonQuieto = 0;
}

function pintarMarcador() {
  golesArribaEl.textContent = goles.arriba;
  golesAbajoEl.textContent = goles.abajo;
  const t = Math.max(0, Math.ceil(tiempo));
  tiempoEl.textContent = golDeOro ? "ORO" : Math.floor(t / 60) + ":" + String(t % 60).padStart(2, "0");
  tiempoEl.classList.toggle("urgente", golDeOro || tiempo <= 30);
}

function mostrarCartel(texto, ayuda) {
  cartelTextoEl.textContent = texto;
  cartelAyudaEl.textContent = ayuda || "";
  cartelEl.classList.remove("oculto");
}

/* ---------- Movimiento de los jugadores ---------- */

function limitarAMitad(j) {
  const minY = j.abajo ? MITAD + R_JUGADOR : CAMPO_ARRIBA + R_JUGADOR;
  const maxY = j.abajo ? CAMPO_ABAJO - R_JUGADOR : MITAD - R_JUGADOR;
  j.objX = Math.max(R_JUGADOR, Math.min(ANCHO - R_JUGADOR, j.objX));
  j.objY = Math.max(minY, Math.min(maxY, j.objY));
}

function moverJugador(j, velMax, dt) {
  limitarAMitad(j);
  const dx = j.objX - j.x;
  const dy = j.objY - j.y;
  const distancia = Math.hypot(dx, dy);
  const paso = Math.min(distancia, velMax * dt);
  const antesX = j.x;
  const antesY = j.y;
  if (distancia > 0.01) {
    j.x += (dx / distancia) * paso;
    j.y += (dy / distancia) * paso;
  }
  j.vx = (j.x - antesX) / dt;
  j.vy = (j.y - antesY) / dt;
}

function moverConTeclas(j, teclas) {
  const dx = (teclas.derecha ? 1 : 0) - (teclas.izquierda ? 1 : 0);
  const dy = (teclas.abajo ? 1 : 0) - (teclas.arriba ? 1 : 0);
  if (dx || dy) {
    j.objX = j.x + dx * 40;
    j.objY = j.y + dy * 40;
    return true;
  }
  return false;
}

/* ---------- La máquina ---------- */

// Tiro en marcha: dirección fija y hasta cuándo dura
let tiro = null;

function pensarIA() {
  const nivel = NIVELES_IA[modoEl.value];
  contadorIA--;
  if (contadorIA > 0) return; // en fácil tarda más en reaccionar
  contadorIA = nivel.reaccion;

  // Dónde estará el balón dentro de un momento
  const bx = balon.x + balon.vx * nivel.anticipa;
  const by = balon.y + balon.vy * nivel.anticipa;
  const error = (Math.random() - 0.5) * nivel.error;
  const contacto = R_JUGADOR + R_BALON;

  // ¿Le viene un tiro? Calcula por dónde llegará el balón a su portería y se pone delante
  const lineaDefensa = CAMPO_ARRIBA + 50;
  if (balon.vy < -2.5 && balon.y > arriba.y && Math.hypot(balon.vx, balon.vy) > 4) {
    tiro = null;
    const t = (lineaDefensa - balon.y) / balon.vy;
    // En fácil no calcula el rebote: solo sigue el balón con la mirada
    let px = nivel.adivinaTiros ? balon.x + balon.vx * t : ANCHO / 2 + (balon.x - ANCHO / 2) * 0.5;
    // Rebotes en las bandas: "dobla" la posición dentro del campo
    const minX = R_BALON;
    const ancho = ANCHO - 2 * R_BALON;
    px = Math.abs(((px - minX) % (2 * ancho) + 2 * ancho) % (2 * ancho));
    if (px > ancho) px = 2 * ancho - px;
    px += minX;
    arriba.objX = Math.max(POSTE_IZQ - 20, Math.min(POSTE_DER + 20, px)) + error;
    arriba.objY = lineaDefensa;
    return;
  }

  if (by > MITAD + 10) {
    // El balón está en tu campo: la máquina vuelve a defender su portería
    tiro = null;
    arriba.objX = ANCHO / 2 + (bx - ANCHO / 2) * 0.45 + error;
    arriba.objY = CAMPO_ARRIBA + 60;
    return;
  }

  // Si está tirando, atraviesa el balón en línea recta hacia tu portería
  if (tiro && performance.now() < tiro.hasta && balon.y > arriba.y) {
    arriba.objX = balon.x + tiro.ux * 40;
    arriba.objY = balon.y + tiro.uy * 40;
    return;
  }
  tiro = null;

  // Dirección de tiro: hacia el lado de tu portería que dejas libre
  const huecoX = ANCHO / 2 + (abajo.x > ANCHO / 2 ? -1 : 1) * (PORTERIA / 2 - 24);
  const dx = huecoX + error * 1.5 - bx;
  const dy = ALTO - by;
  const d = Math.hypot(dx, dy) || 1;
  const ux = dx / d;
  const uy = dy / d;

  const relX = arriba.x - bx;
  const relY = arriba.y - by;

  // Punto desde donde tomar carrerilla (detrás del balón, mirando a tu portería)
  const carrerillaX = bx - ux * (contacto + 16);
  const carrerillaY = by - uy * (contacto + 16);
  const lejosCarrerilla = Math.hypot(arriba.x - carrerillaX, arriba.y - carrerillaY);

  if (carrerillaY < CAMPO_ARRIBA + R_JUGADOR - 2) {
    // El balón está pegado a su línea de fondo: no cabe detrás, lo saca de lado hacia el centro
    const haciaCentro = bx < ANCHO / 2 ? 1 : -1;
    arriba.objX = bx - haciaCentro * (contacto - 12);
    arriba.objY = by;
  } else if (lejosCarrerilla < 12 + nivel.error * 0.2) {
    // Bien colocada: ¡tira!
    tiro = { ux: ux, uy: uy, hasta: performance.now() + 450 };
    arriba.objX = bx + ux * 40;
    arriba.objY = by + uy * 40;
  } else if (relY < -contacto) {
    // Ya está por encima del balón: se coloca en el punto de carrerilla
    arriba.objX = carrerillaX;
    arriba.objY = carrerillaY;
  } else {
    // Aún no está por encima: sube por un lado, sin tocar el balón
    let lado = relX >= 0 ? 1 : -1;
    const ladoX = bx + lado * (contacto + 16);
    if (ladoX < R_JUGADOR || ladoX > ANCHO - R_JUGADOR) lado = -lado;
    arriba.objX = bx + lado * (contacto + 16);
    arriba.objY = Math.abs(relX) < contacto + 6 ? arriba.y : by - contacto - 16;
  }
}

/* ---------- El balón ---------- */

function moverBalon(dt) {
  const pasos = 4;
  for (let p = 0; p < pasos; p++) {
    balon.x += (balon.vx * dt) / pasos;
    balon.y += (balon.vy * dt) / pasos;

    // Choques con los jugadores
    choqueJugador(abajo);
    choqueJugador(arriba);

    // Bandas izquierda y derecha
    if (balon.x < R_BALON) { balon.x = R_BALON; balon.vx = Math.abs(balon.vx) * 0.9; rebotePared(); }
    if (balon.x > ANCHO - R_BALON) { balon.x = ANCHO - R_BALON; balon.vx = -Math.abs(balon.vx) * 0.9; rebotePared(); }

    const enBoca = balon.x > POSTE_IZQ && balon.x < POSTE_DER;
    // Fondo de arriba y de abajo (si no entra por la portería)
    if (!enBoca) {
      if (balon.y < CAMPO_ARRIBA + R_BALON) { balon.y = CAMPO_ARRIBA + R_BALON; balon.vy = Math.abs(balon.vy) * 0.9; rebotePared(); }
      if (balon.y > CAMPO_ABAJO - R_BALON) { balon.y = CAMPO_ABAJO - R_BALON; balon.vy = -Math.abs(balon.vy) * 0.9; rebotePared(); }
    } else {
      // Dentro de la portería: las redes laterales
      if (balon.y < CAMPO_ARRIBA || balon.y > CAMPO_ABAJO) {
        if (balon.x < POSTE_IZQ + R_BALON) { balon.x = POSTE_IZQ + R_BALON; balon.vx = Math.abs(balon.vx); }
        if (balon.x > POSTE_DER - R_BALON) { balon.x = POSTE_DER - R_BALON; balon.vx = -Math.abs(balon.vx); }
      }
    }

    // Postes (los cuatro palos)
    [[POSTE_IZQ, CAMPO_ARRIBA], [POSTE_DER, CAMPO_ARRIBA], [POSTE_IZQ, CAMPO_ABAJO], [POSTE_DER, CAMPO_ABAJO]].forEach(function (poste) {
      const dx = balon.x - poste[0];
      const dy = balon.y - poste[1];
      const d = Math.hypot(dx, dy);
      if (d < R_BALON && d > 0) {
        const nx = dx / d;
        const ny = dy / d;
        balon.x = poste[0] + nx * R_BALON;
        balon.y = poste[1] + ny * R_BALON;
        const vn = balon.vx * nx + balon.vy * ny;
        if (vn < 0) {
          balon.vx -= 1.8 * vn * nx;
          balon.vy -= 1.8 * vn * ny;
          Efectos.sonido("poste");
        }
      }
    });

    // ¿Gol?
    if (balon.y < CAMPO_ARRIBA - R_BALON) return marcarGol("abajo");
    if (balon.y > CAMPO_ABAJO + R_BALON) return marcarGol("arriba");
  }

  // Rozamiento con el césped
  const roce = Math.pow(0.991, dt);
  balon.vx *= roce;
  balon.vy *= roce;

  // Si el balón se queda parado (por ejemplo, atascado en una esquina),
  // al rato rueda solo un poco hacia el centro del campo
  if (Math.hypot(balon.vx, balon.vy) < 0.3) balonQuieto += dt / 60;
  else balonQuieto = 0;
  if (balonQuieto > 2.5) {
    const dx = ANCHO / 2 - balon.x;
    const dy = MITAD - balon.y;
    const d = Math.hypot(dx, dy) || 1;
    balon.vx = (dx / d) * 3;
    balon.vy = (dy / d) * 3;
    balonQuieto = 0;
  }

  rastro.push({ x: balon.x, y: balon.y });
  if (rastro.length > 10) rastro.shift();
}

function choqueJugador(j) {
  const dx = balon.x - j.x;
  const dy = balon.y - j.y;
  const d = Math.hypot(dx, dy);
  const minimo = R_JUGADOR + R_BALON;
  if (d >= minimo || d === 0) return;
  const nx = dx / d;
  const ny = dy / d;
  // Saca el balón fuera del jugador
  balon.x = j.x + nx * minimo;
  balon.y = j.y + ny * minimo;
  // Rebote: el jugador es como una pared que se mueve
  const relX = balon.vx - j.vx;
  const relY = balon.vy - j.vy;
  const vn = relX * nx + relY * ny;
  if (vn < 0) {
    balon.vx -= 1.85 * vn * nx;
    balon.vy -= 1.85 * vn * ny;
    const v = Math.hypot(balon.vx, balon.vy);
    if (v > VEL_MAX_BALON) {
      balon.vx *= VEL_MAX_BALON / v;
      balon.vy *= VEL_MAX_BALON / v;
    }
    const fuerza = Math.min(1, -vn / 14);
    Efectos.sonido("golpe", fuerza);
    if (fuerza > 0.6) Efectos.vibrar(12);
  }
}

function rebotePared() {
  if (Math.hypot(balon.vx, balon.vy) > 3) Efectos.sonido("rebote");
}

/* ---------- Goles y final ---------- */

function marcarGol(quien) {
  goles[quien]++;
  pintarMarcador();
  const tuyo = contraMaquina() ? quien === "abajo" : true;
  Efectos.sonido("gol");
  if (tuyo) {
    Efectos.confeti(60);
  } else {
    Efectos.sacudir();
    Efectos.vibrar([60, 40, 60]);
  }
  const nombre = quien === "abajo" ? nombreAbajoEl.textContent : nombreArribaEl.textContent;
  textoGrande = { texto: "¡GOOOL!", sub: contraMaquina() ? (quien === "abajo" ? "¡Golazo tuyo!" : "Gol de la máquina") : "Gol de " + nombre, color: quien === "abajo" ? "#ff3d8b" : "#33f0ff" };

  if (golDeOro || goles[quien] >= GOLES_PARA_GANAR) {
    finPartido();
    return;
  }
  estado = "gol";
  pausaGol = 1.6;
  // Saca el que ha recibido el gol
  balonQueSaca = quien === "abajo" ? -1 : 1;
}

function finPartido() {
  estado = "fin";
  finEn = performance.now();
  Efectos.alarma(false);
  const ganaAbajo = goles.abajo > goles.arriba;
  let texto;
  if (contraMaquina()) {
    if (ganaAbajo) {
      const victorias = (Number(localStorage.getItem(CLAVE_VICTORIAS)) || 0) + 1;
      localStorage.setItem(CLAVE_VICTORIAS, victorias);
      texto = "¡Has ganado " + goles.abajo + "-" + goles.arriba + "! 🏆";
      Efectos.sonido("record");
      Efectos.confeti(200);
    } else {
      texto = "Ha ganado la máquina " + goles.arriba + "-" + goles.abajo;
      Efectos.sonido("perder");
    }
  } else {
    texto = "¡Gana " + (ganaAbajo ? "Rosa" : "Azul") + "! " + Math.max(goles.abajo, goles.arriba) + "-" + Math.min(goles.abajo, goles.arriba);
    Efectos.sonido("ganar");
    Efectos.confeti(180);
  }
  Efectos.ambiente("var(--verde)", 0.1);
  setTimeout(function () {
    if (estado === "fin") mostrarCartel(texto, "Toca para jugar otro partido");
  }, 900);
}

function seAcabaElTiempo() {
  if (goles.abajo !== goles.arriba) {
    Efectos.sonido("silbato");
    finPartido();
  } else {
    golDeOro = true;
    Efectos.sonido("silbato");
    textoGrande = { texto: "¡GOL DE ORO!", sub: "El próximo gol gana", color: "#ffb020" };
    estado = "gol";
    pausaGol = 1.8;
    balonQueSaca = 0;
    pintarMarcador();
  }
}

/* ---------- Actualizar ---------- */

function actualizar(dt) {
  if (estado === "gol") {
    pausaGol -= dt / 60;
    if (pausaGol <= 0) {
      colocar(balonQueSaca);
      estado = "jugando";
      Efectos.sonido("silbato");
    }
    return;
  }

  // Tiempo
  tiempo -= dt / 60;
  if (tiempo <= 10 && tiempo > 0 && Math.ceil(tiempo) !== ultimoTic) {
    ultimoTic = Math.ceil(tiempo);
    Efectos.sonido("tic");
  }
  if (tiempo <= 0 && !golDeOro) {
    tiempo = 0;
    pintarMarcador();
    seAcabaElTiempo();
    return;
  }
  pintarMarcador();

  // Jugadores
  moverConTeclas(abajo, teclasAbajo);
  if (contraMaquina()) {
    pensarIA();
    moverJugador(arriba, NIVELES_IA[modoEl.value].velocidad, dt);
  } else {
    moverConTeclas(arriba, teclasArriba);
    moverJugador(arriba, VEL_MAX_DEDO, dt);
  }
  moverJugador(abajo, VEL_MAX_DEDO, dt);

  moverBalon(dt);
  actualizarAmbiente();
}

function actualizarAmbiente() {
  const bolaDePartido = goles.abajo === GOLES_PARA_GANAR - 1 || goles.arriba === GOLES_PARA_GANAR - 1;
  let tension = 0.1;
  if (tiempo <= 30) tension += 0.25;
  if (bolaDePartido) tension += 0.2;
  if (golDeOro) tension += 0.35;
  // El balón cerca de una portería también aprieta un poco
  if (balon.y < CAMPO_ARRIBA + 90 || balon.y > CAMPO_ABAJO - 90) tension += 0.08;
  const color = golDeOro || tiempo <= 10 ? "var(--rojo)" : tension > 0.3 ? "var(--ambar)" : "var(--verde)";
  Efectos.ambiente(color, tension);
  Efectos.alarma(golDeOro || (tiempo <= 10 && estado === "jugando"));
}

/* ---------- Dibujar ---------- */

function dibujar() {
  // Césped oscuro con franjas
  ctx.fillStyle = "#08140f";
  ctx.fillRect(0, 0, ANCHO, ALTO);
  for (let i = 0; i < 8; i++) {
    if (i % 2) continue;
    ctx.fillStyle = "rgba(45,252,155,0.035)";
    ctx.fillRect(0, CAMPO_ARRIBA + i * ((CAMPO_ABAJO - CAMPO_ARRIBA) / 8), ANCHO, (CAMPO_ABAJO - CAMPO_ARRIBA) / 8);
  }

  // Líneas del campo
  ctx.save();
  ctx.strokeStyle = "rgba(45,252,155,0.55)";
  ctx.shadowColor = "#2dfc9b";
  ctx.shadowBlur = 8;
  ctx.lineWidth = 2;
  ctx.strokeRect(2, CAMPO_ARRIBA, ANCHO - 4, CAMPO_ABAJO - CAMPO_ARRIBA);
  ctx.beginPath();
  ctx.moveTo(2, MITAD);
  ctx.lineTo(ANCHO - 2, MITAD);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(ANCHO / 2, MITAD, 46, 0, Math.PI * 2);
  ctx.stroke();
  // Áreas
  ctx.beginPath();
  ctx.arc(ANCHO / 2, CAMPO_ARRIBA, 80, 0, Math.PI);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(ANCHO / 2, CAMPO_ABAJO, 80, Math.PI, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // Porterías
  dibujarPorteria(CAMPO_ARRIBA, -1, "#33f0ff");
  dibujarPorteria(CAMPO_ABAJO, 1, "#ff3d8b");

  // Estela del balón cuando va rápido
  const v = Math.hypot(balon.vx, balon.vy);
  if (v > 8) {
    rastro.forEach(function (r, i) {
      ctx.fillStyle = "rgba(255,255,255," + (i / rastro.length) * 0.25 + ")";
      ctx.beginPath();
      ctx.arc(r.x, r.y, R_BALON * (0.4 + (i / rastro.length) * 0.5), 0, Math.PI * 2);
      ctx.fill();
    });
  }

  dibujarJugador(arriba, "#33f0ff");
  dibujarJugador(abajo, "#ff3d8b");

  // Balón
  ctx.save();
  ctx.shadowColor = "#ffffff";
  ctx.shadowBlur = 14;
  ctx.fillStyle = "#f4f4ff";
  ctx.beginPath();
  ctx.arc(balon.x, balon.y, R_BALON, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.fillStyle = "#0b0b1d";
  ctx.beginPath(); // pentágono del centro
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
    ctx.lineTo(balon.x + Math.cos(a) * 4.5, balon.y + Math.sin(a) * 4.5);
  }
  ctx.fill();
  ctx.restore();

  // Texto grande de gol
  if (textoGrande && (estado === "gol" || estado === "fin")) {
    ctx.save();
    ctx.textAlign = "center";
    ctx.fillStyle = textoGrande.color;
    ctx.shadowColor = textoGrande.color;
    ctx.shadowBlur = 20;
    ctx.font = "900 44px 'Exo 2', sans-serif";
    ctx.fillText(textoGrande.texto, ANCHO / 2, MITAD - 4);
    ctx.font = "800 17px 'Exo 2', sans-serif";
    ctx.shadowBlur = 8;
    ctx.fillText(textoGrande.sub, ANCHO / 2, MITAD + 26);
    ctx.restore();
  }
}

function dibujarPorteria(y, direccion, color) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.shadowColor = color;
  ctx.shadowBlur = 14;
  ctx.lineWidth = 3;
  ctx.fillStyle = color;
  ctx.globalAlpha = 0.18;
  ctx.fillRect(POSTE_IZQ, direccion < 0 ? 0 : y, PORTERIA, BORDE);
  ctx.globalAlpha = 1;
  ctx.beginPath();
  ctx.moveTo(POSTE_IZQ, y);
  ctx.lineTo(POSTE_IZQ, y + direccion * BORDE);
  ctx.lineTo(POSTE_DER, y + direccion * BORDE);
  ctx.lineTo(POSTE_DER, y);
  ctx.stroke();
  // Postes
  ctx.fillStyle = "#fff";
  [POSTE_IZQ, POSTE_DER].forEach(function (x) {
    ctx.beginPath();
    ctx.arc(x, y, 3.5, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.restore();
}

function dibujarJugador(j, color) {
  ctx.save();
  ctx.shadowColor = color;
  ctx.shadowBlur = 18;
  ctx.strokeStyle = color;
  ctx.fillStyle = color + "33";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(j.x, j.y, R_JUGADOR, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(j.x, j.y, R_JUGADOR * 0.45, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.globalAlpha = 0.8;
  ctx.fill();
  ctx.restore();
}

/* ---------- Bucle principal ---------- */

nuevoPartido();
Efectos.ambiente("var(--verde)", 0.08);

Lienzo.bucle(function (dt) {
  if (estado === "jugando" || estado === "gol") actualizar(dt);
  dibujar();
});

let finEn = -9999;
function empezar() {
  if (estado === "fin" && performance.now() - finEn < 800) return; // si tocabas rápido al perder, que se vea el resultado
  if (estado === "fin") nuevoPartido();
  if (estado === "inicio" || estado === "fin") Efectos.sonido("silbato");
  estado = "jugando";
  cartelEl.classList.add("oculto");
}

function pausar() {
  if (estado !== "jugando") return;
  estado = "pausa";
  Efectos.alarma(false);
  mostrarCartel("Pausa", "Toca para seguir");
}

/* ---------- Controles ---------- */

// Cada dedo mueve al jugador de la mitad donde empieza a tocar
function jugadorDeToque(y) {
  if (contraMaquina()) return abajo;
  return y > MITAD ? abajo : arriba;
}

lienzo.addEventListener("pointerdown", function (e) {
  const p = Lienzo.aLogico(lienzo, ANCHO, ALTO, e.clientX, e.clientY);
  const j = jugadorDeToque(p.y);
  dedos[e.pointerId] = j.abajo ? "abajo" : "arriba";
  j.objX = p.x;
  j.objY = p.y;
  try { lienzo.setPointerCapture(e.pointerId); } catch (err) { /* no pasa nada */ }
});

lienzo.addEventListener("pointermove", function (e) {
  const p = Lienzo.aLogico(lienzo, ANCHO, ALTO, e.clientX, e.clientY);
  let quien = dedos[e.pointerId];
  // Con ratón contra la máquina no hace falta mantener pulsado
  if (!quien && e.pointerType === "mouse" && contraMaquina()) quien = "abajo";
  if (!quien) return;
  const j = quien === "abajo" ? abajo : arriba;
  j.objX = p.x;
  j.objY = p.y;
});

["pointerup", "pointercancel"].forEach(function (evento) {
  lienzo.addEventListener(evento, function (e) {
    delete dedos[e.pointerId];
  });
});

cartelEl.addEventListener("pointerdown", function (e) {
  e.preventDefault();
  if (estado === "inicio" || estado === "fin" || estado === "pausa") empezar();
});

document.getElementById("reiniciar").addEventListener("click", function () {
  Efectos.sonido("clic");
  nuevoPartido();
  estado = "inicio";
  Efectos.alarma(false);
  mostrarCartel("Toca para sacar", contraMaquina() ? "Tú eres el rosa (abajo). ¡A por ellos!" : "Rosa abajo, Azul arriba. Cada uno con su dedo en su mitad.");
});

modoEl.addEventListener("change", function () {
  document.getElementById("reiniciar").click();
});

const TECLAS_ABAJO = { ArrowUp: "arriba", ArrowDown: "abajo", ArrowLeft: "izquierda", ArrowRight: "derecha" };
const TECLAS_ARRIBA = { w: "arriba", s: "abajo", a: "izquierda", d: "derecha" };

document.addEventListener("keydown", function (e) {
  const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
  if (TECLAS_ABAJO[k]) {
    e.preventDefault();
    teclasAbajo[TECLAS_ABAJO[k]] = true;
  } else if (TECLAS_ARRIBA[k]) {
    // Contra la máquina, W A S D también mueven a tu jugador
    (contraMaquina() ? teclasAbajo : teclasArriba)[TECLAS_ARRIBA[k]] = true;
  } else if ((e.key === " " || e.key === "Enter") && document.activeElement.tagName !== "SELECT" && document.activeElement.tagName !== "BUTTON") {
    e.preventDefault();
    if (estado === "jugando") pausar();
    else if (estado !== "gol") empezar();
  }
});

document.addEventListener("keyup", function (e) {
  const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
  if (TECLAS_ABAJO[k]) teclasAbajo[TECLAS_ABAJO[k]] = false;
  if (TECLAS_ARRIBA[k]) {
    teclasAbajo[TECLAS_ARRIBA[k]] = false;
    teclasArriba[TECLAS_ARRIBA[k]] = false;
  }
});

document.addEventListener("visibilitychange", function () {
  if (document.hidden) pausar();
});
