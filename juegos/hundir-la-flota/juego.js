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
const PAUSA_MAQUINA = 1100; // ms entre disparos de la máquina

// Elementos de la página
const tablerosEl = document.getElementById("tableros");
const enemigoEl = document.getElementById("tablero-enemigo");
const mioEl = document.getElementById("tablero-mio");
const flotaEnemigaEl = document.getElementById("flota-enemiga");
const disparosEl = document.getElementById("disparos");
const misBarcosEl = document.getElementById("mis-barcos");
const recordEl = document.getElementById("record");
const mensajeEl = document.getElementById("mensaje");
const nivelEl = document.getElementById("nivel");
const botonGirar = document.getElementById("girar");
const botonEmpezar = document.getElementById("empezar");

// Estado
let fase;            // "colocar", "batalla" o "fin"
let turno;           // "jugador" o "maquina"
let miFlota, flotaMaquina;
let colocados;       // al colocar: casillas de cada barco o null
let horizontal = true;
let disparos = 0;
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

function pintarMar(el, flota, verBarcos, ultimo) {
  const hijos = el.children;
  for (let i = 0; i < TAM * TAM; i++) {
    const c = hijos[i];
    const n = flota ? flota.mapa[i] : 0;
    const tiro = flota ? flota.tiros[i] : 0;
    let clase = "casilla";
    if (verBarcos && n) clase += " barco";
    if (tiro === 1) clase += " agua";
    if (tiro === 2) clase += " tocado";
    if (tiro === 2 && flota.barcos[n - 1].hundido) clase += " hundido";
    if (i === ultimo) clase += " ultimo";
    // Dibujo del barco: proa, centro o popa, en horizontal o en vertical
    const barco = n ? flota.barcos[n - 1] : null;
    if (barco && (verBarcos || barco.hundido)) {
      const cs = barco.casillas.slice().sort(function (a, b) { return a - b; });
      const k = cs.indexOf(i);
      clase += " parte " + (cs[1] - cs[0] === 1 ? "h" : "v") + (k === 0 ? " proa" : k === cs.length - 1 ? " popa" : " medio");
    }
    c.className = clase;
    // Humo saliendo de los barcos hundidos
    const humo = c.querySelector(".humo");
    if (tiro === 2 && barco && barco.hundido) { if (!humo) c.insertAdjacentHTML("beforeend", '<i class="humo"></i><i class="humo h2"></i>'); }
    else if (humo) c.querySelectorAll(".humo").forEach(function (h) { h.remove(); });
  }
}

function pintarListaEnemiga() {
  flotaEnemigaEl.innerHTML = "";
  flotaMaquina.barcos.forEach(function (b) {
    const li = document.createElement("li");
    if (b.hundido) li.className = "hundido";
    li.innerHTML = '<span class="piezas">' + "<i></i>".repeat(b.largo) + "</span>" + b.nombre;
    flotaEnemigaEl.appendChild(li);
  });
}

function pintarMarcador() {
  disparosEl.textContent = disparos;
  misBarcosEl.textContent = miFlota ? quedan(miFlota) : BARCOS.length;
  const r = localStorage.getItem(CLAVE_RECORD);
  recordEl.textContent = r ? r : "—";
}

/* ---------- Fase 1: colocar los barcos ---------- */

