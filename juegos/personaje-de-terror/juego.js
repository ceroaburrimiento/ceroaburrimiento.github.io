/* =========================================================
   ¿QUÉ PERSONAJE DE TERROR ERES?
   - 8 situaciones de película de miedo.
   - Cada respuesta suma a un personaje; gana el que más tenga.
   ========================================================= */
// ---------- Motor común: mundos → preguntas → resultado ----------
const VERSION = typeof Idioma !== "undefined" && (Idioma.codigo === "en" || Idioma.codigo === "fr") ? "en" : "es";
const I = VERSION === "en" ? 1 : 0;
const $ = (id) => document.getElementById(id);
let mundo, paso, respuestas;
const mezclar = (l) => l.map((x) => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
// p = muere primero · s = «separémonos» · l = listo · h = héroe · c = cobarde con suerte · v = villano
const MUNDOS = [
  { id: "cabana", emoji: "🔪", nombre: ["La cabaña del bosque", "The cabin in the woods"], preguntas: [
    ["🏚️", ["Vais de excursión a una cabaña en el bosque, sin cobertura.", "You go on a trip to a cabin in the woods, no signal."], [[["¡Qué guay, sin móvil!", "Cool, no phones!"], "p"], [["Prefiero quedarme en el coche", "I'd rather stay in the car"], "c"], [["Busco por dónde hay cobertura", "I look for a signal"], "l"], [["Reparto las habitaciones", "I assign the rooms"], "h"], [["Yo ya conocía esta cabaña…", "I've been to this cabin before…"], "v"]]],
    ["🕯️", ["Se va la luz.", "The power goes out."], [[["Bajo al sótano a mirar los fusibles", "Go to the basement to check the fuses"], "p"], [["Propongo separarnos para buscar velas", "Suggest we split up to find candles"], "s"], [["Linterna, y todos juntos", "Torch, and we stay together"], "l"], [["Me escondo debajo de la manta", "Hide under the blanket"], "c"], [["Sonrío en la oscuridad", "Smile in the dark"], "v"]]],
    ["📖", ["Encontráis un libro antiguo con letras raras.", "You find an old book with strange letters."], [[["Lo leo en voz alta", "Read it out loud"], "p"], [["Lo quemo", "Burn it"], "h"], [["Me lo guardo para venderlo", "Keep it to sell"], "v"], [["Le hago una foto y lo busco luego", "Take a photo, look it up later"], "l"], [["Me voy de la habitación", "Leave the room"], "c"]]],
    ["😱", ["Alguien grita fuera.", "Someone screams outside."], [[["Salgo a ver qué pasa", "Go out to see"], "p"], [["Salimos todos, con algo para defendernos", "We all go out, armed with something"], "h"], [["Yo por la izquierda, vosotros por la derecha", "I'll go left, you go right"], "s"], [["Cierro con llave", "Lock the door"], "l"], [["Me hago el dormido", "Pretend to be asleep"], "c"]]],
    ["🚪", ["El asesino está dentro. ¿Dónde te escondes?", "The killer is inside. Where do you hide?"], [[["En el armario", "In the wardrobe"], "p"], [["Debajo de la cama", "Under the bed"], "c"], [["Salgo por la ventana y corro", "Out the window and run"], "l"], [["No me escondo: le espero", "I don't hide: I wait for him"], "h"], [["En ningún sitio, yo sé dónde está", "Nowhere, I know where he is"], "v"]]],
    ["🌲", ["Corres por el bosque y…", "You're running through the woods and…"], [[["Me tropiezo", "I trip over"], "p"], [["Miro atrás todo el rato", "Keep looking back"], "c"], [["Voy en zigzag hacia la carretera", "Zigzag towards the road"], "l"], [["Vuelvo a por mis amigos", "Go back for my friends"], "h"], [["Propongo separarnos para despistarle", "Suggest we split up to lose him"], "s"]]],
    ["👋", ["Tu amigo dice: «Ahora vuelvo».", "Your friend says: «I'll be right back»."], [[["Le digo «vale»", "Say «okay»"], "s"], [["Voy con él", "Go with them"], "h"], [["Le digo que NI DE BROMA", "Tell them NO WAY"], "l"], [["Aprovecho para irme yo también", "Use the chance to leave too"], "c"], [["Le sigo en silencio…", "Follow them silently…"], "v"]]],
    ["🚗", ["Al final, el coche no arranca.", "In the end, the car won't start."], [[["Lo intento veinte veces", "Try twenty times"], "p"], [["Huyo a pie", "Run away on foot"], "c"], [["Busco las llaves del otro coche", "Look for the other car's keys"], "l"], [["Lo arreglo con lo que hay", "Fix it with what I've got"], "h"], [["Ya me encargué yo de que no arrancara", "I made sure it wouldn't start"], "v"]]],
  ] },
];
const PERSONAJES = {
  p: ["💀", ["El que muere primero", "The one who dies first"], ["Curioso, valiente y un poco despistado. Siempre vas a mirar qué ha sido ese ruido… y ya no vuelves.", "Curious, brave and a bit clueless. You always go check what that noise was… and never come back."]],
  s: ["🔦", ["El que dice «¡separémonos!»", "The one who says «let's split up!»"], ["Tienes muchas ideas, pero casi todas son terribles. Gracias a ti, el asesino lo tiene facilísimo.", "You're full of ideas, but most are terrible. Thanks to you, the killer has it easy."]],
  l: ["🧠", ["El listo que sobrevive", "The smart one who survives"], ["Has visto demasiadas pelis de miedo. No bajas al sótano, no lees libros raros y llegas al final.", "You've seen too many horror films. No basements, no creepy books, and you make it to the end."]],
  h: ["🦸", ["El héroe", "The hero"], ["Proteges al grupo y te enfrentas al peligro. Puede que no sobrevivas, pero serás recordado.", "You protect the group and face the danger. You might not survive, but you'll be remembered."]],
  c: ["🏃", ["El cobarde con suerte", "The lucky coward"], ["Huyes de todo, te escondes en todas partes… y, contra todo pronóstico, sales vivo.", "You run from everything, hide everywhere… and, against all odds, you make it out alive."]],
  v: ["🔪", ["El villano secreto", "The secret villain"], ["Plot twist: eras tú desde el principio. Nadie lo vio venir.", "Plot twist: it was you all along. Nobody saw it coming."]],
};
const TX = {
  es: { elige: "", pregunta: "Situación $1 de $2", sub: "En una peli de miedo serías…", comparte: "En una peli de miedo yo sería: $1 $2\n¿Y tú?", copiar: "Compartir resultado", copiado: "¡Copiado! Pégalo donde quieras" },
  en: { elige: "", pregunta: "Situation $1 of $2", sub: "In a horror film you'd be…", comparte: "In a horror film I'd be: $1 $2\nWhat about you?", copiar: "Share result", copiado: "Copied! Paste it anywhere" },
}[VERSION];
function resultado(m, valores) {
  const cuenta = {};
  valores.forEach((v) => (cuenta[v] = (cuenta[v] || 0) + 1 + Math.random() * 0.1)); // el azar solo deshace empates
  const k = Object.keys(cuenta).sort((a, b) => cuenta[b] - cuenta[a])[0];
  const [emoji, nombre, texto] = PERSONAJES[k];
  return { sub: TX.sub, grande: emoji, emoji: true, titulo: nombre[I], texto: texto[I], malo: k === "p",
    comparte: TX.comparte.replace("$1", nombre[I]).replace("$2", emoji), evento: "terror-" + k };
}

function inicio() {
  $("resultado").hidden = true; $("pregunta").hidden = true; $("relleno").style.width = "0";
  if (MUNDOS.length === 1) return elegirMundo(MUNDOS[0]);
  $("progreso").textContent = TX.elige; $("mundos").hidden = false;
  const caja = $("mundos"); caja.textContent = "";
  MUNDOS.forEach((m) => {
    const b = document.createElement("button"); b.className = "boton opcion-dde mundo-quiz";
    b.innerHTML = "<b></b><span></span>"; b.querySelector("b").textContent = m.emoji; b.querySelector("span").textContent = m.nombre[I];
    b.onclick = () => { Efectos.sonido("clic"); elegirMundo(m); };
    caja.appendChild(b);
  });
}
function elegirMundo(m) { mundo = m; paso = 0; respuestas = []; $("mundos").hidden = true; $("pregunta").hidden = false; pintar(); }
function pintar() {
  const [emoji, texto, opciones] = mundo.preguntas[paso];
  $("progreso").textContent = TX.pregunta.replace("$1", paso + 1).replace("$2", mundo.preguntas.length);
  $("relleno").style.width = (paso / mundo.preguntas.length) * 100 + "%";
  $("emoji").textContent = emoji; $("enunciado").textContent = texto[I];
  const caja = $("opciones"); caja.textContent = "";
  mezclar(opciones).forEach(([t, valor]) => {
    const b = document.createElement("button"); b.className = "boton opcion-dde"; b.textContent = t[I];
    b.onclick = () => { Efectos.sonido("clic"); respuestas.push(valor); paso++; paso < mundo.preguntas.length ? pintar() : final(); };
    caja.appendChild(b);
  });
  const p = $("pregunta"); p.classList.remove("entra"); void p.offsetWidth; p.classList.add("entra");
}
function final() {
  const r = resultado(mundo, respuestas); // { sub, grande, emoji?, titulo, texto, comparte, evento }
  $("relleno").style.width = "100%";
  $("pregunta").hidden = true; $("resultado").hidden = false; $("progreso").textContent = mundo.nombre[I];
  $("sub").textContent = r.sub; $("grande").textContent = r.grande; $("grande").classList.toggle("emoji-grande", !!r.emoji);
  $("titulo").textContent = r.titulo; $("texto").textContent = r.texto;
  Efectos.sonido(r.malo ? "fallo" : "ganar"); if (!r.malo) Efectos.confeti(80);
  $("compartir").textContent = TX.copiar;
  $("compartir").onclick = () => {
    const texto = r.comparte + "\n" + location.href.split("?")[0] + (VERSION === "en" ? "?idioma=en" : "");
    if (navigator.share) navigator.share({ text: texto }).catch(function () {});
    else navigator.clipboard.writeText(texto).then(() => ($("compartir").textContent = TX.copiado));
  };
  if (window.goatcounter && goatcounter.count) goatcounter.count({ path: r.evento, event: true });
}
$("otra").onclick = inicio;
inicio();
