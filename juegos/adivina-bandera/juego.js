/* =========================================================
   ADIVINA LA BANDERA
   - 20 banderas, 3 vidas. La dificultad sube sola:
       nivel 1 (1-6): países famosos, 4 opciones
       nivel 2 (7-13): más países y banderas parecidas, 4 opciones
       nivel 3 (14-20): países poco conocidos, 6 opciones
   - Cada acierto da puntos del nivel (10/20/30) + hasta 10 por rapidez.
   - Los nombres de los países salen en el idioma elegido (Intl.DisplayNames).
   - Colección: cada bandera acertada se queda guardada en el navegador.
     Se abre al terminar (durante la partida daría pistas).
   - Banderas: flag-icons (MIT), en banderas/xx.svg
   ========================================================= */
const L = typeof Idioma !== "undefined" ? Idioma.codigo : "es";
const RONDAS = 20, VIDAS = 3;
const NIVELES = [
  { hasta: 6, base: 10, opciones: 4, tiempo: 12 },
  { hasta: 13, base: 20, opciones: 4, tiempo: 10 },
  { hasta: 20, base: 30, opciones: 6, tiempo: 9 },
];
const CLAVE_RECORD = "adivina-bandera-record";
const CLAVE_COLECCION = "adivina-bandera-coleccion";

// Códigos de país (ISO) por dificultad
const TIER = [
  "es fr it de gb us br ar mx pt ca jp cn kr in ru au tr gr nl se ch eg ma co cl pe cu ie no".split(" "),
  "pl ua at be dk fi cz hu ro hr bg sk si ee lv lt is uy py ec ve cr pa do ng za ke sa il ir th vn id ph nz sg my pk".split(" "),
  "bd np lk mm kh la mn kz uz af iq sy jo lb qa ae kw om ye et gh sn ci cm dz tn ly sd ug tz mz zm zw na ao bw ml ne mg ht jm tt bs bb gt hn ni al ba mk by md ge am az cy mt lu li bt bn tj kg fj pg cd cf ga".split(" "),
];
// Banderas que se parecen: sirven de "trampa" para las opciones
const PARECIDAS = [
  "fr nl lu ru si sk cz pl".split(" "), "it ie ci mx hu bg".split(" "), "de be at lv".split(" "),
  "no is dk se fi".split(" "), "us au nz gb".split(" "), "ar uy gt hn ni sv".split(" "),
  "co ve ec".split(" "), "ro ad md cf".split(" "), "sa ae kw jo sd iq sy ye eg".split(" "),
  "cn vn ma tr".split(" "), "id pl sg".split(" "), "bd jp pw".split(" "), "cl cu pa pr".split(" "),
  "ga cm sn ml gh et".split(" "), "ee lt hr si rs".split(" "), "cy mt al ba".split(" "),
];

