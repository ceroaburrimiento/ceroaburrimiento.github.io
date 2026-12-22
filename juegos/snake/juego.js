/* =========================================================
   SNAKE
   - La serpiente avanza sola; tú eliges la dirección.
   - Cada manzana da 1 punto, la hace crecer y la acelera un poco.
   - A veces sale una fruta especial unos segundos:
     manzana de oro (+3 puntos) o mora (te encoge la cola).
   - Pierdes si chocas con la pared o contigo misma. Al borde del
     choque hay un instante de perdón para girar.
   - Al llegar a 15, 35, 60 y 100 puntos cambia el paisaje.
   Controles: flechas o WASD, deslizar el dedo, o la cruceta.
   Espacio o el botón de pausa para pausar. Dibujos en dibujos.js.
   ========================================================= */

const D = SnakeDibujos;
const CASILLAS = D.CASILLAS;      // el tablero es de 20 x 20
const TAM = D.TAM;
const LADO = D.LADO;
const VELOCIDAD_INICIAL = 150;    // milisegundos entre pasos (menos = más rápido)
const VELOCIDAD_MAXIMA = 60;
const PERDON = 75;                // milisegundos extra para girar antes de chocar
const PUNTOS_MAX_TENSION = 60;    // con estos puntos la tensión llega al máximo
const DURA_ESPECIAL = 7000;       // lo que aguanta una fruta especial en el tablero
const CLAVE_RECORD = "snake-record";

const DIRECCIONES = {
  arriba: { x: 0, y: -1 },
  abajo: { x: 0, y: 1 },
  izquierda: { x: -1, y: 0 },
  derecha: { x: 1, y: 0 },
};

const ICONO_PAUSA = '<svg viewBox="0 0 24 24"><path d="M9 6v12M15 6v12"/></svg>';
const ICONO_SEGUIR = '<svg viewBox="0 0 24 24"><path d="M8 5l11 7-11 7z"/></svg>';

// Elementos de la página
const lienzo = document.getElementById("lienzo");
const ctx = Vida.lienzo(lienzo, LADO, LADO);
const puntosEl = document.getElementById("puntos");
const velocidadEl = document.getElementById("velocidad");
const recordEl = document.getElementById("record");
const cartelEl = document.getElementById("cartel");
const cartelTextoEl = document.getElementById("cartel-texto");
const botonPausa = document.getElementById("pausa");

const particulas = Vida.particulas(200);
const textos = Vida.textos();
const temblor = Vida.temblor();

// Estado del juego
let serpiente, direccion, colaDirecciones, manzana, especial, puntos, comidas, velocidad;
let colaVieja;         // casilla que acaba de dejar la cola (para moverse suave)
let desde;             // milisegundos desde el último paso
let perdonando = false;
let bultos = [];       // la comida bajando por el cuerpo
let porCrecer = 0;
let peligro = null;    // casilla donde vas a chocar, o null
let paisaje = 0, paisajeAntes = 0, cambioPaisaje = 1;
let anguloCabeza = 0, reloj = 0, superado = false, caida = 0;
let estado = "inicio"; // "inicio", "jugando", "pausa" o "fin"
let record = Number(localStorage.getItem(CLAVE_RECORD)) || 0;
recordEl.textContent = record;

function igual(a, b) { return a && b && a.x === b.x && a.y === b.y; }
function centro(c) { return { x: D.BORDE + c.x * TAM + TAM / 2, y: D.BORDE + c.y * TAM + TAM / 2 }; }

