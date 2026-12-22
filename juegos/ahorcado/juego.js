/* =========================================================
   AHORCADO
   - Adivina la palabra pulsando letras (en pantalla o con el teclado).
   - 6 fallos y se completa el dibujo: pierdes.
   - Las tildes no cuentan: la A sirve para la Á (la Ñ sí es distinta).
   - Racha: palabras acertadas seguidas. Récord: tu mejor racha.
   - En el último fallo: tic-tac y pantalla roja.
   - Pista: enseña una letra, pero cuesta un fallo (una por palabra).
   - Las palabras acertadas se apuntan: a ver si las descubres todas.
   La escena (muñeco, tormenta…) está en dibujos.js.
   ========================================================= */

const MAX_FALLOS = 6;
// La Ñ solo sale cuando se juega en español
const FILAS_TECLADO = Idioma.codigo === "es" ? ["QWERTYUIOP", "ASDFGHJKLÑ", "ZXCVBNM"] : ["QWERTYUIOP", "ASDFGHJKL", "ZXCVBNM"];
// Espacios, guiones y apóstrofos («ÁGUA-VIVA», «TIR À L'ARC») se ven desde el principio
function esLetra(l) { return /\p{L}/u.test(l); }
const CLAVE_RECORD = "ahorcado-record";
const CLAVE_DESCUBIERTAS = "ahorcado-descubiertas-" + Idioma.codigo; // { animales: ["GATO", …], … }
const METAS = [3, 5, 10, 15, 25, 50, 100]; // rachas que dan gusto

// Elementos de la página
const categoriaEl = document.getElementById("categoria");
const palabraEl = document.getElementById("palabra");
const mensajeEl = document.getElementById("mensaje");
const tecladoEl = document.getElementById("teclado");
const fallosEl = document.getElementById("fallos");
const rachaEl = document.getElementById("racha");
const recordEl = document.getElementById("record");
const eleccionEl = document.getElementById("eleccion");
const zonaTeclasEl = document.getElementById("zona-teclas");
const resultadoEl = document.getElementById("resultado");
const pistaEl = document.getElementById("pista");

// Estado
let palabra, letrasBase, probadas, fallos, terminado, categoria, tictac = null, esperaFinal = null;
let descubiertas = {};
try { descubiertas = JSON.parse(localStorage.getItem(CLAVE_DESCUBIERTAS)) || {}; } catch (e) { descubiertas = {}; }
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
    b.addEventListener("pointerdown", function (e) { if (e.button === 0) { e.preventDefault(); probar(letra); } }); // responde al tocar, no al soltar
    b.addEventListener("click", function (e) { if (e.detail === 0) probar(letra); }); // solo teclado y lectores de pantalla: si no,
    // al temblar la pantalla un mismo toque podía contar también en la tecla de al lado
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
    let lista = PALABRAS[cat].lista;
    // Dos de cada tres veces sale una que aún no has descubierto
    const nuevas = lista.filter(function (x) { return (descubiertas[cat] || []).indexOf(x) < 0; });
    if (nuevas.length && Math.random() < 0.67) lista = nuevas;
    p = lista[Math.floor(Math.random() * lista.length)];
    intentos++;
  } while (recientes.indexOf(p) >= 0 && intentos < 50);
  recientes.push(p);
  if (recientes.length > 15) recientes.shift();
  return { palabra: p, clave: cat, categoria: PALABRAS[cat].nombre };
}

function nuevaPalabra() {
  const elegida = elegirPalabra();
  palabra = elegida.palabra;
  categoria = elegida.clave;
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
  clearTimeout(esperaFinal);
  zonaTeclasEl.classList.remove("acabado");
  Vida.quitarFinal(resultadoEl);
  pistaEl.disabled = false;
  Escena.nueva();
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
      span.style.animationDelay = i * 45 + "ms"; // se dan la vuelta una tras otra
      span.classList.add("acertada");
    } else if (revelar) {
      span.textContent = letra;
      span.style.animationDelay = i * 45 + "ms";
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
    sumarFallo();
    if (fallos >= MAX_FALLOS) perder();
    else if (fallos < MAX_FALLOS - 1) mensajeEl.textContent = ["Uy…", "¡Esa no!", "Frío, frío…", "Cuidado…"][fallos % 4];
  }
  actualizarAmbiente();
}