function empezarColocacion() {
  clearTimeout(temporizador);
  Efectos.alarma(false);
  fase = "colocar";
  colocados = BARCOS.map(function () { return null; });
  miFlota = null;
  disparos = 0;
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

function pintarColocacion(previa) {
  const mapa = mapaColocados(-1);
  const hijos = mioEl.children;
  for (let i = 0; i < TAM * TAM; i++) hijos[i].className = "casilla" + (mapa[i] ? " barco" : "");
  if (previa) {
    previa.casillas.forEach(function (i) { hijos[i].classList.add(previa.vale ? "previa" : "previa-mal"); });
  }
  const n = barcoActual();
  botonEmpezar.disabled = n !== -1;
  mensajeEl.textContent = n === -1
    ? "¡Flota lista! Elige el nivel y pulsa «¡A jugar!»"
    : "Coloca tu " + BARCOS[n].nombre + " (" + BARCOS[n].largo + " casillas)";
}

// Vista previa de dónde iría el barco (con ratón)
mioEl.addEventListener("pointermove", function (e) {
  if (fase !== "colocar" || e.pointerType !== "mouse") return;
  const el = e.target.closest(".casilla");
  const n = barcoActual();
  if (!el || n === -1) return;
  const inicio = Number(el.dataset.i);
  if (colocados.some(function (c) { return c && c.indexOf(inicio) >= 0; })) return pintarColocacion();
  const casillas = casillasBarco(inicio, BARCOS[n].largo, horizontal);
  if (!casillas) {
    // Se sale: enseña en rojo lo que cabe
    const visibles = [];
    for (let k = 0; k < BARCOS[n].largo; k++) {
      const f = fila(inicio) + (horizontal ? 0 : k);
      const c = columna(inicio) + (horizontal ? k : 0);
      if (f < TAM && c < TAM) visibles.push(f * TAM + c);
    }
    return pintarColocacion({ casillas: visibles, vale: false });
  }
  pintarColocacion({ casillas: casillas, vale: cabe(mapaColocados(-1), casillas) });
});

mioEl.addEventListener("pointerleave", function () {
  if (fase === "colocar") pintarColocacion();
});

let puestoEn = -9999;
mioEl.addEventListener("click", function (e) {
  if (fase !== "colocar") return;
  const el = e.target.closest(".casilla");
  if (!el) return;
  const i = Number(el.dataset.i);

  // Tocar un barco ya puesto lo quita
  const puesto = colocados.findIndex(function (c) { return c && c.indexOf(i) >= 0; });
  if (puesto >= 0) {
    if (performance.now() - puestoEn < 450) return; // un doble toque no quita el barco recién puesto
    colocados[puesto] = null;
    Efectos.sonido("clic");
    return pintarColocacion();
  }

  const n = barcoActual();
  if (n === -1) return;
  const casillas = casillasBarco(i, BARCOS[n].largo, horizontal);
  if (cabe(mapaColocados(-1), casillas)) {
    colocados[n] = casillas;
    puestoEn = performance.now();
    Efectos.sonido("carta");
    pintarColocacion();
  } else {
    Efectos.sonido("fallo");
    mensajeEl.textContent = !casillas ? "Ahí no cabe: se sale del mar" : "Ahí no: los barcos no se pueden tocar";
  }
});

botonGirar.addEventListener("click", function () {
  horizontal = !horizontal;
  botonGirar.querySelector("b").textContent = horizontal ? "horizontal" : "vertical";
  Efectos.sonido("clic");
});

document.getElementById("azar").addEventListener("click", function () {
  if (fase !== "colocar") return;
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
  disparos = 0;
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
  pintarMar(enemigoEl, flotaMaquina, fase === "fin", ultimoEnemigo);
  pintarMar(mioEl, miFlota, true, ultimoMio);
  pintarListaEnemiga();
  pintarMarcador();
}

function darTurno(quien, texto) {
  turno = quien;
  tablerosEl.classList.toggle("tu-turno", quien === "jugador");
  if (texto) mensajeEl.textContent = texto;
  if (quien === "maquina") temporizador = setTimeout(turnoMaquina, PAUSA_MAQUINA + 150);
}

enemigoEl.addEventListener("click", function (e) {
  if (fase !== "batalla" || turno !== "jugador") return;
  const el = e.target.closest(".casilla");
  if (!el) return;
  const i = Number(el.dataset.i);
  if (flotaMaquina.tiros[i]) return; // ya disparada

  disparos++;
  ultimoEnemigo = i;
  const r = disparar(flotaMaquina, i);
  pintarTodo();
  efectoDisparo(el, r, true);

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
});

function turnoMaquina() {
  if (fase !== "batalla") return;
  const i = elegirDisparo(miFlota, nivelEl.value);
  ultimoMio = i;
  const r = disparar(miFlota, i);
  pintarTodo();
  efectoDisparo(mioEl.children[i], r, false);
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

function efectoDisparo(el, r, esMio) {
  const caja = el.getBoundingClientRect();
  if (r.resultado === "agua") {
    Efectos.sonido("agua");
    Efectos.chispas(caja.left + caja.width / 2, caja.top + caja.height / 2, "#bff6ff");
    return;
  }
  Efectos.chispas(caja.left + caja.width / 2, caja.top + caja.height / 2, "#ffb020");
  Efectos.chispas(caja.left + caja.width / 2, caja.top + caja.height / 2, esMio ? "#ff4fd8" : "#ff3b4e");
  Efectos.sonido("tocado");
  if (r.resultado === "hundido") {
    Efectos.sacudir();
    Efectos.vibrar(esMio ? 60 : [80, 40, 120]);
    setTimeout(function () { Efectos.sonido(esMio ? "combo" : "fallo", 3); }, 200);
  } else {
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
}

document.getElementById("nueva").addEventListener("click", function () {
  Efectos.sonido("clic");
  empezarColocacion();
});

empezarColocacion();