function prepararPartida() {
  // La serpiente empieza con 4 trozos en el centro, mirando a la derecha
  serpiente = [{ x: 9, y: 10 }, { x: 8, y: 10 }, { x: 7, y: 10 }, { x: 6, y: 10 }];
  colaVieja = { x: 5, y: 10 };
  direccion = DIRECCIONES.derecha;
  colaDirecciones = []; // giros pendientes (para que no se pierdan pulsaciones rápidas)
  puntos = comidas = porCrecer = desde = anguloCabeza = caida = 0;
  velocidad = VELOCIDAD_INICIAL;
  bultos = [];
  especial = null;
  peligro = null;
  perdonando = superado = false;
  paisaje = paisajeAntes = 0;
  cambioPaisaje = 1;
  particulas.vaciar();
  textos.vaciar();
  puntosEl.textContent = "0";
  manzana = casillaLibre();
  actualizarMarcador();
  actualizarAmbiente();
}

// Una casilla al azar sin serpiente ni otra fruta (y que no esté justo delante de la cabeza)
function casillaLibre() {
  const libres = [];
  for (let y = 0; y < CASILLAS; y++) for (let x = 0; x < CASILLAS; x++) {
    const c = { x: x, y: y, nace: reloj };
    if (!igual(c, manzana) && !igual(c, especial) && !serpiente.some(function (t) { return igual(t, c); })) libres.push(c);
  }
  const lejos = libres.filter(function (c) { return Math.abs(c.x - serpiente[0].x) + Math.abs(c.y - serpiente[0].y) > 2; });
  const donde = lejos.length ? lejos : libres;
  return donde[Math.floor(Math.random() * donde.length)] || null;
}

/* ---------- Partida ---------- */

let finEn = -9999;
function empezar() {
  if (estado === "jugando") return;
  if (estado === "fin" && performance.now() - finEn < 1300) return; // si tocabas rápido al perder, que se vea el resultado
  if (estado === "fin" || estado === "inicio") prepararPartida();
  estado = "jugando";
  Vida.quitarFinal(cartelEl);
  cartelEl.classList.add("oculto");
  botonPausa.innerHTML = ICONO_PAUSA;
}

function chocaria(casilla) {
  const fuera = casilla.x < 0 || casilla.y < 0 || casilla.x >= CASILLAS || casilla.y >= CASILLAS;
  // La cola se mueve en el mismo paso, así que el último trozo no cuenta
  const cuerpo = porCrecer ? serpiente : serpiente.slice(0, -1);
  return fuera || cuerpo.some(function (t) { return igual(t, casilla); });
}

function avanzar(ms) {
  desde += ms;
  let vueltas = 0;
  while (estado === "jugando" && desde >= velocidad && vueltas++ < 4) if (!paso()) break;
  if (especial && (especial.queda -= ms) <= 0) {
    const p = centro(especial);
    particulas.explotar(p.x, p.y, 8, "200,210,255", 2);
    especial = null;
  }
}

// Un paso de casilla. Devuelve false si está esperando el perdón
function paso() {
  const d = colaDirecciones.length ? colaDirecciones[0] : direccion;
  const cabeza = serpiente[0];
  const nueva = { x: cabeza.x + d.x, y: cabeza.y + d.y };

  if (chocaria(nueva)) {
    // Instante de perdón: si giras ahora, te salvas
    if (desde < velocidad + PERDON) { perdonando = true; return false; }
    direccion = d;
    peligro = nueva;
    finPartida();
    return false;
  }
  if (perdonando) desde = velocidad; // el perdón no te hace correr de golpe
  perdonando = false;
  if (colaDirecciones.length) direccion = colaDirecciones.shift();
  desde -= velocidad;

  serpiente.unshift(nueva);
  bultos = bultos.map(function (b) { return b + 1; }).filter(function (b) { return b < serpiente.length + 1; });
  if (porCrecer) { porCrecer--; colaVieja = null; }
  else colaVieja = serpiente.pop();

  if (igual(nueva, manzana)) comer();
  else if (igual(nueva, especial)) comerEspecial();
  if (estado !== "jugando") return false; // ha llenado el tablero
  comprobarPeligro();
  actualizarAmbiente();
  return true;
}

