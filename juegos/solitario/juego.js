/* =========================================================
   SOLITARIO (el clásico de 7 columnas)
   - Mazo (arriba izquierda): toca para robar 1 o 3 cartas.
   - Fundaciones (arriba derecha): de As a Rey, del mismo palo.
   - Columnas: alterna rojo y negro, de mayor a menor.
     Solo un Rey puede ir a una columna vacía.
   - Toca una carta y va sola al mejor sitio, o arrástrala.
   - Deshacer sin límite. Autocompletar cuando ya está todo a la vista.
   - Récord por modo: mejor tiempo y menos movimientos.
   ========================================================= */

const PALOS = ["♥", "♦", "♠", "♣"];       // 0 y 1 rojos, 2 y 3 negros
const NOMBRES = ["", "A", "2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K"];

// Elementos de la página
const mesaEl = document.getElementById("mesa");
const movimientosEl = document.getElementById("movimientos");
const tiempoEl = document.getElementById("tiempo");
const recordEl = document.getElementById("record");
const mensajeEl = document.getElementById("mensaje");
const robarEl = document.getElementById("robar");
const botonDeshacer = document.getElementById("deshacer");
const botonAuto = document.getElementById("autocompletar");

// Las 52 cartas: id 0..51 → palo y valor
const CARTAS = [];
for (let p = 0; p < 4; p++) for (let v = 1; v <= 13; v++) CARTAS.push({ palo: p, valor: v });
function esRoja(id) { return CARTAS[id].palo < 2; }

// Estado del juego
let mazo, descarte, fundaciones, columnas, arriba, movimientos;
let historial = [];
let segundos = 0, reloj = null, empezado = false, terminado = false, autoEnMarcha = false;

// Medidas (se calculan según el tamaño de la pantalla)
let M = {};

/* ---------- Crear las cartas y los huecos (una vez) ---------- */

const cartasEl = [];
CARTAS.forEach(function (c, id) {
  const el = document.createElement("div");
  el.className = "carta " + (esRoja(id) ? "roja" : "negra");
  el.dataset.id = id;
  el.innerHTML =
    '<div class="cara"><span class="esquina">' + NOMBRES[c.valor] + "<small>" + PALOS[c.palo] + "</small></span>" +
    '<span class="centro">' + PALOS[c.palo] + '</span></div><div class="dorso"></div>';
  cartasEl.push(el);
});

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
for (let f = 0; f < 4; f++) crearHueco("f" + f, "A");
for (let c = 0; c < 7; c++) crearHueco("c" + c, "K");
cartasEl.forEach(function (el) { mesaEl.appendChild(el); });

/* ---------- Partida ---------- */

let pasoAuto = null;
function nuevaPartida() {
  const baraja = Array.from({ length: 52 }, function (_, i) { return i; });
  for (let i = 51; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const t = baraja[i]; baraja[i] = baraja[j]; baraja[j] = t;
  }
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
  clearInterval(reloj);
  tiempoEl.textContent = "0:00";
  movimientosEl.textContent = "0";
  mensajeEl.textContent = "Lleva todas las cartas arriba a la derecha, de As a Rey";
  mesaEl.classList.remove("ganada");
  pintarRecord();
  pintar();
  Efectos.ambiente("var(--verde)", 0.04);
}

function cuantasRobar() { return Number(robarEl.value); }

function formatoTiempo(s) {
  return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
}

function pintarRecord() {
  const t = localStorage.getItem("solitario-record-tiempo-" + cuantasRobar());
  const m = localStorage.getItem("solitario-record-movs-" + cuantasRobar());
  recordEl.textContent = t ? formatoTiempo(Number(t)) : "—";
  recordEl.title = m ? "Mejor tiempo " + formatoTiempo(Number(t)) + " · menos movimientos " + m : "";
}

/* ---------- Deshacer ---------- */

function guardar() {
  historial.push(JSON.stringify({ mazo: mazo, descarte: descarte, fundaciones: fundaciones, columnas: columnas, arriba: arriba, movimientos: movimientos }));
  if (historial.length > 300) historial.shift();
  botonDeshacer.disabled = false;
  if (!empezado) {
    empezado = true;
    reloj = setInterval(function () {
      if (document.hidden) return;
      segundos++;
      tiempoEl.textContent = formatoTiempo(segundos);
    }, 1000);
  }
}

function deshacer() {
  if (!historial.length || terminado || autoEnMarcha) return;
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
  if (terminado || autoEnMarcha) return;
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
  pintar();
}

function despuesDeMover() {
  pintar();
  const enFundacion = fundaciones.reduce(function (s, p) { return s + p.length; }, 0);
  Efectos.ambiente(enFundacion > 40 ? "var(--cian)" : "var(--verde)", 0.04 + (enFundacion / 52) * 0.4);
  if (enFundacion === 52) return ganar();
  // ¿Ya está todo a la vista? Entonces se puede autocompletar
  const todoVisible = !mazo.length && !descarte.length && columnas.every(function (p) { return p.every(function (id) { return arriba[id]; }); });
  botonAuto.classList.toggle("oculto", !todoVisible);
  if (todoVisible && !autoEnMarcha) mensajeEl.textContent = "¡Ya lo tienes! Pulsa «Autocompletar»";
}

function autocompletar() {
  if (autoEnMarcha || terminado) return;
  autoEnMarcha = true;
  botonAuto.classList.add("oculto");
  (function paso() {
    if (terminado) return;
    // La carta más baja que pueda subir
    let mejor = null;
    for (let c = 0; c < 7; c++) {
      const id = cima(columnas[c]);
      if (id === undefined) continue;
      for (let f = 0; f < 4; f++) {
        if (vaEnFundacion(id, f) && (!mejor || CARTAS[id].valor < CARTAS[mejor.id].valor)) mejor = { id: id, f: f };
      }
    }
    if (!mejor) { autoEnMarcha = false; return; }
    mover(mejor.id, { pila: "fund", i: mejor.f });
    pasoAuto = setTimeout(paso, 90);
  })();
}

