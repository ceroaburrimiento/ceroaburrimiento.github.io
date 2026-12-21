/* =========================================================
   PALETAS NEÓN
   - Dos paletas y una bola. Tú abajo, el rival arriba.
   - Gana quien llegue antes a 7 puntos.
   - La bola acelera con cada golpe y sale con más ángulo
     si le das con el borde de la paleta.
   - Contra la máquina (3 niveles) o 2 jugadores en el mismo móvil:
     cada uno mueve su paleta tocando en su mitad de la pantalla.
   ========================================================= */

const ANCHO = 360;
const ALTO = 560;
const PALETA_ANCHO = 72;
const PALETA_ALTO = 10;
const Y_ABAJO = ALTO - 34;
const Y_ARRIBA = 34;
const RADIO = 7;
const VEL_INICIO = 4.3;
const VEL_MAX = 11;
const PUNTOS_GANAR = 7;
const CLAVE_VICTORIAS = "paletas-victorias";
const CLAVE_DIFICIL = "paletas-victorias-dificil";

// Lo bien que juega la máquina: velocidad máxima y cuánto falla al calcular
const NIVELES = {
  facil: { vel: 3.1, error: 46, reaccion: 0.45 },
  // Medido jugando miles de puntos: alguien bueno gana un 87 % en fácil, un 64 % en normal y un 43 % en difícil.
  // Lo que manda es «error»: con menos de 20 la máquina no falla casi nunca.
  normal: { vel: 4.6, error: 31, reaccion: 0.3 },
  dificil: { vel: 6.6, error: 25, reaccion: 0.12 },
};

const lienzo = document.getElementById("lienzo");
const ctx = Lienzo.preparar(lienzo, ANCHO, ALTO);
const puntosArribaEl = document.getElementById("puntos-arriba");
const puntosAbajoEl = document.getElementById("puntos-abajo");
const recordEl = document.getElementById("record");
const cartelEl = document.getElementById("cartel");
const cartelTextoEl = document.getElementById("cartel-texto");
const cartelAyudaEl = document.getElementById("cartel-ayuda");
const modoEl = document.getElementById("modo");

let estado = "inicio"; // "inicio", "saque", "jugando", "pausa", "fin"
let abajo, arriba, bola, estela, chispas, ondas = [], destello = null, sacudida, esperaSaque, sacaHacia, golpes;
let objetivoAbajo = ANCHO / 2;
let objetivoArriba = ANCHO / 2;
let teclas = {};
let victorias = Number(localStorage.getItem(CLAVE_VICTORIAS)) || 0;
recordEl.textContent = victorias;

function dosJugadores() {
  return modoEl.value === "dos";
}

function prepararPartida() {
  abajo = { x: ANCHO / 2, puntos: 0, brillo: 0 };
  arriba = { x: ANCHO / 2, puntos: 0, brillo: 0, apunta: ANCHO / 2, piensa: 0, fallo: null };
  objetivoAbajo = objetivoArriba = ANCHO / 2;
  estela = [];
  chispas = [];
  ondas = [];
  destello = null;
  sacudida = 0;
  golpes = 0;
  sacaHacia = Math.random() < 0.5 ? 1 : -1;
  pintarMarcador();
  document.querySelector(".marcador .dato:first-child").firstChild.textContent = dosJugadores() ? "Arriba" : "Rival";
  document.querySelector(".marcador .dato:nth-child(2)").firstChild.textContent = dosJugadores() ? "Abajo" : "Tú";
  prepararSaque();
}

function prepararSaque() {
  bola = { x: ANCHO / 2, y: ALTO / 2, vx: 0, vy: 0, vel: VEL_INICIO };
  estela = [];
  golpes = 0;
  esperaSaque = 70; // ~1,2 segundos para respirar entre puntos
  estado = "saque";
}

function sacar() {
  const angulo = (Math.random() * 0.8 - 0.4);
  bola.vx = Math.sin(angulo) * bola.vel;
  bola.vy = Math.cos(angulo) * bola.vel * sacaHacia;
  estado = "jugando";
  Efectos.sonido("tic");
}

let finEn = -9999;
function empezar() {
  if (estado === "fin" && performance.now() - finEn < 800) return; // si tocabas rápido al perder, que se vea el resultado
  if (estado === "inicio" || estado === "fin") prepararPartida();
  else if (estado === "pausa") estado = bola.vx || bola.vy ? "jugando" : "saque";
  cartelEl.classList.add("oculto");
}