function sumar(n) {
  puntos += n;
  puntosEl.textContent = puntos;
  if (!superado && record > 0 && puntos > record) {
    superado = true;
    textos.decir(LADO / 2, LADO * 0.36, "¡Récord superado!", "#ffd54a", 30);
    Efectos.sonido("poder");
  }
  let toca = 0;
  D.PAISAJES.forEach(function (p, i) { if (puntos >= p.desde) toca = i; });
  if (toca !== paisaje) {
    paisajeAntes = paisaje;
    paisaje = toca;
    cambioPaisaje = 0;
    Efectos.sonido("estrella");
    Efectos.vibrar([20, 40, 20]);
    textos.decir(LADO / 2, LADO * 0.46, D.PAISAJES[toca].nombre, "#ffffff", 40);
  }
}

function comer() {
  comidas++;
  porCrecer++;
  bultos.push(0);
  velocidad = Math.max(VELOCIDAD_MAXIMA, velocidad - (velocidad > 100 ? 3 : 1.5)); // al principio acelera más; luego, poquito
  Efectos.sonido("comer", Math.min(20, comidas));
  Efectos.vibrar(15);
  const p = centro(manzana);
  particulas.explotar(p.x, p.y, 12, "255,90,90", 4.5);
  particulas.explotar(p.x, p.y, 5, "120,230,120", 3, "trozo", { tam: 3.5, gravedad: 0.1 });
  textos.decir(p.x, p.y - 12, "+1", "#ff9a8a", 20);
  sumar(1);
  if (serpiente.length + porCrecer > CASILLAS * CASILLAS) { finPartida(true); return; }
  manzana = casillaLibre();
  if (!manzana) { finPartida(true); return; }
  actualizarMarcador();
  // Cada 6 manzanas, una fruta especial (la mora, solo si ya eres larga)
  if (comidas % 6 === 0 && !especial) {
    especial = casillaLibre();
    if (especial) {
      especial.tipo = serpiente.length > 14 && comidas % 12 === 0 ? "mora" : "oro";
      especial.queda = DURA_ESPECIAL;
      Efectos.sonido("dado");
    }
  }
}

function comerEspecial() {
  const p = centro(especial);
  Efectos.sonido("poder");
  Efectos.vibrar(30);
  bultos.push(0);
  if (especial.tipo === "oro") {
    particulas.explotar(p.x, p.y, 26, "255,214,90", 6.5);
    textos.decir(p.x, p.y - 12, "¡Oro! +3", "#ffd54a", 25);
    especial = null;
    sumar(3);
  } else {
    // La cola suelta 5 trozos
    const quitar = Math.min(5, serpiente.length - 4);
    serpiente.splice(serpiente.length - quitar, quitar).forEach(function (t) { const q = centro(t); particulas.explotar(q.x, q.y, 6, "80,240,160", 3, "trozo", { tam: 5 }); });
    colaVieja = null;
    particulas.explotar(p.x, p.y, 18, "140,170,255", 5);
    textos.decir(p.x, p.y - 12, "¡Más corta!", "#b9ccff", 23);
    especial = null;
  }
}

// ¿Vas a chocar en el siguiente paso? Entonces se ilumina esa casilla
function comprobarPeligro() {
  const d = colaDirecciones.length ? colaDirecciones[0] : direccion;
  const siguiente = { x: serpiente[0].x + d.x, y: serpiente[0].y + d.y };
  const antes = peligro;
  peligro = chocaria(siguiente) ? siguiente : null;
  if (peligro && !antes) Efectos.sonido("peligro");
}

