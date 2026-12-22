/* =========================================================
   HUNDIR LA FLOTA
   - Mar de 10x10. Cinco barcos: 5, 4, 3, 3 y 2 casillas.
   - Los barcos no se pueden tocar, ni en diagonal.
   - Si aciertas, vuelves a disparar (también la máquina).
   - Al hundir un barco, el agua de alrededor se marca sola.
   - La máquina:
       Fácil:   dispara al azar y, si toca, prueba al lado.
       Normal:  dispara en "tablero de ajedrez" y remata en línea.
       Difícil: calcula dónde es más probable que haya barco.
   - Récord: ganar con el menor número de disparos.
   - Anclas por victoria (1, 2 o 3 según nivel) para subir de rango.
   - El agua, los barcos y los misiles los pinta dibujos.js.
   ========================================================= */

const TAM = 10;
const BARCOS = [
  { nombre: "Portaaviones", largo: 5 },
  { nombre: "Acorazado", largo: 4 },
  { nombre: "Crucero", largo: 3 },
  { nombre: "Submarino", largo: 3 },
  { nombre: "Destructor", largo: 2 },
];
const CLAVE_RECORD = "flota-record";
const CLAVE_ANCLAS = "flota-anclas", CLAVE_RACHA = "flota-racha", CLAVE_NIVEL = "flota-nivel";
const RANGOS = [[0, "Grumete"], [1, "Marinero"], [4, "Teniente"], [10, "Capitán"], [20, "Almirante"], [40, "Leyenda del mar"]];
const ANCLAS = { facil: 1, normal: 2, dificil: 3 };
const PAUSA_MAQUINA = 620; // ms entre disparos de la máquina

// Elementos de la página
const tablerosEl = document.getElementById("tableros");
const enemigoEl = document.getElementById("tablero-enemigo");
const mioEl = document.getElementById("tablero-mio");
const flotaEnemigaEl = document.getElementById("flota-enemiga");
const disparosEl = document.getElementById("disparos");
const misBarcosEl = document.getElementById("mis-barcos");
const recordEl = document.getElementById("record");
const mensajeEl = document.getElementById("mensaje");
const nivelesEl = document.getElementById("nivel");
const resultadoEl = document.getElementById("resultado"), cartelEl = document.getElementById("cartel"), estrellasEl = document.getElementById("estrellas");
const barraEl = document.getElementById("barra"), metaEl = document.getElementById("meta");
const marEnemigo = Mar.crear(enemigoEl, true), marMio = Mar.crear(mioEl, false);
const botonGirar = document.getElementById("girar");
const botonEmpezar = document.getElementById("empezar");

// Estado
let fase;            // "colocar", "batalla" o "fin"
let turno;           // "jugador" o "maquina"
let miFlota, flotaMaquina;
let colocados;       // al colocar: casillas de cada barco o null
let horizontal = true;
let disparos = 0, aciertos = 0, seguidos = 0;
let nivel = ANCLAS[localStorage.getItem(CLAVE_NIVEL)] ? localStorage.getItem(CLAVE_NIVEL) : "normal";
let ultimoMio = -1, ultimoEnemigo = -1;
let temporizador = null;

/* ---------- Utilidades del mar ---------- */

function fila(i) { return Math.floor(i / TAM); }
function columna(i) { return i % TAM; }

// Las 8 casillas de alrededor
function alrededor(i) {
  const lista = [];
  for (let df = -1; df <= 1; df++) {
    for (let dc = -1; dc <= 1; dc++) {
      if (!df && !dc) continue;
      const f = fila(i) + df;
      const c = columna(i) + dc;
      if (f >= 0 && f < TAM && c >= 0 && c < TAM) lista.push(f * TAM + c);
    }
  }
  return lista;
}

// Las 4 casillas en cruz
function enCruz(i) {
  const lista = [];
  if (fila(i) > 0) lista.push(i - TAM);
  if (fila(i) < TAM - 1) lista.push(i + TAM);
  if (columna(i) > 0) lista.push(i - 1);
  if (columna(i) < TAM - 1) lista.push(i + 1);
  return lista;
}

