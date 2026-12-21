/* =========================================================
   ¡ÚLTIMA! · Juego de cartas de colores
   - Juega una carta del mismo color o el mismo número.
   - Salto, Giro, +2, Comodín y Comodín +4.
   - Si te queda una carta y no pulsas "¡Última!", robas 2.
   - Gana quien se quede sin cartas primero.
   ========================================================= */

const COLORES = ["cian", "rosa", "verde", "amarillo"];
const NOMBRE_COLOR = { cian: "cian", rosa: "rosa", verde: "verde", amarillo: "amarillo" };
const LUZ_COLOR = { cian: "#33f0ff", rosa: "#ff3d8b", verde: "#2dfc9b", amarillo: "#ffd23f" };
const RIVALES = [
  { nombre: "Robi", avatar: "🤖" },
  { nombre: "Chispa", avatar: "👾" },
  { nombre: "Nova", avatar: "🦊" },
];
const CARTAS_INICIO = 7;
const PAUSA_RIVAL = 1600;     // lo que "piensa" la máquina (ms)
const TIEMPO_ULTIMA = 2200;   // tiempo para pulsar ¡Última! (ms)
const OLVIDO = { facil: 0.35, normal: 0.12, dificil: 0 }; // la máquina también se despista
const CLAVE_VICTORIAS = "ultima-victorias";
const CLAVE_RACHA = "ultima-racha";
const CLAVE_RECORD = "ultima-record-racha";

// Elementos de la página
const mensajeEl = document.getElementById("mensaje");
const victoriasEl = document.getElementById("victorias");
const rachaEl = document.getElementById("racha");
const recordEl = document.getElementById("record");
const rivalesSel = document.getElementById("rivales");
const nivelSel = document.getElementById("nivel");
const botonNueva = document.getElementById("nueva");
const rivalesZona = document.getElementById("rivales-zona");
const sentidoEl = document.getElementById("sentido");
const mazoEl = document.getElementById("mazo");
const mazoNumEl = document.getElementById("mazo-num");
const descarteEl = document.getElementById("descarte");
const colorActualEl = document.getElementById("color-actual");
const manoEl = document.getElementById("mano");
const botonPasar = document.getElementById("pasar");
const botonUltima = document.getElementById("boton-ultima");
const elegirColorEl = document.getElementById("elegir-color");
const cartelEl = document.getElementById("cartel");
const cartelTextoEl = document.getElementById("cartel-texto");
const cartelAyudaEl = document.getElementById("cartel-ayuda");

// Estado de la partida
let mazo, descarte, manos, jugadores, turno, sentido, colorActual;
let estado = "jugando";       // jugando · animando · eligiendo · fin
let haRobado = false;         // ya robaste en este turno
let ultimaRobada = null;      // la carta que acabas de robar (la única que puedes jugar)
let dijoUltima = [];
let ventanaUltima = false;    // estás a tiempo de pulsar ¡Última!
let cartaPendiente = null;      // comodín esperando a que elijas color
let partida = 0;              // cambia en cada partida nueva (para cancelar esperas)
let temporizadores = [];
let rivalesEls = [];
let victorias = Number(localStorage.getItem(CLAVE_VICTORIAS)) || 0;
let racha = Number(localStorage.getItem(CLAVE_RACHA)) || 0;
let record = Number(localStorage.getItem(CLAVE_RECORD)) || 0;

/* ---------- Baraja ---------- */

function crearBaraja() {
  const baraja = [];
  let id = 0;
  COLORES.forEach(function (color) {
    baraja.push({ id: id++, color: color, valor: "0" });
    for (let n = 1; n <= 9; n++) {
      baraja.push({ id: id++, color: color, valor: String(n) });
      baraja.push({ id: id++, color: color, valor: String(n) });
    }
    ["salto", "giro", "mas2"].forEach(function (v) {
      baraja.push({ id: id++, color: color, valor: v });
      baraja.push({ id: id++, color: color, valor: v });
    });
  });
  for (let k = 0; k < 4; k++) {
    baraja.push({ id: id++, color: null, valor: "comodin" });
    baraja.push({ id: id++, color: null, valor: "mas4" });
  }
  return mezclar(baraja);
}