function finPartida(haGanado) {
  estado = "fin";
  finEn = performance.now();
  caida = 0.001;
  const antes = record;
  let texto = haGanado ? "¡Has llenado el tablero! 🏆" : "¡Fin! " + puntos + " puntos";
  if (puntos > record) {
    record = puntos;
    localStorage.setItem(CLAVE_RECORD, record);
    recordEl.textContent = record;
    if (!haGanado) texto = "¡Nuevo récord! " + puntos + " 🏆";
    if (antes || haGanado) setTimeout(function () { Efectos.sonido("record"); Efectos.confeti(150); }, 500);
  }
  if (!haGanado) {
    Efectos.sonido("perder");
    Efectos.vibrar([90, 50, 160]);
    temblor.dar(15);
    const p = centro(serpiente[0]);
    particulas.explotar(p.x + direccion.x * 11, p.y + direccion.y * 11, 24, "255,190,90", 6);
  }
  if (typeof Ranking !== "undefined") Ranking.mostrar("snake", puntos);
  actualizarAmbiente();
  const siguiente = D.PAISAJES[paisaje + 1];
  const falta = antes - puntos;
  setTimeout(function () {
    if (estado !== "fin") return;
    Vida.final(cartelEl, {
      datos: [["Frutas", comidas], ["Largo", serpiente.length], ["Récord", record]],
      nota: falta > 0 && falta <= Math.max(5, antes * 0.2) ? "¡Casi! Te han faltado " + falta + " puntos" : siguiente && !haGanado ? "Con " + siguiente.desde + " puntos llegas a: " + siguiente.nombre : "",
      alPulsar: empezar,
    });
    mostrarCartel(texto);
  }, haGanado ? 600 : 1000);
}

function mostrarCartel(texto) {
  cartelTextoEl.textContent = texto;
  cartelEl.classList.remove("oculto");
}

function alternarPausa() {
  if (estado === "jugando") {
    estado = "pausa";
    botonPausa.innerHTML = ICONO_SEGUIR;
    mostrarCartel("Pausa\nToca para seguir");
  } else empezar();
}

function nivelTension() { return Math.min(1, puntos / PUNTOS_MAX_TENSION); }

function actualizarAmbiente() {
  const t = nivelTension();
  let tension = 0.05 + t * 0.55;
  if (estado === "jugando" && peligro) tension += 0.2;
  if (estado !== "jugando") tension = Math.min(tension, 0.25);
  Efectos.ambiente("rgb(" + Lienzo.calor(t).join(",") + ")", tension);
}

function actualizarMarcador() {
  velocidadEl.textContent = (VELOCIDAD_INICIAL / velocidad).toFixed(1) + "x";
}

/* ---------- Dibujar ---------- */

// Punto del cuerpo a `u` casillas de la primera (0 = centro de la casilla de la cabeza).
// Las curvas se redondean, salvo pegado a la cabeza y a la cola, para que nada dé saltos.
function punto(casillas, u, uCabeza, uCola) {
  const n = casillas.length - 1;
  const i = Math.max(0, Math.min(n - 1, Math.floor(u))), f = u - i;
  const a = casillas[i], b = casillas[i + 1];
  const recto = { x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f };
  const k = Math.round(u);
  if (k < 1 || k >= n) return recto;
  const w = Math.min(1, u - uCabeza, uCola - u);
  if (w <= 0) return recto;
  const p = casillas[k - 1], q = casillas[k], r = casillas[k + 1], t = u - k + 0.5, s = 1 - t;
  const cx = s * s * (p.x + q.x) / 2 + 2 * s * t * q.x + t * t * (q.x + r.x) / 2;
  const cy = s * s * (p.y + q.y) / 2 + 2 * s * t * q.y + t * t * (q.y + r.y) / 2;
  return { x: recto.x + (cx - recto.x) * w, y: recto.y + (cy - recto.y) * w };
}

