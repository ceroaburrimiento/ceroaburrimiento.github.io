/* =========================================================
   ¿DE DÓNDE ERES?
   - 10 preguntas sobre cómo dices las cosas.
   - Cada respuesta da puntos a los países donde se dice así.
   - Al final, el país con más puntos y los porcentajes.
   ========================================================= */
const QUIZ = {
  es: {
    paises: {
      es: ["🇪🇸", "España"], mx: ["🇲🇽", "México"], ar: ["🇦🇷", "Argentina"], co: ["🇨🇴", "Colombia"], cl: ["🇨🇱", "Chile"],
      pe: ["🇵🇪", "Perú"], ve: ["🇻🇪", "Venezuela"], uy: ["🇺🇾", "Uruguay"], cu: ["🇨🇺", "Cuba"], ec: ["🇪🇨", "Ecuador"],
      bo: ["🇧🇴", "Bolivia"], py: ["🇵🇾", "Paraguay"], cr: ["🇨🇷", "Costa Rica"], gt: ["🇬🇹", "Guatemala"], hn: ["🇭🇳", "Honduras"],
      sv: ["🇸🇻", "El Salvador"], ni: ["🇳🇮", "Nicaragua"], pa: ["🇵🇦", "Panamá"], pr: ["🇵🇷", "Puerto Rico"], do: ["🇩🇴", "República Dominicana"],
    },
    // [emoji, pregunta, [[palabra, países que la usan], ...]]
    preguntas: [
      ["🍿", "¿Cómo llamas a esto?", [["Palomitas", "es mx cr ni hn sv do pr pa"], ["Pochoclo", "ar"], ["Crispetas / maíz pira", "co"], ["Cabritas", "cl"], ["Canchita", "pe"], ["Cotufas", "ve"], ["Pop", "uy"], ["Canguil", "ec"], ["Pipocas", "bo"], ["Pororó", "py"], ["Rositas de maíz", "cu"], ["Poporopo", "gt"]]],
      ["🚌", "¿Y a esto?", [["Autobús", "es ve"], ["Camión", "mx"], ["Colectivo / bondi", "ar py"], ["Micro", "cl pe bo"], ["Buseta", "co"], ["Ómnibus", "uy"], ["Guagua", "cu pr do"], ["Camioneta", "gt"], ["Bus", "ec cr hn sv ni pa co"]]],
      ["🥑", "¿Cómo se llama esta fruta?", [["Aguacate", "es mx co ve cu do pr cr pa gt hn sv ni ec"], ["Palta", "ar cl pe uy bo py"]]],
      ["🚗", "¿Cómo le dices?", [["Coche", "es"], ["Carro", "mx co ve pe cu pr do cr pa gt hn sv ni ec"], ["Auto", "ar cl uy py bo"]]],
      ["👦", "¿Cómo llamas a un niño?", [["Chaval / crío", "es"], ["Chamaco / escuincle", "mx"], ["Pibe", "ar"], ["Pelado / pelao", "co pa"], ["Cabro chico", "cl"], ["Chibolo", "pe"], ["Chamo", "ve"], ["Gurí / botija", "uy"], ["Carajito", "do"], ["Nene", "pr"], ["Chama", "cu"], ["Guagua / wawa", "ec bo"], ["Patojo", "gt"], ["Cipote", "hn sv"], ["Chavalo", "ni"], ["Güila / carajillo", "cr"], ["Mitaí", "py"]]],
      ["🧥", "¿Qué es esto?", [["Chaqueta", "es co ve cl cr pa cu do pr ni ec"], ["Chamarra", "mx bo"], ["Campera", "ar uy py"], ["Casaca", "pe"], ["Chumpa", "gt hn sv"]]],
      ["🏊", "¿Dónde te bañas en verano?", [["Piscina", "es cl co ve pe ec bo cr pa cu do pr gt hn sv ni"], ["Alberca", "mx"], ["Pileta", "ar uy py"]]],
      ["🤩", "Algo te encanta. Dices: «¡Qué…!»", [["¡Qué guay!", "es"], ["¡Qué padre! / ¡Qué chido!", "mx"], ["¡Qué copado!", "ar py"], ["¡Qué bacano!", "co"], ["¡Qué bacán!", "cl pe"], ["¡Qué chévere!", "ve ec do pa pr co pe bo"], ["¡De más!", "uy"], ["¡Qué tuanis! / ¡Pura vida!", "cr ni"], ["¡Qué chivo!", "sv hn"], ["¡Qué chilero!", "gt"], ["¡Está en talla!", "cu"]]],
      ["👍", "Te proponen un plan y aceptas: «…»", [["Vale", "es"], ["Órale / sale", "mx"], ["Dale", "ar uy ve cu pr do py"], ["Listo / de una", "co ec cr pa"], ["Ya po", "cl"], ["Ya, ya", "pe bo"], ["Va pues", "gt hn sv ni"]]],
      ["💻", "¿Y esto?", [["Ordenador", "es"], ["Computadora", "mx ar pe uy ve py bo gt hn sv ni cu do pr pa cr ec"], ["Computador", "co cl"]]],
    ],
    t: { pregunta: "Pregunta $1 de $2", ninguna: "Ninguna de estas", listo: "¡Ya lo tenemos!", comparte: "Según ¿De dónde eres? soy $1% de $2", tu: "¿Y tú?", copiar: "Compartir resultado", copiado: "¡Copiado! Pégalo donde quieras" },
  },
  en: {
    paises: {
      us: ["🇺🇸", "the United States"], gb: ["🇬🇧", "the United Kingdom"], ca: ["🇨🇦", "Canada"], au: ["🇦🇺", "Australia"],
      ie: ["🇮🇪", "Ireland"], nz: ["🇳🇿", "New Zealand"], za: ["🇿🇦", "South Africa"],
    },
    preguntas: [
      ["🥤", "What do you call this?", [["Soda", "us"], ["Pop", "ca"], ["Fizzy drink", "gb nz"], ["Soft drink", "au"], ["Mineral", "ie"], ["Cool drink", "za"]]],
      ["🍟", "And these?", [["Fries", "us ca"], ["Chips", "gb ie za"], ["Hot chips", "au nz"]]],
      ["👟", "What are these?", [["Sneakers", "us nz"], ["Trainers", "gb ie"], ["Runners", "ca ie"], ["Joggers", "au"], ["Takkies", "za"]]],
      ["🩴", "And these?", [["Flip-flops", "us gb ca ie"], ["Thongs", "au"], ["Jandals", "nz"], ["Slops", "za"]]],
      ["🍬", "Kids love these. They're…", [["Candy", "us ca"], ["Sweets", "gb ie za"], ["Lollies", "au nz"]]],
      ["🏪", "The little shop down the street is the…", [["Bodega / convenience store", "us"], ["Corner shop", "gb"], ["Corner store / dep", "ca"], ["Milk bar / servo", "au"], ["Dairy", "nz"], ["Spaza / café", "za"], ["The shop", "ie"]]],
      ["🍆", "What's this called?", [["Eggplant", "us ca au nz"], ["Aubergine", "gb ie"], ["Brinjal", "za"]]],
      ["🤩", "Something is great. You say: «That's…!»", [["Awesome", "us ca"], ["Brilliant", "gb"], ["Grand / class", "ie"], ["Sweet as", "nz"], ["Heaps good / ripper", "au"], ["Lekker", "za"]]],
      ["👩", "You call your mother…", [["Mom", "us ca"], ["Mum", "gb au nz za"], ["Mam / Ma", "ie"]]],
      ["🔤", "How do you say the last letter of the alphabet?", [["Zee", "us"], ["Zed", "gb ca au nz ie za"]]],
    ],
    t: { pregunta: "Question $1 of $2", ninguna: "None of these", listo: "Got it!", comparte: "Where are you from? says I'm $1% from $2", tu: "What about you?", copiar: "Share result", copiado: "Copied! Paste it anywhere" },
  },
};
// La versión en inglés para inglés y francés; la española para el resto
const VERSION = typeof Idioma !== "undefined" && (Idioma.codigo === "en" || Idioma.codigo === "fr") ? "en" : "es";
const PAISES = QUIZ[VERSION].paises, PREGUNTAS = QUIZ[VERSION].preguntas, TX = QUIZ[VERSION].t;
const $ = (id) => document.getElementById(id);
let paso, puntos;
const mezclar = (l) => l.map((x) => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);

