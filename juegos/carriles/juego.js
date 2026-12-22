/* =========================================================
   CARRILES
   - Tu coche va solo por una carretera de 3 carriles.
   - Cambias de carril para no chocar con el tráfico.
   - Una sola vida. La velocidad sube poco a poco.
   - Si esquivas un coche en el último momento: "¡Rozando!" +50 m.
   - Las monedas (y rozar) llenan el TURBO: unos segundos en los
     que apartas a los coches de tu camino (+30 m cada uno).
   - Desde 1,2 km algunos coches ponen el intermitente y cambian de carril.
   - Cada kilómetro cambia el paisaje. Tu récord sale pintado en el suelo.
   - Siempre queda al menos un carril libre en cada fila de coches.
   Los dibujos están en dibujos.js.
   ========================================================= */

const ANCHO = 360;
const ALTO = 600;
const CARRILES = [96, 180, 264];     // centro de cada carril
const COCHE_ANCHO = 46;
const COCHE_ALTO = 80;
const COCHE_Y = 480;                 // posición de tu coche
const VEL_INICIAL = 6;
const VEL_MAXIMA = 17;
const MONEDAS_TURBO = 12;            // lo que hace falta para llenar el turbo
const DURA_TURBO = 230;              // fotogramas (casi 4 segundos)
const METROS_PAISAJE = 1000;
const CLAVE_RECORD = "carriles-record";
const D = CarrilesDibujos;

// Elementos de la página
const lienzo = document.getElementById("lienzo");
const ctx = Vida.lienzo(lienzo, ANCHO, ALTO);
const distanciaEl = document.getElementById("distancia");
const velocidadEl = document.getElementById("velocidad");
const recordEl = document.getElementById("record");
const cartelEl = document.getElementById("cartel");
const cartelTextoEl = document.getElementById("cartel-texto");

const particulas = Vida.particulas(240);
const textos = Vida.textos();
const temblor = Vida.temblor();

// Estado
let estado = "inicio"; // "inicio", "jugando", "pausa", "fin"
let carril, cocheX, inclinacion, velocidad, metros, scroll, tiempo, trafico, monedas, hastaProximaFila;
let trozos, objetos, turbo, turboQueda, intocable, roces, adelantados, golpeado, reloj = 0;
let alarmaSonando = false;
let record = Number(localStorage.getItem(CLAVE_RECORD)) || 0;
recordEl.textContent = record.toFixed(2);

function prepararPartida() {
  carril = 1;
  cocheX = CARRILES[1];
  inclinacion = 0;
  velocidad = VEL_INICIAL;
  metros = 0;
  scroll = 0;
  tiempo = 0;
  trafico = [];
  monedas = [];
  hastaProximaFila = 160;
  turbo = 0;
  turboQueda = 0;
  intocable = 0;
  roces = 0;
  adelantados = 0;
  golpeado = null;
  alarmaSonando = false;
  particulas.vaciar();
  textos.vaciar();
  // La carretera son trozos de 600 que van bajando; objetos: lo que hay a los lados
  trozos = [{ y: 0, p: 0 }, { y: -ALTO, p: 0 }];
  objetos = [];
  ponerObjetos(0, 0);
  ponerObjetos(-ALTO, 0);
  pintarMarcador();
}

let finEn = -9999;
function empezar() {
  if (estado === "fin" && performance.now() - finEn < 1100) return; // si tocabas rápido al perder, que se vea el resultado
  if (estado === "jugando") return;
  if (estado === "inicio" || estado === "fin") prepararPartida();
  estado = "jugando";
  Vida.quitarFinal(cartelEl);
  cartelEl.classList.add("oculto");
}

function pausar() {
  if (estado !== "jugando") return;
  estado = "pausa";
  Efectos.alarma(false);
  mostrarCartel("Pausa\nToca para seguir");
}

function mostrarCartel(texto) {
  cartelTextoEl.textContent = texto;
  cartelEl.classList.remove("oculto");
}

