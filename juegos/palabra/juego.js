/* =========================================================
   PALABRA DEL DÍA
   - Adivina una palabra de 5 letras en 6 intentos.
   - Verde: letra en su sitio. Amarillo: está en otro sitio. Gris: no está.
   - "Del día": la misma palabra para todos, cambia a medianoche.
     Se guarda cómo vas, y la racha cuenta días seguidos acertados.
   - "Libre": palabras al azar, todas las que quieras.
   ========================================================= */

const LETRAS = 5;
const INTENTOS = 6;
const INICIO = new Date(2026, 11, 15); // día 1 de la palabra del día
// Cada idioma tiene su propia palabra del día
const SUFIJO = Idioma.codigo === "es" ? "" : "-" + Idioma.codigo;
const CLAVE_DIA = "palabra-dia" + SUFIJO;
const CLAVE_RACHA = "palabra-racha" + SUFIJO;
const CLAVE_RECORD = "palabra-record";
const CLAVE_ACERTADAS = "palabra-acertadas";
const CLAVE_ULTIMO = "palabra-ultimo-dia" + SUFIJO;
// La Ñ solo sale cuando se juega en español
const FILAS_TECLADO = Idioma.codigo === "es" ? ["QWERTYUIOP", "ASDFGHJKLÑ", "<ZXCVBNM>"] : ["QWERTYUIOP", "ASDFGHJKL", "<ZXCVBNM>"];
const ANIMOS = ["¡Increíble! 🤯", "¡Genial! 🔥", "¡Muy bien! ⭐", "¡Bien hecho! 👏", "¡Bien! 😄", "¡Por los pelos! 😅"];

const mensajeEl = document.getElementById("mensaje");
const rejillaEl = document.getElementById("rejilla");
const tecladoEl = document.getElementById("teclado");
const finalEl = document.getElementById("final");
const finalTextoEl = document.getElementById("final-texto");
const proximaEl = document.getElementById("proxima");
const botonDia = document.getElementById("modo-dia");
const botonLibre = document.getElementById("modo-libre");
const rachaEl = document.getElementById("racha");
const recordEl = document.getElementById("record");
const acertadasEl = document.getElementById("acertadas");

let modo = "dia";
let diaPartida;            // el día de la palabra que estás jugando (por si pasa la medianoche)
let solucion, intentos, actual, terminado, bloqueado;
let casillas = [];
let teclas = {};
let racha = Number(localStorage.getItem(CLAVE_RACHA)) || 0;
let record = Number(localStorage.getItem(CLAVE_RECORD)) || 0;
let acertadas = Number(localStorage.getItem(CLAVE_ACERTADAS)) || 0;

function hoy() {
  const ahora = new Date();
  const medianoche = new Date(ahora.getFullYear(), ahora.getMonth(), ahora.getDate());
  return Math.round((medianoche - INICIO) / 86400000);
}

function palabraDelDia(dia) {
  const n = PALABRAS.length;
  return PALABRAS[((dia % n) + n) % n];
}

// Quita tildes y pasa a mayúsculas (la Ñ se queda como está)
function normalizar(letra) {
  letra = letra.toUpperCase();
  if (letra === "Ñ") return letra;
  return letra.normalize("NFD").replace(/[̀-ͯ]/g, "");
}

/* ---------- Comprobar un intento ---------- */

function evaluar(intento, objetivo) {
  const res = Array(LETRAS).fill("gris");
  const quedan = {};
  for (let i = 0; i < LETRAS; i++) {
    if (intento[i] === objetivo[i]) res[i] = "verde";
    else quedan[objetivo[i]] = (quedan[objetivo[i]] || 0) + 1;
  }
  for (let i = 0; i < LETRAS; i++) {
    if (res[i] === "verde") continue;
    if (quedan[intento[i]]) {
      res[i] = "amarilla";
      quedan[intento[i]]--;
    }
  }
  return res;
}

/* ---------- Montar la pantalla ---------- */