function mezclar(lista) {
  for (let i = lista.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const t = lista[i];
    lista[i] = lista[j];
    lista[j] = t;
  }
  return lista;
}

const SIMBOLOS = { salto: "⊘", giro: "⇄", mas2: "+2", comodin: "", mas4: "+4" };

function esNumero(c) {
  return /^\d$/.test(c.valor);
}

function nombreCarta(c) {
  if (esNumero(c)) return "un " + c.valor + " " + NOMBRE_COLOR[c.color];
  if (c.valor === "salto") return "un Salto " + NOMBRE_COLOR[c.color];
  if (c.valor === "giro") return "un Giro " + NOMBRE_COLOR[c.color];
  if (c.valor === "mas2") return "un +2 " + NOMBRE_COLOR[c.color];
  if (c.valor === "comodin") return "un Comodín";
  return "un Comodín +4";
}

// Orden de tu mano: por color y luego por valor
const ORDEN_VALOR = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9", "salto", "giro", "mas2", "comodin", "mas4"];
function ordenar(a, b) {
  const ca = a.color ? COLORES.indexOf(a.color) : 9;
  const cb = b.color ? COLORES.indexOf(b.color) : 9;
  return ca - cb || ORDEN_VALOR.indexOf(a.valor) - ORDEN_VALOR.indexOf(b.valor);
}

function crearCartaEl(c, tapada) {
  const el = document.createElement("span");
  el.className = "carta-ult";
  if (tapada) {
    el.classList.add("dorso");
    return el;
  }
  const simbolo = esNumero(c) ? c.valor : SIMBOLOS[c.valor];
  const subraya = c.valor === "6" || c.valor === "9" ? ' style="text-decoration:underline"' : "";
  if (!c.color) {
    el.classList.add("comodin");
    const esquina = c.valor === "mas4" ? "+4" : "✦";
    el.innerHTML = '<span class="rombo"></span><span class="centro-carta">' + simbolo + "</span>" +
      '<span class="esquina arriba">' + esquina + '</span><span class="esquina abajo">' + esquina + "</span>";
  } else {
    el.classList.add(c.color);
    el.innerHTML = '<span class="centro-carta' + (simbolo.length > 1 ? " texto" : "") + '"' + subraya + ">" + simbolo + "</span>" +
      '<span class="esquina arriba">' + simbolo + '</span><span class="esquina abajo">' + simbolo + "</span>";
  }
  el.setAttribute("aria-label", nombreCarta(c));
  return el;
}

/* ---------- Ayudas ---------- */

function cima() {
  return descarte[descarte.length - 1];
}

function puedeJugar(c) {
  return !c.color || c.color === colorActual || c.valor === cima().valor;
}

function siguiente(desde, pasos) {
  return (((desde + sentido * (pasos || 1)) % jugadores) + jugadores) % jugadores;
}

function nombreDe(j) {
  return RIVALES[j - 1].avatar + " " + RIVALES[j - 1].nombre;
}

// "Robas 2" (tú) o "Robi roba 2" (la máquina)
function frase(j, paraTi, paraRival) {
  return j === 0 ? paraTi : nombreDe(j) + " " + paraRival;
}

function esperar(ms, accion) {
  const esta = partida;
  const t = setTimeout(function () {
    if (esta === partida) accion();
  }, ms);
  temporizadores.push(t);
}

function decir(texto) {
  mensajeEl.textContent = texto;
}

/* ---------- Animaciones ---------- */

function rectDe(el) {
  return el.getBoundingClientRect();
}

function rectCarta(cx, cy, ancho) {
  const w = ancho;
  const h = ancho * 1.48;
  return { left: cx - w / 2, top: cy - h / 2, width: w, height: h };
}

function anchoCarta() {
  const prueba = manoEl.querySelector(".carta-ult");
  if (prueba) return prueba.offsetWidth;
  return Math.max(52, Math.min(74, innerWidth * 0.145));
}

