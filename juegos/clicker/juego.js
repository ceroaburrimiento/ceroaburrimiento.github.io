/* =========================================================
   FÁBRICA DE CHISPAS (clicker)
   - Tocas el núcleo para fabricar chispas.
   - Con las chispas compras máquinas que fabrican solas
     y mejoras que hacen más fuerte cada toque.
   - Cada máquina sube de precio un 15 % al comprarla.
   - Sigue fabricando con la web cerrada (hasta 8 horas, a mitad de ritmo).
   - A veces aparece una estrella: si la tocas, turbo x5 durante 20 s.
   - Niveles de fábrica: cada uno pide 10 veces más y cambia el color del núcleo.
   - Toque de suerte: 1 de cada 30 vale por diez.
   - El taller y las máquinas los pinta dibujos.js.
   - Récord: chispas fabricadas en total.
   ========================================================= */

const CLAVE_PARTIDA = "clicker-partida";
const CLAVE_TOTAL = "clicker-total";
const SUBIDA = 1.15;
const HORAS_FUERA = 8;
const TURBO_X = 5;
const TURBO_SEG = 20;
const SUERTE = 1 / 30;

const PRODUCTORES = [
  { id: "dedo", icono: "👆", nombre: "Dedo turbo", base: 15, prod: 0.1 },
  { id: "gato", icono: "🐱", nombre: "Gato aburrido", base: 100, prod: 1 },
  { id: "consola", icono: "🕹️", nombre: "Consola retro", base: 1100, prod: 8 },
  { id: "robot", icono: "🤖", nombre: "Robot ayudante", base: 12000, prod: 47 },
  { id: "fabrica", icono: "🏭", nombre: "Taller de neón", base: 130000, prod: 260 },
  { id: "laser", icono: "🔦", nombre: "Cañón láser", base: 1400000, prod: 1400 },
  { id: "satelite", icono: "🛰️", nombre: "Satélite", base: 20000000, prod: 7800 },
  { id: "portal", icono: "🌀", nombre: "Portal cuántico", base: 330000000, prod: 44000 },
];

// Mejoras de un solo uso: cada una dobla algo
const MEJORAS = [
  { id: "toque1", icono: "✌️", nombre: "Doble toque", como: "Cada toque vale el doble", coste: 100, tipo: "toque" },
  { id: "dedo1", icono: "👆", nombre: "Dedos de acero", como: "Los dedos turbo fabrican el doble", coste: 500, tipo: "dedo", pide: ["dedo", 5] },
  { id: "gato1", icono: "🐟", nombre: "Pescado premium", como: "Los gatos fabrican el doble", coste: 1500, tipo: "gato", pide: ["gato", 5] },
  { id: "toque2", icono: "⚡", nombre: "Toque eléctrico", como: "Cada toque vale el doble", coste: 5000, tipo: "toque" },
  { id: "consola1", icono: "💾", nombre: "Cartucho dorado", como: "Las consolas fabrican el doble", coste: 15000, tipo: "consola", pide: ["consola", 5] },
  { id: "chispa1", icono: "✨", nombre: "Chispas brillantes", como: "Todo fabrica un 50 % más", coste: 60000, tipo: "todo" },
  { id: "robot1", icono: "🔋", nombre: "Pilas infinitas", como: "Los robots fabrican el doble", coste: 150000, tipo: "robot", pide: ["robot", 5] },
  { id: "toque3", icono: "🖐️", nombre: "Mano de neón", como: "Cada toque suma un 5 % de lo que fabricas por segundo", coste: 500000, tipo: "toque-cps" },
  { id: "fabrica1", icono: "🎨", nombre: "Neón de colores", como: "Los talleres fabrican el doble", coste: 1500000, tipo: "fabrica", pide: ["fabrica", 5] },
  { id: "chispa2", icono: "🌟", nombre: "Chispas estelares", como: "Todo fabrica un 50 % más", coste: 10000000, tipo: "todo" },
  { id: "laser1", icono: "🔭", nombre: "Lentes perfectas", como: "Los cañones láser fabrican el doble", coste: 15000000, tipo: "laser", pide: ["laser", 5] },
  { id: "satelite1", icono: "📡", nombre: "Antena gigante", como: "Los satélites fabrican el doble", coste: 200000000, tipo: "satelite", pide: ["satelite", 5] },
];