const T = {
  es: { nivel: "Nivel", niveles: ["Fácil", "Medio", "Difícil"], ronda: "Ronda", bien: "¡Correcto! 🎉", mal: "Era", tarde: "¡Se acabó el tiempo!", pts: "puntos", aciertos: "aciertos", record: "¡Nuevo récord! 🏆", nueva: "Bandera nueva", repaso: "Para recordar", coleccion: "Mi colección", ayuda: "Cada bandera que aciertas se queda aquí.", nuevas: "$1 banderas nuevas en tu colección", una: "1 bandera nueva en tu colección", cerrar: "Cerrar", copiar: "Compartir resultado", copiado: "¡Copiado! Pégalo donde quieras", otra: "Jugar otra vez", alt: "Bandera de un país", compartir: "He sacado $1 puntos en Adivina la bandera 🚩 ($2/20 banderas)\n$3\n¿Me superas?", fin: "Has acertado $1 de 20 banderas" },
  en: { nivel: "Level", niveles: ["Easy", "Medium", "Hard"], ronda: "Round", bien: "Correct! 🎉", mal: "It was", tarde: "Time's up!", pts: "points", aciertos: "correct", record: "New record! 🏆", nueva: "New flag", repaso: "Flags to remember", coleccion: "My collection", ayuda: "Every flag you get right is added here.", nuevas: "$1 new flags in your collection", una: "1 new flag in your collection", cerrar: "Close", copiar: "Share result", copiado: "Copied! Paste it anywhere", otra: "Play again", alt: "A country's flag", compartir: "I scored $1 points in Guess the Flag 🚩 ($2/20 flags)\n$3\nCan you beat me?", fin: "You got $1 of 20 flags right" },
  pt: { nivel: "Nível", niveles: ["Fácil", "Médio", "Difícil"], ronda: "Rodada", bien: "Certo! 🎉", mal: "Era", tarde: "Acabou o tempo!", pts: "pontos", aciertos: "acertos", record: "Novo recorde! 🏆", nueva: "Bandeira nova", repaso: "Para lembrar", coleccion: "Minha coleção", ayuda: "Cada bandeira que você acerta fica aqui.", nuevas: "$1 bandeiras novas na sua coleção", una: "1 bandeira nova na sua coleção", cerrar: "Fechar", copiar: "Compartilhar resultado", copiado: "Copiado! Cole onde quiser", otra: "Jogar outra vez", alt: "Bandeira de um país", compartir: "Fiz $1 pontos em Adivinhe a bandeira 🚩 ($2/20 bandeiras)\n$3\nVocê consegue me superar?", fin: "Você acertou $1 de 20 bandeiras" },
  fr: { nivel: "Niveau", niveles: ["Facile", "Moyen", "Difficile"], ronda: "Manche", bien: "Bravo ! 🎉", mal: "C'était", tarde: "Temps écoulé !", pts: "points", aciertos: "bonnes réponses", record: "Nouveau record ! 🏆", nueva: "Nouveau drapeau", repaso: "À retenir", coleccion: "Ma collection", ayuda: "Chaque drapeau trouvé est ajouté ici.", nuevas: "$1 nouveaux drapeaux dans ta collection", una: "1 nouveau drapeau dans ta collection", cerrar: "Fermer", copiar: "Partager le résultat", copiado: "Copié ! Colle-le où tu veux", otra: "Rejouer", alt: "Drapeau d'un pays", compartir: "J'ai fait $1 points à Devine le drapeau 🚩 ($2/20 drapeaux)\n$3\nTu me bats ?", fin: "Tu as trouvé $1 drapeaux sur 20" },
}[L] || null;
const tx = T || {};
const TT = T || {};

let nombres;
try { nombres = new Intl.DisplayNames([L], { type: "region" }); } catch (e) { nombres = null; }
function nombre(c) {
  const n = nombres ? nombres.of(c.toUpperCase()) : null;
  return n && n !== c.toUpperCase() ? n : c.toUpperCase();
}

const $ = (id) => document.getElementById(id);
const rondaEl = $("ronda"), vidasEl = $("vidas"), puntosEl = $("puntos"), recordEl = $("record");
const nivelEl = $("nivel"), banderaEl = $("bandera"), tiempoEl = $("tiempo"), opcionesEl = $("opciones");
const mensajeEl = $("mensaje"), tableroEl = $("tablero"), finEl = $("fin");
let ronda, vidas, puntos, aciertos, notas, usadas, actual, bloqueado, reloj, inicio, limite, siguiente;
let record = Number(localStorage.getItem(CLAVE_RECORD)) || 0;
recordEl.textContent = record;

// Banderas que ya has acertado alguna vez
const TODAS = [].concat(...TIER);
let coleccion = new Set();
try { coleccion = new Set((JSON.parse(localStorage.getItem(CLAVE_COLECCION)) || []).filter((c) => TODAS.indexOf(c) >= 0)); } catch (e) {}
let falladas = [], nuevas = 0;
function ficha(c) {
  const d = document.createElement("div"), i = document.createElement("img"), n = document.createElement("span");
  i.src = "banderas/" + c + ".svg"; i.alt = ""; i.width = 64; i.height = 48; i.loading = "lazy";
  n.textContent = nombre(c);
  d.append(i, n);
  return d;
}
function abrirColeccion() {
  const caja = $("album");
  caja.innerHTML = "";
  TIER.forEach(function (paises, t) {
    const h = document.createElement("h3"), r = document.createElement("div");
    h.className = "n" + (t + 1);
    h.textContent = tx.niveles[t] + " · " + paises.filter((c) => coleccion.has(c)).length + "/" + paises.length;
    r.className = "fichas-ab";
    paises.forEach(function (c) {
      if (coleccion.has(c)) return r.appendChild(ficha(c));
      const d = document.createElement("div");
      d.className = "falta";
      d.innerHTML = "<b>?</b>";
      r.appendChild(d);
    });
    caja.append(h, r);
  });
  $("coleccion-titulo").textContent = tx.coleccion + " " + coleccion.size + "/" + TODAS.length;
  $("coleccion").showModal();
  caja.scrollTop = 0;
}