let ultimoKm = "", ultimaVel = "";
function pintarMarcador() {
  const km = (metros / 1000).toFixed(2);
  const vel = String(Math.round((velocidad * 21.6 * (turboQueda > 0 ? 1.45 : 1)) / 5) * 5);
  if (km !== ultimoKm) distanciaEl.textContent = ultimoKm = km;
  if (vel !== ultimaVel) velocidadEl.textContent = ultimaVel = vel;
}

/* ---------- Paisaje ---------- */

function ponerObjetos(y0, p) {
  const tipos = D.PAISAJES[p].objetos;
  for (let lado = 0; lado < 2; lado++) {
    for (let k = 0; k < 4; k++) {
      let tipo = tipos[(k + lado * 2) % tipos.length];
      if (tipo === "coche") tipo = "arbol";
      objetos.push({
        tipo: tipo, lado: lado,
        x: tipo === "farola" ? (lado ? D.DER + 14 : D.IZQ - 14) : lado ? D.DER + 30 + Math.random() * 14 : D.IZQ - 30 - Math.random() * 14,
        y: y0 + 70 + k * 150 + (tipo === "farola" ? 0 : Math.random() * 50),
        giro: tipo === "farola" || tipo === "cactus" ? 0 : (Math.random() - 0.5) * 0.8,
        tam: 0.85 + Math.random() * 0.35, p: p,
      });
    }
  }
}

function moverPaisaje(avance) {
  for (const t of trozos) t.y += avance;
  for (const o of objetos) o.y += avance;
  if (trozos[0].y >= ALTO) {
    trozos.shift();
    const p = Math.floor((metros + 60) / METROS_PAISAJE) % D.PAISAJES.length;
    const y = trozos[0].y - ALTO;
    trozos.push({ y: y, p: p, arco: p !== trozos[0].p });
    ponerObjetos(y, p);
    if (p !== trozos[0].p) {
      textos.decir(ANCHO / 2, 190, "🏁 " + Math.round(metros / 1000) + " km", "#ffffff", 26);
      Efectos.sonido("poder");
    }
    objetos = objetos.filter(function (o) { return o.y < ALTO + 80; });
  }
}

/* ---------- Tráfico ---------- */

// Crea una fila de 1 o 2 coches, dejando siempre al menos un carril libre
function crearFila() {
  const nivel = (velocidad - VEL_INICIAL) / (VEL_MAXIMA - VEL_INICIAL);
  const cuantos = Math.random() < 0.25 + nivel * 0.5 ? 2 : 1;
  const libres = [0, 1, 2].sort(function () { return Math.random() - 0.5; });
  let masLargo = COCHE_ALTO;
  let fila = [];
  for (let i = 0; i < cuantos; i++) {
    const azar = Math.random();
    const tipo = metros > 400 && azar < 0.2 ? 3 : azar < 0.32 ? 1 : azar < 0.4 ? 2 : 0;
    const modelo = D.TRAFICO[tipo];
    masLargo = Math.max(masLargo, modelo.al);
    const c = {
      carril: libres[i], x: CARRILES[libres[i]], y: -modelo.al, al: modelo.al, tipo: tipo,
      dibujo: modelo.d[Math.floor(Math.random() * modelo.d.length)], giro: 0, hacia: null, pasado: false,
    };
    fila.push(c);
  }
  for (const c of fila) { c.y = -masLargo; trafico.push(c); }

  // Un coche solo puede cambiarse de carril (avisa con el intermitente y termina lejos de ti)
  const cambia = cuantos === 1 && metros > 1200 && Math.random() < 0.3 + nivel * 0.15;
  if (cambia) {
    const c = fila[0];
    c.hacia = c.carril === 1 ? (Math.random() < 0.5 ? 0 : 2) : 1;
    c.desde = c.x;
  } else if (Math.random() < 0.5) {
    // Monedas por un carril libre: marcan el camino bueno
    const x = CARRILES[libres[2]];
    const n = 3 + Math.floor(Math.random() * 3);
    for (let i = 0; i < n; i++) monedas.push({ x: x, y: -masLargo + (i - (n - 1) / 2) * 40 - 30, fase: i });
  }

  // Distancia hasta la siguiente fila: más espacio cuanto más rápido vas,
  // para que siempre dé tiempo a cambiar dos carriles
  hastaProximaFila = 195 + velocidad * 13 + Math.random() * 90 + (masLargo - COCHE_ALTO);
}

