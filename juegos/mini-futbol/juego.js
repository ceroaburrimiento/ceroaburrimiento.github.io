/* =========================================================
   MINI FÚTBOL 1 CONTRA 1
   - Campo visto desde arriba. Tú eres el jugador rosa (abajo).
   - Arrastras el dedo por donde quieras (así no tapas al jugador) y
     golpeas el balón: cuanto más rápido, más fuerte sale. Si le das de
     lado, sale con efecto y hace curva.
   - Contra la máquina (3 niveles) o contra un amigo en la misma
     pantalla (cada uno en su mitad, cada uno con su dedo).
   - Gana quien llegue a 5 goles, o quien vaya ganando a los 90 segundos.
     Si hay empate al final: ¡gol de oro!
   - Copa: 4 rivales seguidos, cada uno mejor que el anterior
     (a 3 goles o 60 segundos). Se guarda por qué rival vas.
   - Tensión: último medio minuto, bola de partido y gol de oro.
   Los dibujos están en dibujos.js.
   ========================================================= */

const ANCHO = 360;
const ALTO = 584;
const BORDE = 34;                       // espacio para las porterías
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
const CLAVE_RACHA = "mini-futbol-racha";
const CLAVE_RONDA = "mini-futbol-copa-ronda";
const CLAVE_COPAS = "mini-futbol-copas";
const D = FutbolDibujos;

// Rivales de la copa: cada uno juega mejor que el anterior
const COPA = [
  { nombre: "Los Novatos", rgb: "52,211,120", numero: "3", cara: 2, velocidad: 3, error: 54, reaccion: 16, anticipa: 0, adivinaTiros: false },
  { nombre: "Los Rayos", rgb: "255,196,40", numero: "9", cara: 3, velocidad: 4.2, error: 42, reaccion: 11, anticipa: 2, adivinaTiros: false },
  { nombre: "Los Titanes", rgb: "255,120,50", numero: "5", cara: 4, velocidad: 5.6, error: 30, reaccion: 6, anticipa: 6, adivinaTiros: true },
  { nombre: "Los Invencibles", rgb: "168,100,255", numero: "1", cara: 1, velocidad: 7.9, error: 8, reaccion: 2, anticipa: 11, adivinaTiros: true },
];

// Cómo juega la máquina en cada nivel
const NIVELES_IA = {
  facil: { velocidad: 3.2, error: 45, reaccion: 14, anticipa: 0, adivinaTiros: false },
  normal: { velocidad: 5.8, error: 30, reaccion: 6, anticipa: 6, adivinaTiros: true },
  dificil: { velocidad: 8.2, error: 4, reaccion: 1, anticipa: 12, adivinaTiros: true },
};

// Elementos de la página
const lienzo = document.getElementById("lienzo");
const ctx = Vida.lienzo(lienzo, ANCHO, ALTO);
const golesArribaEl = document.getElementById("goles-arriba");
const golesAbajoEl = document.getElementById("goles-abajo");
const nombreArribaEl = document.getElementById("nombre-arriba");
const nombreAbajoEl = document.getElementById("nombre-abajo");
const tiempoEl = document.getElementById("tiempo");
const cartelEl = document.getElementById("cartel");
const cartelTextoEl = document.getElementById("cartel-texto");
const cartelAyudaEl = document.getElementById("cartel-ayuda");
const modoEl = document.getElementById("modo");
const MEDIDAS = { ancho: ANCHO, alto: ALTO, borde: BORDE, posteIzq: POSTE_IZQ, posteDer: POSTE_DER };
const cesped = D.campo(MEDIDAS);
const particulas = Vida.particulas(200);
const temblor = Vida.temblor();
const TUYO = D.equipo("255,61,139", "10", 0);
let ronda = Math.min(3, Number(localStorage.getItem(CLAVE_RONDA)) || 0); // por qué rival de la copa vas
let reloj = 0, destello = 0, tiros = 0;
const redes = { arriba: { x: ANCHO / 2, f: 0, v: 0 }, abajo: { x: ANCHO / 2, f: 0, v: 0 } };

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