function crearRejilla() {
  rejillaEl.innerHTML = "";
  casillas = [];
  for (let f = 0; f < INTENTOS; f++) {
    const fila = document.createElement("div");
    fila.className = "fila";
    casillas.push([]);
    for (let c = 0; c < LETRAS; c++) {
      const casilla = document.createElement("div");
      casilla.className = "casilla";
      fila.appendChild(casilla);
      casillas[f].push(casilla);
    }
    rejillaEl.appendChild(fila);
  }
}

function crearTeclado() {
  tecladoEl.innerHTML = "";
  teclas = {};
  FILAS_TECLADO.forEach(function (fila) {
    const filaEl = document.createElement("div");
    filaEl.className = "fila-teclas";
    fila.split("").forEach(function (l) {
      const t = document.createElement("button");
      t.className = "tecla";
      if (l === "<") {
        t.textContent = "ENVIAR";
        t.classList.add("ancha");
        t.addEventListener("click", enviar);
      } else if (l === ">") {
        t.textContent = "⌫";
        t.classList.add("ancha");
        t.setAttribute("aria-label", "Borrar");
        t.addEventListener("click", borrar);
      } else {
        t.textContent = l;
        t.addEventListener("click", function () { escribir(l); });
        teclas[l] = t;
      }
      filaEl.appendChild(t);
    });
    tecladoEl.appendChild(filaEl);
  });
}

function pintarMarcador() {
  rachaEl.textContent = racha;
  recordEl.textContent = record;
  acertadasEl.textContent = acertadas;
}

/* ---------- Partidas ---------- */

function cargar(nuevoModo) {
  if (bloqueado) return; // mientras giran las letras no se cambia de modo
  modo = nuevoModo;
  botonDia.classList.toggle("activa", modo === "dia");
  botonLibre.classList.toggle("activa", modo === "libre");
  crearRejilla();
  crearTeclado();
  intentos = [];
  actual = "";
  terminado = false;
  bloqueado = false;
  finalEl.classList.add("oculto");
  tecladoEl.classList.remove("oculto");

  if (modo === "dia") {
    const dia = hoy();
    diaPartida = dia;
    solucion = palabraDelDia(dia);
    const guardado = leerDia();
    if (guardado && guardado.dia === dia) {
      // Repinta lo que ya habías jugado hoy, sin animaciones
      guardado.intentos.forEach(function (p) {
        intentos.push(p);
        pintarFila(intentos.length - 1, p, false);
      });
      if (guardado.intentos.indexOf(solucion) >= 0 || guardado.intentos.length >= INTENTOS) {
        terminado = true;
        mostrarFinal(guardado.intentos.indexOf(solucion) >= 0, false);
        return;
      }
    }
    mensajeEl.textContent = intentos.length ? "Sigue: te quedan " + (INTENTOS - intentos.length) + " intentos" : "Palabra del día nº " + (dia + 1) + ": ¡a por ella!";
  } else {
    let p;
    do { p = PALABRAS[Math.floor(Math.random() * PALABRAS.length)]; } while (p === palabraDelDia(hoy()));
    solucion = p;
    mensajeEl.textContent = "Modo libre: palabra al azar";
  }
}

function leerDia() {
  try { return JSON.parse(localStorage.getItem(CLAVE_DIA)); } catch (e) { return null; }
}

function guardarDia() {
  if (modo !== "dia") return;
  localStorage.setItem(CLAVE_DIA, JSON.stringify({ dia: diaPartida, intentos: intentos }));
}

function escribir(letra) {
  if (terminado || bloqueado || actual.length >= LETRAS) return;
  actual += letra;
  const c = casillas[intentos.length][actual.length - 1];
  c.textContent = letra;
  c.classList.add("llena");
  Efectos.sonido("letra");
}

function borrar() {
  if (terminado || bloqueado || !actual.length) return;
  const c = casillas[intentos.length][actual.length - 1];
  c.textContent = "";
  c.classList.remove("llena");
  actual = actual.slice(0, -1);
}