const chispasEl = document.getElementById("chispas");
const porSegundoEl = document.getElementById("por-segundo");
const porToqueEl = document.getElementById("por-toque");
const mensajeEl = document.getElementById("mensaje");
const tallerEl = document.getElementById("taller");
const nucleoEl = document.getElementById("nucleo");
const estrellaEl = document.getElementById("estrella");
const barraEl = document.getElementById("barra");
const metaEl = document.getElementById("meta");
const turboEl = document.getElementById("turbo");
const productoresEl = document.getElementById("productores");
const mejorasEl = document.getElementById("mejoras");

let partida = cargar();
let cuantosComprar = 1;
let turboHasta = 0;
let proximaEstrella = Date.now() + (40 + Math.random() * 50) * 1000;

/* ---------- Guardar y cargar ---------- */

function partidaNueva() {
  const p = { chispas: 0, total: 0, toques: 0, tengo: {}, mejoras: [], guardado: Date.now() };
  PRODUCTORES.forEach(function (x) { p.tengo[x.id] = 0; });
  return p;
}

function cargar() {
  let p = null;
  try { p = JSON.parse(localStorage.getItem(CLAVE_PARTIDA)); } catch (e) {}
  const nueva = partidaNueva();
  if (!p) return nueva;
  Object.keys(nueva).forEach(function (k) { if (p[k] === undefined) p[k] = nueva[k]; });
  PRODUCTORES.forEach(function (x) { if (!p.tengo[x.id]) p.tengo[x.id] = 0; });
  return p;
}

function guardar() {
  partida.guardado = Date.now();
  localStorage.setItem(CLAVE_PARTIDA, JSON.stringify(partida));
  // El récord es lo máximo fabricado, aunque empieces de cero
  localStorage.setItem(CLAVE_TOTAL, Math.max(Number(localStorage.getItem(CLAVE_TOTAL)) || 0, Math.floor(partida.total)));
}

/* ---------- Cálculos ---------- */

function tiene(id) {
  return partida.mejoras.indexOf(id) >= 0;
}

function multiplicadorTodo() {
  return (tiene("chispa1") ? 1.5 : 1) * (tiene("chispa2") ? 1.5 : 1);
}

function prodDe(x) {
  const dobles = MEJORAS.filter(function (m) { return m.tipo === x.id && tiene(m.id); }).length;
  return x.prod * Math.pow(2, dobles) * multiplicadorTodo();
}

function porSegundo() {
  let s = 0;
  PRODUCTORES.forEach(function (x) { s += prodDe(x) * partida.tengo[x.id]; });
  return s * (Date.now() < turboHasta ? TURBO_X : 1);
}

function porToque() {
  let t = 1;
  MEJORAS.forEach(function (m) { if (m.tipo === "toque" && tiene(m.id)) t *= 2; });
  if (tiene("toque3")) t += porSegundo() * 0.05;
  return t * (Date.now() < turboHasta && !tiene("toque3") ? TURBO_X : 1);
}

// Precio de comprar n máquinas de golpe (cada una un 15 % más cara)
function precio(x, n) {
  const ya = partida.tengo[x.id];
  return Math.ceil((x.base * Math.pow(SUBIDA, ya) * (Math.pow(SUBIDA, n) - 1)) / (SUBIDA - 1));
}

const formato = new Intl.NumberFormat(Idioma.codigo, { notation: "compact", maximumFractionDigits: 1 });
const formatoCorto = new Intl.NumberFormat(Idioma.codigo, { maximumFractionDigits: 1 });
function bonito(n) {
  if (n < 1000) return formatoCorto.format(n < 10 ? Math.floor(n * 10) / 10 : Math.floor(n));
  return formato.format(Math.floor(n));
}