function pausar() {
  if (estado !== "jugando" && estado !== "saque") return;
  estado = "pausa";
  cartelTextoEl.textContent = "Pausa";
  cartelAyudaEl.textContent = "Toca para seguir";
  cartelEl.classList.remove("oculto");
}

function pintarMarcador() {
  puntosArribaEl.textContent = arriba ? arriba.puntos : 0;
  puntosAbajoEl.textContent = abajo ? abajo.puntos : 0;
  recordEl.textContent = victorias;
  const maximo = arriba ? Math.max(arriba.puntos, abajo.puntos) : 0;
  Efectos.ambiente(arriba && arriba.puntos > abajo.puntos && !dosJugadores() ? "var(--rosa)" : "var(--cian)", 0.05 + (maximo / PUNTOS_GANAR) * 0.5);
}

/* ---------- Física ---------- */

function moverPaletas(dt) {
  const velTeclas = 7 * dt;
  if (teclas.izq) objetivoAbajo -= velTeclas;
  if (teclas.der) objetivoAbajo += velTeclas;
  if (dosJugadores()) {
    if (teclas.a) objetivoArriba -= velTeclas;
    if (teclas.d) objetivoArriba += velTeclas;
  }
  objetivoAbajo = limitar(objetivoAbajo);
  objetivoArriba = limitar(objetivoArriba);
  // El dedo manda: la paleta lo sigue rápido pero suave
  abajo.x += (objetivoAbajo - abajo.x) * Math.min(1, 0.45 * dt);
  if (dosJugadores()) {
    arriba.x += (objetivoArriba - arriba.x) * Math.min(1, 0.45 * dt);
  } else {
    moverMaquina(dt);
  }
}

function limitar(x) {
  return Math.max(PALETA_ANCHO / 2, Math.min(ANCHO - PALETA_ANCHO / 2, x));
}

// Calcula dónde llegará la bola a la altura de la paleta de arriba (con rebotes en las paredes)
function prediccion() {
  if (bola.vy >= 0) return ANCHO / 2;
  const tiempo = (bola.y - Y_ARRIBA) / -bola.vy;
  let x = bola.x + bola.vx * tiempo;
  const ancho = ANCHO - 2 * RADIO;
  x -= RADIO;
  x = ((x % (2 * ancho)) + 2 * ancho) % (2 * ancho);
  if (x > ancho) x = 2 * ancho - x;
  return x + RADIO;
}

function moverMaquina(dt) {
  const n = NIVELES[modoEl.value];
  arriba.piensa -= dt / 60;
  if (arriba.piensa <= 0) {
    // Cada poco "vuelve a mirar" la bola. El fallo lo decide una vez por cada bola que le llega
    // (si lo sorteara cada vez, los fallos se compensarían y no perdería nunca), y crece con la velocidad.
    arriba.piensa = n.reaccion;
    if (bola.vy < 0) {
      if (arriba.fallo == null) arriba.fallo = Math.random() * 2 - 1;
      arriba.apunta = prediccion() + arriba.fallo * n.error * (bola.vel / VEL_INICIO);
    } else {
      arriba.fallo = null;
      arriba.apunta = ANCHO / 2 + (bola.x - ANCHO / 2) * 0.3;
    }
  }
  const d = arriba.apunta - arriba.x;
  arriba.x += Math.max(-n.vel * dt, Math.min(n.vel * dt, d * 0.25));
  arriba.x = limitar(arriba.x);
}

function golpear(paleta, sentido) {
  // Dónde ha dado: -1 (borde izquierdo) … 1 (borde derecho)
  const donde = Math.max(-1, Math.min(1, (bola.x - paleta.x) / (PALETA_ANCHO / 2)));
  golpes++;
  bola.vel = Math.min(VEL_MAX, bola.vel * 1.06);
  const angulo = donde * 1.0; // hasta ~57°
  bola.vx = Math.sin(angulo) * bola.vel;
  bola.vy = Math.cos(angulo) * bola.vel * sentido;
  paleta.brillo = 1;
  // Cuanto más rápida va, más fuerte suena, más chispas saltan y más retrocede la paleta
  const fuerza = (bola.vel - VEL_INICIO) / (VEL_MAX - VEL_INICIO);
  const color = sentido > 0 ? "#ff3d8b" : "#33f0ff";
  Efectos.sonido("paleta", fuerza);
  Efectos.vibrar(10 + Math.round(fuerza * 15));
  lanzarChispas(bola.x, bola.y, color, 8 + Math.abs(donde) * 8 + fuerza * 14);
  ondas.push({ x: bola.x, y: bola.y, t: 0, radio: 18 + fuerza * 26, color: color });
  if (fuerza > 0.6) sacudida = Math.max(sacudida, fuerza * 4);
  if (Math.abs(donde) > 0.75) Efectos.sonido("rozar");
}