// Casillas que ocuparía un barco, o null si se sale del mar
function casillasBarco(inicio, largo, horiz) {
  const lista = [];
  for (let k = 0; k < largo; k++) {
    const f = fila(inicio) + (horiz ? 0 : k);
    const c = columna(inicio) + (horiz ? k : 0);
    if (f >= TAM || c >= TAM) return null;
    lista.push(f * TAM + c);
  }
  return lista;
}

// ¿Cabe sin tocar otros barcos? (mapa: casilla -> número de barco + 1)
function cabe(mapa, casillas) {
  if (!casillas) return false;
  return casillas.every(function (i) {
    return !mapa[i] && alrededor(i).every(function (v) { return !mapa[v]; });
  });
}

function crearFlota(listaCasillas) {
  const flota = {
    barcos: [],
    mapa: new Int8Array(TAM * TAM),
    tiros: new Int8Array(TAM * TAM), // 0 nada, 1 agua, 2 tocado
  };
  listaCasillas.forEach(function (casillas, n) {
    flota.barcos.push({ nombre: BARCOS[n].nombre, largo: BARCOS[n].largo, casillas: casillas, tocados: 0, hundido: false });
    casillas.forEach(function (i) { flota.mapa[i] = n + 1; });
  });
  return flota;
}

function flotaAlAzar() {
  for (;;) {
    const mapa = new Int8Array(TAM * TAM);
    const lista = [];
    let fallo = false;
    for (let n = 0; n < BARCOS.length && !fallo; n++) {
      let puesto = false;
      for (let intento = 0; intento < 300 && !puesto; intento++) {
        const casillas = casillasBarco(Math.floor(Math.random() * TAM * TAM), BARCOS[n].largo, Math.random() < 0.5);
        if (cabe(mapa, casillas)) {
          casillas.forEach(function (i) { mapa[i] = n + 1; });
          lista.push(casillas);
          puesto = true;
        }
      }
      if (!puesto) fallo = true;
    }
    if (!fallo) return lista;
  }
}

function quedan(flota) {
  return flota.barcos.filter(function (b) { return !b.hundido; }).length;
}

// Dispara a una casilla. Devuelve "agua", "tocado" o "hundido"
function disparar(flota, i) {
  const n = flota.mapa[i];
  if (!n) {
    flota.tiros[i] = 1;
    return { resultado: "agua" };
  }
  flota.tiros[i] = 2;
  const barco = flota.barcos[n - 1];
  barco.tocados++;
  if (barco.tocados < barco.largo) return { resultado: "tocado", barco: barco };
  barco.hundido = true;
  // Al hundirlo, el agua de alrededor se marca sola
  barco.casillas.forEach(function (c) {
    alrededor(c).forEach(function (v) { if (!flota.tiros[v]) flota.tiros[v] = 1; });
  });
  return { resultado: "hundido", barco: barco };
}

/* ---------- Dibujar ---------- */

// Nombre de una casilla como en el juego de mesa: "B5"
const LETRAS = "ABCDEFGHIJ";
function nombre(i) {
  return LETRAS[columna(i)] + (fila(i) + 1);
}

// Letras arriba y números a la izquierda de cada mar
document.querySelectorAll(".mar").forEach(function (mar) {
  for (let k = 0; k < TAM; k++) {
    mar.querySelector(".letras").insertAdjacentHTML("beforeend", "<span>" + LETRAS[k] + "</span>");
    mar.querySelector(".numeros").insertAdjacentHTML("beforeend", "<span>" + (k + 1) + "</span>");
  }
});

function crearCasillas(el) {
  el.innerHTML = "";
  for (let i = 0; i < TAM * TAM; i++) {
    const b = document.createElement("button");
    b.className = "casilla";
    b.dataset.i = i;
    b.setAttribute("aria-label", "Casilla " + nombre(i));
    el.appendChild(b);
  }
}

