/* =========================================================
   AHORCADO
   - Adivina la palabra pulsando letras (en pantalla o con el teclado).
   - 6 fallos y se completa el dibujo: pierdes.
   - Las tildes no cuentan: la A sirve para la Á (la Ñ sí es distinta).
   - Racha: palabras acertadas seguidas. Récord: tu mejor racha.
   - En el último fallo: tic-tac y pantalla roja.
   ========================================================= */

const MAX_FALLOS = 6;
// La Ñ solo sale cuando se juega en español
const FILAS_TECLADO = Idioma.codigo === "es" ? ["QWERTYUIOP", "ASDFGHJKLÑ", "ZXCVBNM"] : ["QWERTYUIOP", "ASDFGHJKL", "ZXCVBNM"];
// Espacios, guiones y apóstrofos («ÁGUA-VIVA», «TIR À L'ARC») se ven desde el principio
function esLetra(l) { return /\p{L}/u.test(l); }
const CLAVE_RECORD = "ahorcado-record";

// Elementos de la página
const dibujoEl = document.getElementById("dibujo");
const partesEl = dibujoEl.querySelectorAll(".parte");
const categoriaEl = document.getElementById("categoria");
const palabraEl = document.getElementById("palabra");
const mensajeEl = document.getElementById("mensaje");
const tecladoEl = document.getElementById("teclado");
const fallosEl = document.getElementById("fallos");
const rachaEl = document.getElementById("racha");
const recordEl = document.getElementById("record");
const eleccionEl = document.getElementById("eleccion");

// Estado
let palabra, letrasBase, probadas, fallos, terminado, tictac = null;
let racha = 0;
let recientes = [];  // para no repetir palabras seguidas
let record = Number(localStorage.getItem(CLAVE_RECORD)) || 0;
recordEl.textContent = record;

// Quita las tildes y la diéresis, pero respeta la Ñ
function base(letra) {
  if (letra === "Ñ" && Idioma.codigo === "es") return "Ñ";
  return letra.normalize("NFD").replace(/[̀-ͯ]/g, "");
}

/* ---------- Teclado en pantalla ---------- */

const teclas = {};
FILAS_TECLADO.forEach(function (fila) {
  const div = document.createElement("div");
  div.className = "fila-teclas";
  fila.split("").forEach(function (letra) {
    const b = document.createElement("button");
    b.className = "tecla";
    b.textContent = letra;
    b.addEventListener("click", function () { probar(letra); });
    div.appendChild(b);
    teclas[letra] = b;
  });
  tecladoEl.appendChild(div);
});

/* ---------- Partida ---------- */

function elegirPalabra() {
  let categorias = Object.keys(PALABRAS);
  if (eleccionEl.value !== "todas") categorias = [eleccionEl.value];
  let cat, p;
  let intentos = 0;
  do {
    cat = categorias[Math.floor(Math.random() * categorias.length)];
    const lista = PALABRAS[cat].lista;
    p = lista[Math.floor(Math.random() * lista.length)];
    intentos++;
  } while (recientes.indexOf(p) >= 0 && intentos < 50);
  recientes.push(p);
  if (recientes.length > 15) recientes.shift();
  return { palabra: p, categoria: PALABRAS[cat].nombre };
}

function nuevaPalabra() {
  const elegida = elegirPalabra();
  palabra = elegida.palabra;
  letrasBase = palabra.split("").map(base);
  categoriaEl.textContent = elegida.categoria;
  probadas = new Set();
  fallos = 0;
  terminado = false;
  pararTictac();
  Efectos.alarma(false);

  Object.keys(teclas).forEach(function (l) {
    teclas[l].className = "tecla";
    teclas[l].disabled = false;
  });
  partesEl.forEach(function (p) { p.classList.remove("visible"); });
  dibujoEl.classList.remove("colgado");
  mensajeEl.textContent = "¡Adivina la palabra!";
  crearHuecos();
  pintarMarcador();
  actualizarAmbiente();
}

// Crea los huecos de la palabra (una vez por palabra)
function crearHuecos() {
  palabraEl.innerHTML = "";
  palabra.split("").forEach(function (letra) {
    const span = document.createElement("span");
    span.className = "hueco" + (letra === " " ? " espacio" : "");
    if (letra !== " " && !esLetra(letra)) { span.textContent = letra; span.classList.add("acertada"); }
    palabraEl.appendChild(span);
  });
  palabraEl.setAttribute("aria-label", "Palabra de " + palabra.split("").filter(esLetra).length + " letras");
}