function dibujar(dt) {
  ctx.save();
  temblor.aplicar(ctx, dt);
  if (cambioPaisaje < 1) {
    cambioPaisaje = Math.min(1, cambioPaisaje + dt / 45);
    ctx.drawImage(D.tablero(paisajeAntes).c, 0, 0, LADO, LADO);
    ctx.globalAlpha = cambioPaisaje;
  }
  ctx.drawImage(D.tablero(paisaje).c, 0, 0, LADO, LADO);
  ctx.globalAlpha = 1;

  // Resplandor de los bordes: más fuerte cuanto más tensa va la partida
  const color = Lienzo.calor(nivelTension()).join(",");
  const late = 0.5 + 0.5 * Math.sin(reloj / (40 - nivelTension() * 26));
  const fuerza = 0.14 + nivelTension() * 0.2 + late * 0.06;
  [[0, 0], [LADO, 0], [0, LADO], [LADO, LADO]].forEach(function (e) { Vida.luz(ctx, e[0], e[1], 210, color, fuerza); });

  dibujarPeligro();
  if (manzana) dibujarFruta(manzana, "normal", "255,60,80");
  if (especial) dibujarFruta(especial, especial.tipo, especial.tipo === "oro" ? "255,200,60" : "110,140,255");
  dibujarSerpiente(dt);
  // Luciérnagas, copos o ascuas, según el paisaje
  if (!Vida.reducido && Math.random() < 0.09 * dt) particulas.lanzar({ tipo: "luz", x: Math.random() * LADO, y: Math.random() * LADO, vx: (Math.random() - 0.5) * 0.5, vy: [-0.2, -0.1, 0.5, -0.7, 0][paisaje], tam: 5, vida: 110, color: ["210,255,120", "255,220,150", "255,255,255", "255,120,40", "150,190,255"][paisaje] });
  particulas.dibujar(ctx);
  textos.dibujar(ctx, LADO);
  ctx.restore();
}

function dibujarFruta(f, tipo, rgb) {
  const p = centro(f);
  const edad = Math.max(0, Math.min(1, (reloj - f.nace) / 14));
  let e = Vida.reducido ? 1 : edad * (1 + 0.5 * Math.sin(edad * Math.PI)); // sale con un saltito
  e *= 0.98 + Math.sin(reloj / 11) * 0.05;
  if (f.queda !== undefined) {
    if (f.queda < 2000 && Math.floor(reloj / 7) % 2) return; // parpadea antes de irse
    // Aro con el tiempo que le queda
    ctx.strokeStyle = "rgba(" + rgb + ",.9)"; ctx.lineWidth = 2.5; ctx.lineCap = "round";
    ctx.beginPath(); ctx.arc(p.x, p.y, 17, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (f.queda / DURA_ESPECIAL)); ctx.stroke();
  }
  ctx.fillStyle = "rgba(0,0,10,.42)";
  ctx.beginPath(); ctx.ellipse(p.x + 3, p.y + 9, 10 * e, 4.4 * e, 0, 0, Math.PI * 2); ctx.fill();
  Vida.luz(ctx, p.x, p.y, 30, rgb, 0.55);
  Vida.poner(ctx, D.frutas[tipo], p.x, p.y - 2 - Math.abs(Math.sin(reloj / 22)) * 2, Math.sin(reloj / 30) * 0.1, 0.94 * e);
}

function dibujarPeligro() {
  if (!peligro || estado === "inicio") return;
  const intensidad = estado === "fin" ? 1 : 0.55 + Math.sin(reloj / 4) * 0.45;
  const p = centro(peligro);
  Vida.luz(ctx, p.x, p.y, 40, "255,40,60", intensidad);
  ctx.strokeStyle = "rgba(255,80,95," + intensidad + ")";
  ctx.lineWidth = 3;
  Vida.redondo(ctx, p.x - TAM / 2 + 2, p.y - TAM / 2 + 2, TAM - 4, TAM - 4, 5);
  ctx.stroke();
}

