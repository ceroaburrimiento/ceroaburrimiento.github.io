/* =========================================================
   SOLITARIO (el clásico de 7 columnas)
   - Mazo (arriba izquierda): toca para robar 1 o 3 cartas.
   - Fundaciones (arriba derecha): de As a Rey, del mismo palo.
   - Columnas: alterna rojo y negro, de mayor a menor.
     Solo un Rey puede ir a una columna vacía.
   - Toca una carta y va sola al mejor sitio, o arrástrala.
   - Deshacer sin límite. Autocompletar cuando ya está todo a la vista.
   - Todas las partidas tienen solución (se comprueba al repartir).
   - Pista: busca un camino hasta el final y enseña el primer paso.
   - Estrellas: ganar, con pocos movimientos y a buen ritmo.
   - Récord por modo: mejor tiempo y menos movimientos.
   ========================================================= */

const PALOS = ["corazones", "diamantes", "picas", "treboles"]; // 0 y 1 rojos, 2 y 3 negros
const METAS = { 1: { movs: 150, seg: 360 }, 3: { movs: 190, seg: 480 } }; // para la 2.ª y la 3.ª estrella
const CLAVE_VICTORIAS = "solitario-victorias";

// Elementos de la página
const mesaEl = document.getElementById("mesa");
const movimientosEl = document.getElementById("movimientos");
const tiempoEl = document.getElementById("tiempo");
const recordEl = document.getElementById("record");
const mensajeEl = document.getElementById("mensaje");
const robarEl = document.getElementById("robar");
const botonDeshacer = document.getElementById("deshacer");
const botonAuto = document.getElementById("autocompletar");
const botonPista = document.getElementById("pista");
const resultadoEl = document.getElementById("resultado");
const estrellasEl = document.getElementById("estrellas");
const metaEl = document.getElementById("meta");

// Las 52 cartas: id 0..51 → palo y valor
const CARTAS = [];
for (let p = 0; p < 4; p++) for (let v = 1; v <= 13; v++) CARTAS.push({ palo: p, valor: v });
function esRoja(id) { return CARTAS[id].palo < 2; }

// Estado del juego
let mazo, descarte, fundaciones, columnas, arriba, movimientos;
let historial = [];
let segundos = 0, empezado = false, terminado = false, autoEnMarcha = false;

const reloj = Vida.reloj(document.getElementById("pausa"), document.getElementById("pausado"), function () {
  segundos++;
  tiempoEl.textContent = formatoTiempo(segundos);
});

// Medidas (se calculan según el tamaño de la pantalla)
let M = {};

/* ---------- Crear las cartas y los huecos (una vez) ---------- */

const cartasEl = [];
CARTAS.forEach(function (c, id) {
  const el = document.createElement("div");
  el.className = "carta";
  el.dataset.id = id;
  el.appendChild(document.createElement("div")).className = "cara";
  cartasEl.push(el);
});

// Enseña la cara o el reverso; si cambia, la carta se da la vuelta
function vestir(id, conGiro) {
  const el = cartasEl[id], cara = el.firstChild, c = CARTAS[id];
  const quiero = arriba[id] ? "cara" + M.nitidez : "dorso";
  if (el.dataset.lado === quiero) return;
  const antes = el.dataset.lado;
  el.dataset.lado = quiero;
  const poner = function () { cara.style.backgroundImage = el.dataset.lado === "dorso" ? Baraja.dorso() : Baraja.cara(c.valor === 1 ? 14 : c.valor, PALOS[c.palo], M.nitidez); };
  const giraDeVerdad = antes && (antes === "dorso") !== (quiero === "dorso");
  if (!conGiro || !giraDeVerdad || Vida.reducido) { poner(); return; }
  cara.animate([{ transform: "scaleX(1)" }, { transform: "scaleX(0)" }], { duration: 90, easing: "ease-in" }).onfinish = function () {
    poner();
    cara.animate([{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }], { duration: 120, easing: "ease-out" });
  };
}
Baraja.alCambiar(function () { cartasEl.forEach(function (el) { el.dataset.lado = ""; }); pintar(); });

const huecos = {};
function crearHueco(nombre, texto, clase) {
  const el = document.createElement("div");
  el.className = "hueco-pila" + (clase ? " " + clase : "");
  el.textContent = texto || "";
  mesaEl.appendChild(el);
  huecos[nombre] = el;
}
crearHueco("mazo", "↻", "mazo");
crearHueco("descarte", "");
for (let f = 0; f < 4; f++) crearHueco("f" + f, "A", "meta");
for (let c = 0; c < 7; c++) crearHueco("c" + c, "K");
cartasEl.forEach(function (el) { mesaEl.appendChild(el); });

/* ---------- Partida ---------- */