function pintarMar(mar, el, flota, verBarcos, ultimo) {
  const palabra = ["", ", agua", ", tocado", ", hundido"];
  for (let i = 0; i < TAM * TAM; i++) {
    const t = flota.tiros[i];
    el.children[i].setAttribute("aria-label", "Casilla " + nombre(i) + palabra[t === 2 && flota.barcos[flota.mapa[i] - 1].hundido ? 3 : t]);
  }
  mar.estado({
    barcos: flota.barcos.map(function (b, n) { return { n: n, casillas: b.casillas, hundido: b.hundido }; }).filter(function (b) { return verBarcos || b.hundido; }),
    tiros: flota.tiros, ultimo: ultimo,
  });
}

function pintarListaEnemiga() {
  flotaEnemigaEl.innerHTML = "";
  flotaMaquina.barcos.forEach(function (b, n) {
    const li = document.createElement("li");
    if (b.hundido) li.className = "hundido";
    li.innerHTML = '<span class="silueta" style="--largo:' + b.largo + ';background-image:' + Barcos.icono(n) + '"></span><span>' + b.nombre + "</span>";
    flotaEnemigaEl.appendChild(li);
  });
}

function pintarMarcador() {
  disparosEl.textContent = disparos;
  misBarcosEl.textContent = miFlota ? quedan(miFlota) : BARCOS.length;
  const r = localStorage.getItem(CLAVE_RECORD);
  recordEl.textContent = r ? r : "—";
  // Rango: se sube con las anclas de cada victoria
  const anclas = Number(localStorage.getItem(CLAVE_ANCLAS)) || 0;
  let k = 0;
  while (k < RANGOS.length - 1 && anclas >= RANGOS[k + 1][0]) k++;
  const sig = RANGOS[k + 1];
  barraEl.style.setProperty("--lleno", sig ? (anclas - RANGOS[k][0]) / (sig[0] - RANGOS[k][0]) : 1);
  metaEl.textContent = sig ? RANGOS[k][1] + " · " + (sig[0] - anclas) + " ⚓ más para " + sig[1] : "Leyenda del mar · " + anclas + " ⚓";
  return RANGOS[k][1];
}

/* ---------- Fase 1: colocar los barcos ---------- */

function empezarColocacion() {
  clearTimeout(temporizador);
  Efectos.alarma(false);
  fase = "colocar";
  colocados = flotaAlAzar(); // ya colocada: puedes jugar al momento o moverla
  moviendo = null;
  miFlota = null;
  disparos = 0;
  marEnemigo.vaciar(); marMio.vaciar(); marMio.previa(); marEnemigo.mira(-1);
  resultadoEl.classList.add("oculto");
  tablerosEl.className = "tableros colocando";
  document.getElementById("controles-colocar").classList.remove("oculto");
  document.getElementById("controles-empezar").classList.remove("oculto");
  document.getElementById("controles-batalla").classList.add("oculto");
  crearCasillas(mioEl);
  pintarColocacion();
  pintarMarcador();
  Efectos.ambiente("var(--cian)", 0.05);
}

function barcoActual() {
  return colocados.findIndex(function (c) { return !c; });
}

function mapaColocados(saltar) {
  const mapa = new Int8Array(TAM * TAM);
  colocados.forEach(function (casillas, n) {
    if (casillas && n !== saltar) casillas.forEach(function (i) { mapa[i] = n + 1; });
  });
  return mapa;
}

function pintarColocacion() {
  marMio.estado({
    barcos: colocados.map(function (cs, n) { return { n: n, casillas: cs, hundido: false }; }).filter(function (b) { return b.casillas; }),
    tiros: [], ultimo: -1,
  });
  if (moviendo && moviendo.antes) return; // moviendo uno ya puesto: el texto no cambia
  const n = barcoActual();
  botonEmpezar.disabled = n !== -1;
  botonGirar.disabled = n === -1;
  mensajeEl.textContent = n === -1
    ? "¡Flota lista! Muévela si quieres y pulsa «¡A jugar!»"
    : "Coloca tu " + BARCOS[n].nombre + " (" + BARCOS[n].largo + " casillas)";
}