function esCopa() { return modoEl.value === "copa"; }
function nivelIA() { return esCopa() ? COPA[ronda] : NIVELES_IA[modoEl.value]; }
function golesParaGanar() { return esCopa() ? 3 : GOLES_PARA_GANAR; }
function equipoRival() { return esCopa() ? D.equipo(COPA[ronda].rgb, COPA[ronda].numero, COPA[ronda].cara) : D.equipo("38,190,235", "7", 1); }

function crearJugador(esAbajo) {
  const y = esAbajo ? CAMPO_ABAJO - 70 : CAMPO_ARRIBA + 70;
  return { x: ANCHO / 2, y: y, vx: 0, vy: 0, objX: ANCHO / 2, objY: y, abajo: esAbajo, ang: esAbajo ? 0 : Math.PI, fase: 0, prisa: 0, patada: 0 };
}

function nuevoPartido() {
  goles = { arriba: 0, abajo: 0 };
  tiempo = esCopa() ? 60 : DURACION;
  tiros = 0;
  golDeOro = false;
  ultimoTic = 0;
  nombreArribaEl.textContent = esCopa() ? COPA[ronda].nombre : contraMaquina() ? "Máquina" : "Azul";
  golesArribaEl.style.color = golesArribaEl.style.textShadow = "";
  if (esCopa()) { golesArribaEl.style.color = "rgb(" + COPA[ronda].rgb + ")"; golesArribaEl.style.textShadow = "0 0 10px rgb(" + COPA[ronda].rgb + ")"; }
  nombreAbajoEl.textContent = contraMaquina() ? "Tú" : "Rosa";
  colocar(0);
  pintarMarcador();
}

// Coloca a todos para sacar. lado: 1 = saca el de abajo, -1 = el de arriba, 0 = centro
function colocar(lado) {
  abajo = crearJugador(true);
  arriba = crearJugador(false);
  balon = { x: ANCHO / 2, y: MITAD + lado * 50, vx: 0, vy: 0, efecto: 0 };
  rastro = [];
  textoGrande = null;
  tiro = null;
  balonQuieto = 0;
}