let pasoAuto = null;
function nuevaPartida() {
  const baraja = repartoConSolucion();
  arriba = new Array(52).fill(false);
  columnas = [];
  for (let c = 0; c < 7; c++) {
    columnas.push(baraja.splice(0, c + 1));
    arriba[columnas[c][c]] = true;
  }
  mazo = baraja;
  descarte = [];
  fundaciones = [[], [], [], []];
  movimientos = 0;
  historial = [];
  segundos = 0;
  empezado = false;
  terminado = false;
  autoEnMarcha = false;
  clearTimeout(pasoAuto);
  botonAuto.classList.add("oculto");
  botonDeshacer.disabled = true;
  reloj.parar();
  pararCascada();
  quitarPista();
  resultadoEl.hidden = true;
  botonPista.disabled = false;
  tiempoEl.textContent = "0:00";
  movimientosEl.textContent = "0";
  mensajeEl.textContent = "Lleva todas las cartas arriba a la derecha, de As a Rey";
  pintarRecord();
  pintarEstrellas();
  repartirConGracia();
  Efectos.ambiente("var(--verde)", 0.04);
}

// Las cartas salen del mazo una a una hacia su columna
let pasoReparto = [];
function repartirConGracia() {
  pasoReparto.forEach(clearTimeout);
  pasoReparto = [];
  pintar();
  if (Vida.reducido) return;
  let k = 0;
  for (let fila = 0; fila < 7; fila++) for (let c = fila; c < 7; c++) {
    const el = cartasEl[columnas[c][fila]];
    const fin = el.style.transform;
    el.animate([{ transform: "translate(" + xColumna(0) + "px," + M.y0 + "px) rotate(-30deg)" }, { transform: fin }], { duration: 260, delay: k * 16, easing: "cubic-bezier(.2,.8,.3,1)", fill: "backwards" });
    if (k % 4 === 0) pasoReparto.push(setTimeout(function () { Efectos.sonido("carta"); }, k * 16));
    k++;
  }
}

function cuantasRobar() { return Number(robarEl.value); }

function formatoTiempo(s) {
  return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
}

function pintarRecord() {
  const t = localStorage.getItem("solitario-record-tiempo-" + cuantasRobar());
  const m = localStorage.getItem("solitario-record-movs-" + cuantasRobar());
  recordEl.textContent = t ? formatoTiempo(Number(t)) : "—";
  recordEl.parentElement.title = m ? "Mejor tiempo " + formatoTiempo(Number(t)) + " · menos movimientos " + m : "";
}

function claveEstrellas() { return "solitario-estrellas-" + cuantasRobar(); }

function pintarEstrellas(nuevas) {
  let n = Number(localStorage.getItem(claveEstrellas())) || 0;
  if (!n && localStorage.getItem("solitario-record-tiempo-" + cuantasRobar())) n = 1; // ya habías ganado antes
  const m = METAS[cuantasRobar()];
  Vida.estrellas(estrellasEl, n);
  estrellasEl.classList.toggle("nuevas", !!nuevas);
  metaEl.textContent = n === 0 ? "Gana una partida para la primera estrella"
    : n === 3 ? "¡Nivel dominado!"
    : "Tres estrellas: " + m.movs + " movimientos o menos y " + formatoTiempo(m.seg) + " o menos";
}

/* ---------- Deshacer ---------- */

function guardar() {
  historial.push(JSON.stringify({ mazo: mazo, descarte: descarte, fundaciones: fundaciones, columnas: columnas, arriba: arriba, movimientos: movimientos }));
  if (historial.length > 300) historial.shift();
  botonDeshacer.disabled = false;
  empezado = true;
  reloj.empezar();
  quitarPista();
}

function deshacer() {
  if (!historial.length || terminado || autoEnMarcha || reloj.pausado) return;
  quitarPista();
  const e = JSON.parse(historial.pop());
  mazo = e.mazo; descarte = e.descarte; fundaciones = e.fundaciones; columnas = e.columnas; arriba = e.arriba;
  movimientos = e.movimientos;
  movimientosEl.textContent = movimientos;
  botonDeshacer.disabled = !historial.length;
  botonAuto.classList.add("oculto");
  Efectos.sonido("clic");
  pintar();
}

function contarMovimiento() {
  movimientos++;
  movimientosEl.textContent = movimientos;
}

/* ---------- Reglas ---------- */

function cima(pila) { return pila[pila.length - 1]; }

function vaEnFundacion(id, f) {
  const p = fundaciones[f];
  if (!p.length) return CARTAS[id].valor === 1;
  const t = cima(p);
  return CARTAS[t].palo === CARTAS[id].palo && CARTAS[t].valor === CARTAS[id].valor - 1;
}

function vaEnColumna(id, c) {
  const p = columnas[c];
  if (!p.length) return CARTAS[id].valor === 13;
  const t = cima(p);
  return arriba[t] && esRoja(t) !== esRoja(id) && CARTAS[t].valor === CARTAS[id].valor + 1;
}