/* ---------- Actualizar ---------- */

function actualizar(dt) {
  tiempo += dt;
  // Sube rápido al principio y cada vez más despacio, sin llegar nunca a ser imposible
  velocidad = VEL_INICIAL + (VEL_MAXIMA - VEL_INICIAL) * (1 - Math.exp(-tiempo / 2900));
  const enTurbo = turboQueda > 0;
  const avance = velocidad * dt * (enTurbo ? 1.45 : 1);
  const antesMetros = metros;
  metros += avance * 0.1;
  scroll += avance;
  moverPaisaje(avance);

  if (enTurbo) {
    turboQueda -= dt;
    if (turboQueda <= 0) { turboQueda = 0; turbo = 0; intocable = 55; }
  } else if (intocable > 0) intocable -= dt;

  // El tráfico va más lento que tú, así que "baja" por la pantalla
  const relativa = avance * 0.62;
  hastaProximaFila -= relativa;
  if (hastaProximaFila <= 0) crearFila();

  // Mover tu coche hacia su carril (se inclina al girar)
  const antesX = cocheX;
  cocheX += (CARRILES[carril] - cocheX) * (1 - Math.pow(0.66, dt));
  inclinacion += (Math.max(-0.3, Math.min(0.3, (cocheX - antesX) * 0.03 / dt)) - inclinacion) * Math.min(1, 0.4 * dt);
  if (Math.abs(cocheX - antesX) > 4 * dt) { // las ruedas chirrían
    particulas.lanzar({ tipo: "humo", x: cocheX - 15, y: COCHE_Y + 34, vx: 0, vy: 3, tam: 4, vida: 20, color: "190,196,220", alfa: 0.22 });
    particulas.lanzar({ tipo: "humo", x: cocheX + 15, y: COCHE_Y + 34, vx: 0, vy: 3, tam: 4, vida: 20, color: "190,196,220", alfa: 0.22 });
  }
  // Escape: llamas con el turbo
  [-10, 10].forEach(function (d) {
    if (enTurbo) particulas.lanzar({ tipo: "luz", x: cocheX + d, y: COCHE_Y + 44, vx: (Math.random() - 0.5), vy: 5 + Math.random() * 5, tam: 15, vida: 16, color: Math.random() < 0.5 ? "80,200,255" : "160,90,255" });
    else if (Math.random() < 0.12 * dt) particulas.lanzar({ tipo: "humo", x: cocheX + d, y: COCHE_Y + 42, vy: 3, tam: 2, vida: 16, color: "150,156,190", alfa: 0.18 });
  });

  let peligroDelante = false;
  for (const c of trafico) {
    if (c.volando) { // un coche apartado por el turbo
      c.x += c.vx * dt; c.y += c.vy * dt; c.giro += c.vg * dt;
      continue;
    }
    c.y += relativa;
    // Cambio de carril: depende de la altura, así siempre termina lejos de ti
    if (c.hacia !== null && c.y > 20) {
      const f = Math.min(1, (c.y - 20) / 175);
      const s = f * f * (3 - 2 * f);
      c.x = c.desde + (CARRILES[c.hacia] - c.desde) * s;
      c.giro = Math.sin(f * Math.PI) * 0.16 * (c.hacia > c.carril ? 1 : -1);
      if (f >= 1) { c.carril = c.hacia; c.hacia = null; c.giro = 0; }
    }
    // ¿Choque? (cajas un poco más pequeñas que el dibujo, para ser justos)
    if (Math.abs(c.x - cocheX) < COCHE_ANCHO - 9 && Math.abs(c.y - COCHE_Y) < (COCHE_ALTO + c.al) / 2 - 11) {
      if (enTurbo) { apartar(c); continue; }
      if (intocable <= 0) { finPartida(c); return; }
    }
    if (!c.pasado && c.y > COCHE_Y + 50) { c.pasado = true; adelantados++; }
    // ¿Coche muy cerca delante en tu carril?
    if (Math.abs(c.x - CARRILES[carril]) < 30 && c.y < COCHE_Y && COCHE_Y - c.y < (COCHE_ALTO + c.al) / 2 + 150) peligroDelante = true;
  }
  trafico = trafico.filter(function (c) { return c.y < ALTO + c.al && c.y > -400 && c.x > -120 && c.x < ANCHO + 120; });

  for (const m of monedas) {
    m.y += avance * 0.62;
    // Se dejan coger un poco antes: se van hacia el coche
    const dx = cocheX - m.x, dy = COCHE_Y - 20 - m.y;
    if (Math.abs(dy) < 70 && Math.abs(dx) < 52) { m.x += dx * 0.25 * dt; }
    if (Math.abs(dy) < 44 && Math.abs(dx) < 30) {
      m.cogida = true;
      cargarTurbo(1);
      Efectos.sonido("comer", turbo * 2);
      particulas.explotar(m.x, m.y, 6, "255,205,70", 3.4);
    }
  }
  if (monedas.length) monedas = monedas.filter(function (m) { return !m.cogida && m.y < ALTO + 20; });

  // Tu récord, pintado en la carretera
  if (record > 0 && antesMetros < record * 1000 && metros >= record * 1000) {
    textos.decir(ANCHO / 2, 300, "¡Récord superado!", "#ffd54a", 24);
    Efectos.sonido("estrella");
    particulas.explotar(cocheX, COCHE_Y - 30, 26, "255,213,74", 7);
  }

  if (peligroDelante && !alarmaSonando && !enTurbo) Efectos.sonido("peligro");
  alarmaSonando = peligroDelante;

  const calor = (velocidad - VEL_INICIAL) / (VEL_MAXIMA - VEL_INICIAL);
  Efectos.ambiente("rgb(" + (enTurbo ? "110,190,255" : Lienzo.calor(calor).join(",")) + ")", 0.08 + calor * 0.4 + (peligroDelante ? 0.2 : 0));
  pintarMarcador();
}

