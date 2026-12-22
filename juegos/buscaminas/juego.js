/* =========================================================
   BUSCAMINAS
   - Destapa todas las casillas sin mina.
   - El número dice cuántas minas hay alrededor (8 casillas).
   - El primer toque siempre es seguro: las minas se colocan
     después, lejos de donde has tocado.
   - Bandera: clic derecho, mantener pulsado o el botón Bandera.
   - Tocar un número con todas sus banderas destapa lo de alrededor.
   - Todos los campos se resuelven pensando: antes de empezar,
     un «jugador» interno comprueba que no hace falta adivinar.
   - Tres estrellas por nivel: limpiar el campo y hacerlo rápido.
   - Los dibujos y las explosiones están en dibujos.js.
   ========================================================= */

const NIVELES = {
  // metas: segundos para la 2.ª y la 3.ª estrella (la 1.ª es limpiar el campo)
  facil: { columnas: 9, filas: 9, minas: 10, metas: [90, 45] },
  medio: { columnas: 10, filas: 14, minas: 22, metas: [240, 130] },
  dificil: { columnas: 12, filas: 18, minas: 40, metas: [480, 280] },
};
const PULSACION_LARGA = 330; // ms para poner bandera manteniendo el dedo

// Elementos de la página
const tableroEl = document.getElementById("tablero");
const minasEl = document.getElementById("minas");
const tiempoEl = document.getElementById("tiempo");
const recordEl = document.getElementById("record");
const mensajeEl = document.getElementById("mensaje");
const nivelEl = document.getElementById("nivel");
const botonBandera = document.getElementById("modo-bandera");
const resultadoEl = document.getElementById("resultado");
const manejoEl = document.getElementById("manejo");
const estrellasEl = document.getElementById("estrellas");
const metaEl = document.getElementById("meta");

// Estado
let config, casillas, celdasEl, minasColocadas, terminado, destapadas, banderas;
let segundos, modoBandera = false;
let partidaId = 0;  // cambia en cada partida: así una explosión a medias no molesta a la siguiente
const reloj = Vida.reloj(document.getElementById("pausa"), document.getElementById("cartel"), function () {
  segundos++;
  tiempoEl.textContent = segundos;
});

function clave() {
  return "buscaminas-record-" + nivelEl.value;
}

function pintarRecord() {
  const r = localStorage.getItem(clave());
  recordEl.textContent = r ? r + " s" : "—";
  pintarMetas();
}

/* ---------- Estrellas ---------- */

function estrellasDe(s) {
  if (!s) return 0;
  return 1 + (s <= config.metas[0] ? 1 : 0) + (s <= config.metas[1] ? 1 : 0);
}

function pintarMetas() {
  const n = estrellasDe(Number(localStorage.getItem(clave())));
  Vida.estrellas(estrellasEl, n);
  metaEl.textContent = n === 0 ? "Limpia el campo para la primera estrella"
    : n === 3 ? "¡Nivel dominado!"
    : "Bájalo a " + config.metas[n - 1] + " s para otra estrella";
}

/* ---------- Preparar ---------- */

function nuevaPartida() {
  config = NIVELES[nivelEl.value];
  casillas = [];
  for (let i = 0; i < config.columnas * config.filas; i++) {
    casillas.push({ mina: false, vecinas: 0, destapada: false, bandera: false });
  }
  minasColocadas = false;
  terminado = false;
  destapadas = 0;
  banderas = 0;
  segundos = 0;
  partidaId++;
  reloj.parar();
  Polvo.parar();
  resultadoEl.hidden = true;
  manejoEl.hidden = false;
  tiempoEl.textContent = "0";
  mensajeEl.textContent = "El primer toque siempre es seguro";

  tableroEl.innerHTML = "";
  tableroEl.className = "tablero";
  tableroEl.style.setProperty("--columnas", config.columnas);
  tableroEl.style.setProperty("--filas", config.filas);
  celdasEl = [];
  casillas.forEach(function (c, i) {
    const b = document.createElement("button");
    b.className = "casilla losa-" + losaDe(i);
    b.dataset.i = i;
    b.setAttribute("aria-label", "Casilla tapada");
    tableroEl.appendChild(b);
    celdasEl.push(b);
  });
  pintarMarcador();
  pintarRecord();
  Efectos.ambiente("var(--verde)", 0.05);
}