// ¿Dónde está una carta?
function donde(id) {
  let k = mazo.indexOf(id);
  if (k >= 0) return { pila: "mazo", k: k };
  k = descarte.indexOf(id);
  if (k >= 0) return { pila: "descarte", k: k };
  for (let f = 0; f < 4; f++) {
    k = fundaciones[f].indexOf(id);
    if (k >= 0) return { pila: "fund", i: f, k: k };
  }
  for (let c = 0; c < 7; c++) {
    k = columnas[c].indexOf(id);
    if (k >= 0) return { pila: "col", i: c, k: k };
  }
  return null;
}

// Las cartas que se moverían si coges esta (ella y las de encima)
function grupoDesde(lugar) {
  if (lugar.pila === "col") return columnas[lugar.i].slice(lugar.k);
  if (lugar.pila === "descarte") return lugar.k === descarte.length - 1 ? [cima(descarte)] : null;
  if (lugar.pila === "fund") return lugar.k === fundaciones[lugar.i].length - 1 ? [cima(fundaciones[lugar.i])] : null;
  return null;
}

function sePuedeCoger(id) {
  const l = donde(id);
  if (!l || l.pila === "mazo") return false;
  if (l.pila === "col") return arriba[id];
  return !!grupoDesde(l);
}

function quitarDeOrigen(lugar, cuantas) {
  if (lugar.pila === "col") {
    columnas[lugar.i].splice(columnas[lugar.i].length - cuantas, cuantas);
    const nueva = cima(columnas[lugar.i]);
    if (nueva !== undefined && !arriba[nueva]) arriba[nueva] = true; // se da la vuelta sola
  } else if (lugar.pila === "descarte") {
    descarte.pop();
  } else if (lugar.pila === "fund") {
    fundaciones[lugar.i].pop();
  }
}

// Intenta mover la carta "id" (y las de encima) a un destino
function mover(id, destino) {
  const lugar = donde(id);
  const grupo = grupoDesde(lugar);
  if (!grupo) return false;
  if (destino.pila === "fund") {
    if (grupo.length !== 1 || !vaEnFundacion(id, destino.i)) return false;
    if (lugar.pila === "fund" && lugar.i === destino.i) return false;
    guardar();
    quitarDeOrigen(lugar, 1);
    fundaciones[destino.i].push(id);
    Efectos.sonido("pareja");
  } else {
    if (lugar.pila === "col" && lugar.i === destino.i) return false;
    if (!vaEnColumna(id, destino.i)) return false;
    guardar();
    quitarDeOrigen(lugar, grupo.length);
    columnas[destino.i] = columnas[destino.i].concat(grupo);
    Efectos.sonido("carta");
  }
  contarMovimiento();
  despuesDeMover();
  return true;
}

// Al tocar: busca el mejor sitio (primero arriba, luego columnas)
function moverAlMejorSitio(id) {
  const lugar = donde(id);
  const grupo = grupoDesde(lugar);
  if (!grupo) return false;
  if (grupo.length === 1 && lugar.pila !== "fund") {
    for (let f = 0; f < 4; f++) if (vaEnFundacion(id, f) && mover(id, { pila: "fund", i: f })) return true;
  }
  // Columnas: primero las que tienen cartas; un Rey solo a una vacía si no está ya al fondo
  const orden = [];
  for (let c = 0; c < 7; c++) if (columnas[c].length) orden.push(c);
  if (!(lugar.pila === "col" && lugar.k === 0)) {
    for (let c = 0; c < 7; c++) if (!columnas[c].length) orden.push(c);
  }
  for (const c of orden) if (mover(id, { pila: "col", i: c })) return true;
  return false;
}

function robar() {
  if (terminado || autoEnMarcha || reloj.pausado) return;
  sacarDelMazo();
}

function sacarDelMazo() {
  if (!mazo.length && !descarte.length) return;
  guardar();
  if (!mazo.length) {
    // Se acabó el mazo: el descarte vuelve boca abajo
    mazo = descarte.reverse();
    descarte = [];
    mazo.forEach(function (id) { arriba[id] = false; });
    Efectos.sonido("deslizar");
  } else {
    for (let n = 0; n < cuantasRobar() && mazo.length; n++) {
      const id = mazo.pop();
      arriba[id] = true;
      descarte.push(id);
    }
    Efectos.sonido("carta");
  }
  contarMovimiento();
  despuesDeMover();
}

function despuesDeMover() {
  pintar();
  const enFundacion = fundaciones.reduce(function (s, p) { return s + p.length; }, 0);
  Efectos.ambiente(enFundacion > 40 ? "var(--cian)" : "var(--verde)", 0.04 + (enFundacion / 52) * 0.4);
  if (enFundacion === 52) return ganar();
  // ¿Ya está todo a la vista? Entonces se puede autocompletar
  const todoVisible = (cuantasRobar() === 1 || (!mazo.length && !descarte.length)) && columnas.every(function (p) { return p.every(function (id) { return arriba[id]; }); });
  botonAuto.classList.toggle("oculto", !todoVisible);
  if (todoVisible && !autoEnMarcha) mensajeEl.textContent = "¡Ya lo tienes! Pulsa «Autocompletar»";
}