// Una carta vuela desde "de" hasta "a" (rectángulos de pantalla)
function volar(cartaEl, de, a, ms, alAcabar) {
  cartaEl.classList.add("volando");
  cartaEl.style.left = a.left + "px";
  cartaEl.style.top = a.top + "px";
  cartaEl.style.width = a.width + "px";
  cartaEl.style.height = a.height + "px";
  document.body.appendChild(cartaEl);
  const dx = de.left + de.width / 2 - (a.left + a.width / 2);
  const dy = de.top + de.height / 2 - (a.top + a.height / 2);
  const escala = de.width / a.width;
  const giro = (Math.random() - 0.5) * 30;
  const duracion = Efectos.movimientoReducido ? 1 : ms;
  const anim = cartaEl.animate(
    [
      { transform: "translate(" + dx + "px," + dy + "px) scale(" + escala + ") rotate(" + giro + "deg)" },
      { transform: "translate(0,0) scale(1) rotate(0deg)" },
    ],
    { duration: duracion, easing: "cubic-bezier(.2,.8,.3,1)" }
  );
  const esta = partida;
  anim.onfinish = function () {
    cartaEl.remove();
    if (alAcabar && esta === partida) alAcabar();
  };
}

function bocadillo(j, texto, suave) {
  const sitio = j === 0 ? botonUltima.parentElement : rivalesEls[j];
  if (!sitio) return;
  const b = document.createElement("span");
  b.className = "bocadillo" + (suave ? " suave" : "");
  b.textContent = texto;
  if (j === 0) {
    b.style.top = "-30px";
  }
  sitio.appendChild(b);
  setTimeout(function () { b.remove(); }, 1650);
}

/* ---------- Partida ---------- */

function nuevaPartida() {
  partida++;
  temporizadores.forEach(clearTimeout);
  temporizadores = [];
  document.querySelectorAll(".volando, .bocadillo").forEach(function (el) { el.remove(); });

  jugadores = 1 + Number(rivalesSel.value);
  mazo = crearBaraja();
  manos = [];
  for (let j = 0; j < jugadores; j++) manos.push(mazo.splice(0, CARTAS_INICIO));
  // La primera carta de la mesa siempre es un número
  const k = mazo.findIndex(esNumero);
  descarte = [mazo.splice(k, 1)[0]];
  descarte[0].giro = 0;
  colorActual = descarte[0].color;
  sentido = 1;
  turno = 0;
  dijoUltima = new Array(jugadores).fill(false);
  ventanaUltima = false;
  haRobado = false;
  ultimaRobada = null;
  estado = "jugando";
  cartelEl.classList.add("oculto");
  elegirColorEl.classList.add("oculto");
  crearRivales();
  pintar(true);
  empezarTurno();
}

function crearRivales() {
  rivalesZona.innerHTML = "";
  rivalesEls = [null];
  for (let j = 1; j < jugadores; j++) {
    const el = document.createElement("div");
    el.className = "rival";
    el.innerHTML = '<span class="avatar">' + RIVALES[j - 1].avatar + '</span><span class="nombre">' + RIVALES[j - 1].nombre +
      '</span><span class="cuantas"><b>0</b><span class="mini-dorsos"></span></span>';
    rivalesZona.appendChild(el);
    rivalesEls.push(el);
  }
}

function empezarTurno() {
  if (estado === "fin") return;
  estado = "jugando";
  haRobado = false;
  ultimaRobada = null;
  pintar();
  if (turno === 0) {
    if (manos[0].some(puedeJugar)) {
      if (!mensajeEl.dataset.fijo) decir("Te toca: juega una carta que brille");
    } else {
      decir("No puedes jugar ninguna: toca el mazo para robar");
    }
    delete mensajeEl.dataset.fijo;
  } else {
    delete mensajeEl.dataset.fijo;
    esperar(PAUSA_RIVAL, jugarRival);
  }
}