/* ---------- Final ---------- */

function ganar() {
  terminado = true;
  autoEnMarcha = false;
  clearInterval(reloj);
  botonAuto.classList.add("oculto");
  botonDeshacer.disabled = true;
  mesaEl.classList.add("ganada");
  cartasEl.forEach(function (el, i) { el.style.animationDelay = (i % 13) * 0.05 + "s"; });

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
    filaColumnas: h + sep * 2.4,
    tapada: h * 0.13,
    vista: h * 0.27,
  };
  mesaEl.style.setProperty("--letra", Math.max(10, w * 0.27) + "px");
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
  colocar(huecos.mazo, xColumna(0), 0, 0);
  colocar(huecos.descarte, xColumna(1), 0, 0);
  for (let f = 0; f < 4; f++) colocar(huecos["f" + f], xColumna(3 + f), 0, 0);
  let alto = M.filaColumnas + M.h;
  for (let c = 0; c < 7; c++) colocar(huecos["c" + c], xColumna(c), M.filaColumnas, 0);
  Object.keys(huecos).forEach(function (k) { huecos[k].style.fontSize = M.w * 0.4 + "px"; });
  huecos.mazo.style.visibility = mazo.length ? "hidden" : "visible";
  huecos.mazo.textContent = descarte.length ? "↻" : "";

  mazo.forEach(function (id, k) {
    colocar(cartasEl[id], xColumna(0) - Math.min(k, 6) * 0.4, -Math.min(k, 6) * 0.4, 10 + k);
  });
  // En modo de 3, se ven en abanico las 3 de arriba
  const abanico = cuantasRobar() === 3 ? 3 : 1;
  descarte.forEach(function (id, k) {
    const desdeArriba = descarte.length - 1 - k;
    const pos = desdeArriba < abanico ? abanico - 1 - desdeArriba : 0;
    const visibles = Math.min(abanico, descarte.length);
    const desplazamiento = Math.max(0, pos - (abanico - visibles));
    colocar(cartasEl[id], xColumna(1) + desplazamiento * M.w * 0.28, 0, 100 + k);
  });
  fundaciones.forEach(function (p, f) {
    p.forEach(function (id, k) { colocar(cartasEl[id], xColumna(3 + f), 0, 200 + k); });
  });
  columnas.forEach(function (p, c) {
    const ys = posicionesColumna(c);
    p.forEach(function (id, k) { colocar(cartasEl[id], xColumna(c), ys[k], 300 + k); });
    if (p.length) alto = Math.max(alto, ys[ys.length - 1] + M.h);
  });
  mesaEl.style.height = alto + 4 + "px";

  cartasEl.forEach(function (el, id) { el.classList.toggle("boca-abajo", !arriba[id]); });
}

/* ---------- Tocar y arrastrar ---------- */

let arrastre = null;

mesaEl.addEventListener("pointerdown", function (e) {
  if (terminado || autoEnMarcha) return;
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
});

mesaEl.addEventListener("pointerup", function (e) {
  if (!arrastre) return;
  const a = arrastre;
  arrastre = null;
  a.grupo.forEach(function (g) { cartasEl[g].classList.remove("arrastrando"); });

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
  // Se soltó: busca la pila que más se solapa con la carta
  const x = a.origen[0].x + (e.clientX - a.x0);
  const y = a.origen[0].y + (e.clientY - a.y0);
  let mejor = null, mejorArea = 0;
  function probar(destino, px, py, pw, ph) {
    const ax = Math.max(0, Math.min(x + M.w, px + pw) - Math.max(x, px));
    const ay = Math.max(0, Math.min(y + M.h, py + ph) - Math.max(y, py));
    if (ax * ay > mejorArea) { mejorArea = ax * ay; mejor = destino; }
  }
  for (let f = 0; f < 4; f++) probar({ pila: "fund", i: f }, xColumna(3 + f), 0, M.w, M.h);
  for (let c = 0; c < 7; c++) {
    const ys = posicionesColumna(c);
    const abajo = ys.length ? ys[ys.length - 1] : M.filaColumnas;
    probar({ pila: "col", i: c }, xColumna(c), M.filaColumnas, M.w, abajo - M.filaColumnas + M.h);
  }
  if (!(mejor && mover(a.id, mejor))) {
    pintar(); // vuelve a su sitio
    if (mejor) Efectos.sonido("fallo");
  }
});

mesaEl.addEventListener("pointercancel", function () {
  arrastre = null;
  cartasEl.forEach(function (el) { el.classList.remove("arrastrando"); });
  pintar();
});

botonDeshacer.addEventListener("click", deshacer);
botonAuto.addEventListener("click", autocompletar);
document.getElementById("nueva").addEventListener("click", function () {
  Efectos.sonido("clic");
  nuevaPartida();
});
robarEl.addEventListener("change", nuevaPartida);

document.addEventListener("keydown", function (e) {
  if ((e.ctrlKey || e.metaKey) && e.key === "z") { e.preventDefault(); deshacer(); }
  else if (e.key === " " && document.activeElement === document.body) { e.preventDefault(); robar(); }
});

let esperaRedimension = null;
window.addEventListener("resize", function () {
  clearTimeout(esperaRedimension);
  esperaRedimension = setTimeout(pintar, 100);
});

nuevaPartida();