function autocompletar() {
  if (autoEnMarcha || terminado || reloj.pausado) return;
  autoEnMarcha = true;
  let sinSubir = 0;
  botonDeshacer.disabled = true;
  botonAuto.classList.add("oculto");
  (function paso() {
    if (terminado) return;
    // La carta más baja que pueda subir
    let mejor = null;
    for (let c = 0; c < 8; c++) {
      const id = cima(c < 7 ? columnas[c] : descarte);
      if (id === undefined) continue;
      for (let f = 0; f < 4; f++) {
        if (vaEnFundacion(id, f) && (!mejor || CARTAS[id].valor < CARTAS[mejor.id].valor)) mejor = { id: id, f: f };
      }
    }
    if (!mejor) { // nada sube: se pasa carta del mazo
      if (++sinSubir > 60 || (!mazo.length && !descarte.length)) { autoEnMarcha = false; return; }
      sacarDelMazo();
      pasoAuto = setTimeout(paso, 45);
      return;
    }
    sinSubir = 0;
    mover(mejor.id, { pila: "fund", i: mejor.f });
    pasoAuto = setTimeout(paso, 70);
  })();
}

/* ---------- ¿Se puede ganar? ---------- */

// Juega la partida entera a toda velocidad, sabiendo dónde está cada carta.
// Devuelve la lista de pasos si llega al final, o null si se atasca.
function intentar(e, saco, azar) {
  const maz = e.mazo.slice(), des = e.descarte.slice(), fun = [0, 0, 0, 0];
  const col = e.columnas.map(function (p) { return p.slice(); });
  const tap = col.map(function (p) { return p.filter(function (id) { return !e.arriba[id]; }).length; }); // tapadas de cada columna
  const sitio = [0, 1, 2, 3].map(function () { return -1; }); // en qué pila de arriba está cada palo
  e.fundaciones.forEach(function (p, f) { if (p.length) { const k = CARTAS[p[0]].palo; fun[k] = p.length; sitio[k] = f; } });
  const pasos = [];
  let sinNada = 0; // cartas pasadas del mazo sin poder hacer nada
  const V = function (id) { return CARTAS[id].valor; }, P = function (id) { return CARTAS[id].palo; };
  const cabe = function (id, c) { const p = col[c]; if (!p.length) return V(id) === 13; const t = p[p.length - 1]; return (P(t) < 2) !== (P(id) < 2) && V(t) === V(id) + 1; };
  const sube = function (id) {
    if (V(id) !== fun[P(id)] + 1) return false;
    if (sitio[P(id)] < 0) { sitio[P(id)] = [0, 1, 2, 3].find(function (f) { return sitio.indexOf(f) < 0; }); }
    fun[P(id)]++;
    pasos.push({ id: id, a: { pila: "fund", i: sitio[P(id)] } });
    return true;
  };
  const destapa = function (c) { if (col[c].length && tap[c] >= col[c].length) tap[c] = col[c].length - 1; };
  for (let g = 0; g < 900; g++) {
    let hecho = false;
    for (let c = 0; c < 7; c++) while (col[c].length && sube(col[c][col[c].length - 1])) { col[c].pop(); destapa(c); hecho = true; }
    while (des.length && sube(des[des.length - 1])) { des.pop(); hecho = true; }
    if (fun[0] + fun[1] + fun[2] + fun[3] === 52) return pasos;
    // Mover una fila entera para destapar carta o dejar hueco a un Rey
    const ops = [];
    for (let c = 0; c < 7; c++) {
      if (!col[c].length) continue;
      const id = col[c][tap[c]];
      if (tap[c] === 0 && V(id) === 13) continue;
      for (let d = 0; d < 7; d++) if (d !== c && cabe(id, d)) { ops.push({ c: c, d: d, id: id, p: tap[c] ? 10 + tap[c] : 3 }); if (!col[d].length) break; }
    }
    if (ops.length) {
      ops.sort(function (x, y) { return y.p - x.p; });
      const o = ops[azar() < 0.65 ? 0 : Math.floor(azar() * ops.length)];
      if (o.p > 3 || azar() < 0.5) {
        col[o.d] = col[o.d].concat(col[o.c].splice(tap[o.c]));
        destapa(o.c);
        pasos.push({ id: o.id, a: { pila: "col", i: o.d } });
        sinNada = 0;
        continue;
      }
    }
    if (des.length) {
      const id = des[des.length - 1];
      const d = [0, 1, 2, 3, 4, 5, 6].filter(function (k) { return cabe(id, k); });
      if (d.length && azar() < 0.8) {
        const k = d[Math.floor(azar() * d.length)];
        col[k].push(des.pop());
        pasos.push({ id: id, a: { pila: "col", i: k } });
        sinNada = 0;
        continue;
      }
    }
    if (hecho) { sinNada = 0; continue; }
    // Nada: se roba
    if (!maz.length && !des.length) return null;
    if (++sinNada > ((maz.length + des.length) / saco + 2) * 2.4) return null;
    pasos.push({ robar: true });
    if (!maz.length) { while (des.length) maz.push(des.pop()); }
    else for (let n = 0; n < saco && maz.length; n++) des.push(maz.pop());
  }
  return null;
}