function empezar() {
  paso = 0; puntos = {};
  Object.keys(PAISES).forEach((k) => (puntos[k] = 0));
  $("resultado").hidden = true; $("pregunta").hidden = false;
  pintar();
}
function pintar() {
  const [emoji, texto, opciones] = PREGUNTAS[paso];
  $("progreso").textContent = TX.pregunta.replace("$1", paso + 1).replace("$2", PREGUNTAS.length);
  $("relleno").style.width = (paso / PREGUNTAS.length) * 100 + "%";
  $("emoji").textContent = emoji; $("enunciado").textContent = texto;
  const caja = $("opciones"); caja.textContent = "";
  mezclar(opciones).concat([[TX.ninguna, ""]]).forEach(([palabra, paises]) => {
    const b = document.createElement("button");
    b.className = "boton opcion-dde" + (paises ? "" : " secundario");
    b.textContent = palabra;
    b.onclick = () => elegir(paises);
    caja.appendChild(b);
  });
  const p = $("pregunta"); p.classList.remove("entra"); void p.offsetWidth; p.classList.add("entra");
}
function elegir(paises) {
  Efectos.sonido("clic");
  const lista = paises ? paises.split(" ") : [];
  // Una palabra de un solo país pesa más que una que se dice en muchos
  lista.forEach((k) => (puntos[k] += 1 / Math.sqrt(lista.length)));
  paso++;
  if (paso < PREGUNTAS.length) pintar(); else final();
}
function final() {
  $("relleno").style.width = "100%";
  const pesos = Object.keys(puntos).map((k) => [k, Math.exp(0.9 * puntos[k])]);
  const total = pesos.reduce((s, x) => s + x[1], 0);
  const lista = pesos.map(([k, w]) => [k, Math.round((w / total) * 100)]).sort((a, b) => b[1] - a[1]);
  const [gana, pct] = lista[0];
  $("pregunta").hidden = true; $("resultado").hidden = false;
  $("progreso").textContent = TX.listo;
  $("bandera").textContent = PAISES[gana][0];
  const nom = PAISES[gana][1].replace(/^the /, "The "); $("pais").textContent = nom + " · " + pct + "%";
  const barras = $("barras"); barras.textContent = "";
  lista.slice(0, 4).forEach(([k, p], i) => {
    const fila = document.createElement("div"); fila.className = "fila-dde";
    fila.innerHTML = '<span class="nom-dde"></span><span class="barra-dde"><i></i></span><b></b>';
    fila.querySelector(".nom-dde").textContent = PAISES[k][0] + " " + PAISES[k][1];
    fila.querySelector("b").textContent = p + "%";
    barras.appendChild(fila);
    setTimeout(() => (fila.querySelector("i").style.width = Math.max(2, p) + "%"), 150 + i * 150);
  });
  Efectos.sonido("ganar"); Efectos.confeti(90);
  if (typeof Ranking !== "undefined") Ranking.paises("donde-" + VERSION, PAISES, gana);
  $("compartir").textContent = TX.copiar;
  $("compartir").onclick = () => {
    const texto = TX.comparte.replace("$1", pct).replace("$2", PAISES[gana][1]) + " " + PAISES[gana][0] + "\n" +
      lista.slice(1, 3).map(([k, p]) => PAISES[k][0] + " " + p + "%").join(" · ") + "\n" + TX.tu + " " + location.href.split("?")[0] + (VERSION === "en" ? "?idioma=en" : "");
    if (navigator.share) navigator.share({ text: texto }).catch(function () {});
    else navigator.clipboard.writeText(texto).then(() => ($("compartir").textContent = TX.copiado));
  };
  if (window.goatcounter && goatcounter.count) goatcounter.count({ path: "donde-" + VERSION + "-" + gana, title: "De dónde eres: " + gana, event: true });
}
$("otra").onclick = empezar;
// El ranking de países se ve desde el principio (ranking.js se carga después)
window.addEventListener("load", () => { if (typeof Ranking !== "undefined") Ranking.paises("donde-" + VERSION, PAISES); });
empezar();