// Mensaje que se queda al empezar tu turno (p. ej. "Robi juega un +2…")
function decirFijo(texto) {
  decir(texto);
  mensajeEl.dataset.fijo = "1";
}

function tocarCartaTuya(i) {
  if (estado !== "jugando" || turno !== 0) return;
  const c = manos[0][i];
  if (!c) return;
  if (!puedeJugar(c) || (haRobado && c !== ultimaRobada)) {
    Efectos.sonido("fallo");
    return;
  }
  if (!c.color) {
    estado = "eligiendo";
    cartaPendiente = c;
    elegirColorEl.classList.remove("oculto");
    return;
  }
  jugar(0, i, null);
}

function elegirColor(color) {
  if (estado !== "eligiendo") return;
  elegirColorEl.classList.add("oculto");
  estado = "jugando";
  Efectos.sonido("clic");
  jugar(0, manos[0].indexOf(cartaPendiente), color); // la mano puede haberse reordenado
}

function jugar(j, i, colorElegido) {
  const c = manos[j][i];
  // De dónde sale la carta
  let de;
  if (j === 0) {
    const el = manoEl.children[i];
    de = el ? rectDe(el) : rectDe(manoEl);
  } else {
    const r = rectDe(rivalesEls[j]);
    de = rectCarta(r.left + r.width / 2, r.top + r.height / 2, 26);
  }
  manos[j].splice(i, 1);
  estado = "animando";
  botonPasar.classList.add("oculto");
  pintar();
  c.giro = Math.round((Math.random() - 0.5) * 16);
  volar(crearCartaEl(c), de, rectDe(descarteEl), 340, function () {
    descarte.push(c);
    colorActual = c.color || colorElegido;
    Efectos.sonido("carta");
    const r = rectDe(descarteEl);
    Efectos.chispas(r.left + r.width / 2, r.top + r.height / 2, LUZ_COLOR[colorActual]);
    if (c.valor === "mas4" || c.valor === "mas2") Efectos.vibrar(30);
    despuesDeJugar(j, c, colorElegido);
  });
}

function despuesDeJugar(j, c, colorElegido) {
  if (manos[j].length === 0) {
    pintar();
    terminar(j);
    return;
  }
  if (manos[j].length > 1) dijoUltima[j] = false;
  if (manos[j].length === 1 && !dijoUltima[j]) {
    if (j === 0) abrirVentanaUltima();
    else rivalConUna(j);
  }

  // Lo que hace la carta
  let texto = frase(j, "Juegas ", "juega ") + nombreCarta(c);
  if (!c.color) texto += " y " + (j === 0 ? "eliges " : "elige ") + NOMBRE_COLOR[colorElegido];
  const sig = siguiente(j);
  if (c.valor === "salto") {
    texto += " · " + frase(sig, "Pierdes el turno", "pierde el turno");
    turno = siguiente(j, 2);
  } else if (c.valor === "giro") {
    sentido *= -1;
    if (jugadores === 2) {
      texto += " · " + frase(j, "Vuelves a jugar", "vuelve a jugar");
      turno = j;
    } else {
      texto += " · Cambia el sentido";
      turno = siguiente(j);
    }
  } else if (c.valor === "mas2" || c.valor === "mas4") {
    const n = c.valor === "mas2" ? 2 : 4;
    robar(sig, n);
    texto += " · " + frase(sig, "Robas " + n + " y pierdes el turno", "roba " + n + " y no juega");
    if (sig === 0) Efectos.sacudir();
    turno = siguiente(j, 2);
  } else {
    turno = siguiente(j);
  }
  decirFijo(texto);
  empezarTurno();
}