function buscarSolucion(e, saco, veces) {
  for (let k = 0; k < veces; k++) { const s = intentar(e, saco, Math.random); if (s) return s; }
  return null;
}

// Baraja hasta que salga un reparto que se pueda ganar
function repartoConSolucion() {
  let baraja;
  const limite = performance.now() + 350;
  for (let n = 0; n < 400; n++) {
    baraja = Array.from({ length: 52 }, function (_, i) { return i; });
    for (let i = 51; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const t = baraja[i]; baraja[i] = baraja[j]; baraja[j] = t;
    }
    const e = { columnas: [], arriba: new Array(52).fill(false), descarte: [], fundaciones: [[], [], [], []] };
    let k = 0;
    for (let c = 0; c < 7; c++) { e.columnas.push(baraja.slice(k, k + c + 1)); k += c + 1; e.arriba[baraja[k - 1]] = true; }
    e.mazo = baraja.slice(28);
    if (buscarSolucion(e, cuantasRobar(), 12) || performance.now() > limite) break;
  }
  return baraja;
}

/* ---------- Pista ---------- */

function quitarPista() {
  mesaEl.querySelectorAll(".pista").forEach(function (e) { e.classList.remove("pista"); });
}

function darPista() {
  if (terminado || autoEnMarcha || reloj.pausado) return;
  quitarPista();
  Efectos.sonido("clic");
  const s = buscarSolucion({ mazo: mazo, descarte: descarte, columnas: columnas, fundaciones: fundaciones, arriba: arriba }, cuantasRobar(), 250);
  if (!s || !s.length) {
    mensajeEl.textContent = "Desde aquí no veo salida: deshaz unos pasos";
    return;
  }
  const paso = s[0];
  if (paso.robar) {
    (mazo.length ? cartasEl[cima(mazo)] : huecos.mazo).classList.add("pista");
    mensajeEl.textContent = "Pista: roba del mazo";
    return;
  }
  cartasEl[paso.id].classList.add("pista");
  const pila = paso.a.pila === "fund" ? fundaciones[paso.a.i] : columnas[paso.a.i];
  (pila.length ? cartasEl[cima(pila)] : huecos[(paso.a.pila === "fund" ? "f" : "c") + paso.a.i]).classList.add("pista");
  mensajeEl.textContent = "Pista: junta las dos que brillan";
}

/* ---------- Final ---------- */

// Las cartas saltan de sus pilas y rebotan por la mesa
let cascada = null;
function pararCascada() {
  if (!cascada) return;
  cancelAnimationFrame(cascada.id);
  cascada.lienzo.remove();
  cascada = null;
  cartasEl.forEach(function (el) { el.style.visibility = ""; });
}

function empezarCascada() {
  if (Vida.reducido) return;
  const lienzo = document.createElement("canvas");
  const an = mesaEl.clientWidth, al = mesaEl.clientHeight;
  lienzo.width = an * 1.5; lienzo.height = al * 1.5;
  lienzo.className = "cascada";
  mesaEl.appendChild(lienzo);
  const x = lienzo.getContext("2d");
  x.scale(1.5, 1.5);
  const cola = [];
  for (let v = 12; v >= 0; v--) for (let f = 0; f < 4; f++) if (fundaciones[f][v] !== undefined) cola.push({ id: fundaciones[f][v], f: f });
  const imagenes = cola.map(function (q) { const i = new Image(); i.src = Baraja.cara(CARTAS[q.id].valor === 1 ? 14 : CARTAS[q.id].valor, PALOS[CARTAS[q.id].palo], M.nitidez).slice(4, -1); return i; });
  const vivas = [];
  let n = 0, antes = performance.now(), espera = 0;
  cascada = { lienzo: lienzo, id: 0 };
  (function paso(t) {
    if (!cascada) return;
    const dt = Math.min(2.5, ((t || antes) - antes) / 16.7);
    antes = t || antes;
    espera -= dt;
    if (espera <= 0 && n < cola.length) {
      const lado = Math.random() < 0.72 ? -1 : 1;
      vivas.push({ i: imagenes[n], x: xColumna(3 + cola[n].f), y: M.y0, vx: lado * (1.6 + Math.random() * 3.4) * (an / 380), vy: -Math.random() * 3 });
      cartasEl[cola[n].id].style.visibility = "hidden";
      n++;
      espera = 6;
    }
    vivas.forEach(function (c) {
      c.vy += 0.42 * dt; c.x += c.vx * dt; c.y += c.vy * dt;
      if (c.y > al - M.h) { c.y = al - M.h; c.vy *= -0.78; }
      if (c.i.complete) x.drawImage(c.i, c.x, c.y, M.w, M.h);
    });
    for (let k = vivas.length - 1; k >= 0; k--) if (vivas[k].x < -M.w || vivas[k].x > an) vivas.splice(k, 1);
    if (n < cola.length || vivas.length) cascada.id = requestAnimationFrame(paso);
  })();
}