function pintarMarcador() {
  if (golesArribaEl.textContent !== String(goles.arriba)) golesArribaEl.textContent = goles.arriba;
  if (golesAbajoEl.textContent !== String(goles.abajo)) golesAbajoEl.textContent = goles.abajo;
  const t = Math.max(0, Math.ceil(tiempo));
  const reloj = golDeOro ? "ORO" : Math.floor(t / 60) + ":" + String(t % 60).padStart(2, "0");
  if (tiempoEl.dataset.v !== reloj) { tiempoEl.dataset.v = reloj; tiempoEl.textContent = reloj; }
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

  // Animación: zancada según lo que corre; mira hacia donde va o hacia el balón
  const v = Math.hypot(j.vx, j.vy);
  j.fase += Math.min(0.55, v * 0.06) * dt;
  j.prisa += (Math.min(1, v / 5) - j.prisa) * Math.min(1, 0.2 * dt);
  j.patada = Math.max(0, j.patada - 0.09 * dt);
  const haciaBalon = Math.hypot(balon.x - j.x, balon.y - j.y) < 130 || v < 1.2;
  const destino = haciaBalon ? Math.atan2(balon.x - j.x, -(balon.y - j.y)) : Math.atan2(j.vx, -j.vy);
  let giro = ((destino - j.ang + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
  j.ang += giro * Math.min(1, 0.22 * dt);
  if (v > 7 && Math.random() < 0.3 * dt) particulas.lanzar({ tipo: "trozo", x: j.x, y: j.y + 8, vx: -j.vx * 0.15 + Math.random() - 0.5, vy: -j.vy * 0.15 + Math.random() - 0.5, tam: 2, vida: 18, color: "70,170,90" });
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

let cuadroIA = 0, oroDesde = 0; // reloj de la máquina, en cuadros
function pensarIA() {
  const nivel = nivelIA();
  cuadroIA++;
  contadorIA--;
  if (contadorIA > 0) return; // en fácil tarda más en reaccionar
  contadorIA = nivel.reaccion;

  // Dónde estará el balón dentro de un momento
  const bx = balon.x + balon.vx * nivel.anticipa;
  const by = balon.y + balon.vy * nivel.anticipa;
  // En el gol de oro se va cansando: cada vez falla más, para que el partido se decida
  const error = (Math.random() - 0.5) * (nivel.error + (golDeOro ? Math.min(90, (cuadroIA - oroDesde) / 20) : 0));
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
  if (tiro && cuadroIA < tiro.hasta && balon.y > arriba.y) {
    arriba.objX = balon.x + tiro.ux * 40;
    arriba.objY = balon.y + tiro.uy * 40;
    return;
  }
  tiro = null;

  // Dirección de tiro: hacia el lado de tu portería que dejas libre
  const huecoX = ANCHO / 2 + (abajo.x > ANCHO / 2 ? -1 : 1) * (PORTERIA / 2 - 24);
  // Si le tapas el camino, los buenos tiran a la banda para que rebote hacia dentro
  let miraX = huecoX;
  if (nivel.adivinaTiros) {
    const cruce = bx + (huecoX - bx) * ((abajo.y - by) / (CAMPO_ABAJO - by || 1));
    if (abajo.y > by + 40 && Math.abs(cruce - abajo.x) < contacto + 4) miraX = abajo.x > ANCHO / 2 ? 2 * R_BALON - huecoX : 2 * (ANCHO - R_BALON) - huecoX;
  }
  const dx = miraX + error * 1.5 - bx;
  const dy = CAMPO_ABAJO - by;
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
    tiro = { ux: ux, uy: uy, hasta: cuadroIA + 27 };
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
  // Efecto: el balón va girando su camino un poco, y se le pasa enseguida
  if (Math.abs(balon.efecto) > 0.0005) {
    const a = balon.efecto * dt, c = Math.cos(a), s = Math.sin(a), vx = balon.vx;
    balon.vx = vx * c - balon.vy * s;
    balon.vy = vx * s + balon.vy * c;
    balon.efecto *= Math.pow(0.965, dt);
  }
  D.rodar(balon.vx * dt, balon.vy * dt, R_BALON);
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
          if (vn < -3) { temblor.dar(6); particulas.explotar(poste[0], poste[1], 9, "255,255,255", 4); }
        }
      }
    });

    // ¿Gol?
    if (balon.y < CAMPO_ARRIBA - R_BALON) return marcarGol("abajo");
    if (balon.y > CAMPO_ABAJO + R_BALON) return marcarGol("arriba");
  }

  // Rozamiento con el césped
  const roce = Math.pow(golDeOro ? 0.995 : 0.991, dt); // en el gol de oro el balón corre más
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
  if (rastro.length > 14) rastro.shift();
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
    // Si le pegas de lado, sale con efecto
    const lado = relX * -ny + relY * nx;
    balon.efecto = fuerza > 0.25 ? Math.max(-0.022, Math.min(0.022, lado * 0.0022)) : 0;
    if (fuerza > 0.12) j.patada = Math.max(j.patada, 0.5 + fuerza * 0.5);
    if (j.abajo && fuerza > 0.35 && balon.vy < -4) tiros++;
    Efectos.sonido("golpe", fuerza);
    const px = j.x + nx * R_JUGADOR, py = j.y + ny * R_JUGADOR;
    particulas.explotar(px, py, Math.round(fuerza * 9), "80,190,100", 1.5 + fuerza * 3, "trozo", { tam: 2.4 });
    if (fuerza > 0.6) {
      Efectos.vibrar(12);
      temblor.dar(fuerza * 5);
      particulas.explotar(px, py, 7, "255,255,220", 5);
    }
  }
}

