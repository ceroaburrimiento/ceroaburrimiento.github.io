/* =========================================================
   PALETAS NEÓN
   - Dos paletas y una bola. Tú abajo, el rival arriba.
   - Gana quien llegue antes a 7 puntos.
   - La bola acelera con cada golpe y sale con más ángulo
     si le das con el borde de la paleta.
   - Contra la máquina (3 niveles) o 2 jugadores en el mismo móvil:
     cada uno mueve su paleta tocando en su mitad de la pantalla.
   - Si golpeas moviendo la paleta, la bola sale con efecto (hace curva).
   - En los peloteos largos sale un premio en el centro: se lo lleva
     quien haya dado el último golpe cuando la bola lo toca.
   Los dibujos están en dibujos.js.
   ========================================================= */

const ANCHO = 360;
const ALTO = 560;
const PALETA_ANCHO = 72;
const PALETA_ALTO = 14;
const BANDA = 9;                  // grosor de las bandas de los lados
const Y_ABAJO = ALTO - 34;
const Y_ARRIBA = 34;
const RADIO = 7;
const VEL_INICIO = 4.3;
const VEL_MAX = 11;
const PUNTOS_GANAR = 7;
const CLAVE_VICTORIAS = "paletas-victorias";
const CLAVE_DIFICIL = "paletas-victorias-dificil";
const CLAVE_RACHA = "paletas-racha";
const CLAVE_PELOTEO = "paletas-peloteo";
const D = PaletasDibujos;

// Lo bien que juega la máquina: velocidad máxima y cuánto falla al calcular
const NIVELES = {
  facil: { vel: 3.1, error: 46, reaccion: 0.45 },
  // Medido jugando miles de puntos: alguien bueno gana un 87 % en fácil, un 64 % en normal y un 43 % en difícil.
  // Lo que manda es «error»: con menos de 20 la máquina no falla casi nunca.
  normal: { vel: 4.6, error: 31, reaccion: 0.3 },
  dificil: { vel: 6.6, error: 25, reaccion: 0.12 },
};

const lienzo = document.getElementById("lienzo");
const ctx = Vida.lienzo(lienzo, ANCHO, ALTO);
const mesa = D.mesa(ANCHO, ALTO, BANDA);
const particulas = Vida.particulas(200);
const textos = Vida.textos();
const temblor = Vida.temblor();
const puntosArribaEl = document.getElementById("puntos-arriba");
const puntosAbajoEl = document.getElementById("puntos-abajo");
const recordEl = document.getElementById("record");
const cartelEl = document.getElementById("cartel");
const cartelTextoEl = document.getElementById("cartel-texto");
const cartelAyudaEl = document.getElementById("cartel-ayuda");
const modoEl = document.getElementById("modo");

let estado = "inicio"; // "inicio", "saque", "jugando", "pausa", "fin"
let abajo, arriba, bola, estela, ondas = [], bandas = [], destello = null, esperaSaque, sacaHacia, golpes;
let premio = null, mejorPeloteo = 0, ultimo = null, reloj = 0;
let objetivoAbajo = ANCHO / 2;
let objetivoArriba = ANCHO / 2;
let teclas = {};
let victorias = Number(localStorage.getItem(CLAVE_VICTORIAS)) || 0;
recordEl.textContent = victorias;

function dosJugadores() {
  return modoEl.value === "dos";
}

function prepararPartida() {
  abajo = { x: ANCHO / 2, puntos: 0, brillo: 0, ancho: PALETA_ANCHO, poder: null, queda: 0, v: 0 };
  arriba = { x: ANCHO / 2, puntos: 0, brillo: 0, ancho: PALETA_ANCHO, poder: null, queda: 0, v: 0, apunta: ANCHO / 2, piensa: 0, fallo: null };
  objetivoAbajo = objetivoArriba = ANCHO / 2;
  estela = [];
  ondas = [];
  bandas = [];
  destello = null;
  premio = null;
  mejorPeloteo = 0;
  particulas.vaciar();
  textos.vaciar();
  golpes = 0;
  sacaHacia = Math.random() < 0.5 ? 1 : -1;
  pintarMarcador();
  document.querySelector(".marcador .dato:first-child").firstChild.textContent = dosJugadores() ? "Arriba" : "Rival";
  document.querySelector(".marcador .dato:nth-child(2)").firstChild.textContent = dosJugadores() ? "Abajo" : "Tú";
  prepararSaque();
}