function cargarTurbo(n) {
  if (turboQueda > 0) return;
  turbo = Math.min(MONEDAS_TURBO, turbo + n);
  if (turbo >= MONEDAS_TURBO) {
    turboQueda = DURA_TURBO;
    Efectos.sonido("poder");
    Efectos.vibrar([30, 30, 60]);
    temblor.dar(8);
    textos.decir(ANCHO / 2, 330, "¡TURBO!", "#8fe3ff", 40);
    textos.decir(ANCHO / 2, 362, "Aparta los coches", "#ffffff", 16);
  }
}

function apartar(c) {
  c.volando = true;
  c.vx = (c.x >= cocheX ? 1 : -1) * (7 + Math.random() * 4);
  if (Math.abs(c.x - cocheX) < 6) c.vx = Math.random() < 0.5 ? -9 : 9;
  c.vy = -7 - Math.random() * 4;
  c.vg = c.vx * 0.03;
  metros += 30;
  adelantados++;
  textos.decir(cocheX, COCHE_Y - 74, "+30 m", "#8fe3ff", 20);
  Efectos.sonido("tocado");
  Efectos.vibrar(25);
  temblor.dar(9);
  particulas.explotar((c.x + cocheX) / 2, COCHE_Y - 40, 16, "255,220,150", 8);
  particulas.explotar((c.x + cocheX) / 2, COCHE_Y - 40, 8, "120,130,160", 6, "trozo", { tam: 5, gravedad: 0.1 });
}