// Qué dibujo de losa le toca a cada casilla (siempre el mismo)
function losaDe(i) { return 1 + ((i * 7 + Math.floor(i / 5) * 3) % 4); }

function distancia(a, b) {
  return Math.hypot((a % config.columnas) - (b % config.columnas), Math.floor(a / config.columnas) - Math.floor(b / config.columnas));
}

function vecinas(i) {
  const c = i % config.columnas;
  const f = Math.floor(i / config.columnas);
  const lista = [];
  for (let df = -1; df <= 1; df++) {
    for (let dc = -1; dc <= 1; dc++) {
      if (!dc && !df) continue;
      const cc = c + dc;
      const ff = f + df;
      if (cc >= 0 && cc < config.columnas && ff >= 0 && ff < config.filas) lista.push(ff * config.columnas + cc);
    }
  }
  return lista;
}

// Pone minas al azar, pero nunca en la casilla tocada ni a su alrededor
function repartir(primera, alrededor) {
  const prohibidas = new Set(alrededor[primera].concat([primera]));
  const libres = [];
  for (let i = 0; i < casillas.length; i++) if (!prohibidas.has(i)) libres.push(i);
  const minas = new Uint8Array(casillas.length);
  for (let k = 0; k < config.minas; k++) {
    const j = k + Math.floor(Math.random() * (libres.length - k));
    const t = libres[k];
    libres[k] = libres[j];
    libres[j] = t;
    minas[libres[k]] = 1;
  }
  return minas;
}

// Juega el campo solo con lógica. Devuelve cuántas casillas se quedan sin poder saberse (0 = perfecto)
function sinSaber(minas, primera, alrededor) {
  const total = minas.length;
  const numero = alrededor.map(function (l) { return l.reduce(function (s, v) { return s + minas[v]; }, 0); });
  const visto = new Uint8Array(total); // 0 = tapada, 1 = destapada, 2 = seguro que es mina
  let tapadas = total - config.minas;
  const cola = [primera];
  function abrir() {
    while (cola.length) {
      const j = cola.pop();
      if (visto[j]) continue;
      visto[j] = 1;
      tapadas--;
      if (!numero[j]) alrededor[j].forEach(function (v) { if (!visto[v]) cola.push(v); });
    }
  }
  abrir();
  let avanza = true;
  while (avanza && tapadas) {
    avanza = false;
    const pistas = []; // «entre estas casillas hay tantas minas»
    for (let i = 0; i < total; i++) {
      if (visto[i] !== 1 || !numero[i]) continue;
      let faltan = numero[i];
      const dudas = [];
      alrededor[i].forEach(function (v) { if (visto[v] === 2) faltan--; else if (!visto[v]) dudas.push(v); });
      if (!dudas.length) continue;
      if (!faltan) { dudas.forEach(function (v) { cola.push(v); }); avanza = true; abrir(); }
      else if (faltan === dudas.length) { dudas.forEach(function (v) { visto[v] = 2; }); avanza = true; }
      else pistas.push({ i: i, dudas: dudas, faltan: faltan });
    }
    if (avanza) continue;
    // Comparar dos pistas cercanas: si una está dentro de la otra, lo que sobra se sabe
    for (let a = 0; a < pistas.length && !avanza; a++) {
      for (let b = 0; b < pistas.length && !avanza; b++) {
        const A = pistas[a], B = pistas[b];
        if (a === b || A.dudas.length >= B.dudas.length) continue;
        if (!A.dudas.every(function (v) { return B.dudas.includes(v); })) continue;
        const resto = B.dudas.filter(function (v) { return !A.dudas.includes(v); });
        const minasResto = B.faltan - A.faltan;
        if (minasResto === 0) { resto.forEach(function (v) { cola.push(v); }); abrir(); avanza = true; }
        else if (minasResto === resto.length) { resto.forEach(function (v) { visto[v] = 2; }); avanza = true; }
      }
    }
  }
  return tapadas;
}

// Prueba campos hasta dar con uno que se resuelva sin adivinar
function colocarMinas(primera) {
  const alrededor = casillas.map(function (c, i) { return vecinas(i); });
  const limite = performance.now() + 700;
  let mejor = null, menos = Infinity;
  do {
    const minas = repartir(primera, alrededor);
    const quedan = sinSaber(minas, primera, alrededor);
    if (quedan < menos) { menos = quedan; mejor = minas; }
  } while (menos && performance.now() < limite);
  casillas.forEach(function (c, i) {
    c.mina = !!mejor[i];
    c.vecinas = alrededor[i].filter(function (v) { return mejor[v]; }).length;
  });
  minasColocadas = true;
  reloj.empezar();
}