function prepararSaque() {
  bola = { x: ANCHO / 2, y: ALTO / 2, vx: 0, vy: 0, vel: VEL_INICIO, efecto: 0, giro: 0 };
  estela = [];
  premio = null;
  ultimo = null;
  golpes = 0;
  if (Math.max(abajo.puntos, arriba.puntos) === PUNTOS_GANAR - 1) textos.decir(ANCHO / 2, ALTO / 2 - 110, "¡Punto de partido!", "#ffb020", 28);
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
  if (estado === "fin" && performance.now() - finEn < 1500) return; // si tocabas rápido al perder, que se vea el resultado
  if (estado === "inicio" || estado === "fin") prepararPartida();
  else if (estado === "pausa") estado = bola.vx || bola.vy ? "jugando" : "saque";
  else return;
  Vida.quitarFinal(cartelEl);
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
  const antesAbajo = abajo.x, antesArriba = arriba.x;
  // El dedo manda: la paleta lo sigue rápido pero suave
  abajo.x += (objetivoAbajo - abajo.x) * Math.min(1, 0.6 * dt);
  if (dosJugadores()) {
    arriba.x += (objetivoArriba - arriba.x) * Math.min(1, 0.6 * dt);
  } else {
    moverMaquina(dt);
  }
  abajo.v = (abajo.x - antesAbajo) / dt;
  arriba.v = (arriba.x - antesArriba) / dt;
  // Premios: la paleta crece o encoge unos segundos
  [abajo, arriba].forEach(function (p) {
    if (p.queda > 0 && (p.queda -= dt / 60) <= 0) p.poder = null;
    const quiere = PALETA_ANCHO * (p.poder === "grande" ? 1.5 : p.poder === "mini" ? 0.7 : 1);
    p.ancho += (quiere - p.ancho) * Math.min(1, 0.12 * dt);
  });
}

function limitar(x) {
  return Math.max(BANDA + PALETA_ANCHO / 2, Math.min(ANCHO - BANDA - PALETA_ANCHO / 2, x));
}