/* ---------- Ganar chispas ---------- */

function ganar(n) {
  partida.chispas += n;
  partida.total += n;
}

function tocar(e) {
  const suerte = Math.random() < SUERTE;
  const n = porToque() * (suerte ? 10 : 1);
  ganar(n);
  partida.toques++;
  Efectos.sonido(suerte ? "estrella" : "nota");
  if (suerte) Efectos.vibrar(30);
  // Las chispas saltan desde donde has tocado
  const caja = tallerEl.getBoundingClientRect(), k = Escena.ancho / caja.width;
  const x = e && e.clientX ? (e.clientX - caja.left) * k : 200 + (Math.random() - 0.5) * 60;
  const y = e && e.clientY ? (e.clientY - caja.top) * k : 146;
  Escena.toque(x, y, "+" + bonito(n), suerte);
  pintarNumeros();
}

/* ---------- Tienda ---------- */

function crearTienda() {
  productoresEl.innerHTML = "";
  PRODUCTORES.forEach(function (x, i) {
    const b = document.createElement("button");
    b.className = "productor";
    b.dataset.id = x.id;
    b.innerHTML =
      '<span class="p-icono" style="background-image:' + Maquinas.icono(x.id) + '"></span>' +
      '<span class="p-info"><b class="p-nombre">' + x.nombre + '</b><small class="p-prod"></small></span>' +
      '<span class="p-precio"></span><span class="p-tengo"></span>';
    b.addEventListener("click", function () { comprar(x); });
    productoresEl.appendChild(b);
  });
}

function comprar(x) {
  const coste = precio(x, cuantosComprar);
  if (partida.chispas < coste) {
    Efectos.sonido("fallo");
    return;
  }
  partida.chispas -= coste;
  partida.tengo[x.id] += cuantosComprar;
  Efectos.sonido("combo", Math.min(6, PRODUCTORES.indexOf(x)));
  Escena.compra(x.id);
  decir(Idioma.t(x.nombre) + " × " + partida.tengo[x.id]);
  guardar();
  pintarTodo();
}

function comprarMejora(m) {
  if (tiene(m.id) || partida.chispas < m.coste) return;
  partida.chispas -= m.coste;
  partida.mejoras.push(m.id);
  Efectos.sonido("poder");
  Efectos.confeti(40);
  Escena.fiesta();
  decir("✨ " + Idioma.t(m.nombre) + ": " + Idioma.t(m.como));
  guardar();
  pintarTodo();
}

function mejorasVisibles() {
  return MEJORAS.filter(function (m) {
    if (tiene(m.id)) return false;
    if (m.pide && partida.tengo[m.pide[0]] < m.pide[1]) return false;
    return partida.total >= m.coste * 0.4; // aparecen cuando ya se acercan
  }).slice(0, 4);
}

let firmaMejoras = "";
function pintarMejoras() {
  const lista = mejorasVisibles();
  const firma = lista.map(function (m) { return m.id; }).join();
  if (firma !== firmaMejoras) {
    firmaMejoras = firma;
    mejorasEl.innerHTML = "";
    lista.forEach(function (m) {
      const b = document.createElement("button");
      b.className = "mejora";
      b.dataset.id = m.id;
      b.title = m.nombre + ": " + m.como;
      b.innerHTML = '<span class="m-icono">' + m.icono + '</span><span class="m-texto"><b>' + m.nombre + "</b><small>" + m.como + '</small></span><span class="m-precio">' + bonito(m.coste) + "</span>";
      b.addEventListener("click", function () { comprarMejora(m); });
      mejorasEl.appendChild(b);
    });
  }
  mejorasEl.querySelectorAll(".mejora").forEach(function (b) {
    const m = MEJORAS.find(function (x) { return x.id === b.dataset.id; });
    b.disabled = partida.chispas < m.coste;
    llenar(b, partida.chispas / m.coste);
  });
}