function sumarFallo() {
  fallos++;
  Escena.fallo(fallos);
  Efectos.sonido("fallo");
  Efectos.vibrar(40);
  pintarMarcador();
  if (fallos >= MAX_FALLOS - 1) pistaEl.disabled = true; // con un solo fallo de margen ya no hay pista
  if (fallos === MAX_FALLOS - 1) ultimoFallo();
}

// Enseña una letra a cambio de un fallo
function pedirPista() {
  if (terminado || pistaEl.disabled) return;
  const faltan = letrasBase.filter(function (l) { return esLetra(l) && !probadas.has(l); });
  if (!faltan.length) return;
  const letra = faltan[Math.floor(Math.random() * faltan.length)];
  pistaEl.disabled = true;
  sumarFallo();
  if (fallos < MAX_FALLOS - 1) mensajeEl.textContent = "💡 Ahí va una letra (te cuesta un fallo)";
  probar(letra);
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
  Escena.ganar();
  const lista = descubiertas[categoria] || (descubiertas[categoria] = []);
  const esNueva = lista.indexOf(palabra) < 0;
  if (esNueva) {
    lista.push(palabra);
    try { localStorage.setItem(CLAVE_DESCUBIERTAS, JSON.stringify(descubiertas)); } catch (e) { /* sin sitio: da igual */ }
  }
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
  const meta = METAS.find(function (m) { return m > racha; });
  mostrarResultado(!meta ? "" : meta - racha === 1 ? "¡Una más y llegas a una racha de " + meta + "!" : "Te faltan " + (meta - racha) + " para una racha de " + meta, "Siguiente palabra");
}

function perder() {
  terminado = true;
  pararTictac();
  Efectos.alarma(false);
  Escena.perder();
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
  mostrarResultado(record > 0 ? "Tu récord es una racha de " + record + ". ¿Lo intentas otra vez?" : "¡La próxima la salvas!", "Jugar otra vez");
}

// Al acabar, el teclado deja su sitio al resultado y al botón para seguir
function mostrarResultado(nota, boton) {
  const total = PALABRAS[categoria].lista.length;
  const van = (descubiertas[categoria] || []).filter(function (p) { return PALABRAS[categoria].lista.indexOf(p) >= 0; }).length;
  esperaFinal = setTimeout(function () {
    Vida.final(resultadoEl, {
      datos: [["Racha", racha], ["Récord", record], ["Descubiertas", van + "/" + total]],
      nota: nota, boton: boton, alPulsar: nuevaPalabra,
    });
    zonaTeclasEl.classList.add("acabado");
  }, Vida.reducido ? 200 : 900);
}

function bloquearTeclado() {
  Object.keys(teclas).forEach(function (l) { teclas[l].disabled = true; });
}

// Cada fallo calienta la pantalla
function actualizarAmbiente() {
  if (terminado) return;
  const color = fallos >= 5 ? "var(--rojo)" : fallos >= 3 ? "var(--ambar)" : "var(--morado)";
  Efectos.ambiente(color, 0.05 + fallos * 0.08);
}

/* ---------- Controles ---------- */

document.addEventListener("keydown", function (e) {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (document.activeElement === eleccionEl) return;
  const letra = e.key.toUpperCase();
  if (e.repeat) return;
  if (letra.length === 1 && teclas[letra]) {
    probar(letra);
  } else if (e.key === "Enter" && terminado && !(e.target.closest && e.target.closest("button, a"))) {
    e.preventDefault();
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
pistaEl.addEventListener("click", function () { pistaEl.blur(); pedirPista(); });
eleccionEl.addEventListener("change", otraPalabra); // cambiar de categoría a medias también corta la racha

nuevaPalabra();