// Calcula dónde llegará la bola a la altura de la paleta de arriba (con rebotes en las paredes)
function prediccion() {
  if (bola.vy >= 0) return ANCHO / 2;
  const tiempo = (bola.y - Y_ARRIBA) / -bola.vy;
  let x = bola.x + bola.vx * tiempo;
  const ancho = ANCHO - 2 * (RADIO + BANDA);
  x -= RADIO + BANDA;
  x = ((x % (2 * ancho)) + 2 * ancho) % (2 * ancho);
  if (x > ancho) x = 2 * ancho - x;
  return x + RADIO + BANDA;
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
  const donde = Math.max(-1, Math.min(1, (bola.x - paleta.x) / (paleta.ancho / 2)));
  golpes++;
  ultimo = paleta;
  bola.vel = Math.min(VEL_MAX, bola.vel * 1.06);
  const angulo = donde * 1.0; // hasta ~57°
  bola.vx = Math.sin(angulo) * bola.vel;
  bola.vy = Math.cos(angulo) * bola.vel * sentido;
  // Efecto: si la paleta iba de lado, la bola se curva hacia ese lado
  const golpeLateral = Math.max(-1, Math.min(1, paleta.v / 9));
  bola.efecto = Math.abs(golpeLateral) > 0.25 ? golpeLateral * 0.011 * -sentido : 0;
  paleta.brillo = 1;
  // Cuanto más rápida va, más fuerte suena, más chispas saltan y más retrocede la paleta
  const fuerza = (bola.vel - VEL_INICIO) / (VEL_MAX - VEL_INICIO);
  const rgb = sentido > 0 ? D.ROSA : D.CIAN;
  Efectos.sonido("paleta", fuerza);
  Efectos.vibrar(10 + Math.round(fuerza * 15));
  particulas.explotar(bola.x, bola.y, Math.round(7 + Math.abs(donde) * 6 + fuerza * 12), rgb, 3 + fuerza * 5);
  ondas.push({ x: bola.x, y: bola.y, t: 0, radio: 18 + fuerza * 30, rgb: rgb });
  if (fuerza > 0.45) temblor.dar(fuerza * 6);
  if (Math.abs(donde) > 0.75) Efectos.sonido("rozar");
  if (Math.abs(bola.efecto) > 0.007 && paleta === abajo) textos.decir(bola.x, bola.y - 26, "¡Con efecto!", "#8fe9ff", 15);
  if (golpes === 10 || golpes === 20 || golpes === 30) { textos.decir(ANCHO / 2, ALTO / 2 - 74, "¡Peloteo de " + golpes + "!", "#ffd54a", 24); Efectos.sonido("estrella"); }
  // En los peloteos largos sale un premio en el centro
  if (!premio && golpes >= 4 && golpes % 4 === 0) premio = { x: ANCHO * (0.25 + Math.random() * 0.5), y: ALTO / 2 + (Math.random() - 0.5) * 70, tipo: Math.random() < 0.55 ? "grande" : "mini", t: 0 };
}

function cogerPremio() {
  const p = premio;
  premio = null;
  if (!ultimo) return;
  const otro = ultimo === abajo ? arriba : abajo;
  const para = p.tipo === "grande" ? ultimo : otro;
  para.poder = p.tipo;
  para.queda = 9;
  const k = D.PREMIOS[p.tipo];
  particulas.explotar(p.x, p.y, 24, k.rgb, 6);
  ondas.push({ x: p.x, y: p.y, t: 0, radio: 90, rgb: k.rgb });
  Efectos.sonido("poder");
  // Si lo gana la máquina, el texto lo dice desde tu lado
  const paraMi = dosJugadores() || ultimo === abajo;
  textos.decir(p.x, p.y, paraMi ? k.texto : p.tipo === "grande" ? "¡Rival grande!" : "¡Te encoge!", paraMi ? "rgb(" + k.rgb + ")" : "#ff8fb8", 21);
}

function golpeBanda(lado) {
  bola.efecto *= -0.5;
  Efectos.sonido("tic");
  bandas.push({ lado: lado, y: bola.y, t: 1 });
  particulas.explotar(bola.x, bola.y, 4, "190,190,255", 2.6);
}

