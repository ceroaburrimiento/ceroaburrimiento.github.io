/* =========================================================
   BUSCAMINAS
   - Destapa todas las casillas sin mina.
   - El número dice cuántas minas hay alrededor (8 casillas).
   - El primer toque siempre es seguro: las minas se colocan
     después, lejos de donde has tocado.
   - Bandera: clic derecho, mantener pulsado o el botón Bandera.
   - Tocar un número con todas sus banderas destapa lo de alrededor.
   - Cuanto más cerca del final, más tensión.
   ========================================================= */

const NIVELES = {
  facil: { columnas: 9, filas: 9, minas: 10 },
  medio: { columnas: 10, filas: 14, minas: 22 },
  dificil: { columnas: 12, filas: 18, minas: 40 },
};
const PULSACION_LARGA = 420; // ms para poner bandera manteniendo el dedo

const ICONO_BANDERA = '<svg viewBox="0 0 24 24"><path d="M7 21V4M7 4h11l-3 4 3 4H7"/></svg>';
const ICONO_MINA =
  '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="5.5" fill="currentColor" fill-opacity=".3"/>' +
  '<path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1"/></svg>';

// Elementos de la página
const tableroEl = document.getElementById("tablero");
const minasEl = document.getElementById("minas");
const tiempoEl = document.getElementById("tiempo");
const recordEl = document.getElementById("record");
const mensajeEl = document.getElementById("mensaje");
const nivelEl = document.getElementById("nivel");
const botonBandera = document.getElementById("modo-bandera");

// Estado
let config, casillas, celdasEl, minasColocadas, terminado, destapadas, banderas;
let segundos, reloj, modoBandera = false;

function clave() {
  return "buscaminas-record-" + nivelEl.value;
}