// Rellena las letras acertadas (y, si pierdes, enseña el resto en rojo)
function pintarPalabra(revelar) {
  palabra.split("").forEach(function (letra, i) {
    const span = palabraEl.children[i];
    if (!esLetra(letra) || span.classList.contains("acertada")) return;
    if (probadas.has(letrasBase[i])) {
      span.textContent = letra;
      span.classList.add("acertada");
    } else if (revelar) {
      span.textContent = letra;
      span.classList.add("revelada");
    }
  });
}

function pintarMarcador() {
  fallosEl.textContent = fallos + "/" + MAX_FALLOS;
  rachaEl.textContent = racha;
}

function probar(letra) {
  if (terminado || probadas.has(letra)) return;
  probadas.add(letra);
  teclas[letra].disabled = true;

  if (letrasBase.indexOf(letra) >= 0) {
    teclas[letra].classList.add("bien");
    Efectos.sonido("letra");
    pintarPalabra();
    if (letrasBase.every(function (l) { return !esLetra(l) || probadas.has(l); })) ganar();
  } else {
    teclas[letra].classList.add("mal");
    partesEl[fallos].classList.add("visible");
    fallos++;
    Efectos.sonido("fallo");
    Efectos.vibrar(40);
    pintarMarcador();
    if (fallos >= MAX_FALLOS) perder();
    else if (fallos === MAX_FALLOS - 1) ultimoFallo();
    else mensajeEl.textContent = ["Uy…", "¡Esa no!", "Frío, frío…", "Cuidado…"][fallos % 4];
  }
  actualizarAmbiente();
}

function ultimoFallo() {
  mensajeEl.textContent = "⚠️ ¡Último intento!";
  Efectos.alarma(true);
  Efectos.sacudir();
  pararTictac();
  tictac = setInterval(function () { Efectos.sonido("tic"); }, 600);
}

function pararTictac() {
  clearInterval(tictac);
  tictac = null;
}

function ganar() {
  terminado = true;
  pararTictac();
  Efectos.alarma(false);
  racha++;
  pintarMarcador();
  if (racha > record) {
    record = racha;
    localStorage.setItem(CLAVE_RECORD, record);
    recordEl.textContent = record;
    mensajeEl.textContent = "🏆 ¡Bien! Racha de " + racha + ": ¡nuevo récord!";
    Efectos.sonido("record");
    Efectos.confeti(120);
  } else {
    mensajeEl.textContent = fallos === 0 ? "✨ ¡Perfecta, sin fallos!" : "✨ ¡Acertaste!";
    Efectos.sonido("ganar");
    Efectos.confeti(60);
  }
  bloquearTeclado();
  Efectos.ambiente("var(--verde)", 0.1);
}

function perder() {
  terminado = true;
  pararTictac();
  Efectos.alarma(false);
  dibujoEl.classList.add("colgado");
  pintarPalabra(true);
  const perdida = racha;
  racha = 0;
  pintarMarcador();
  mensajeEl.textContent = "💀 Era «" + palabra + "»" + (perdida >= 2 ? ". Adiós a tu racha de " + perdida : "");
  Efectos.sonido("perder");
  Efectos.sacudir();
  Efectos.vibrar([100, 50, 150]);
  bloquearTeclado();
  Efectos.ambiente("var(--rojo)", 0.3);
}

function bloquearTeclado() {
  Object.keys(teclas).forEach(function (l) { teclas[l].disabled = true; });
}

// Cada fallo calienta la pantalla
function actualizarAmbiente() {
  if (terminado) return;
  const color = fallos >= 5 ? "var(--rojo)" : fallos >= 3 ? "var(--ambar)" : "var(--morado)";
  Efectos.ambiente(color, 0.05 + fallos * 0.11);
}

/* ---------- Controles ---------- */

document.addEventListener("keydown", function (e) {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (document.activeElement === eleccionEl) return;
  const letra = e.key.toUpperCase();
  if (letra.length === 1 && teclas[letra]) {
    probar(letra);
  } else if (e.key === "Enter" && terminado) {
    nuevaPalabra();
  }
});

function otraPalabra() {
  Efectos.sonido("clic");
  // Rendirse a mitad de palabra rompe la racha
  if (!terminado && probadas.size > 0) {
    racha = 0;
  }
  nuevaPalabra();
}

document.getElementById("siguiente").addEventListener("click", otraPalabra);
eleccionEl.addEventListener("change", otraPalabra); // cambiar de categoría a medias también corta la racha

nuevaPalabra();