/* ---------- Jugar ---------- */

function destapar(i) {
  if (terminado || reloj.pausado) return;
  const c = casillas[i];
  if (c.bandera) return;
  if (c.destapada) {
    abrirAlrededor(i);
    return;
  }
  if (!minasColocadas) {
    colocarMinas(i);
    mensajeEl.textContent = "¡Suerte!";
  }
  if (c.mina) {
    explotar(i);
    return;
  }

  // Si es un 0, se destapa sola toda la zona vacía de alrededor
  const pendientes = [i];
  const abiertas = [];
  let cuantas = 0;
  while (pendientes.length) {
    const j = pendientes.pop();
    const cj = casillas[j];
    if (cj.destapada || cj.bandera) continue;
    cj.destapada = true;
    destapadas++;
    cuantas++;
    abiertas.push(j);
    if (cj.vecinas === 0) vecinas(j).forEach(function (v) { if (!casillas[v].destapada) pendientes.push(v); });
  }
  // Las losas saltan en ola desde donde has tocado
  abiertas.forEach(function (j, k) {
    pintarCasilla(j);
    const d = distancia(i, j);
    celdasEl[j].style.setProperty("--ola", Math.min(0.42, d * 0.035).toFixed(3) + "s");
    if (k < 26) { const id = partidaId; setTimeout(function () { if (id === partidaId) Polvo.cavar(celdasEl[j], abiertas.length > 8 ? 2 : 5); }, Math.min(420, d * 35)); }
  });
  repasarNumeros(abiertas);
  Efectos.vibrar(8);
  Efectos.sonido("destapar", Math.min(10, cuantas));
  comprobarVictoria();
  actualizarAmbiente();
}

// Tocar un número que ya tiene todas sus banderas: destapa el resto de alrededor
function abrirAlrededor(i) {
  const c = casillas[i];
  if (!c.vecinas) return;
  const alrededor = vecinas(i);
  const puestas = alrededor.filter(function (v) { return casillas[v].bandera; }).length;
  if (puestas !== c.vecinas) {
    // Todavía no: se iluminan las casillas a las que se refiere el número
    alrededor.forEach(function (v) {
      const el = celdasEl[v];
      if (casillas[v].destapada || casillas[v].bandera) return;
      el.classList.remove("mira");
      void el.offsetWidth;
      el.classList.add("mira");
    });
    return;
  }
  alrededor.forEach(function (v) {
    if (!terminado && !casillas[v].destapada && !casillas[v].bandera) destapar(v);
  });
}

// Los números que ya tienen todas sus banderas se apagan: menos cosas que mirar
function repasarNumeros(lista) {
  const cerca = new Set();
  lista.forEach(function (i) { cerca.add(i); vecinas(i).forEach(function (v) { cerca.add(v); }); });
  cerca.forEach(function (i) {
    if (!casillas[i].destapada || !casillas[i].vecinas) return;
    const puestas = vecinas(i).filter(function (v) { return casillas[v].bandera; }).length;
    celdasEl[i].classList.toggle("hecho", puestas === casillas[i].vecinas);
  });
}

function ponerBandera(i) {
  if (terminado || reloj.pausado) return;
  const c = casillas[i];
  if (c.destapada) return;
  c.bandera = !c.bandera;
  banderas += c.bandera ? 1 : -1;
  Efectos.sonido("bandera");
  Efectos.vibrar(15);
  pintarCasilla(i);
  repasarNumeros([i]);
  pintarMarcador();
}

function pintarCasilla(i) {
  const c = casillas[i];
  const el = celdasEl[i];
  el.className = "casilla losa-" + losaDe(i);
  el.innerHTML = "";
  if (c.destapada) {
    el.classList.add("destapada");
    if (c.vecinas) {
      el.innerHTML = "<b>" + c.vecinas + "</b>";
      el.classList.add("n" + c.vecinas);
    }
    el.setAttribute("aria-label", c.vecinas ? c.vecinas + " minas alrededor" : "Vacía");
  } else if (c.bandera) {
    el.classList.add("bandera");
    el.setAttribute("aria-label", "Bandera");
  } else {
    el.setAttribute("aria-label", "Casilla tapada");
  }
}