// Casilla que hay bajo el dedo o el ratón (-1 si está fuera)
function casillaEn(el, e) {
  const r = el.getBoundingClientRect();
  const c = Math.floor(((e.clientX - r.left) / r.width) * TAM), f = Math.floor(((e.clientY - r.top) / r.height) * TAM);
  return c < 0 || f < 0 || c >= TAM || f >= TAM ? -1 : f * TAM + c;
}

// El barco queda centrado en el dedo y nunca se sale del mar
function centrado(i, largo, horiz, agarre) {
  const f = fila(i) - (horiz ? 0 : agarre), c = columna(i) - (horiz ? agarre : 0);
  return casillasBarco(Math.max(0, Math.min(horiz ? 9 : TAM - largo, f)) * TAM + Math.max(0, Math.min(horiz ? TAM - largo : 9, c)), largo, horiz);
}

/* Se arrastra para colocar o mover; un toque sin mover gira el barco en su sitio */
let moviendo = null;

function ensenar(i) {
  const m = moviendo;
  m.casillas = centrado(i, BARCOS[m.n].largo, m.horiz, m.agarre);
  m.vale = cabe(mapaColocados(m.n), m.casillas);
  marMio.previa({ casillas: m.casillas, vale: m.vale, n: m.n });
}

mioEl.addEventListener("pointerdown", function (e) {
  if (fase !== "colocar" || moviendo) return;
  const i = casillaEn(mioEl, e);
  if (i < 0) return;
  e.preventDefault();
  try { mioEl.setPointerCapture(e.pointerId); } catch (x) {}
  const puesto = colocados.findIndex(function (cs) { return cs && cs.indexOf(i) >= 0; });
  const n = puesto >= 0 ? puesto : barcoActual();
  if (n === -1) return;
  const cs = colocados[n];
  moviendo = { n: n, antes: cs, desde: i, horiz: cs ? cs[1] - cs[0] === 1 : horizontal, agarre: cs ? cs.indexOf(i) : Math.floor(BARCOS[n].largo / 2), movido: false };
  colocados[n] = null;
  pintarColocacion();
  ensenar(i);
  Efectos.sonido("clic");
});

mioEl.addEventListener("pointermove", function (e) {
  if (fase !== "colocar") return;
  const i = casillaEn(mioEl, e);
  if (moviendo) {
    if (i >= 0 && i !== moviendo.desde) moviendo.movido = true;
    if (i >= 0) ensenar(i);
    return;
  }
  // Con ratón, el siguiente barco se ve antes de pulsar
  const n = barcoActual();
  if (e.pointerType !== "mouse" || n === -1 || i < 0) return;
  const cs = centrado(i, BARCOS[n].largo, horizontal, Math.floor(BARCOS[n].largo / 2));
  marMio.previa({ casillas: cs, vale: cabe(mapaColocados(-1), cs), n: n });
});

function soltarBarco(cancelado) {
  if (!moviendo) return;
  const m = moviendo;
  moviendo = null;
  marMio.previa();
  if (!cancelado && m.antes && !m.movido) { // toque: girar en su sitio
    const cs = centrado(m.desde, BARCOS[m.n].largo, !m.horiz, m.agarre), vale = cabe(mapaColocados(m.n), cs);
    colocados[m.n] = vale ? cs : m.antes;
    pintarColocacion();
    Efectos.sonido(vale ? "carta" : "fallo");
    if (!vale) mensajeEl.textContent = "Ahí no cabe girado: muévelo un poco";
    return;
  }
  const vale = !cancelado && m.vale;
  colocados[m.n] = vale ? m.casillas : m.antes || null;
  pintarColocacion();
  if (cancelado) return;
  Efectos.sonido(vale ? "carta" : "fallo");
  if (!vale) mensajeEl.textContent = "Ahí no: los barcos no se pueden tocar";
}
mioEl.addEventListener("pointerup", function () { soltarBarco(false); });
mioEl.addEventListener("pointercancel", function () { soltarBarco(true); });
mioEl.addEventListener("pointerleave", function () { if (fase === "colocar" && !moviendo) marMio.previa(); });