function cambiarCarril(direccion) {
  if (estado !== "jugando") {
    if (estado !== "fin") empezar();
    return;
  }
  const nuevo = Math.max(0, Math.min(2, carril + direccion));
  if (nuevo === carril) return;

  // ¿Esquivas en el último momento un coche del carril que dejas? → ¡Rozando!
  const x = CARRILES[carril];
  const rozado = turboQueda <= 0 && trafico.find(function (c) {
    return !c.rozado && !c.volando && Math.abs(c.x - x) < 30 && c.y < COCHE_Y && COCHE_Y - c.y < (COCHE_ALTO + c.al) / 2 + 45;
  });
  carril = nuevo;
  Efectos.sonido("carril");
  if (rozado) {
    rozado.rozado = true;
    roces++;
    metros += 50;
    Efectos.sonido("rozar");
    Efectos.vibrar(20);
    textos.decir(CARRILES[nuevo], COCHE_Y - 60, "¡Rozando! +50 m", "#ffb020", 18);
    particulas.explotar((cocheX + rozado.x) / 2, COCHE_Y - 34, 14, "255,200,110", 6);
    cargarTurbo(2);
  }
}

function finPartida(c) {
  estado = "fin";
  finEn = performance.now();
  golpeado = { vx: (cocheX - c.x) * 0.12 + (Math.random() - 0.5) * 2, vg: (Math.random() < 0.5 ? -1 : 1) * 0.07, giro: inclinacion, t: 0 };
  c.vy = -3;
  pintarMarcador();
  Efectos.sonido("choque");
  temblor.dar(22);
  Efectos.vibrar([100, 50, 180]);
  const px = (cocheX + c.x) / 2, py = COCHE_Y - 38;
  particulas.explotar(px, py, 40, "255,190,90", 11);
  particulas.explotar(px, py, 18, "255,60,130", 8, "trozo", { tam: 7, roce: 0.95 });
  particulas.explotar(px, py, 10, "190,215,255", 7, "trozo", { tam: 4, roce: 0.95 });

  const km = Math.round(metros) / 1000;
  const antes = record;
  let texto = "¡Choque! " + km.toFixed(2) + " km";
  if (km > record) {
    record = km;
    localStorage.setItem(CLAVE_RECORD, record);
    recordEl.textContent = record.toFixed(2);
    texto = "¡Nuevo récord! " + km.toFixed(2) + " km 🏆";
    if (antes) setTimeout(function () { Efectos.sonido("record"); Efectos.confeti(120); }, 500);
  }
  Efectos.ambiente(null, 0.2);
  if (typeof Ranking !== "undefined") Ranking.mostrar("carriles", Math.floor(km * 100));
  setTimeout(function () {
    if (estado !== "fin") return;
    const falta = Math.round((antes - km) * 1000);
    Vida.final(cartelEl, {
      datos: [["Adelantados", adelantados], ["Roces", roces], ["Récord (km)", record.toFixed(2)]],
      nota: falta > 0 && falta < 400 ? "¡Casi! Te han faltado " + falta + " m" : "",
      alPulsar: empezar,
    });
    mostrarCartel(texto);
  }, 750);
}

/* ---------- Dibujar ---------- */