// Diccionario del idioma (solo palabras reales). Se carga aparte para no pesar de más.
let validas = null;
(function () {
  const sc = document.createElement("script");
  sc.src = "validas-" + Idioma.codigo + ".js";
  sc.onload = function () {
    validas = new Set(String(window.VALIDAS_TXT || "").split(" "));
    PALABRAS.forEach(function (p) { validas.add(p); });
  };
  document.head.appendChild(sc);
})();

function esValida(p) {
  return !validas || validas.has(p); // si aún no cargó, no bloquea
}

function enviar() {
  if (terminado || bloqueado) return;
  if (actual.length < LETRAS) {
    avisar("Faltan letras");
    return;
  }
  if (!esValida(actual)) {
    avisar("No está en el diccionario");
    return;
  }
  const palabra = actual;
  intentos.push(palabra);
  actual = "";
  guardarDia();
  bloqueado = true;
  const fila = intentos.length - 1;
  pintarFila(fila, palabra, true);
  setTimeout(function () {
    bloqueado = false;
    const acierto = palabra === solucion;
    if (acierto || intentos.length >= INTENTOS) {
      terminado = true;
      bloqueado = true; // hasta que salga el resultado
      ganarOPerder(acierto, fila);
    } else {
      const quedan = INTENTOS - intentos.length;
      mensajeEl.textContent = quedan === 1 ? "¡Último intento! 😬" : "Te quedan " + quedan + " intentos";
      if (quedan === 1) Efectos.ambiente("var(--rosa)", 0.5);
    }
  }, LETRAS * 250 + 300);
}

function avisar(texto) {
  mensajeEl.textContent = texto;
  const fila = casillas[intentos.length][0].parentElement;
  fila.classList.remove("temblar");
  void fila.offsetWidth;
  fila.classList.add("temblar");
  Efectos.sonido("fallo");
  Efectos.vibrar(40);
}

// Colorea una fila (con giro de una en una si "animar")
function pintarFila(f, palabra, animar) {
  const res = evaluar(palabra, solucion);
  for (let i = 0; i < LETRAS; i++) {
    const c = casillas[f][i];
    c.textContent = palabra[i];
    const aplicar = function () {
      c.classList.add(res[i]);
      pintarTecla(palabra[i], res[i]);
      if (animar) Efectos.sonido("destapar", i + (res[i] === "verde" ? 6 : res[i] === "amarilla" ? 3 : 0));
    };
    if (animar) {
      c.style.animationDelay = i * 250 + "ms";
      c.classList.add("girar");
      setTimeout(aplicar, i * 250 + 250);
    } else {
      aplicar();
    }
  }
}

function pintarTecla(letra, color) {
  const t = teclas[letra];
  if (!t) return;
  const orden = { gris: 1, amarilla: 2, verde: 3 };
  const ya = t.dataset.color;
  if (ya && orden[ya] >= orden[color]) return;
  t.classList.remove("gris", "amarilla", "verde");
  t.classList.add(color);
  t.dataset.color = color;
}

/* ---------- Final ---------- */

function ganarOPerder(acierto, fila) {
  if (acierto) {
    acertadas++;
    if (modo === "dia") {
      const dia = diaPartida;
      const ultimo = Number(localStorage.getItem(CLAVE_ULTIMO));
      racha = ultimo === dia - 1 ? racha + 1 : 1;
      localStorage.setItem(CLAVE_ULTIMO, dia);
      if (racha > record) record = racha;
    }
    localStorage.setItem(CLAVE_ACERTADAS, acertadas);
    localStorage.setItem(CLAVE_RACHA, racha);
    localStorage.setItem(CLAVE_RECORD, record);
    pintarMarcador();
    casillas[fila].forEach(function (c, i) {
      c.classList.remove("girar");
      c.style.animationDelay = i * 90 + "ms";
      c.classList.add("saltar");
    });
    Efectos.sonido(modo === "dia" && racha > 1 && racha === record ? "record" : "ganar");
    Efectos.confeti(intentos.length <= 2 ? 200 : 130);
    Efectos.vibrar([30, 40, 30]);
  } else {
    if (modo === "dia") {
      racha = 0;
      localStorage.setItem(CLAVE_RACHA, racha);
      pintarMarcador();
    }
    Efectos.sonido("perder");
  }
  Efectos.ambiente("var(--verde)", 0);
  setTimeout(function () { bloqueado = false; mostrarFinal(acierto, true); }, acierto ? 700 : 300);
}