// Con teclado: Intro coloca el barco en esa casilla, o gira el que haya
mioEl.addEventListener("click", function (e) {
  const el = e.target.closest(".casilla");
  if (fase !== "colocar" || e.detail || !el) return;
  const i = Number(el.dataset.i), puesto = colocados.findIndex(function (cs) { return cs && cs.indexOf(i) >= 0; }), n = puesto >= 0 ? puesto : barcoActual();
  if (n === -1) return;
  const cs = colocados[n], horiz = cs ? cs[1] - cs[0] === 1 : horizontal;
  moviendo = { n: n, antes: cs, desde: i, horiz: horiz, agarre: cs ? cs.indexOf(i) : Math.floor(BARCOS[n].largo / 2), movido: false };
  colocados[n] = null;
  if (!cs) ensenar(i);
  soltarBarco(false);
});

botonGirar.addEventListener("click", function () {
  horizontal = !horizontal;
  botonGirar.querySelector("b").textContent = horizontal ? "horizontal" : "vertical";
  Efectos.sonido("clic");
});

document.getElementById("azar").addEventListener("click", function () {
  if (fase !== "colocar") return;
  moviendo = null;
  marMio.previa();
  colocados = flotaAlAzar();
  Efectos.sonido("carta");
  pintarColocacion();
});

document.getElementById("quitar").addEventListener("click", function () {
  if (fase !== "colocar") return;
  colocados = BARCOS.map(function () { return null; });
  Efectos.sonido("clic");
  pintarColocacion();
});

/* ---------- Fase 2: la batalla ---------- */

botonEmpezar.addEventListener("click", function () {
  if (barcoActual() !== -1) return;
  miFlota = crearFlota(colocados);
  flotaMaquina = crearFlota(flotaAlAzar());
  fase = "batalla";
  disparos = aciertos = seguidos = 0;
  ultimoMio = ultimoEnemigo = -1;
  tablerosEl.className = "tableros batalla";
  document.getElementById("controles-colocar").classList.add("oculto");
  document.getElementById("controles-empezar").classList.add("oculto");
  document.getElementById("controles-batalla").classList.remove("oculto");
  crearCasillas(enemigoEl);
  pintarTodo();
  Efectos.sonido("ya");
  // Empieza quien diga la moneda
  if (Math.random() < 0.5) {
    darTurno("jugador", "¡Empiezas tú! Toca el mar enemigo para disparar");
  } else {
    darTurno("maquina", "Empieza la máquina…");
  }
});

function pintarTodo() {
  pintarMar(marEnemigo, enemigoEl, flotaMaquina, fase === "fin", ultimoEnemigo);
  pintarMar(marMio, mioEl, miFlota, true, ultimoMio);
  pintarListaEnemiga();
  pintarMarcador();
}

function darTurno(quien, texto) {
  turno = quien;
  tablerosEl.classList.toggle("tu-turno", quien === "jugador");
  if (texto) mensajeEl.textContent = texto;
  if (quien === "maquina") temporizador = setTimeout(turnoMaquina, PAUSA_MAQUINA);
}

/* Apuntar y disparar: la mira sigue al dedo y el misil sale al soltar */
let apuntando = false;
function puedoDisparar(i) { return fase === "batalla" && turno === "jugador" && !marEnemigo.volando() && i >= 0 && !flotaMaquina.tiros[i]; }