const barajar = (a) => a.slice().sort(() => Math.random() - 0.5);
const nivelDe = (r) => NIVELES.findIndex((n) => r < n.hasta);

function elegirPais(nivel) {
  let pool = TIER[nivel].filter((c) => usadas.indexOf(c) < 0);
  if (!pool.length) pool = TIER[nivel];
  return barajar(pool)[0];
}
function opcionesPara(correcta, nivel) {
  const cuantas = NIVELES[nivel].opciones;
  const elegidas = [correcta];
  const nuevo = (c) => elegidas.indexOf(c) < 0 && c !== correcta;
  // 1-2 trampas parecidas (a partir del nivel 2)
  if (nivel >= 1) {
    const grupo = PARECIDAS.filter((g) => g.indexOf(correcta) >= 0).reduce((a, g) => a.concat(g), []);
    barajar(grupo).filter((c) => nuevo(c) && TIER.some((t) => t.indexOf(c) >= 0)).slice(0, nivel === 2 ? 2 : 1).forEach((c) => elegidas.push(c));
  }
  // el resto, del mismo nivel y del anterior
  const resto = barajar(TIER[nivel].concat(nivel ? TIER[nivel - 1] : []));
  for (let i = 0; i < resto.length && elegidas.length < cuantas; i++) if (nuevo(resto[i])) elegidas.push(resto[i]);
  return barajar(elegidas);
}

function pintarVidas() { vidasEl.textContent = "❤️".repeat(vidas) + "🖤".repeat(VIDAS - vidas); }
function precargar(c) { const i = new Image(); i.src = "banderas/" + c + ".svg"; }

function empezar() {
  ronda = 0; vidas = VIDAS; puntos = 0; aciertos = 0; notas = []; usadas = []; falladas = []; nuevas = 0;
  finEl.hidden = true; tableroEl.hidden = false;
  puntosEl.textContent = 0; pintarVidas();
  mostrarRonda();
}
function mostrarRonda() {
  const nivel = nivelDe(ronda);
  const c = siguiente && siguiente.ronda === ronda ? siguiente.pais : elegirPais(nivel);
  siguiente = null;
  usadas.push(c);
  actual = { pais: c, nivel: nivel, opciones: opcionesPara(c, nivel) };
  bloqueado = false;
  rondaEl.textContent = (ronda + 1) + "/" + RONDAS;
  nivelEl.textContent = (tx.nivel || "Nivel") + " " + (nivel + 1) + " · " + (tx.niveles || ["Fácil", "Medio", "Difícil"])[nivel];
  nivelEl.className = "nivel-ab n" + (nivel + 1);
  banderaEl.alt = tx.alt || "Bandera de un país";
  banderaEl.src = "banderas/" + c + ".svg";
  mensajeEl.textContent = ""; mensajeEl.className = "mensaje-ab";
  opcionesEl.innerHTML = "";
  actual.opciones.forEach(function (o, i) {
    const b = document.createElement("button");
    b.className = "opcion-ab"; b.type = "button"; b.dataset.pais = o;
    b.textContent = nombre(o);
    b.setAttribute("aria-keyshortcuts", String(i + 1));
    b.addEventListener("click", function () { responder(o); });
    opcionesEl.appendChild(b);
  });
  tableroEl.classList.add("nueva"); void tableroEl.offsetWidth; tableroEl.classList.remove("nueva");
  // Tiempo
  limite = NIVELES[nivel].tiempo * 1000; inicio = performance.now();
  tiempoEl.className = ""; tiempoEl.style.transform = "scaleX(1)";
  clearInterval(reloj);
  reloj = setInterval(function () {
    if (document.hidden) return;
    const q = Math.max(0, 1 - (performance.now() - inicio) / limite);
    tiempoEl.style.transform = "scaleX(" + q + ")";
    tiempoEl.className = q < 0.3 ? "poco" : "";
    if (q <= 0) responder(null);
  }, 50);
  // Adelanta la imagen de la siguiente ronda
  if (ronda + 1 < RONDAS) { const p = elegirPais(nivelDe(ronda + 1)); siguiente = { ronda: ronda + 1, pais: p }; precargar(p); }
}