function pintarRecord() {
  const r = localStorage.getItem(clave());
  recordEl.textContent = r ? r + " s" : "—";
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
  clearInterval(reloj);
  reloj = null;
  tiempoEl.textContent = "0";
  mensajeEl.textContent = "El primer toque siempre es seguro";

  tableroEl.innerHTML = "";
  tableroEl.className = "tablero";
  tableroEl.style.setProperty("--columnas", config.columnas);
  tableroEl.style.setProperty("--filas", config.filas);
  celdasEl = [];
  casillas.forEach(function (c, i) {
    const b = document.createElement("button");
    b.className = "casilla";
    b.dataset.i = i;
    b.setAttribute("aria-label", "Casilla tapada");
    tableroEl.appendChild(b);
    celdasEl.push(b);
  });
  pintarMarcador();
  pintarRecord();
  Efectos.ambiente("var(--verde)", 0.05);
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

// Coloca las minas al azar, pero nunca en la casilla tocada ni a su alrededor
function colocarMinas(primera) {
  const prohibidas = new Set(vecinas(primera).concat([primera]));
  const libres = [];
  for (let i = 0; i < casillas.length; i++) if (!prohibidas.has(i)) libres.push(i);
  for (let k = 0; k < config.minas; k++) {
    const j = k + Math.floor(Math.random() * (libres.length - k));
    const t = libres[k];
    libres[k] = libres[j];
    libres[j] = t;
    casillas[libres[k]].mina = true;
  }
  casillas.forEach(function (c, i) {
    c.vecinas = vecinas(i).filter(function (v) { return casillas[v].mina; }).length;
  });
  minasColocadas = true;
  reloj = setInterval(function () {
    if (document.hidden) return; // si no miras, el reloj se para
    segundos++;
    tiempoEl.textContent = segundos;
  }, 1000);
}

/* ---------- Jugar ---------- */

function destapar(i) {
  if (terminado) return;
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
  let cuantas = 0;
  while (pendientes.length) {
    const j = pendientes.pop();
    const cj = casillas[j];
    if (cj.destapada || cj.bandera) continue;
    cj.destapada = true;
    destapadas++;
    cuantas++;
    pintarCasilla(j);
    if (cj.vecinas === 0) vecinas(j).forEach(function (v) { if (!casillas[v].destapada) pendientes.push(v); });
  }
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
  if (puestas !== c.vecinas) return;
  alrededor.forEach(function (v) {
    if (!terminado && !casillas[v].destapada && !casillas[v].bandera) destapar(v);
  });
}

function ponerBandera(i) {
  if (terminado) return;
  const c = casillas[i];
  if (c.destapada) return;
  c.bandera = !c.bandera;
  banderas += c.bandera ? 1 : -1;
  Efectos.sonido("bandera");
  Efectos.vibrar(15);
  pintarCasilla(i);
  pintarMarcador();
}

function pintarCasilla(i) {
  const c = casillas[i];
  const el = celdasEl[i];
  el.className = "casilla";
  el.innerHTML = "";
  if (c.destapada) {
    el.classList.add("destapada");
    if (c.vecinas) {
      el.textContent = c.vecinas;
      el.classList.add("n" + c.vecinas);
    }
    el.setAttribute("aria-label", c.vecinas ? c.vecinas + " minas alrededor" : "Vacía");
  } else if (c.bandera) {
    el.classList.add("bandera");
    el.innerHTML = ICONO_BANDERA;
    el.setAttribute("aria-label", "Bandera");
  } else {
    el.setAttribute("aria-label", "Casilla tapada");
  }
}

function pintarMarcador() {
  minasEl.textContent = config.minas - banderas;
}

/* ---------- Final ---------- */

function explotar(i) {
  terminado = true;
  clearInterval(reloj);
  casillas.forEach(function (c, j) {
    const el = celdasEl[j];
    if (c.mina && !c.bandera) {
      el.className = "casilla destapada mina";
      el.innerHTML = ICONO_MINA;
    } else if (!c.mina && c.bandera) {
      el.classList.add("error"); // bandera mal puesta
    }
  });
  const el = celdasEl[i];
  el.classList.add("explotada");
  const caja = el.getBoundingClientRect();
  Efectos.chispas(caja.left + caja.width / 2, caja.top + caja.height / 2, "#ff3b4e");
  Efectos.sonido("choque");
  Efectos.sacudir();
  Efectos.vibrar([120, 60, 200]);
  Efectos.ambiente("var(--rojo)", 0.6);
  mensajeEl.textContent = "💥 ¡Boom! Pisaste una mina";
  setTimeout(function () { Efectos.ambiente("var(--rojo)", 0.15); }, 1200);
}

function comprobarVictoria() {
  if (destapadas !== casillas.length - config.minas) return;
  terminado = true;
  clearInterval(reloj);
  tableroEl.classList.add("ganado");
  // Pone bandera en todas las minas
  casillas.forEach(function (c, i) {
    if (c.mina && !c.bandera) {
      c.bandera = true;
      pintarCasilla(i);
    }
  });
  banderas = config.minas;
  pintarMarcador();

  const anterior = Number(localStorage.getItem(clave())) || Infinity;
  if (segundos < anterior) {
    localStorage.setItem(clave(), segundos);
    mensajeEl.textContent = "🏆 ¡Campo limpio en " + segundos + " s! Nuevo récord";
    Efectos.sonido("record");
    Efectos.confeti(180);
  } else {
    mensajeEl.textContent = "✨ ¡Campo limpio en " + segundos + " s!";
    Efectos.sonido("ganar");
    Efectos.confeti(100);
  }
  pintarRecord();
  Efectos.ambiente("var(--verde)", 0.1);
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
  botonBandera.querySelector("span").textContent = "Bandera: " + (modoBandera ? "sí" : "no");
  Efectos.sonido("clic");
});

document.getElementById("nuevo").addEventListener("click", function () {
  Efectos.sonido("clic");
  nuevaPartida();
});
nivelEl.addEventListener("change", nuevaPartida);

nuevaPartida();