function mostrarFinal(acierto, recien) {
  const n = intentos.length;
  if (acierto) {
    mensajeEl.textContent = recien ? ANIMOS[n - 1] : "¡Ya la acertaste hoy! 🎉";
    finalTextoEl.textContent = "Era «" + solucion + "» · en " + n + (n === 1 ? " intento" : " intentos") +
      (modo === "dia" && racha > 1 ? "\nRacha de " + racha + " días 🔥" : "");
  } else {
    mensajeEl.textContent = recien ? "¡Casi! 😢" : "Hoy no pudo ser";
    finalTextoEl.textContent = "La palabra era «" + solucion + "»";
  }
  document.getElementById("compartir").classList.toggle("oculto", modo !== "dia");
  proximaEl.classList.toggle("oculto", modo !== "dia");
  actualizarCuentaAtras();
  finalEl.classList.remove("oculto");
  tecladoEl.classList.add("oculto");
}

function actualizarCuentaAtras() {
  if (modo !== "dia") return;
  const ahora = new Date();
  const manana = new Date(ahora.getFullYear(), ahora.getMonth(), ahora.getDate() + 1);
  const s = Math.max(0, Math.floor((manana - ahora) / 1000));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  proximaEl.textContent = "Nueva palabra en " + h + " h " + String(m).padStart(2, "0") + " min";
}

function textoCompartir() {
  const lineas = intentos.map(function (p) {
    return evaluar(p, solucion).map(function (r) { return r === "verde" ? "🟩" : r === "amarilla" ? "🟨" : "⬛"; }).join("");
  });
  const nota = intentos[intentos.length - 1] === solucion ? intentos.length : "X";
  return "Palabra del día nº " + (diaPartida + 1) + " · " + nota + "/6\n" + lineas.join("\n") + "\nhttps://ceroaburrimiento.github.io/juegos/palabra/";
}

function compartir() {
  const texto = textoCompartir();
  if (navigator.share) {
    navigator.share({ text: texto }).catch(function () {});
    return;
  }
  if (navigator.clipboard) {
    navigator.clipboard.writeText(texto).then(function () {
      mensajeEl.textContent = "¡Copiado! Pégalo donde quieras 📋";
    }, function () {
      mensajeEl.textContent = "No se pudo copiar";
    });
  }
}

/* ---------- Controles ---------- */

document.addEventListener("keydown", function (e) {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.key === "Enter") {
    e.preventDefault();
    enviar();
  } else if (e.key === "Backspace") {
    borrar();
  } else if (e.key.length === 1) {
    const l = normalizar(e.key);
    if (/^[A-ZÑ]$/.test(l)) escribir(l);
  }
});

botonDia.addEventListener("click", function () { if (modo !== "dia") cargar("dia"); });
botonLibre.addEventListener("click", function () { cargar("libre"); });
document.getElementById("otra").addEventListener("click", function () { cargar("libre"); });
document.getElementById("compartir").addEventListener("click", compartir);
setInterval(actualizarCuentaAtras, 30000);

// Si la racha se cortó (ayer no acertaste), vuelve a 0
(function () {
  const ultimo = Number(localStorage.getItem(CLAVE_ULTIMO));
  if (racha && !(ultimo >= hoy() - 1)) {
    racha = 0;
    localStorage.setItem(CLAVE_RACHA, 0);
  }
})();

document.getElementById("numero").textContent = "nº " + (hoy() + 1);
pintarMarcador();
cargar("dia");