function ganar() {
  terminado = true;
  autoEnMarcha = false;
  reloj.parar();
  botonAuto.classList.add("oculto");
  botonDeshacer.disabled = true;
  botonPista.disabled = true;
  setTimeout(function () { if (terminado) empezarCascada(); }, 350);

  const claveT = "solitario-record-tiempo-" + cuantasRobar();
  const claveM = "solitario-record-movs-" + cuantasRobar();
  const mejorT = Number(localStorage.getItem(claveT)) || Infinity;
  const mejorM = Number(localStorage.getItem(claveM)) || Infinity;
  const record = segundos < mejorT || movimientos < mejorM;
  if (segundos < mejorT) localStorage.setItem(claveT, segundos);
  if (movimientos < mejorM) localStorage.setItem(claveM, movimientos);
  pintarRecord();

  const resumen = formatoTiempo(segundos) + " y " + movimientos + " movimientos";
  mensajeEl.textContent = record ? "🏆 ¡Ganaste en " + resumen + "! Nuevo récord" : "✨ ¡Ganaste en " + resumen + "!";
  Efectos.sonido(record ? "record" : "ganar");
  Efectos.confeti(record ? 200 : 120);
  Efectos.ambiente("var(--verde)", 0.1);

  // Estrellas y resultado
  const m = METAS[cuantasRobar()];
  const bienMovs = movimientos <= m.movs, bienTiempo = segundos <= m.seg;
  const n = 1 + (bienMovs ? 1 : 0) + (bienTiempo ? 1 : 0);
  const mejores = n > (Number(localStorage.getItem(claveEstrellas())) || 0);
  if (mejores) localStorage.setItem(claveEstrellas(), n);
  pintarEstrellas(mejores);
  const victorias = (Number(localStorage.getItem(CLAVE_VICTORIAS)) || 0) + 1;
  localStorage.setItem(CLAVE_VICTORIAS, victorias);
  resultadoEl.innerHTML = '<h2></h2><span class="ganadas"></span>';
  resultadoEl.firstChild.textContent = record ? "¡Nuevo récord! 🏆" : "¡Solitario resuelto!";
  Vida.estrellas(resultadoEl.children[1], n);
  resultadoEl.children[1].classList.add("nuevas");
  Vida.final(resultadoEl, {
    datos: [["Tiempo", formatoTiempo(segundos)], ["Movimientos", movimientos], ["Victorias", victorias]],
    nota: n === 3 ? (cuantasRobar() === 1 ? "¡Tres estrellas! Prueba a robar de 3 en 3" : "¡Tres estrellas! Eres de los buenos")
      : !bienMovs ? (movimientos - m.movs === 1 ? "Te ha sobrado 1 movimiento para otra estrella" : "Te han sobrado " + (movimientos - m.movs) + " movimientos para otra estrella")
      : (segundos - m.seg === 1 ? "Te ha sobrado 1 s para otra estrella" : "Te han sobrado " + (segundos - m.seg) + " s para otra estrella"),
    alPulsar: function () { Efectos.sonido("clic"); nuevaPartida(); mesaEl.scrollIntoView({ block: "center", behavior: Vida.reducido ? "auto" : "smooth" }); },
  });
  resultadoEl.classList.remove("vida-final");
  resultadoEl.hidden = false;
  resultadoEl.querySelector(".vida-otra").focus({ preventScroll: true });
  setTimeout(function () { if (!resultadoEl.hidden) Vida.aLaVista(resultadoEl); }, Vida.reducido ? 0 : 1800); // primero se ve la cascada
}

/* ---------- Dibujar ---------- */

function medir() {
  const ancho = mesaEl.clientWidth;
  const sep = Math.max(4, ancho * 0.014);
  const w = (ancho - sep * 8) / 7;
  const h = w * 1.4;
  M = {
    ancho: ancho,
    sep: sep,
    w: w,
    h: h,
    y0: sep * 1.6,
    nitidez: Math.ceil(w / 12) * 12, // tamaño al que se dibujan las cartas
    filaColumnas: h + sep * 4,
    tapada: h * 0.13,
    vista: h * 0.305,
  };
}

function xColumna(c) { return M.sep + c * (M.w + M.sep); }