enemigoEl.addEventListener("pointerdown", function (e) {
  if (fase !== "batalla") return;
  apuntando = true;
  try { enemigoEl.setPointerCapture(e.pointerId); } catch (x) {}
  const i = casillaEn(enemigoEl, e);
  marEnemigo.mira(puedoDisparar(i) ? i : -1);
});
enemigoEl.addEventListener("pointermove", function (e) {
  if (!apuntando && e.pointerType !== "mouse") return;
  const i = casillaEn(enemigoEl, e);
  marEnemigo.mira(puedoDisparar(i) ? i : -1);
});
enemigoEl.addEventListener("pointerup", function (e) {
  if (!apuntando) return;
  apuntando = false;
  marEnemigo.mira(-1);
  dispararA(casillaEn(enemigoEl, e));
});
enemigoEl.addEventListener("pointercancel", function () { apuntando = false; marEnemigo.mira(-1); });
enemigoEl.addEventListener("pointerleave", function () { marEnemigo.mira(-1); });
enemigoEl.addEventListener("click", function (e) { // teclado
  const el = e.target.closest(".casilla");
  if (el && !e.detail) dispararA(Number(el.dataset.i));
});

function dispararA(i) {
  if (!puedoDisparar(i)) return;
  Efectos.sonido("deslizar");
  const esta = flotaMaquina;
  marEnemigo.misil(i, resultadoDe(flotaMaquina, i), function () { if (flotaMaquina === esta && fase === "batalla") miImpacto(i); });
}

// Qué va a pasar en esa casilla, sin apuntarlo todavía (para dibujar el golpe)
function resultadoDe(flota, i) {
  const n = flota.mapa[i];
  if (!n) return "agua";
  return flota.barcos[n - 1].tocados + 1 < flota.barcos[n - 1].largo ? "tocado" : "hundido";
}

function miImpacto(i) {
  disparos++;
  ultimoEnemigo = i;
  const r = disparar(flotaMaquina, i);
  seguidos = r.resultado === "agua" ? 0 : seguidos + 1;
  if (seguidos) aciertos++;
  pintarTodo();
  efectoDisparo(marEnemigo, i, r, true);

  if (r.resultado === "agua") {
    darTurno("maquina", nombre(i) + ": 💧 Agua. Turno de la máquina…");
  } else if (r.resultado === "tocado") {
    mensajeEl.textContent = nombre(i) + ": 💥 ¡Tocado! Dispara otra vez";
  } else if (!quedan(flotaMaquina)) {
    ganar();
  } else {
    mensajeEl.textContent = nombre(i) + ": 🔥 ¡Tocado y hundido! Era su " + r.barco.nombre;
  }
  actualizarAmbiente();
}

function turnoMaquina() {
  if (fase !== "batalla") return;
  const i = elegirDisparo(miFlota, nivel), esta = miFlota;
  Efectos.sonido("deslizar");
  marMio.misil(i, resultadoDe(miFlota, i), function () { if (miFlota === esta && fase === "batalla") suImpacto(i); });
}

function suImpacto(i) {
  ultimoMio = i;
  const r = disparar(miFlota, i);
  pintarTodo();
  efectoDisparo(marMio, i, r, false);
  actualizarAmbiente();

  if (r.resultado === "agua") {
    darTurno("jugador", "La máquina dice " + nombre(i) + ": 💧 agua. ¡Te toca!");
  } else if (r.resultado === "hundido" && !quedan(miFlota)) {
    perder();
  } else {
    mensajeEl.textContent = r.resultado === "hundido"
      ? "La máquina dice " + nombre(i) + ": 😱 ¡tocado y hundido tu " + r.barco.nombre + "!"
      : "La máquina dice " + nombre(i) + ": 💥 ¡tocado!";
    temporizador = setTimeout(turnoMaquina, PAUSA_MAQUINA);
  }
}

function efectoDisparo(mar, i, r, esMio) {
  if (r.resultado === "agua") return Efectos.sonido("agua");
  Efectos.sonido("tocado");
  if (r.resultado === "hundido") {
    mar.hundir(r.barco.casillas);
    mar.texto(i, Idioma.t("¡Hundido!"), esMio ? "#6dffb4" : "#ff95a0");
    Efectos.vibrar(esMio ? 60 : [80, 40, 120]);
    setTimeout(function () { Efectos.sonido(esMio ? "combo" : "fallo", 3); }, 200);
  } else {
    mar.texto(i, esMio && seguidos > 1 ? Idioma.t("¡Racha!") + " ×" + seguidos : Idioma.t("¡Tocado!"), esMio ? "#ffd23f" : "#ff95a0");
    Efectos.vibrar(30);
  }
}