function dibujar(dt) {
  const calor = (velocidad - VEL_INICIAL) / (VEL_MAXIMA - VEL_INICIAL);
  const color = Lienzo.calor(calor);
  const rgb = turboQueda > 0 ? "110,200,255" : color.join(",");
  ctx.save();
  temblor.aplicar(ctx, dt);

  // Carretera y lados
  for (const t of trozos) {
    if (t.y > -ALTO && t.y < ALTO) ctx.drawImage(D.trozo(t.p, ALTO).c, 0, Math.floor(t.y), ANCHO, ALTO + 1);
  }
  // Tiras de neón en el quitamiedos, con el color de la velocidad
  [D.IZQ, D.DER].forEach(function (x) {
    ctx.fillStyle = "rgba(" + rgb + ",.16)"; ctx.fillRect(x - 9, 0, 18, ALTO);
    ctx.fillStyle = "rgba(" + rgb + ",.95)"; ctx.fillRect(x - 1, 0, 2, ALTO);
  });

  // Luz de las farolas en el suelo
  for (const o of objetos) if (o.tipo === "farola" && o.y > -120 && o.y < ALTO + 120) {
    Vida.luz(ctx, o.lado ? D.DER - 32 : D.IZQ + 32, o.y, 105, D.PAISAJES[o.p].faro, 0.34);
  }

  // Tu récord, como una meta pintada
  const lejos = record * 10000 - metros * 10;
  if (record > 0 && estado === "jugando" && lejos > -200 && lejos < COCHE_Y + 40) {
    const y = COCHE_Y - lejos;
    for (let i = 0; i < 32; i++) for (let k = 0; k < 2; k++) {
      ctx.fillStyle = (i + k) % 2 ? "rgba(255,255,255,.9)" : "rgba(15,15,30,.9)";
      ctx.fillRect(D.IZQ + 6 + i * 7.6, y + k * 7.6, 7.6, 7.6);
    }
    ctx.fillStyle = "#ffd54a"; ctx.font = "900 15px 'Exo 2', sans-serif"; ctx.textAlign = "center";
    ctx.fillText("Récord", ANCHO / 2, y - 8);
  }

  // Monedas
  for (const m of monedas) {
    Vida.luz(ctx, m.x, m.y, 22, "255,190,60", 0.4);
    Vida.poner(ctx, D.monedas[Math.floor(reloj / 5 + m.fase) % 8], m.x, m.y);
  }

  // Tráfico: sombras, coches y luces de freno
  for (const c of trafico) {
    if (!c.volando) Vida.poner(ctx, c.tipo === 3 ? D.sombraCamion : D.sombraCoche, c.x + 5, c.y + 7, c.giro);
  }
  const parpadeo = Math.floor(reloj / 9) % 2;
  for (const c of trafico) {
    Vida.poner(ctx, c.dibujo, c.x, c.y, c.giro, c.volando ? 1.12 : 0);
    if (c.volando) continue;
    const cerca = estado === "jugando" && Math.abs(c.x - cocheX) < 30 && c.y < COCHE_Y && COCHE_Y - c.y < (COCHE_ALTO + c.al) / 2 + 150;
    [-16, 16].forEach(function (d) { Vida.luz(ctx, c.x + d, c.y + c.al / 2 - 3, cerca ? 26 : 13, "255,40,60", cerca ? 0.95 : 0.6); });
    if (c.hacia !== null && parpadeo) {
      const lado = c.hacia > c.carril ? 1 : -1;
      [-1, 1].forEach(function (k) { Vida.luz(ctx, c.x + lado * 21, c.y + k * (c.al / 2 - 7), 24, "255,170,30", 1); });
    }
    if (c.tipo === 2) Vida.luz(ctx, c.x + (parpadeo ? 9 : -9), c.y + 6, 24, parpadeo ? "60,120,255" : "255,40,70", 0.8);
  }

  dibujarTuCoche(dt);
  particulas.dibujar(ctx);

  // Lo que está más alto que los coches
  for (const o of objetos) {
    if (o.y < -60 || o.y > ALTO + 60) continue;
    if (o.tipo === "farola") {
      Vida.poner(ctx, D.farola, o.lado ? D.DER - 6 : D.IZQ + 6, o.y, o.lado ? Math.PI : 0);
      Vida.luz(ctx, o.lado ? D.DER - 25 : D.IZQ + 25, o.y, 26, D.PAISAJES[o.p].faro, 0.8);
    } else Vida.poner(ctx, D.OBJETOS[o.tipo], o.x, o.y, o.giro, o.tam);
  }

  for (const t of trozos) if (t.arco && t.y + ALTO > -40 && t.y + ALTO < ALTO + 40) Vida.poner(ctx, D.arco(t.p), ANCHO / 2, t.y + ALTO);

  dibujarClima(dt, calor);
  textos.dibujar(ctx, ANCHO);
  if (estado === "jugando" || estado === "pausa") dibujarTurbo();
  ctx.restore();
}