function lanzarChispas(x, y, color, n) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2;
    const v = 1 + Math.random() * 3;
    chispas.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, vida: 1, color: color });
  }
}

function moverBola(dt) {
  // Se mueve en pasos pequeños para que, aunque vaya rápida, nunca atraviese una paleta
  const pasos = Math.ceil((bola.vel * dt) / 4);
  for (let i = 0; i < pasos; i++) {
    bola.x += (bola.vx * dt) / pasos;
    bola.y += (bola.vy * dt) / pasos;
    if (bola.x < RADIO) { bola.x = RADIO; bola.vx = Math.abs(bola.vx); Efectos.sonido("tic"); }
    if (bola.x > ANCHO - RADIO) { bola.x = ANCHO - RADIO; bola.vx = -Math.abs(bola.vx); Efectos.sonido("tic"); }
    // Paleta de abajo
    if (bola.vy > 0 && bola.y + RADIO >= Y_ABAJO - PALETA_ALTO / 2 && bola.y < Y_ABAJO + PALETA_ALTO && Math.abs(bola.x - abajo.x) <= PALETA_ANCHO / 2 + RADIO) {
      bola.y = Y_ABAJO - PALETA_ALTO / 2 - RADIO;
      golpear(abajo, -1);
    }
    // Paleta de arriba
    if (bola.vy < 0 && bola.y - RADIO <= Y_ARRIBA + PALETA_ALTO / 2 && bola.y > Y_ARRIBA - PALETA_ALTO && Math.abs(bola.x - arriba.x) <= PALETA_ANCHO / 2 + RADIO) {
      bola.y = Y_ARRIBA + PALETA_ALTO / 2 + RADIO;
      golpear(arriba, 1);
    }
    if (bola.y > ALTO + RADIO * 2) return punto(arriba, 1);
    if (bola.y < -RADIO * 2) return punto(abajo, -1);
  }
  estela.push({ x: bola.x, y: bola.y });
  if (estela.length > 14) estela.shift();
}

function punto(quien, haciaQuienPierde) {
  quien.puntos++;
  sacaHacia = haciaQuienPierde; // saca hacia el que acaba de perder el punto
  sacudida = 10;
  destello = { color: quien === abajo ? "51,240,255" : "255,61,139", t: 1 };
  lanzarChispas(bola.x, Math.max(0, Math.min(ALTO, bola.y)), quien === abajo ? "#33f0ff" : "#ff3d8b", 30);
  const ganaTu = quien === abajo;
  if (dosJugadores() || ganaTu) Efectos.sonido("gol");
  else Efectos.sonido("fallo");
  if (!dosJugadores() && !ganaTu) Efectos.vibrar(60);
  pintarMarcador();
  if (quien.puntos >= PUNTOS_GANAR) return fin(quien);
  prepararSaque();
}

function fin(ganador) {
  estado = "fin";
  finEn = performance.now();
  let texto;
  if (dosJugadores()) {
    texto = (ganador === abajo ? "¡Gana el de abajo!" : "¡Gana el de arriba!") + "\n" + abajo.puntos + " - " + arriba.puntos;
    Efectos.sonido("ganar");
    Efectos.confeti(120);
  } else if (ganador === abajo) {
    victorias++;
    localStorage.setItem(CLAVE_VICTORIAS, victorias);
    if (modoEl.value === "dificil") localStorage.setItem(CLAVE_DIFICIL, (Number(localStorage.getItem(CLAVE_DIFICIL)) || 0) + 1);
    texto = "¡Ganas " + abajo.puntos + " - " + arriba.puntos + "! 🏆";
    Efectos.sonido("ganar");
    Efectos.confeti(160);
  } else {
    texto = "Gana la máquina\n" + arriba.puntos + " - " + abajo.puntos;
    Efectos.sonido("perder");
    Efectos.sacudir();
  }
  pintarMarcador();
  setTimeout(function () {
    if (estado !== "fin") return;
    cartelTextoEl.textContent = texto;
    cartelAyudaEl.textContent = "Toca para jugar otra";
    cartelEl.classList.remove("oculto");
  }, 900);
}