function pintarTienda() {
  let siguienteOculto = false;
  productoresEl.querySelectorAll(".productor").forEach(function (b, i) {
    const x = PRODUCTORES[i];
    const coste = precio(x, cuantosComprar);
    // Las máquinas se van descubriendo: se ve la siguiente a la última que puedes pagar
    const visto = partida.tengo[x.id] > 0 || partida.total >= x.base * 0.5 || i === 0;
    b.hidden = !visto && siguienteOculto;
    if (!visto) siguienteOculto = true;
    b.classList.toggle("misterio", !visto);
    b.disabled = partida.chispas < coste;
    llenar(b, visto ? partida.chispas / coste : 0);
    poner(b.querySelector(".p-precio"), "⚡ " + bonito(coste));
    poner(b.querySelector(".p-tengo"), partida.tengo[x.id] || "");
    poner(b.querySelector(".p-prod"), visto ? "+" + bonito(prodDe(x)) + " " + Idioma.t("por segundo") : "???");
  });
}

// Solo se toca la página si el texto cambia (se llama 10 veces por segundo)
function poner(el, texto) { if (el.dataset.t !== String(texto)) { el.dataset.t = texto; el.textContent = texto; } }
function llenar(b, f) { b.style.setProperty("--va", Math.min(1, f).toFixed(2)); }

/* ---------- Niveles: 1.000 chispas, 10.000, 100.000… ---------- */

function nivel() { return partida.total < 1000 ? 0 : Math.floor(Math.log10(partida.total) + 1e-9) - 2; }
let nivelVisto = null;
function pintarNivel() {
  const n = nivel(), pide = Math.pow(10, n + 3), desde = n ? pide / 10 : 0;
  if (nivelVisto !== null && n > nivelVisto) {
    decir("🏭 ¡Fábrica de nivel " + (n + 1) + "! El núcleo cambia de color");
    Efectos.sonido("record");
    Efectos.confeti(120);
    Escena.fiesta();
  }
  nivelVisto = n;
  barraEl.style.setProperty("--lleno", ((partida.total - desde) / (pide - desde)).toFixed(3));
  poner(metaEl, "Nivel " + (n + 1) + " · faltan " + bonito(Math.max(1, pide - partida.total)) + " chispas para el nivel " + (n + 2));
}

function pintarNumeros() {
  poner(chispasEl, bonito(partida.chispas));
  poner(porSegundoEl, bonito(porSegundo()));
  poner(porToqueEl, bonito(porToque()));
  pintarNivel();
  document.title = bonito(partida.chispas) + " ⚡ · " + Idioma.t("Fábrica de chispas");
}

function pintarTodo() {
  pintarNumeros();
  pintarTienda();
  pintarMejoras();
}

function decir(t) {
  mensajeEl.textContent = t;
}

/* ---------- Estrella de bonus ---------- */

function sacarEstrella() {
  const zona = estrellaEl.parentElement.getBoundingClientRect();
  estrellaEl.style.left = 10 + Math.random() * (zona.width - 90) + "px";
  estrellaEl.style.top = 10 + Math.random() * (zona.height - 90) + "px";
  estrellaEl.hidden = false;
  Efectos.sonido("estrella");
  setTimeout(function () { estrellaEl.hidden = true; }, 7000);
}

estrellaEl.addEventListener("click", function () {
  estrellaEl.hidden = true;
  if (porSegundo() < 1) {
    // Al principio, la estrella da chispas directamente
    const regalo = Math.max(50, porToque() * 60);
    ganar(regalo);
    decir("⭐ ¡Estrella! +" + bonito(regalo) + " chispas");
  } else {
    turboHasta = Date.now() + TURBO_SEG * 1000;
    decir("⭐ ¡TURBO x5 durante 20 segundos!");
  }
  Efectos.sonido("record");
  Efectos.confeti(80);
  Escena.fiesta();
  pintarTodo();
});