function rebotePared() {
  balon.efecto = 0;
  if (Math.hypot(balon.vx, balon.vy) > 3) {
    Efectos.sonido("rebote");
    particulas.explotar(balon.x, balon.y, 4, "190,240,255", 2.4);
  }
}

// El balón se queda en la red, que se estira y vuelve
function balonEnRed(dt) {
  const arribaDelTodo = balon.y < MITAD;
  const red = arribaDelTodo ? redes.arriba : redes.abajo;
  const fondo = arribaDelTodo ? 14 : ALTO - 14;
  balon.x += balon.vx * dt;
  balon.y += balon.vy * dt;
  D.rodar(balon.vx * dt, balon.vy * dt, R_BALON);
  if (arribaDelTodo ? balon.y < fondo : balon.y > fondo) {
    balon.y = fondo;
    if (Math.abs(balon.vy) > 1.5) { red.x = balon.x; red.v = Math.min(9, Math.abs(balon.vy) * 0.8); }
    balon.vy *= -0.14;
  }
  if (balon.x < POSTE_IZQ + R_BALON || balon.x > POSTE_DER - R_BALON) { balon.x = Math.max(POSTE_IZQ + R_BALON, Math.min(POSTE_DER - R_BALON, balon.x)); balon.vx *= -0.4; }
  balon.vx *= Math.pow(0.9, dt);
  balon.vy *= Math.pow(0.95, dt);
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
  destello = 1;
  temblor.dar(11);
  particulas.explotar(balon.x, balon.y, 26, quien === "abajo" ? "255,120,180" : equipoRival().rgb, 8);
  const nombre = quien === "abajo" ? nombreAbajoEl.textContent : nombreArribaEl.textContent;
  textoGrande = { texto: "¡GOOOL!", sub: contraMaquina() ? (quien === "abajo" ? "¡Golazo tuyo!" : esCopa() ? "Gol del rival" : "Gol de la máquina") : "Gol de " + nombre, color: quien === "abajo" ? "#ff5a9d" : equipoRival().css, t: 0 };

  if (golDeOro || goles[quien] >= golesParaGanar()) {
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
  let texto, datos, nota = "", boton = "Otro partido";
  if (contraMaquina()) {
    let racha = Number(localStorage.getItem(CLAVE_RACHA)) || 0;
    const antes = Number(localStorage.getItem(CLAVE_VICTORIAS)) || 0;
    if (ganaAbajo) {
      racha++;
      localStorage.setItem(CLAVE_VICTORIAS, antes + 1);
      texto = "¡Has ganado " + goles.abajo + "-" + goles.arriba + "! 🏆";
      Efectos.sonido("record");
      Efectos.confeti(200);
    } else {
      racha = 0;
      texto = (esCopa() ? "Ha ganado el rival " : "Ha ganado la máquina ") + goles.arriba + "-" + goles.abajo;
      Efectos.sonido("perder");
    }
    localStorage.setItem(CLAVE_RACHA, racha);
    datos = [["Tiros", tiros], ["Racha", racha], ["Victorias", antes + (ganaAbajo ? 1 : 0)]];
    if (esCopa()) {
      if (ganaAbajo && ronda === COPA.length - 1) {
        const copas = (Number(localStorage.getItem(CLAVE_COPAS)) || 0) + 1;
        localStorage.setItem(CLAVE_COPAS, copas);
        ronda = 0;
        texto = "¡Campeón de la copa! 🏆";
        datos = [["Tiros", tiros], ["Racha", racha], ["Copas", copas]];
        boton = "Otra copa";
        setTimeout(function () { Efectos.confeti(260); }, 900);
      } else if (ganaAbajo) {
        ronda++;
        nota = "Siguiente rival: " + COPA[ronda].nombre;
        boton = "Siguiente partido";
      } else boton = "Revancha";
      localStorage.setItem(CLAVE_RONDA, ronda);
    }
  } else {
    texto = "¡Gana " + (ganaAbajo ? "Rosa" : "Azul") + "! " + Math.max(goles.abajo, goles.arriba) + "-" + Math.min(goles.abajo, goles.arriba);
    Efectos.sonido("ganar");
    Efectos.confeti(180);
  }
  Efectos.ambiente("var(--verde)", 0.1);
  setTimeout(function () {
    if (estado !== "fin") return;
    Vida.final(cartelEl, { datos: datos, nota: nota, boton: boton, alPulsar: empezar });
    mostrarCartel(texto, "");
  }, 1300);
}

function seAcabaElTiempo() {
  if (goles.abajo !== goles.arriba) {
    Efectos.sonido("silbato");
    finPartido();
  } else {
    golDeOro = true;
    oroDesde = cuadroIA;
    Efectos.sonido("silbato");
    textoGrande = { texto: "¡GOL DE ORO!", sub: "El próximo gol gana", color: "#ffb020", t: 0 };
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
    if (balon.y < CAMPO_ARRIBA || balon.y > CAMPO_ABAJO) balonEnRed(dt);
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
    moverJugador(arriba, nivelIA().velocidad * (tiro ? 1.75 : 1), dt); // al tirar, da un acelerón
  } else {
    moverConTeclas(arriba, teclasArriba);
    moverJugador(arriba, VEL_MAX_DEDO, dt);
  }
  moverJugador(abajo, VEL_MAX_DEDO, dt);

  moverBalon(dt);
  actualizarAmbiente();
}

function actualizarAmbiente() {
  const bolaDePartido = goles.abajo === golesParaGanar() - 1 || goles.arriba === golesParaGanar() - 1;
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

function dibujar(dt) {
  ctx.save();
  temblor.aplicar(ctx, dt);
  ctx.drawImage(cesped.c, 0, 0, ANCHO, ALTO);

  // Vallas con luces que van pasando, a los lados de las porterías
  const corre = Vida.reducido ? 0 : (reloj * 0.5) % D.FRASE;
  [CAMPO_ARRIBA - 22, CAMPO_ABAJO + 6].forEach(function (y, n) {
    ctx.save();
    ctx.beginPath(); ctx.rect(0, y, POSTE_IZQ - 10, 16); ctx.rect(POSTE_DER + 10, y, ANCHO - POSTE_DER - 10, 16); ctx.clip();
    for (let x = n ? corre - D.FRASE : -corre; x < ANCHO; x += D.FRASE) ctx.drawImage(D.tira.c, x, y, D.FRASE, 16);
    if (destello > 0) { ctx.fillStyle = "rgba(255,255,255," + (Math.sin(reloj * 0.8) * 0.3 + 0.3) * destello + ")"; ctx.fillRect(0, y, ANCHO, 16); }
    ctx.restore();
  });

  const rival = equipoRival();
  // La red vuelve a su sitio como un muelle
  [redes.arriba, redes.abajo].forEach(function (r) { r.v += -r.f * 0.13 * dt; r.v *= Math.pow(0.86, dt); r.f += r.v * dt; });
  D.porteria(ctx, MEDIDAS, CAMPO_ARRIBA, -1, rival.rgb, redes.arriba);
  D.porteria(ctx, MEDIDAS, CAMPO_ABAJO, 1, TUYO.rgb, redes.abajo);

  // Estela del balón cuando va rápido (se ve la curva del efecto)
  const v = Math.hypot(balon.vx, balon.vy);
  if (v > 7 && rastro.length > 2) {
    ctx.lineCap = "round";
    for (let i = 1; i < rastro.length; i++) {
      const f = i / rastro.length;
      ctx.strokeStyle = "rgba(" + (v > 14 ? "255,205,110," : "255,255,255,") + f * 0.42 + ")";
      ctx.lineWidth = R_BALON * 1.5 * f;
      ctx.beginPath(); ctx.moveTo(rastro[i - 1].x, rastro[i - 1].y); ctx.lineTo(rastro[i].x, rastro[i].y); ctx.stroke();
    }
    if (v > 14) Vida.luz(ctx, balon.x, balon.y, 34, "255,190,90", 0.7);
  }

  // El jugador que está más arriba se pinta antes
  D.jugador(ctx, arriba, rival, R_JUGADOR);
  D.jugador(ctx, abajo, TUYO, R_JUGADOR);
  D.balon(ctx, balon.x, balon.y, R_BALON);
  particulas.dibujar(ctx);

  // Fotos de la grada cuando hay gol
  if (destello > 0) {
    ctx.fillStyle = "rgba(255,255,255," + destello * 0.22 + ")"; ctx.fillRect(0, 0, ANCHO, ALTO);
    if (!Vida.reducido) for (let i = 0; i < 3; i++) Vida.luz(ctx, Math.random() * ANCHO, Math.random() < 0.5 ? 4 : ALTO - 4, 30, "255,255,255", destello);
    destello = Math.max(0, destello - 0.014 * dt);
  }
  dibujarTexto(dt);
  ctx.restore();
}

// ¡GOOOL! entra de golpe y con rebote
function dibujarTexto(dt) {
  if (!textoGrande || (estado !== "gol" && estado !== "fin")) return;
  const t = textoGrande;
  t.t += dt;
  const f = Math.min(1, t.t / 16);
  const e = Vida.reducido ? 1 : 0.3 + 0.7 * (1 + 2.7 * Math.pow(f - 1, 3) + 1.7 * Math.pow(f - 1, 2));
  ctx.save();
  ctx.fillStyle = "rgba(6,8,24," + 0.5 * f + ")"; ctx.fillRect(0, MITAD - 48, ANCHO, 92);
  ctx.fillStyle = t.color; ctx.fillRect(0, MITAD - 48, ANCHO * f, 2.5); ctx.fillRect(ANCHO * (1 - f), MITAD + 42, ANCHO * f, 2.5);
  ctx.translate(ANCHO / 2, MITAD);
  ctx.scale(e, e);
  ctx.textAlign = "center"; ctx.lineJoin = "round";
  ctx.font = "900 46px 'Exo 2', sans-serif";
  const cabe = Math.min(1, (ANCHO - 24) / ctx.measureText(t.texto).width);
  ctx.save(); ctx.scale(cabe, cabe);
  ctx.strokeStyle = "rgba(6,8,24,.9)"; ctx.lineWidth = 9; ctx.strokeText(t.texto, 0, 4);
  ctx.fillStyle = "#fff"; ctx.fillText(t.texto, 0, 1.5);
  ctx.fillStyle = t.color; ctx.fillText(t.texto, 0, 4);
  ctx.restore();
  ctx.font = "800 17px 'Exo 2', sans-serif"; ctx.fillStyle = "#fff"; ctx.fillText(t.sub, 0, 31);
  ctx.restore();
}

/* ---------- Bucle principal ---------- */

nuevoPartido();
Efectos.ambiente("var(--verde)", 0.08);

Lienzo.bucle(function (dt) {
  if (estado !== "pausa") {
    reloj += dt;
    particulas.actualizar(dt);
  }
  if (estado === "jugando" || estado === "gol") { actualizar(dt); Vida.medir(dt); }
  else if (estado === "fin" && (balon.y < CAMPO_ARRIBA || balon.y > CAMPO_ABAJO)) balonEnRed(dt);
  dibujar(dt);
});

let finEn = -9999;
function empezar() {
  if (estado === "fin" && performance.now() - finEn < 1700) return; // si tocabas rápido al perder, que se vea el resultado
  if (estado === "fin") nuevoPartido();
  if (estado === "inicio" || estado === "fin") Efectos.sonido("silbato");
  if (estado === "jugando" || estado === "gol") return;
  estado = "jugando";
  Vida.quitarFinal(cartelEl);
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

// Con el dedo, el jugador se mueve lo que mueves tú (un poco más) desde donde esté:
// así el dedo no lo tapa. Con el ratón va directo a donde apuntas.
function agarrar(e, tocaMitad) {
  const p = Lienzo.aLogico(lienzo, ANCHO, ALTO, e.clientX, e.clientY);
  const j = tocaMitad ? jugadorDeToque(p.y) : abajo;
  dedos[e.pointerId] = { quien: j.abajo ? "abajo" : "arriba", x: p.x, y: p.y };
  if (e.pointerType === "mouse") { j.objX = p.x; j.objY = p.y; }
  try { lienzo.setPointerCapture(e.pointerId); } catch (err) { /* no pasa nada */ }
}

lienzo.addEventListener("pointerdown", function (e) { agarrar(e, true); });

lienzo.addEventListener("pointermove", function (e) {
  const p = Lienzo.aLogico(lienzo, ANCHO, ALTO, e.clientX, e.clientY);
  const d = dedos[e.pointerId];
  if (e.pointerType === "mouse") {
    // Con ratón contra la máquina no hace falta mantener pulsado
    if (!d && !contraMaquina()) return;
    const j = d && d.quien === "arriba" ? arriba : abajo;
    j.objX = p.x;
    j.objY = p.y;
    return;
  }
  if (!d) return;
  const j = d.quien === "abajo" ? abajo : arriba;
  j.objX += (p.x - d.x) * 1.35;
  j.objY += (p.y - d.y) * 1.35;
  d.x = p.x;
  d.y = p.y;
  limitarAMitad(j);
});

["pointerup", "pointercancel"].forEach(function (evento) {
  lienzo.addEventListener(evento, function (e) {
    delete dedos[e.pointerId];
  });
});

cartelEl.addEventListener("pointerdown", function (e) {
  e.preventDefault();
  if (estado === "inicio" || estado === "fin" || estado === "pausa") empezar();
  if (estado === "jugando" && contraMaquina()) agarrar(e, false); // se puede arrastrar ya sin levantar el dedo
});

Vida.botonPausa(pausar);

function ponerInicio() {
  Vida.quitarFinal(cartelEl);
  if (esCopa()) mostrarCartel("Copa · Partido " + (ronda + 1) + " de 4", "Rival: " + COPA[ronda].nombre + ". A 3 goles o 60 segundos.");
  else mostrarCartel("Toca para sacar", contraMaquina() ? "Tú eres el rosa (abajo). ¡A por ellos!" : "Rosa abajo, Azul arriba. Cada uno con su dedo en su mitad.");
}

document.getElementById("reiniciar").addEventListener("click", function () {
  Efectos.sonido("clic");
  nuevoPartido();
  estado = "inicio";
  Efectos.alarma(false);
  ponerInicio();
});

modoEl.addEventListener("change", function () {
  document.getElementById("reiniciar").click();
});

const TECLAS_ABAJO = { ArrowUp: "arriba", ArrowDown: "abajo", ArrowLeft: "izquierda", ArrowRight: "derecha" };
const TECLAS_ARRIBA = { w: "arriba", s: "abajo", a: "izquierda", d: "derecha" };

document.addEventListener("keydown", function (e) {
  const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
  if (document.activeElement.tagName === "SELECT") return; // las flechas cambian de modo
  if (TECLAS_ABAJO[k]) {
    e.preventDefault();
    teclasAbajo[TECLAS_ABAJO[k]] = true;
  } else if (TECLAS_ARRIBA[k]) {
    // Contra la máquina, W A S D también mueven a tu jugador
    (contraMaquina() ? teclasAbajo : teclasArriba)[TECLAS_ARRIBA[k]] = true;
  } else if ((e.key === " " || e.key === "Enter") && (document.activeElement.tagName !== "BUTTON" || document.activeElement.closest(".cartel"))) {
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