function dibujarTuCoche(dt) {
  const vivo = estado !== "fin";
  if (golpeado) {
    if (golpeado.t < 45) { cocheX += golpeado.vx * dt; golpeado.giro += golpeado.vg * dt; golpeado.vx *= 0.95; golpeado.vg *= 0.96; }
    golpeado.t += dt;
    cocheX = Math.max(D.IZQ + 24, Math.min(D.DER - 24, cocheX));
    if (Math.random() < 0.5) particulas.lanzar({ tipo: "humo", x: cocheX + (Math.random() - 0.5) * 20, y: COCHE_Y - 26, vx: (Math.random() - 0.5) * 0.6, vy: -1.4, tam: 6, vida: 55, color: "70,72,96", alfa: 0.5 });
  }
  const giro = golpeado ? golpeado.giro : inclinacion;
  // Faros, luz de neón debajo del coche y sombra
  if (vivo) {
    ctx.save();
    ctx.translate(cocheX, COCHE_Y - 38);
    ctx.rotate(giro);
    ctx.globalCompositeOperation = "lighter";
    ctx.drawImage(D.faros.c, -65, -188, 130, 190);
    ctx.restore();
    Vida.luz(ctx, cocheX, COCHE_Y + 6, 62, turboQueda > 0 ? "90,190,255" : "255,50,140", 0.62);
  }
  Vida.poner(ctx, D.sombraCoche, cocheX + 5, COCHE_Y + 7, giro);
  if (intocable > 0 && vivo && Math.floor(reloj / 5) % 2) ctx.globalAlpha = 0.5;
  Vida.poner(ctx, D.tuyo, cocheX, COCHE_Y, giro);
  ctx.globalAlpha = 1;
  if (turboQueda > 0) { // burbuja de energía delante
    ctx.save();
    ctx.translate(cocheX, COCHE_Y);
    ctx.globalCompositeOperation = "lighter";
    ctx.strokeStyle = "rgba(140,225,255," + (0.55 + Math.sin(reloj / 3) * 0.25) * Math.min(1, turboQueda / 40) + ")";
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(0, -8, 36, 54, 0, Math.PI * 1.06, Math.PI * 1.94); ctx.stroke();
    ctx.lineWidth = 8; ctx.globalAlpha = 0.25; ctx.stroke();
    ctx.restore();
  }
}

// Nieve o arena, y rayas de velocidad
const copos = [];
for (let i = 0; i < 46; i++) copos.push({ x: Math.random() * ANCHO, y: Math.random() * ALTO, v: 0.5 + Math.random(), s: 0.8 + Math.random() * 1.8 });
function dibujarClima(dt, calor) {
  const p = D.PAISAJES[trozos[0].y > ALTO * 0.35 ? trozos[1].p : trozos[0].p];
  const anda = estado === "jugando" && !Vida.reducido;
  if (p.particula) {
    ctx.fillStyle = p.particula === "nieve" ? "rgba(255,255,255,.85)" : "rgba(" + p.particula + ",.6)";
    for (const c of copos) {
      if (anda) { c.y += (2 + velocidad * 0.5) * c.v * dt; c.x += (p.particula === "nieve" ? 0.5 : 2.4) * c.v * dt; }
      if (c.y > ALTO) { c.y = -6; c.x = Math.random() * ANCHO; }
      if (c.x > ANCHO) c.x = 0;
      ctx.fillRect(c.x, c.y, c.s, c.s * 1.6);
    }
  }
  if (anda && (calor > 0.25 || turboQueda > 0)) {
    ctx.strokeStyle = "rgba(255,255,255," + (turboQueda > 0 ? 0.4 : 0.16 * calor) + ")";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    for (let i = 0; i < (turboQueda > 0 ? 14 : 8); i++) {
      const x = (i * 83 + 17) % ANCHO;
      const y = ((scroll * (1.6 + (i % 3) * 0.3) + i * 137) % (ALTO + 160)) - 140;
      ctx.moveTo(x, y); ctx.lineTo(x, y + 40 + calor * 60 + (turboQueda > 0 ? 50 : 0));
    }
    ctx.stroke();
  }
}