function colocar(el, x, y, z) {
  el.style.width = M.w + "px";
  el.style.height = M.h + "px";
  el.style.transform = "translate(" + x + "px," + y + "px)";
  el.style.zIndex = z;
}

// Separación de las cartas de una columna (se aprietan si no caben)
function separaciones(pila) {
  const disponible = Math.max(M.h * 2.5, window.innerHeight - (mesaEl.getBoundingClientRect().top + window.scrollY) - M.filaColumnas - M.h - 16);
  let tapadas = 0, vistas = 0;
  pila.forEach(function (id, k) {
    if (k === pila.length - 1) return;
    if (arriba[id]) vistas++; else tapadas++;
  });
  const necesario = tapadas * M.tapada + vistas * M.vista;
  const factor = necesario > disponible ? disponible / necesario : 1;
  return { tapada: M.tapada * factor, vista: M.vista * factor };
}

function posicionesColumna(c) {
  const pila = columnas[c];
  const s = separaciones(pila);
  const lista = [];
  let y = M.filaColumnas;
  pila.forEach(function (id) {
    lista.push(y);
    y += arriba[id] ? s.vista : s.tapada;
  });
  return lista;
}

function pintar() {
  medir();
  // Huecos
  colocar(huecos.mazo, xColumna(0), M.y0, 0);
  colocar(huecos.descarte, xColumna(1), M.y0, 0);
  for (let f = 0; f < 4; f++) colocar(huecos["f" + f], xColumna(3 + f), M.y0, 0);
  let alto = M.filaColumnas + M.h;
  for (let c = 0; c < 7; c++) colocar(huecos["c" + c], xColumna(c), M.filaColumnas, 0);
  Object.keys(huecos).forEach(function (k) { huecos[k].style.fontSize = M.w * 0.4 + "px"; });
  huecos.mazo.style.visibility = mazo.length ? "hidden" : "visible";
  huecos.mazo.textContent = descarte.length ? "↻" : "";

  mazo.forEach(function (id, k) {
    colocar(cartasEl[id], xColumna(0) - Math.min(k, 6) * 0.4, M.y0 - Math.min(k, 6) * 0.7, 10 + k);
  });
  // En modo de 3, se ven en abanico las 3 de arriba
  const abanico = cuantasRobar() === 3 ? 3 : 1;
  descarte.forEach(function (id, k) {
    const desdeArriba = descarte.length - 1 - k;
    const pos = desdeArriba < abanico ? abanico - 1 - desdeArriba : 0;
    const visibles = Math.min(abanico, descarte.length);
    const desplazamiento = Math.max(0, pos - (abanico - visibles));
    colocar(cartasEl[id], xColumna(1) + desplazamiento * M.w * 0.52, M.y0, 100 + k);
  });
  fundaciones.forEach(function (p, f) {
    p.forEach(function (id, k) { colocar(cartasEl[id], xColumna(3 + f), M.y0, 200 + k); });
  });
  columnas.forEach(function (p, c) {
    const ys = posicionesColumna(c);
    p.forEach(function (id, k) { colocar(cartasEl[id], xColumna(c), ys[k], 300 + k); });
    if (p.length) alto = Math.max(alto, ys[ys.length - 1] + M.h);
  });
  mesaEl.style.height = Math.max(alto, M.filaColumnas + M.h * 2.35) + M.sep * 2 + (mesaEl.offsetHeight - mesaEl.clientHeight) + "px";

  // Solo hace falta sombra en las cartas que se ven
  const tapadas = new Set(mazo.slice(0, -7).concat(descarte.slice(0, -4)));
  fundaciones.forEach(function (p) { p.slice(0, -2).forEach(function (id) { tapadas.add(id); }); });
  cartasEl.forEach(function (el, id) { vestir(id, true); el.classList.toggle("debajo", tapadas.has(id)); });
}

/* ---------- Tocar y arrastrar ---------- */

let arrastre = null;

// La pila que más se solapa con la carta que llevas en el dedo
function destinoBajo(a, e) {
  const x = a.origen[0].x + (e.clientX - a.x0);
  const y = a.origen[0].y + (e.clientY - a.y0);
  let mejor = null, mejorArea = 0;
  function probar(destino, px, py, pw, ph) {
    const ax = Math.max(0, Math.min(x + M.w, px + pw) - Math.max(x, px));
    const ay = Math.max(0, Math.min(y + M.h, py + ph) - Math.max(y, py));
    // Las pilas donde la carta sí puede ir tienen preferencia: así no hace falta apuntar tanto
    const vale = destino.pila === "fund" ? a.grupo.length === 1 && vaEnFundacion(a.id, destino.i) : vaEnColumna(a.id, destino.i);
    const area = ax * ay * (vale ? 3 : 1);
    if (area > mejorArea) { mejorArea = area; mejor = destino; mejor.vale = vale; }
  }
  for (let f = 0; f < 4; f++) probar({ pila: "fund", i: f }, xColumna(3 + f), M.y0, M.w, M.h);
  for (let c = 0; c < 7; c++) {
    const ys = posicionesColumna(c);
    const abajo = ys.length ? ys[ys.length - 1] : M.filaColumnas;
    probar({ pila: "col", i: c }, xColumna(c), M.filaColumnas, M.w, abajo - M.filaColumnas + M.h);
  }
  return mejor;
}