function dibujarSerpiente(dt) {
  const f = estado === "inicio" ? 0 : Math.min(1, desde / velocidad); // cuánto ha avanzado hacia el siguiente paso
  const casillas = serpiente.map(centro);
  casillas.push(colaVieja ? centro(colaVieja) : casillas[casillas.length - 1]);
  const n = serpiente.length;
  const uCabeza = 1 - f, uCola = n - 1 + (colaVieja ? 1 - f : 0);
  const PASO = 0.25, puntosCuerpo = [];
  for (let u = uCabeza; u <= uCola + 0.001; u += PASO) puntosCuerpo.push(punto(casillas, u, uCabeza, uCola));

  // Sombra
  ctx.strokeStyle = "rgba(0,0,12,.4)"; ctx.lineCap = ctx.lineJoin = "round"; ctx.lineWidth = 15;
  ctx.beginPath(); puntosCuerpo.forEach(function (p, i) { i ? ctx.lineTo(p.x + 3, p.y + 5) : ctx.moveTo(p.x + 3, p.y + 5); }); ctx.stroke();

  // Cuerpo: rodajas con escamas, de la cola a la cabeza
  const total = puntosCuerpo.length;
  if (caida > 0) caida = Math.min(1, caida + dt / 42);
  for (let i = total - 1; i >= 1; i--) {
    const p = puntosCuerpo[i], q = puntosCuerpo[i - 1];
    const quedan = (total - 1 - i) * PASO;                      // casillas hasta la punta de la cola
    let ancho = 0.9 * Math.min(1, 0.22 + quedan * 0.3);         // cola afilada
    const u = uCabeza + i * PASO;
    for (const b of bultos) ancho += 0.34 * Math.exp(-Math.pow(u - (b + f), 2) * 1.6); // la comida bajando
    if (u - uCabeza < 0.9) ancho *= 0.9;                        // cuello
    // El dibujo del lomo va pegado al cuerpo: no «patina» al avanzar
    const fijo = Math.round((quedan) / PASO);
    const d = D.cuerpo[fijo % 6 === 0 ? 2 : fijo % 6 === 3 || fijo % 6 === 2 || fijo % 6 === 4 ? 1 : 0];
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(Math.atan2(q.y - p.y, q.x - p.x));
    ctx.drawImage(d.c, -5.5, -10 * ancho, 11, 20 * ancho);
    ctx.restore();
  }
  if (caida > 0) { // al chocar se vuelve gris de la cabeza a la cola
    ctx.strokeStyle = "rgba(70,66,96,.62)"; ctx.lineWidth = 19; ctx.beginPath();
    puntosCuerpo.slice(0, Math.max(2, Math.ceil(total * caida))).forEach(function (p, i) { i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y); }); ctx.stroke();
  }

  // Cabeza: gira suave hacia donde va
  const c = puntosCuerpo[0], cuello = punto(casillas, Math.min(uCola, uCabeza + 0.3), uCabeza, uCola);
  const quiere = igual(c, cuello) ? anguloCabeza : Math.atan2(c.y - cuello.y, c.x - cuello.x);
  const giro = ((quiere - anguloCabeza + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
  anguloCabeza += giro * Math.min(1, 0.38 * dt);
  const comida = [manzana, especial].some(function (m) { if (!m) return false; const q = centro(m); return Math.hypot(q.x - c.x, q.y - c.y) < TAM * 2.1; });
  Vida.luz(ctx, c.x, c.y, 34, "80,255,170", 0.32);
  const lengua = Math.sin(reloj / 16);
  if (lengua > 0.3 && !comida && estado !== "fin") {
    ctx.save(); ctx.translate(c.x, c.y); ctx.rotate(anguloCabeza + Math.sin(reloj / 3) * 0.08);
    const l = 14 + lengua * 9; ctx.strokeStyle = "#ff4f86"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(10, 0); ctx.lineTo(l, 0); ctx.lineTo(l + 5, -3.4); ctx.moveTo(l, 0); ctx.lineTo(l + 5, 3.4); ctx.stroke(); ctx.restore();
  }
  ctx.save(); ctx.translate(c.x, c.y); ctx.rotate(anguloCabeza); ctx.scale(0.92, 0.92); ctx.drawImage(D.cabezas[comida ? 1 : 0].c, -17, -17, 40, 34); ctx.restore();
  if (estado === "fin" && caida > 0) { // estrellitas de mareo
    for (let i = 0; i < 3; i++) { const a = reloj / 14 + i * 2.1; Vida.luz(ctx, c.x + Math.cos(a) * 18, c.y - 10 + Math.sin(a) * 6, 8, "255,220,90", 1); }
  }
}

/* ---------- Bucle ---------- */

prepararPartida();
Lienzo.bucle(function (dt) {
  if (estado !== "pausa") { reloj += dt; particulas.actualizar(dt); textos.actualizar(dt); }
  if (estado === "jugando") { avanzar(dt * 16.667); Vida.medir(dt); }
  dibujar(dt);
});

/* ---------- Controles ---------- */

function cambiarDireccion(nombre) {
  const nueva = DIRECCIONES[nombre];
  if (!nueva) return;
  if (estado !== "jugando") { empezar(); if (estado !== "jugando") return; }

  // Compara con el último giro pendiente (o la dirección actual)
  const ultima = colaDirecciones.length ? colaDirecciones[colaDirecciones.length - 1] : direccion;
  const esLaContraria = nueva.x === -ultima.x && nueva.y === -ultima.y;
  if (perdonando && colaDirecciones.length) colaDirecciones = []; // el giro pendiente chocaba: manda el nuevo
  if (nueva !== ultima && !esLaContraria && colaDirecciones.length < 3) {
    colaDirecciones.push(nueva);
    comprobarPeligro();
  }
}

// Teclado
const TECLAS = {
  ArrowUp: "arriba", w: "arriba", W: "arriba",
  ArrowDown: "abajo", s: "abajo", S: "abajo",
  ArrowLeft: "izquierda", a: "izquierda", A: "izquierda",
  ArrowRight: "derecha", d: "derecha", D: "derecha",
};

document.addEventListener("keydown", function (e) {
  if (e.target.closest && e.target.closest("input, select, textarea, a, button:not(.vida-otra):not(.flecha)")) return;
  if (TECLAS[e.key]) {
    e.preventDefault(); // que las flechas no muevan la página
    if (!e.repeat) cambiarDireccion(TECLAS[e.key]);
  } else if (e.key === " " || e.key === "Enter" || e.key === "p" || e.key === "P" || e.key === "Escape") {
    e.preventDefault();
    if (!e.repeat) alternarPausa();
  }
});

// Deslizar el dedo: gira en cuanto el dedo se mueve un poco, sin esperar a levantarlo
let toque = null;
const zona = document.querySelector(".zona-lienzo");
zona.addEventListener("pointerdown", function (e) {
  toque = { x: e.clientX, y: e.clientY, id: e.pointerId };
  if (estado !== "jugando") { e.preventDefault(); empezar(); }
});
window.addEventListener("pointermove", function (e) {
  if (!toque || e.pointerId !== toque.id) return;
  const dx = e.clientX - toque.x, dy = e.clientY - toque.y;
  if (Math.max(Math.abs(dx), Math.abs(dy)) < 16) return;
  if (estado === "jugando") cambiarDireccion(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "derecha" : "izquierda") : dy > 0 ? "abajo" : "arriba");
  toque.x = e.clientX;
  toque.y = e.clientY;
});
["pointerup", "pointercancel"].forEach(function (t) { window.addEventListener(t, function () { toque = null; }); });

// Cruceta: responde al tocar, no al soltar
document.querySelectorAll(".flecha[data-dir]").forEach(function (boton) {
  boton.addEventListener("pointerdown", function (e) { e.preventDefault(); cambiarDireccion(boton.dataset.dir); });
  boton.addEventListener("click", function (e) { if (e.detail === 0) cambiarDireccion(boton.dataset.dir); }); // teclado y lectores de pantalla
});
botonPausa.addEventListener("click", function () { botonPausa.blur(); alternarPausa(); });

// Si cambias de pestaña, se pausa solo
document.addEventListener("visibilitychange", function () {
  if (document.hidden && estado === "jugando") alternarPausa();
});