function responder(elegido) {
  if (bloqueado) return;
  bloqueado = true; clearInterval(reloj);
  const bien = elegido === actual.pais;
  const botones = opcionesEl.querySelectorAll(".opcion-ab");
  botones.forEach(function (b) {
    b.disabled = true;
    if (b.dataset.pais === actual.pais) b.classList.add("bien");
    else if (b.dataset.pais === elegido) b.classList.add("mal");
    else b.classList.add("apagada");
  });
  if (bien) {
    const restante = Math.max(0, 1 - (performance.now() - inicio) / limite);
    const ganados = NIVELES[actual.nivel].base + Math.round(10 * restante);
    puntos += ganados; aciertos++; notas.push("🟩");
    puntosEl.textContent = puntos;
    const nueva = !coleccion.has(actual.pais);
    if (nueva) { nuevas++; coleccion.add(actual.pais); localStorage.setItem(CLAVE_COLECCION, JSON.stringify([...coleccion])); }
    mensajeEl.textContent = (tx.bien || "¡Correcto! 🎉") + "  +" + ganados + (nueva ? " · " + tx.nueva : "");
    mensajeEl.className = "mensaje-ab bien";
    Efectos.sonido("ganar");
    if (restante > 0.75) Efectos.confeti(30);
  } else {
    vidas--; falladas.push(actual.pais); notas.push("🟥"); pintarVidas();
    mensajeEl.textContent = elegido === null ? (tx.tarde || "¡Se acabó el tiempo!") : (tx.mal || "Era") + " " + nombre(actual.pais);
    if (elegido === null) mensajeEl.textContent += " · " + nombre(actual.pais);
    mensajeEl.className = "mensaje-ab mal";
    Efectos.sonido("fallo"); Efectos.vibrar(60);
  }
  setTimeout(function () {
    ronda++;
    if (vidas <= 0 || ronda >= RONDAS) terminar(); else mostrarRonda();
  }, bien ? 900 : 1900);
}

function terminar() {
  clearInterval(reloj);
  tableroEl.hidden = true; finEl.hidden = false;
  const nuevo = puntos > record;
  if (nuevo) { record = puntos; localStorage.setItem(CLAVE_RECORD, record); recordEl.textContent = record; }
  $("total").textContent = puntos;
  $("detalle").textContent = (tx.fin || "Has acertado $1 de 20 banderas").replace("$1", aciertos);
  $("cuadros").textContent = notas.join("");
  $("aviso-record").textContent = nuevo ? (tx.record || "¡Nuevo récord! 🏆") : "";
  $("repaso").hidden = !falladas.length;
  $("repaso-fichas").replaceChildren(...falladas.map(ficha));
  $("nuevas").textContent = nuevas ? (nuevas === 1 ? tx.una : tx.nuevas.replace("$1", nuevas)) : "";
  $("ver-coleccion").textContent = tx.coleccion + " · " + coleccion.size + "/" + TODAS.length;
  Efectos.sonido(nuevo ? "record" : "ganar");
  if (puntos >= 300) Efectos.confeti(nuevo ? 160 : 80);
  if (typeof Ranking !== "undefined") Ranking.mostrar("adivina-bandera", puntos);
}

// Si cambias de pestaña, el tiempo se para
let ocultoEn = 0;
document.addEventListener("visibilitychange", function () {
  if (document.hidden) ocultoEn = performance.now();
  else if (ocultoEn) { if (!bloqueado) inicio += performance.now() - ocultoEn; ocultoEn = 0; }
});

document.addEventListener("keydown", function (e) {
  if (bloqueado || !actual || tableroEl.hidden || e.ctrlKey || e.metaKey || e.altKey) return;
  const n = Number(e.key);
  if (n >= 1 && n <= actual.opciones.length) responder(actual.opciones[n - 1]);
});
$("otra").addEventListener("click", empezar);
$("ver-coleccion").addEventListener("click", abrirColeccion);
$("cerrar-coleccion").addEventListener("click", function () { $("coleccion").close(); });
$("compartir").addEventListener("click", function () {
  const texto = (tx.compartir || TT.compartir || "").replace("$1", puntos).replace("$2", aciertos).replace("$3", notas.join("")) + "\n" + location.origin + location.pathname;
  if (navigator.share) navigator.share({ text: texto }).catch(function () {});
  else if (navigator.clipboard) navigator.clipboard.writeText(texto).then(function () { $("compartir").textContent = tx.copiado || "¡Copiado!"; });
});
if (T) { $("repaso-titulo").textContent = tx.repaso; $("coleccion-ayuda").textContent = tx.ayuda; $("cerrar-coleccion").textContent = tx.cerrar; $("otra").textContent = tx.otra; $("compartir").textContent = tx.copiar; }
empezar();