function iluminar(destino) {
  mesaEl.querySelectorAll(".destino").forEach(function (el) { el.classList.remove("destino"); });
  if (!destino || !destino.vale) return;
  const pila = destino.pila === "fund" ? fundaciones[destino.i] : columnas[destino.i];
  (pila.length ? cartasEl[cima(pila)] : huecos[(destino.pila === "fund" ? "f" : "c") + destino.i]).classList.add("destino");
}

mesaEl.addEventListener("pointerdown", function (e) {
  if (terminado) { pararCascada(); return; }
  if (autoEnMarcha || reloj.pausado) return;
  if (e.target.closest(".hueco-pila.mazo")) { robar(); return; }
  const el = e.target.closest(".carta");
  if (!el) return;
  const id = Number(el.dataset.id);
  const lugar = donde(id);
  if (lugar.pila === "mazo") { robar(); return; }
  if (!sePuedeCoger(id)) return;
  const grupo = grupoDesde(lugar);
  arrastre = {
    id: id,
    grupo: grupo,
    x0: e.clientX,
    y0: e.clientY,
    moviendo: false,
    origen: grupo.map(function (g) {
      const m = /translate\(([-\d.]+)px,\s*([-\d.]+)px\)/.exec(cartasEl[g].style.transform);
      return { x: Number(m[1]), y: Number(m[2]) };
    }),
  };
  mesaEl.setPointerCapture(e.pointerId);
});

mesaEl.addEventListener("pointermove", function (e) {
  if (!arrastre) return;
  const dx = e.clientX - arrastre.x0;
  const dy = e.clientY - arrastre.y0;
  if (!arrastre.moviendo && Math.hypot(dx, dy) < 6) return;
  arrastre.moviendo = true;
  arrastre.grupo.forEach(function (g, k) {
    const el = cartasEl[g];
    el.classList.add("arrastrando");
    el.style.zIndex = 1000 + k;
    el.style.transform = "translate(" + (arrastre.origen[k].x + dx) + "px," + (arrastre.origen[k].y + dy) + "px)";
  });
  iluminar(destinoBajo(arrastre, e));
});

mesaEl.addEventListener("pointerup", function (e) {
  if (!arrastre) return;
  const a = arrastre;
  arrastre = null;
  a.grupo.forEach(function (g) { cartasEl[g].classList.remove("arrastrando"); });
  iluminar(null);

  if (!a.moviendo) {
    // Un toque: al mejor sitio
    if (!moverAlMejorSitio(a.id)) {
      cartasEl[a.id].classList.remove("sacudir-carta");
      void cartasEl[a.id].offsetWidth;
      cartasEl[a.id].classList.add("sacudir-carta");
      Efectos.sonido("fallo");
    }
    return;
  }
  const mejor = destinoBajo(a, e);
  if (!(mejor && mover(a.id, mejor))) {
    pintar(); // vuelve a su sitio
    if (mejor) Efectos.sonido("fallo");
  }
});

mesaEl.addEventListener("pointercancel", function () {
  arrastre = null;
  iluminar(null);
  cartasEl.forEach(function (el) { el.classList.remove("arrastrando"); });
  pintar();
});

botonDeshacer.addEventListener("click", deshacer);
botonAuto.addEventListener("click", autocompletar);
botonPista.addEventListener("click", darPista);
document.getElementById("nueva").addEventListener("click", function () {
  Efectos.sonido("clic");
  nuevaPartida();
});
robarEl.addEventListener("change", nuevaPartida);

document.addEventListener("keydown", function (e) {
  if ((e.ctrlKey || e.metaKey) && e.key === "z") { e.preventDefault(); deshacer(); }
  else if (e.key.toLowerCase() === "h" && !e.ctrlKey && !e.metaKey) darPista();
  else if (e.key === " " && document.activeElement === document.body) { e.preventDefault(); robar(); }
});

let esperaRedimension = null;
window.addEventListener("resize", function () {
  clearTimeout(esperaRedimension);
  esperaRedimension = setTimeout(pintar, 100);
});

nuevaPartida();

// Las 52 caras se preparan poco a poco, para que al destaparse salgan al instante
(function preparar(k) {
  if (k >= 52) return;
  Baraja.cara(CARTAS[k].valor === 1 ? 14 : CARTAS[k].valor, PALOS[CARTAS[k].palo], M.nitidez);
  setTimeout(function () { preparar(k + 1); }, 40);
})(0);