// Roba cartas del mazo (si se acaba, se baraja la mesa)
function robar(j, n) {
  const robadas = [];
  for (let k = 0; k < n; k++) {
    if (!mazo.length) rebarajar();
    if (!mazo.length) break;
    const c = mazo.pop();
    manos[j].push(c);
    robadas.push(c);
  }
  if (manos[j].length > 1) dijoUltima[j] = false;
  // Animación: dorsos volando del mazo a quien roba
  const de = rectDe(mazoEl);
  let a;
  if (j === 0) {
    const r = rectDe(manoEl);
    a = rectCarta(r.left + r.width / 2, r.top + r.height / 2, anchoCarta());
  } else {
    const r = rectDe(rivalesEls[j]);
    a = rectCarta(r.left + r.width / 2, r.top + r.height / 2, 26);
  }
  robadas.forEach(function (c, k) {
    esperar(k * 220, function () {
      volar(crearCartaEl(c, j !== 0), de, a, 300, k === robadas.length - 1 ? function () { pintar(); } : null);
      if (k) Efectos.sonido("carta");
    });
  });
  pintar();
  return robadas;
}

function rebarajar() {
  const arriba = descarte.pop();
  mazo = mezclar(descarte);
  descarte = [arriba];
}

function tocarMazo() {
  if (estado !== "jugando" || turno !== 0 || haRobado) return;
  Efectos.sonido("carta");
  const c = robar(0, 1)[0];
  haRobado = true;
  if (!c) {
    decir("No quedan cartas para robar. Pasas");
    estado = "animando";
    esperar(1200, function () { turno = siguiente(0); empezarTurno(); });
    return;
  }
  ultimaRobada = c;
  if (puedeJugar(c)) {
    decir("Has robado " + nombreCarta(c) + ": juégala o pasa");
    botonPasar.classList.remove("oculto");
    pintar();
  } else {
    decir("Has robado " + nombreCarta(c) + ". Pasas");
    estado = "animando";
    pintar();
    esperar(1300, function () { turno = siguiente(0); empezarTurno(); });
  }
}

function pasar() {
  if (estado !== "jugando" || turno !== 0 || !haRobado) return;
  botonPasar.classList.add("oculto");
  bocadillo(0, "Paso", true);
  turno = siguiente(0);
  empezarTurno();
}

/* ---------- ¡Última! ---------- */

function abrirVentanaUltima() {
  ventanaUltima = true;
  pintarBotonUltima();
  esperar(TIEMPO_ULTIMA, function () {
    ventanaUltima = false;
    if (estado !== "fin" && manos[0].length === 1 && !dijoUltima[0]) penalizar(0);
    pintarBotonUltima();
  });
}

function decirUltima() {
  if (botonUltima.disabled) return;
  dijoUltima[0] = true;
  ventanaUltima = false;
  Efectos.sonido("estrella");
  Efectos.vibrar(40);
  bocadillo(0, "¡ÚLTIMA!");
  pintarBotonUltima();
}

function rivalConUna(j) {
  if (Math.random() >= OLVIDO[nivelSel.value]) {
    dijoUltima[j] = true;
    esperar(250, function () {
      bocadillo(j, "¡Última!");
      Efectos.sonido("estrella");
    });
  } else {
    // Se le olvida… y le pillan
    esperar(1500, function () {
      if (estado === "fin" || manos[j].length !== 1 || dijoUltima[j]) return;
      bocadillo(j, "¡Ups! +2", true);
      penalizar(j);
    });
  }
}

function penalizar(j) {
  robar(j, 2);
  Efectos.sonido("fallo");
  if (j === 0) {
    Efectos.sacudir();
    decir("¡No dijiste ¡Última! a tiempo! Robas 2");
  } else {
    decir(nombreDe(j) + " olvidó decir ¡Última! y roba 2 😏");
  }
}

/* ---------- La máquina ---------- */

function jugarRival() {
  if (estado !== "jugando" || turno === 0) return;
  const j = turno;
  const opciones = [];
  manos[j].forEach(function (c, i) { if (puedeJugar(c)) opciones.push({ c: c, i: i }); });

  if (!opciones.length) {
    const c = robar(j, 1)[0];
    Efectos.sonido("carta");
    estado = "animando";
    if (c && puedeJugar(c) && (nivelSel.value !== "facil" || Math.random() < 0.7)) {
      esperar(1000, function () {
        estado = "jugando";
        jugar(j, manos[j].indexOf(c), c.color ? null : colorFavorito(j));
      });
    } else {
      bocadillo(j, "Roba y pasa", true);
      decir(nombreDe(j) + " roba y pasa");
      esperar(1000, function () {
        turno = siguiente(j);
        empezarTurno();
      });
    }
    return;
  }

  const o = elegirJugada(j, opciones);
  jugar(j, o.i, o.c.color ? null : colorFavorito(j));
}