function pintarMarcador() {
  minasEl.textContent = config.minas - banderas;
}

/* ---------- Final ---------- */

function mostrarResultado(titulo, datos, nota) {
  resultadoEl.innerHTML = "<h2></h2>";
  resultadoEl.firstChild.textContent = titulo;
  Vida.final(resultadoEl, { datos: datos, nota: nota, alPulsar: otraVez });
  resultadoEl.classList.remove("vida-final");
  manejoEl.hidden = true;
  resultadoEl.hidden = false;
  const boton = resultadoEl.querySelector(".vida-otra");
  boton.focus({ preventScroll: true });
  Vida.aLaVista(resultadoEl);
}

function explotar(i) {
  terminado = true;
  reloj.parar();
  const id = partidaId;
  const racha = Number(localStorage.getItem("buscaminas-racha")) || 0;
  localStorage.setItem("buscaminas-racha", 0);

  const minas = [];
  casillas.forEach(function (c, j) {
    if (c.mina && !c.bandera) minas.push(j);
    else if (!c.mina && c.bandera) celdasEl[j].classList.add("error"); // bandera mal puesta
  });
  // Explotan en cadena, de la más cercana a la más lejana
  minas.sort(function (a, b) { return distancia(i, a) - distancia(i, b); });
  const paso = Vida.reducido ? 0 : Math.min(85, 1500 / minas.length);
  minas.forEach(function (j, k) {
    const el = celdasEl[j];
    el.className = "casilla destapada mina"; // se ven todas al momento…
    setTimeout(function () { // …y van saltando por los aires
      if (id !== partidaId) return;
      el.classList.add("explotada");
      Polvo.explotar(el, k === 0);
      if (k && k % 3 === 0) Efectos.sonido("tocado");
    }, k ? 260 + k * paso : 0);
  });

  Efectos.sonido("choque");
  Efectos.sacudir();
  Efectos.vibrar([120, 60, 200]);
  Efectos.ambiente("var(--rojo)", 0.6);
  mensajeEl.textContent = "💥 ¡Boom! Pisaste una mina";
  const quedaban = casillas.length - config.minas - destapadas;
  setTimeout(function () {
    if (id !== partidaId) return;
    Efectos.ambiente("var(--rojo)", 0.15);
    mostrarResultado("💥 ¡Boom!", [
      ["Limpiado", Math.floor((destapadas / (casillas.length - config.minas)) * 100) + "%"],
      ["Segundos", segundos],
    ], quedaban <= 12 ? (quedaban === 1 ? "¡Qué rabia! Solo te quedaba 1 casilla" : "¡Casi! Solo te quedaban " + quedaban + " casillas")
      : racha > 1 ? "Adiós a tu racha de " + racha : "Fíjate en los números: siempre dan la pista");
  }, Vida.reducido ? 300 : 700 + minas.length * paso);
}

function comprobarVictoria() {
  if (destapadas !== casillas.length - config.minas) return;
  terminado = true;
  reloj.parar();
  tableroEl.classList.add("ganado");
  // Pone bandera en todas las minas y salen flores donde no hay nada
  let vacias = 0;
  casillas.forEach(function (c, i) {
    if (c.mina && !c.bandera) {
      c.bandera = true;
      pintarCasilla(i);
    }
    if (!c.mina && !c.vecinas) {
      celdasEl[i].classList.add("flor-" + (1 + (i * 5) % 3));
      celdasEl[i].style.setProperty("--ola", (0.2 + (vacias++ % 14) * 0.06).toFixed(2) + "s");
    }
  });
  banderas = config.minas;
  pintarMarcador();

  const tiempo = Math.max(1, segundos);
  const anterior = Number(localStorage.getItem(clave())) || Infinity;
  const antes = estrellasDe(anterior === Infinity ? 0 : anterior);
  const racha = (Number(localStorage.getItem("buscaminas-racha")) || 0) + 1;
  localStorage.setItem("buscaminas-racha", racha);
  const esRecord = tiempo < anterior;
  if (esRecord) {
    localStorage.setItem(clave(), tiempo);
    mensajeEl.textContent = "🏆 ¡Campo limpio en " + tiempo + " s! Nuevo récord";
    Efectos.sonido("record");
    Efectos.confeti(180);
  } else {
    mensajeEl.textContent = "✨ ¡Campo limpio en " + tiempo + " s!";
    Efectos.sonido("ganar");
    Efectos.confeti(100);
  }
  pintarRecord();
  if (estrellasDe(Number(localStorage.getItem(clave()))) > antes) estrellasEl.classList.add("nuevas");
  Efectos.ambiente("var(--verde)", 0.1);
  const id = partidaId, n = estrellasDe(tiempo);
  setTimeout(function () {
    if (id !== partidaId) return;
    mostrarResultado(esRecord ? "¡Nuevo récord! 🏆" : "¡Campo limpio!", [
      ["Segundos", tiempo], ["Mejor tiempo", Math.min(tiempo, anterior)], ["Racha", racha],
    ], n < 3 ? "Te han sobrado " + (tiempo - config.metas[n - 1]) + " s para otra estrella"
      : nivelEl.value === "dificil" ? "¡Tres estrellas! Eres de los buenos" : "¡Tres estrellas! Prueba un campo más grande");
  }, 900);
}