// Cuantos menos barcos quedan, más tensión
function actualizarAmbiente() {
  if (fase !== "batalla") return;
  const mios = quedan(miFlota);
  const suyos = quedan(flotaMaquina);
  const minimo = Math.min(mios, suyos);
  Efectos.ambiente(mios === 1 ? "var(--rojo)" : minimo <= 2 ? "var(--ambar)" : "var(--cian)", 0.05 + (5 - minimo) * 0.12);
  Efectos.alarma(mios === 1);
}

/* ---------- La máquina decide dónde disparar ---------- */

function elegirDisparo(flota, nivel) {
  const libres = [];
  for (let i = 0; i < TAM * TAM; i++) if (!flota.tiros[i]) libres.push(i);
  // Barcos tocados pero no hundidos (eso lo sabe porque se anuncia)
  const heridas = [];
  for (let i = 0; i < TAM * TAM; i++) {
    if (flota.tiros[i] === 2 && !flota.barcos[flota.mapa[i] - 1].hundido) heridas.push(i);
  }

  if (nivel === "dificil") return porProbabilidad(flota, heridas, libres);

  if (heridas.length) {
    const objetivo = rematar(flota, heridas, nivel === "facil");
    if (objetivo >= 0) return objetivo;
  }
  if (nivel === "normal") {
    // Como en un tablero de ajedrez: el barco más pequeño (2) siempre pisa una casilla de cada color
    const pares = libres.filter(function (i) { return (fila(i) + columna(i)) % 2 === 0; });
    if (pares.length) return azar(pares);
  }
  return azar(libres);
}

function azar(lista) {
  return lista[Math.floor(Math.random() * lista.length)];
}

// Después de tocar: prueba al lado y, si ya hay dos en línea, sigue la línea
function rematar(flota, heridas, torpe) {
  const primera = heridas[0];
  // Las heridas juntas son del mismo barco (los barcos no se tocan)
  const grupo = [primera];
  for (let k = 0; k < grupo.length; k++) {
    enCruz(grupo[k]).forEach(function (v) {
      if (heridas.indexOf(v) >= 0 && grupo.indexOf(v) < 0) grupo.push(v);
    });
  }
  let candidatas = [];
  if (grupo.length >= 2 && !torpe) {
    const horiz = fila(grupo[0]) === fila(grupo[1]);
    grupo.sort(function (a, b) { return a - b; });
    const a = grupo[0];
    const b = grupo[grupo.length - 1];
    if (horiz) {
      if (columna(a) > 0) candidatas.push(a - 1);
      if (columna(b) < TAM - 1) candidatas.push(b + 1);
    } else {
      if (fila(a) > 0) candidatas.push(a - TAM);
      if (fila(b) < TAM - 1) candidatas.push(b + TAM);
    }
  } else {
    grupo.forEach(function (g) { candidatas = candidatas.concat(enCruz(g)); });
  }
  candidatas = candidatas.filter(function (i) { return !flota.tiros[i]; });
  return candidatas.length ? azar(candidatas) : -1;
}

// Nivel difícil: cuenta en cuántas posiciones posibles de los barcos
// que quedan entra cada casilla, y dispara a la que más
function porProbabilidad(flota, heridas, libres) {
  const peso = new Float64Array(TAM * TAM);
  flota.barcos.forEach(function (b) {
    if (b.hundido) return;
    for (let inicio = 0; inicio < TAM * TAM; inicio++) {
      [true, false].forEach(function (horiz) {
        const casillas = casillasBarco(inicio, b.largo, horiz);
        if (!casillas) return;
        let tocadas = 0;
        for (const c of casillas) {
          if (flota.tiros[c] === 1) return; // hay agua: imposible
          if (flota.tiros[c] === 2) {
            if (heridas.indexOf(c) < 0) return; // es de un barco ya hundido
            tocadas++;
          }
        }
        if (heridas.length && !tocadas) return; // si hay heridas, solo cuenta lo que las toca
        const valor = heridas.length ? Math.pow(20, tocadas) : 1;
        casillas.forEach(function (c) { if (!flota.tiros[c]) peso[c] += valor; });
      });
    }
  });
  let mejor = [];
  let maximo = 0;
  libres.forEach(function (i) {
    if (peso[i] > maximo + 1e-9) { maximo = peso[i]; mejor = [i]; }
    else if (Math.abs(peso[i] - maximo) < 1e-9) mejor.push(i);
  });
  return mejor.length ? azar(mejor) : azar(libres);
}