function elegirJugada(j, opciones) {
  const nivel = nivelSel.value;
  if (nivel === "facil") return opciones[Math.floor(Math.random() * opciones.length)];

  const sig = siguiente(j);
  const cartasSig = manos[sig].length;
  const cuenta = contarColores(manos[j]);
  let mejor = opciones[0];
  let mejorPuntos = -Infinity;
  opciones.forEach(function (o) {
    const v = o.c.valor;
    let p;
    if (esNumero(o.c)) {
      p = 10 + cuenta[o.c.color] * 2 + Number(v) * 0.15;
    } else if (o.c.color) {
      p = 12 + cuenta[o.c.color] * 2;
      if (cartasSig <= 3) p += v === "mas2" ? 16 : 10;
    } else {
      p = v === "comodin" ? 3 : 1; // los comodines, mejor guardarlos
      if (v === "mas4" && cartasSig <= 2) p += 25;
    }
    if (manos[j].length <= 2 && !o.c.color) p += 15;
    if (nivel === "dificil" && sig === 0 && cartasSig <= 2 && !esNumero(o.c)) p += 12;
    p += Math.random() * (nivel === "normal" ? 8 : 2);
    if (p > mejorPuntos) {
      mejorPuntos = p;
      mejor = o;
    }
  });
  return mejor;
}

function contarColores(mano) {
  const cuenta = { cian: 0, rosa: 0, verde: 0, amarillo: 0 };
  mano.forEach(function (c) { if (c.color) cuenta[c.color]++; });
  return cuenta;
}

function colorFavorito(j) {
  if (nivelSel.value === "facil") return COLORES[Math.floor(Math.random() * 4)];
  const cuenta = contarColores(manos[j]);
  let mejor = COLORES[Math.floor(Math.random() * 4)];
  COLORES.forEach(function (c) { if (cuenta[c] > cuenta[mejor]) mejor = c; });
  return mejor;
}

/* ---------- Final ---------- */

function terminar(j) {
  estado = "fin";
  temporizadores.forEach(clearTimeout);
  temporizadores = [];
  Efectos.alarma(false);
  if (j === 0) {
    victorias++;
    racha++;
    const nuevo = racha > record;
    if (nuevo) record = racha;
    Efectos.sonido(nuevo && racha > 1 ? "record" : "ganar");
    Efectos.confeti(nuevo && racha > 1 ? 200 : 140);
    cartelTextoEl.textContent = "¡Has ganado! 🏆" + (racha > 1 ? "\nRacha de " + racha : "");
    decir("¡Te has quedado sin cartas! 🎉");
  } else {
    racha = 0;
    Efectos.sonido("perder");
    const quedan = manos[0].length;
    cartelTextoEl.textContent = nombreDe(j) + " gana\nTe quedaban " + quedan + (quedan === 1 ? " carta" : " cartas");
    decir(nombreDe(j) + " se ha quedado sin cartas");
  }
  localStorage.setItem(CLAVE_VICTORIAS, victorias);
  localStorage.setItem(CLAVE_RACHA, racha);
  localStorage.setItem(CLAVE_RECORD, record);
  pintarMarcador();
  cartelAyudaEl.textContent = "Toca para jugar otra vez";
  esperar(900, function () { cartelEl.classList.remove("oculto"); });
}

/* ---------- Pintar ---------- */

function pintarMarcador() {
  victoriasEl.textContent = victorias;
  rachaEl.textContent = racha;
  recordEl.textContent = record;
}