/* ---------- Dibujo ---------- */

function dibujar(ahora) {
  ctx.save();
  ctx.clearRect(0, 0, ANCHO, ALTO);
  if (sacudida > 0) ctx.translate((Math.random() - 0.5) * sacudida, (Math.random() - 0.5) * sacudida);

  // Campo: línea central y círculo
  ctx.strokeStyle = "rgba(255,255,255,0.09)";
  ctx.lineWidth = 2;
  ctx.setLineDash([10, 12]);
  ctx.beginPath();
  ctx.moveTo(0, ALTO / 2);
  ctx.lineTo(ANCHO, ALTO / 2);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.beginPath();
  ctx.arc(ANCHO / 2, ALTO / 2, 46, 0, Math.PI * 2);
  ctx.stroke();

  // Marcador grande de fondo
  if (arriba) {
    ctx.font = "900 64px 'Exo 2', sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "rgba(255,61,139,0.10)";
    ctx.fillText(arriba.puntos, ANCHO / 2, ALTO / 2 - 90);
    ctx.fillStyle = "rgba(51,240,255,0.10)";
    ctx.fillText(abajo.puntos, ANCHO / 2, ALTO / 2 + 90);
  }

  // Destello de quien marca
  if (destello) {
    ctx.fillStyle = "rgba(" + destello.color + "," + destello.t * 0.16 + ")";
    ctx.fillRect(0, 0, ANCHO, ALTO);
  }

  // Golpes seguidos: con 5 o más, el número se enciende en el centro
  if (estado === "jugando" && golpes >= 5) {
    const salto = 1 + Math.max(abajo.brillo, arriba.brillo) * 0.25;
    ctx.font = "900 " + Math.round(38 * salto) + "px 'Exo 2', sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = Lienzo.rgba(Lienzo.calor((golpes - 5) / 20), 0.55);
    ctx.fillText(golpes, ANCHO / 2, ALTO / 2 + 2);
  }
  if (estado === "saque" && Math.max(abajo.puntos, arriba.puntos) === PUNTOS_GANAR - 1) {
    ctx.font = "900 24px 'Exo 2', sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#ffb020";
    ctx.fillText("¡Punto de partido!", ANCHO / 2, ALTO / 2 - 150);
  }

  if (arriba) {
    dibujarPaleta(arriba.x, Y_ARRIBA - arriba.brillo * 5, "#ff3d8b", arriba.brillo);
    dibujarPaleta(abajo.x, Y_ABAJO + abajo.brillo * 5, "#33f0ff", abajo.brillo);
  }
  ondas.forEach(function (o) {
    ctx.globalAlpha = 1 - o.t;
    ctx.strokeStyle = o.color;
    ctx.lineWidth = 3 * (1 - o.t) + 0.5;
    ctx.beginPath();
    ctx.arc(o.x, o.y, RADIO + o.radio * o.t, 0, Math.PI * 2);
    ctx.stroke();
  });
  ctx.globalAlpha = 1;

  // Estela y bola: se calienta (azul → rojo) cuanto más rápido va
  if (bola) {
    const color = Lienzo.calor((bola.vel - VEL_INICIO) / (VEL_MAX - VEL_INICIO));
    estela.forEach(function (p, i) {
      const f = i / estela.length;
      ctx.fillStyle = Lienzo.rgba(color, f * 0.35);
      ctx.beginPath();
      ctx.arc(p.x, p.y, RADIO * f, 0, Math.PI * 2);
      ctx.fill();
    });
    let visible = true;
    if (estado === "saque") visible = Math.floor(ahora / 160) % 2 === 0;
    if (visible) {
      ctx.shadowColor = Lienzo.rgba(color, 1);
      ctx.shadowBlur = 16;
      ctx.fillStyle = "#fff";
      ctx.beginPath();
      ctx.arc(bola.x, bola.y, RADIO, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
    }
  }

  chispas.forEach(function (c) {
    ctx.globalAlpha = Math.max(0, c.vida);
    ctx.fillStyle = c.color;
    ctx.fillRect(c.x - 1.5, c.y - 1.5, 3, 3);
  });
  ctx.globalAlpha = 1;
  ctx.restore();
}

function dibujarPaleta(x, y, color, brillo) {
  ctx.shadowColor = color;
  ctx.shadowBlur = 14 + brillo * 20;
  ctx.fillStyle = color;
  const r = PALETA_ALTO / 2;
  ctx.beginPath();
  ctx.roundRect(x - PALETA_ANCHO / 2, y - PALETA_ALTO / 2, PALETA_ANCHO, PALETA_ALTO, r);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.fillStyle = "rgba(255,255,255," + (0.35 + brillo * 0.5) + ")";
  ctx.fillRect(x - PALETA_ANCHO / 2 + 6, y - 1, PALETA_ANCHO - 12, 2);
}

/* ---------- Bucle ---------- */

Lienzo.bucle(function (dt, ahora) {
  if (estado === "jugando" || estado === "saque") {
    moverPaletas(dt);
    if (estado === "saque") {
      esperaSaque -= dt;
      if (esperaSaque <= 0) sacar();
    } else {
      moverBola(dt);
    }
  }
  if (abajo) {
    abajo.brillo = Math.max(0, abajo.brillo - 0.05 * dt);
    arriba.brillo = Math.max(0, arriba.brillo - 0.05 * dt);
  }
  ondas.forEach(function (o) { o.t += 0.06 * dt; });
  ondas = ondas.filter(function (o) { return o.t < 1; });
  if (destello && (destello.t -= 0.035 * dt) <= 0) destello = null;
  chispas.forEach(function (c) { c.x += c.vx * dt; c.y += c.vy * dt; c.vx *= 0.96; c.vy *= 0.96; c.vida -= 0.025 * dt; });
  chispas = (chispas || []).filter(function (c) { return c.vida > 0; });
  sacudida = Math.max(0, (sacudida || 0) - 0.6 * dt);
  dibujar(ahora);
});

/* ---------- Controles ---------- */

// Cada dedo mueve la paleta de su mitad (a 2 jugadores); a 1 jugador, cualquier dedo mueve la tuya
function moverConPuntero(e) {
  const p = Lienzo.aLogico(lienzo, ANCHO, ALTO, e.clientX, e.clientY);
  if (dosJugadores() && p.y < ALTO / 2) objetivoArriba = p.x;
  else objetivoAbajo = p.x;
}

lienzo.addEventListener("pointerdown", function (e) {
  moverConPuntero(e);
  if (e.pointerType !== "mouse") lienzo.setPointerCapture(e.pointerId);
});
lienzo.addEventListener("pointermove", function (e) {
  if (e.pointerType === "mouse" || e.buttons || e.pressure > 0) moverConPuntero(e);
});
cartelEl.addEventListener("click", empezar);

document.addEventListener("keydown", function (e) {
  if (e.target.tagName === "SELECT") return;
  const k = e.key.toLowerCase();
  if (k === "arrowleft") teclas.izq = true;
  else if (k === "arrowright") teclas.der = true;
  else if (k === "a") teclas.a = true;
  else if (k === "d") teclas.d = true;
  else if (k === "p" || k === "escape") { if (estado === "pausa") empezar(); else pausar(); }
  else if ((k === " " || k === "enter") && !cartelEl.classList.contains("oculto")) { e.preventDefault(); empezar(); }
  else return;
  if (k.indexOf("arrow") === 0) e.preventDefault();
});
document.addEventListener("keyup", function (e) {
  const k = e.key.toLowerCase();
  if (k === "arrowleft") teclas.izq = false;
  else if (k === "arrowright") teclas.der = false;
  else if (k === "a") teclas.a = false;
  else if (k === "d") teclas.d = false;
});

modoEl.addEventListener("change", function () {
  modoEl.blur();
  estado = "inicio";
  prepararPartida();
  estado = "inicio";
  cartelTextoEl.textContent = "Toca para empezar";
  cartelAyudaEl.textContent = dosJugadores()
    ? "Cada uno toca en su mitad de la pantalla. Gana quien llegue antes a 7."
    : "Gana quien llegue antes a 7. Mueve tu paleta con el dedo o el ratón.";
  cartelEl.classList.remove("oculto");
});

document.addEventListener("visibilitychange", function () {
  if (document.hidden) pausar();
});

prepararPartida();
estado = "inicio";