function otraVez() {
  Efectos.sonido("clic");
  nuevaPartida();
  tableroEl.scrollIntoView({ block: "nearest" });
}

// Cuanto menos queda por destapar, más tensión
function actualizarAmbiente() {
  if (terminado) return;
  const progreso = destapadas / (casillas.length - config.minas);
  const color = progreso > 0.8 ? "var(--rojo)" : progreso > 0.5 ? "var(--ambar)" : "var(--verde)";
  Efectos.ambiente(color, 0.05 + progreso * 0.5);
  if (progreso > 0.8 && progreso < 1) mensajeEl.textContent = "Ya casi… cuidado ahora 😬";
}

/* ---------- Controles ---------- */

let temporizadorLargo = null;
let fueLarga = false;

tableroEl.addEventListener("pointerdown", function (e) {
  const el = e.target.closest(".casilla");
  if (!el || e.button === 2) return;
  fueLarga = false;
  clearTimeout(temporizadorLargo);
  // Mantener pulsado = bandera
  temporizadorLargo = setTimeout(function () {
    fueLarga = true;
    ponerBandera(Number(el.dataset.i));
  }, PULSACION_LARGA);
});

["pointerup", "pointerleave", "pointercancel"].forEach(function (evento) {
  tableroEl.addEventListener(evento, function () { clearTimeout(temporizadorLargo); });
});

tableroEl.addEventListener("click", function (e) {
  const el = e.target.closest(".casilla");
  if (!el) return;
  if (fueLarga) { fueLarga = false; return; }
  const i = Number(el.dataset.i);
  if (modoBandera && !casillas[i].destapada) ponerBandera(i);
  else destapar(i);
});

tableroEl.addEventListener("contextmenu", function (e) {
  e.preventDefault();
  const el = e.target.closest(".casilla");
  if (!el) return;
  clearTimeout(temporizadorLargo);
  if (!fueLarga) ponerBandera(Number(el.dataset.i));
});

botonBandera.addEventListener("click", function () {
  modoBandera = !modoBandera;
  botonBandera.setAttribute("aria-pressed", modoBandera);
  tableroEl.classList.toggle("con-bandera", modoBandera);
  Efectos.sonido("clic");
});

document.getElementById("nuevo").addEventListener("click", function () {
  Efectos.sonido("clic");
  nuevaPartida();
});
nivelEl.addEventListener("change", nuevaPartida);

// Teclado: flechas para moverse, espacio o Intro para cavar, F para la bandera
document.addEventListener("keydown", function (e) {
  const i = celdasEl.indexOf(document.activeElement);
  if (i < 0) return;
  const c = i % config.columnas;
  const f = Math.floor(i / config.columnas);
  const a = { ArrowLeft: c > 0 && i - 1, ArrowRight: c < config.columnas - 1 && i + 1, ArrowUp: f > 0 && i - config.columnas, ArrowDown: f < config.filas - 1 && i + config.columnas }[e.key];
  if (/^Arrow/.test(e.key)) { e.preventDefault(); if (a !== false) celdasEl[a].focus(); }
  else if (e.key.toLowerCase() === "f") ponerBandera(i);
});

nuevaPartida();