function pintarBotonUltima() {
  const antes = estado === "jugando" && turno === 0 && manos[0].length === 2 &&
    manos[0].some(function (c) { return puedeJugar(c) && (!haRobado || c === ultimaRobada); });
  const activo = !dijoUltima[0] && (antes || ventanaUltima);
  botonUltima.disabled = !activo;
  botonUltima.classList.toggle("urgente", activo);
  botonUltima.classList.toggle("dicha", dijoUltima[0] && manos[0].length <= 2 && estado !== "fin");
}

function pintar(repartir) {
  // Rivales
  for (let j = 1; j < jugadores; j++) {
    const el = rivalesEls[j];
    const n = manos[j].length;
    el.classList.toggle("turno", turno === j && estado !== "fin");
    el.classList.toggle("una", n === 1);
    el.querySelector(".cuantas b").textContent = n;
    const dorsos = el.querySelector(".mini-dorsos");
    const paso = Math.min(7, 60 / Math.max(1, n - 1));
    let html = "";
    for (let k = 0; k < Math.min(n, 20); k++) html += '<i style="left:' + (k * paso).toFixed(1) + 'px"></i>';
    dorsos.innerHTML = html;
  }

  // Mesa
  const arriba = crearCartaEl(cima());
  arriba.style.setProperty("--giro", (cima().giro || 0) + "deg");
  descarteEl.innerHTML = "";
  descarteEl.appendChild(arriba);
  mazoNumEl.textContent = mazo.length;
  colorActualEl.textContent = "Color: " + NOMBRE_COLOR[colorActual];
  sentidoEl.classList.toggle("inverso", sentido < 0);
  const menos = Math.min.apply(null, manos.map(function (m) { return m.length; }));
  Efectos.ambiente(LUZ_COLOR[colorActual], menos <= 1 ? 0.7 : menos <= 2 ? 0.45 : 0.15);

  const tuTurno = estado === "jugando" && turno === 0;
  const hayJugada = manos[0].some(puedeJugar);
  mazoEl.classList.toggle("puedes", tuTurno && !haRobado && !hayJugada);
  botonPasar.classList.toggle("oculto", !(tuTurno && haRobado));

  // Tu mano, ordenada y abierta en abanico
  manos[0].sort(ordenar);
  manoEl.innerHTML = "";
  manoEl.classList.toggle("tu-turno", tuTurno);
  const ancho = manoEl.clientWidth;
  const n = manos[0].length;
  const w = Math.max(52, Math.min(74, innerWidth * 0.145));
  const paso = n > 1 ? Math.min(w + 6, (ancho - w) / (n - 1)) : 0;
  const inicio = (ancho - (w + paso * (n - 1))) / 2;
  manos[0].forEach(function (c, i) {
    const el = crearCartaEl(c);
    el.style.left = (inicio + i * paso).toFixed(1) + "px";
    el.style.zIndex = i + 1;
    if (tuTurno && puedeJugar(c) && (!haRobado || c === ultimaRobada)) el.classList.add("jugable");
    if (repartir) el.style.animationDelay = i * 70 + "ms";
    el.addEventListener("click", function () { tocarCartaTuya(i); });
    manoEl.appendChild(el);
  });
  if (repartir) {
    manoEl.classList.add("nueva-mano");
    setTimeout(function () { manoEl.classList.remove("nueva-mano"); }, 900);
  }

  pintarBotonUltima();
}

/* ---------- Controles ---------- */

mazoEl.addEventListener("click", tocarMazo);
botonPasar.addEventListener("click", pasar);
botonUltima.addEventListener("click", decirUltima);
botonNueva.addEventListener("click", function () { Efectos.sonido("clic"); nuevaPartida(); });
rivalesSel.addEventListener("change", nuevaPartida);
nivelSel.addEventListener("change", nuevaPartida);
cartelEl.addEventListener("click", nuevaPartida);
elegirColorEl.querySelectorAll("button").forEach(function (b) {
  b.addEventListener("click", function () { elegirColor(b.dataset.color); });
});
window.addEventListener("resize", function () { if (manos) pintar(); });

pintarMarcador();
nuevaPartida();