function moverBola(dt) {
  // Efecto: el camino se va curvando, y se le pasa poco a poco
  if (bola.efecto) {
    const a = bola.efecto * dt, c = Math.cos(a), n = Math.sin(a), vx = bola.vx * c - bola.vy * n, vy = bola.vx * n + bola.vy * c;
    if (Math.abs(vy) > bola.vel * 0.42) { bola.vx = vx; bola.vy = vy; } // que nunca se quede de lado
    bola.efecto *= Math.pow(0.985, dt);
    if (Math.abs(bola.efecto) < 0.0004) bola.efecto = 0;
  }
  bola.giro += (0.06 + bola.efecto * 14) * dt;
  // Se mueve en pasos pequeños para que, aunque vaya rápida, nunca atraviese una paleta
  const pasos = Math.ceil((bola.vel * dt) / 4);
  for (let i = 0; i < pasos; i++) {
    bola.x += (bola.vx * dt) / pasos;
    bola.y += (bola.vy * dt) / pasos;
    if (bola.x < RADIO + BANDA) { bola.x = RADIO + BANDA; bola.vx = Math.abs(bola.vx); golpeBanda(0); }
    if (bola.x > ANCHO - RADIO - BANDA) { bola.x = ANCHO - RADIO - BANDA; bola.vx = -Math.abs(bola.vx); golpeBanda(1); }
    if (premio && Math.hypot(bola.x - premio.x, bola.y - premio.y) < 20 + RADIO) cogerPremio();
    // Paleta de abajo
    if (bola.vy > 0 && bola.y + RADIO >= Y_ABAJO - PALETA_ALTO / 2 && bola.y < Y_ABAJO + PALETA_ALTO && Math.abs(bola.x - abajo.x) <= abajo.ancho / 2 + RADIO) {
      bola.y = Y_ABAJO - PALETA_ALTO / 2 - RADIO;
      golpear(abajo, -1);
    }
    // Paleta de arriba
    if (bola.vy < 0 && bola.y - RADIO <= Y_ARRIBA + PALETA_ALTO / 2 && bola.y > Y_ARRIBA - PALETA_ALTO && Math.abs(bola.x - arriba.x) <= arriba.ancho / 2 + RADIO) {
      bola.y = Y_ARRIBA + PALETA_ALTO / 2 + RADIO;
      golpear(arriba, 1);
    }
    if (bola.y > ALTO + RADIO * 2) return punto(arriba, 1);
    if (bola.y < -RADIO * 2) return punto(abajo, -1);
  }
  estela.push({ x: bola.x, y: bola.y });
  if (estela.length > 18) estela.shift();
}

function punto(quien, haciaQuienPierde) {
  quien.puntos++;
  sacaHacia = haciaQuienPierde; // saca hacia el que acaba de perder el punto
  temblor.dar(13);
  mejorPeloteo = Math.max(mejorPeloteo, golpes);
  destello = { color: quien === abajo ? "51,240,255" : "255,61,139", t: 1, quien: quien };
  const rgb = quien === abajo ? D.CIAN : D.ROSA, y = Math.max(4, Math.min(ALTO - 4, bola.y));
  particulas.explotar(bola.x, y, 34, rgb, 9);
  ondas.push({ x: bola.x, y: y, t: 0, radio: 150, rgb: rgb });
  textos.decir(ANCHO / 2, ALTO / 2 + (quien === abajo ? 100 : -84), "+1", quien === abajo ? "#33f0ff" : "#ff5a9d", 44);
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
  let texto, datos, nota = "";
  const recordPeloteo = Number(localStorage.getItem(CLAVE_PELOTEO)) || 0;
  if (mejorPeloteo > recordPeloteo) localStorage.setItem(CLAVE_PELOTEO, mejorPeloteo);
  if (dosJugadores()) {
    texto = (ganador === abajo ? "¡Gana el de abajo!" : "¡Gana el de arriba!") + "\n" + abajo.puntos + " - " + arriba.puntos;
    datos = [["Peloteo más largo", mejorPeloteo], ["Tu mejor peloteo", Math.max(mejorPeloteo, recordPeloteo)]];
    Efectos.sonido("ganar");
    Efectos.confeti(120);
  } else {
    let racha = Number(localStorage.getItem(CLAVE_RACHA)) || 0;
    if (ganador === abajo) {
      racha++;
      victorias++;
      localStorage.setItem(CLAVE_VICTORIAS, victorias);
      if (modoEl.value === "dificil") localStorage.setItem(CLAVE_DIFICIL, (Number(localStorage.getItem(CLAVE_DIFICIL)) || 0) + 1);
      texto = "¡Ganas " + abajo.puntos + " - " + arriba.puntos + "! 🏆";
      if (racha >= 2 && modoEl.value !== "dificil") nota = "¿Te atreves con un nivel más?";
      Efectos.sonido("ganar");
      Efectos.confeti(160);
    } else {
      racha = 0;
      texto = "Gana la máquina\n" + arriba.puntos + " - " + abajo.puntos;
      if (abajo.puntos >= PUNTOS_GANAR - 2) nota = "¡Casi! Pide la revancha";
      Efectos.sonido("perder");
      Efectos.sacudir();
    }
    localStorage.setItem(CLAVE_RACHA, racha);
    datos = [["Racha", racha], ["Peloteo más largo", mejorPeloteo], ["Tu mejor peloteo", Math.max(mejorPeloteo, recordPeloteo)]];
  }
  pintarMarcador();
  setTimeout(function () {
    if (estado !== "fin") return;
    Vida.final(cartelEl, { datos: datos, nota: nota, alPulsar: empezar });
    cartelTextoEl.textContent = texto;
    cartelAyudaEl.textContent = "";
    cartelEl.classList.remove("oculto");
  }, 1000);
}