function dibujarTurbo() {
  const an = 150, al = 13, x = (ANCHO - an) / 2, y = ALTO - 26;
  const f = turboQueda > 0 ? turboQueda / DURA_TURBO : turbo / MONEDAS_TURBO;
  ctx.fillStyle = "rgba(8,7,24,.78)";
  Vida.redondo(ctx, x - 4, y - 4, an + 8, al + 8, 11); ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,.28)"; ctx.lineWidth = 1.2; ctx.stroke();
  if (f > 0.02) {
    const g = ctx.createLinearGradient(x, 0, x + an, 0);
    if (turboQueda > 0) { g.addColorStop(0, "#7b5cff"); g.addColorStop(1, "#7fe6ff"); }
    else { g.addColorStop(0, "#ff8a1e"); g.addColorStop(1, "#ffe066"); }
    ctx.fillStyle = g;
    Vida.redondo(ctx, x, y, Math.max(al, an * f), al, al / 2); ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,.4)";
    Vida.redondo(ctx, x + 4, y + 2, Math.max(2, an * f - 8), 3, 1.5); ctx.fill();
  }
  ctx.font = "900 10px 'Exo 2', sans-serif"; ctx.textAlign = "center";
  ctx.lineWidth = 3; ctx.strokeStyle = "rgba(8,7,24,.8)"; ctx.strokeText("⚡ TURBO", ANCHO / 2, y + 10); ctx.fillStyle = "#fff"; ctx.fillText("⚡ TURBO", ANCHO / 2, y + 10);
}

/* ---------- Bucle principal ---------- */

prepararPartida();
Efectos.ambiente("rgb(61,169,255)", 0.08);

Lienzo.bucle(function (dt) {
  if (estado !== "pausa") reloj += dt;
  if (estado === "jugando") { actualizar(dt); Vida.medir(dt); }
  else if (estado === "inicio" && !Vida.reducido) moverPaisaje(1.2 * dt); // la carretera se mueve ya detrás del cartel
  else if (estado === "fin") for (const c of trafico) if (c.volando) { c.x += c.vx * dt; c.y += c.vy * dt; }
  if (estado !== "pausa") { particulas.actualizar(dt); textos.actualizar(dt); }
  dibujar(dt);
});

/* ---------- Controles ---------- */

// Deslizar: cambia en cuanto el dedo se mueve (sin esperar a levantarlo) y se pueden
// encadenar cambios sin soltar. Tocar: hacia el lado donde tocas, respecto a tu coche.
let dedo = null;
function porToque() {
  if (!dedo || dedo.hecho) return;
  dedo.hecho = true;
  const p = Lienzo.aLogico(lienzo, ANCHO, ALTO, dedo.x, dedo.y);
  cambiarCarril(p.x > CARRILES[carril] ? 1 : -1);
}

lienzo.addEventListener("pointerdown", function (e) {
  dedo = { id: e.pointerId, x: e.clientX, y: e.clientY, hecho: false };
  try { lienzo.setPointerCapture(e.pointerId); } catch (err) { /* no pasa nada */ }
  if (e.pointerType === "mouse") porToque(); // con ratón no hay que distinguir el gesto
  else { const este = dedo; setTimeout(function () { if (dedo === este) porToque(); }, 90); }
});
lienzo.addEventListener("pointermove", function (e) {
  if (!dedo || dedo.id !== e.pointerId || e.pointerType === "mouse") return;
  const dx = e.clientX - dedo.x;
  if (Math.abs(dx) > (dedo.hecho ? 38 : 14)) {
    dedo.hecho = true;
    dedo.x = e.clientX;
    cambiarCarril(dx > 0 ? 1 : -1);
  }
});
lienzo.addEventListener("pointerup", function () { porToque(); dedo = null; });
lienzo.addEventListener("pointercancel", function () { dedo = null; });

Vida.botonPausa(pausar);

cartelEl.addEventListener("pointerdown", function (e) {
  e.preventDefault();
  if (estado !== "jugando") empezar();
});

document.addEventListener("keydown", function (e) {
  if (e.repeat) return;
  if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") {
    e.preventDefault();
    cambiarCarril(-1);
  } else if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") {
    e.preventDefault();
    cambiarCarril(1);
  } else if (e.key === " " || e.key === "Enter" || e.key === "p" || e.key === "P") {
    if (e.target && e.target.closest && e.target.closest("input, select, textarea, a, button:not(.vida-otra):not(.vida-pausa)")) return;
    e.preventDefault();
    if (estado === "jugando") pausar();
    else empezar();
  }
});

document.addEventListener("visibilitychange", function () {
  if (document.hidden) pausar();
});