/* ---------- Final ---------- */

function ganar() {
  fase = "fin";
  Efectos.alarma(false);
  tablerosEl.classList.remove("tu-turno");
  const racha = (Number(localStorage.getItem(CLAVE_RACHA)) || 0) + 1;
  localStorage.setItem(CLAVE_RACHA, racha);
  const rangoAntes = pintarMarcador();
  localStorage.setItem(CLAVE_ANCLAS, (Number(localStorage.getItem(CLAVE_ANCLAS)) || 0) + ANCLAS[nivel]);
  const anterior = Number(localStorage.getItem(CLAVE_RECORD)) || Infinity;
  if (disparos < anterior) {
    localStorage.setItem(CLAVE_RECORD, disparos);
    mensajeEl.textContent = "🏆 ¡Hundiste toda su flota en " + disparos + " disparos! Nuevo récord";
    Efectos.sonido("record");
    Efectos.confeti(180);
  } else {
    mensajeEl.textContent = "⚓ ¡Victoria! Hundiste toda su flota en " + disparos + " disparos";
    Efectos.sonido("ganar");
    Efectos.confeti(110);
  }
  pintarTodo();
  Efectos.ambiente("var(--verde)", 0.1);
  const rango = pintarMarcador();
  acabar(disparos <= 40 ? 3 : disparos <= 52 ? 2 : 1, racha, rango !== rangoAntes ? "🎖️ ¡Asciendes a " + rango + "!" : "+" + ANCLAS[nivel] + " ⚓");
}

function perder() {
  fase = "fin";
  Efectos.alarma(false);
  tablerosEl.classList.remove("tu-turno");
  pintarTodo(); // enseña dónde estaban sus barcos
  mensajeEl.textContent = "💀 La máquina hundió tu flota. Mira dónde estaban sus barcos";
  Efectos.sonido("perder");
  Efectos.sacudir();
  Efectos.ambiente("var(--rojo)", 0.25);
  localStorage.setItem(CLAVE_RACHA, 0);
  const faltaban = quedan(flotaMaquina);
  acabar(0, 0, faltaban === 1 ? "¡Casi! Solo te quedaba un barco" : "Te quedaban " + faltaban + " barcos por hundir");
}

function acabar(estrellas, racha, nota) {
  const esta = miFlota;
  setTimeout(function () {
    if (miFlota !== esta) return;
    Vida.estrellas(estrellasEl, estrellas, 3);
    Vida.final(cartelEl, {
      datos: [["Disparos", disparos], ["Puntería", (disparos ? Math.round((aciertos / disparos) * 100) : 0) + "%"], ["Victorias seguidas", racha]],
      nota: nota, alPulsar: empezarColocacion,
    });
    document.getElementById("controles-batalla").classList.add("oculto");
    resultadoEl.classList.remove("oculto");
    Vida.aLaVista(resultadoEl);
  }, 900);
}

document.getElementById("nueva").addEventListener("click", function () {
  Efectos.sonido("clic");
  empezarColocacion();
});

function pintarNivel() {
  nivelesEl.querySelectorAll("button").forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.nivel === nivel); });
}
nivelesEl.addEventListener("click", function (e) {
  const b = e.target.closest("button");
  if (!b) return;
  nivel = b.dataset.nivel;
  localStorage.setItem(CLAVE_NIVEL, nivel);
  Efectos.sonido("clic");
  pintarNivel();
});

pintarNivel();
empezarColocacion();