/* ---------- Dibujo ---------- */

function colorBola() { return Lienzo.calor((bola.vel - VEL_INICIO) / (VEL_MAX - VEL_INICIO)).map(function (v) { return Math.round(v / 15) * 15; }).join(","); }

function dibujar(dt) {
  ctx.save();
  temblor.aplicar(ctx, dt);
  ctx.drawImage(mesa.c, 0, 0, ANCHO, ALTO);

  // Marcador grande, como encendido dentro del cristal
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = "900 92px 'Exo 2', sans-serif";
  ctx.fillStyle = "rgba(" + D.ROSA + "," + (0.17 + (destello && destello.quien === arriba ? destello.t * 0.6 : 0)) + ")";
  ctx.fillText(arriba.puntos, ANCHO / 2, ALTO / 2 - 118);
  ctx.fillStyle = "rgba(" + D.CIAN + "," + (0.17 + (destello && destello.quien === abajo ? destello.t * 0.6 : 0)) + ")";
  ctx.fillText(abajo.puntos, ANCHO / 2, ALTO / 2 + 122);

  // Las bandas se encienden donde pega la bola
  bandas.forEach(function (b) { const x = b.lado ? ANCHO - BANDA : BANDA; Vida.luz(ctx, x, b.y, 46 * b.t, "170,150,255", b.t); ctx.fillStyle = "rgba(255,255,255," + b.t + ")"; ctx.fillRect(x - 1.5, b.y - 24 * b.t, 3, 48 * b.t); });

  if (destello) { ctx.fillStyle = "rgba(" + destello.color + "," + destello.t * 0.2 + ")"; ctx.fillRect(0, 0, ANCHO, ALTO); }

  // Golpes seguidos: con 5 o más, el número se enciende en el centro
  if (estado === "jugando" && golpes >= 5) {
    const salto = 1 + Math.max(abajo.brillo, arriba.brillo) * 0.3;
    ctx.font = "900 " + Math.round(38 * salto) + "px 'Exo 2', sans-serif";
    ctx.fillStyle = Lienzo.rgba(Lienzo.calor((golpes - 5) / 20), 0.85);
    ctx.fillText(golpes, ANCHO / 2, ALTO / 2 + 2);
  }
  ctx.textBaseline = "alphabetic";

  if (premio) D.premio(ctx, premio, reloj);
  ondas.forEach(function (o) {
    ctx.strokeStyle = "rgba(" + o.rgb + "," + (1 - o.t) + ")";
    ctx.lineWidth = 4 * (1 - o.t) + 0.5;
    ctx.beginPath(); ctx.arc(o.x, o.y, RADIO + o.radio * o.t, 0, Math.PI * 2); ctx.stroke();
  });

  D.paleta(ctx, arriba.x, Y_ARRIBA - arriba.brillo * 5, arriba.ancho, PALETA_ALTO, D.ROSA, arriba.brillo, false);
  D.paleta(ctx, abajo.x, Y_ABAJO + abajo.brillo * 5, abajo.ancho, PALETA_ALTO, D.CIAN, abajo.brillo, true);
  // Tiempo que queda del premio, sobre la paleta
  [[abajo, Y_ABAJO + 17], [arriba, Y_ARRIBA - 19]].forEach(function (k) { const p = k[0]; if (!p.poder) return; ctx.fillStyle = "rgba(0,0,14,.6)"; ctx.fillRect(p.x - 26, k[1], 52, 4); ctx.fillStyle = "rgb(" + D.PREMIOS[p.poder].rgb + ")"; ctx.fillRect(p.x - 26, k[1], 52 * p.queda / 9, 4); });

  // Estela y bola: se calienta (azul → rojo) cuanto más rápido va
  if (estado !== "fin") {
    const rgb = colorBola();
    if (estela.length > 2) {
      ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.lineCap = "round";
      for (let i = 1; i < estela.length; i++) { const f = i / estela.length; ctx.strokeStyle = "rgba(" + rgb + "," + f * 0.5 + ")"; ctx.lineWidth = RADIO * 1.9 * f; ctx.beginPath(); ctx.moveTo(estela[i - 1].x, estela[i - 1].y); ctx.lineTo(estela[i].x, estela[i].y); ctx.stroke(); }
      ctx.restore();
    }
    if (estado === "saque" || estado === "pausa" && !bola.vy) { // aro que se cierra antes de sacar, y flecha de hacia dónde sale
      const f = Math.max(0, esperaSaque / 70);
      ctx.strokeStyle = "rgba(255,255,255,.8)"; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(bola.x, bola.y, 12 + f * 34, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = "rgba(255,255,255,.85)"; const y = bola.y + sacaHacia * (24 + Math.sin(reloj / 5) * 3); ctx.beginPath(); ctx.moveTo(bola.x - 8, y); ctx.lineTo(bola.x + 8, y); ctx.lineTo(bola.x, y + sacaHacia * 9); ctx.fill();
    }
    D.bola(ctx, bola.x, bola.y, RADIO + 1, rgb, bola.giro);
  }
  particulas.dibujar(ctx);
  textos.dibujar(ctx, ANCHO);
  ctx.restore();
}

/* ---------- Bucle ---------- */

Lienzo.bucle(function (dt) {
  if (estado === "jugando" || estado === "saque") {
    moverPaletas(dt);
    Vida.medir(dt);
    if (premio) premio.t += dt;
    if (estado === "saque") {
      esperaSaque -= dt;
      if (esperaSaque <= 0) sacar();
    } else {
      moverBola(dt);
    }
  }
  if (estado !== "pausa") {
    reloj += dt;
    abajo.brillo = Math.max(0, abajo.brillo - 0.05 * dt);
    arriba.brillo = Math.max(0, arriba.brillo - 0.05 * dt);
    ondas.forEach(function (o) { o.t += 0.045 * dt; });
    ondas = ondas.filter(function (o) { return o.t < 1; });
    bandas.forEach(function (b) { b.t -= 0.05 * dt; });
    bandas = bandas.filter(function (b) { return b.t > 0; });
    if (destello && (destello.t -= 0.03 * dt) <= 0) destello = null;
    particulas.actualizar(dt);
    textos.actualizar(dt);
  }
  dibujar(dt);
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
cartelEl.addEventListener("pointerdown", function (e) {
  e.preventDefault();
  empezar();
  if (estado === "saque" || estado === "jugando") moverConPuntero(e); // la paleta ya va a tu dedo
});
// El dedo puede seguir desde el cartel sin levantarlo
cartelEl.addEventListener("pointermove", function (e) { if (e.buttons) moverConPuntero(e); });

Vida.botonPausa(pausar);

document.addEventListener("keydown", function (e) {
  if (e.target.closest && e.target.closest("select, input, textarea, a, button:not(.vida-otra)")) return;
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
  Vida.quitarFinal(cartelEl);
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