/* ---------- Bucle: 10 veces por segundo ---------- */

let ultimo = Date.now();
let segundosSinGuardar = 0;
setInterval(function () {
  const ahora = Date.now();
  const seg = Math.min(5, (ahora - ultimo) / 1000);
  ultimo = ahora;
  ganar(porSegundo() * seg);
  segundosSinGuardar += seg;
  if (segundosSinGuardar >= 5) {
    segundosSinGuardar = 0;
    guardar();
  }
  if (ahora > proximaEstrella) {
    proximaEstrella = ahora + (60 + Math.random() * 90) * 1000;
    if (partida.toques > 20) sacarEstrella();
  }
  const turbo = ahora < turboHasta;
  turboEl.hidden = !turbo;
  if (turbo) poner(turboEl, "⚡ TURBO x5 · " + Math.ceil((turboHasta - ahora) / 1000) + " s");
  document.body.classList.toggle("en-turbo", turbo);
  Efectos.ambiente(turbo ? "var(--ambar)" : "var(--cian)", turbo ? 0.5 : Math.min(0.35, Math.log10(1 + porSegundo()) / 15));
  pintarTodo();
}, 100);

/* ---------- Al volver: lo que se fabricó mientras no estabas ---------- */

(function () {
  const fuera = Math.min(HORAS_FUERA * 3600, (Date.now() - partida.guardado) / 1000);
  const ritmo = porSegundo();
  if (fuera > 30 && ritmo > 0) {
    const ganado = ritmo * fuera * 0.5;
    ganar(ganado);
    const min = Math.round(fuera / 60);
    const tiempo = min >= 60 ? Math.floor(min / 60) + " h " + (min % 60) + " min" : min + " min";
    decir("Mientras no estabas (" + tiempo + ") tus máquinas fabricaron " + bonito(ganado) + " chispas 💤");
    guardar();
  } else if (partida.total > 0) {
    decir("¡Bienvenido de nuevo a la fábrica!");
  }
})();

/* ---------- Controles ---------- */

nucleoEl.addEventListener("pointerdown", function (e) {
  e.preventDefault();
  tocar(e);
});
nucleoEl.addEventListener("keydown", function (e) {
  if ((e.key === "Enter" || e.key === " ") && !e.repeat) { e.preventDefault(); tocar(); }
});
document.addEventListener("keydown", function (e) {
  if (e.key === " " && !e.repeat && e.target.tagName !== "BUTTON") {
    e.preventDefault();
    tocar();
  }
});

document.querySelectorAll(".cantidad-boton").forEach(function (b) {
  b.addEventListener("click", function () {
    cuantosComprar = Number(b.dataset.n);
    document.querySelectorAll(".cantidad-boton").forEach(function (o) { o.classList.toggle("activo", o === b); });
    pintarTienda();
  });
});

document.getElementById("borrar").addEventListener("click", function () {
  if (!confirm(Idioma.t("¿Seguro que quieres empezar de cero? Perderás tus chispas y tus máquinas (el récord total se queda)."))) return;
  const total = partida.total;
  partida = partidaNueva();
  localStorage.setItem(CLAVE_TOTAL, Math.max(Number(localStorage.getItem(CLAVE_TOTAL)) || 0, Math.floor(total)));
  localStorage.setItem(CLAVE_PARTIDA, JSON.stringify(partida));
  firmaMejoras = "";
  nivelVisto = null;
  decir("Fábrica nueva. ¡A tocar!");
  pintarTodo();
});

window.addEventListener("pagehide", guardar);
document.addEventListener("visibilitychange", function () { if (document.hidden) guardar(); });

estrellaEl.style.backgroundImage = Maquinas.estrella();
Escena.empezar({ canvas: tallerEl, tengo: function () { return partida.tengo; }, turbo: function () { return Date.now() < turboHasta; }, nivel: nivel });
crearTienda();
pintarTodo();
