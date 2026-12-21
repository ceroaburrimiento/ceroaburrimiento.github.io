/* =========================================================
   ¿CUÁNTO DURARÍAS?
   - Eliges mundo (zombis, isla, Edad Media) y 6 decisiones.
   - Cada respuesta vale de 0 a 3 puntos de supervivencia.
   - Los puntos se pasan a días: más puntos, muchos más días.
   ========================================================= */
// ---------- Motor común: mundos → preguntas → resultado ----------
const VERSION = typeof Idioma !== "undefined" && (Idioma.codigo === "en" || Idioma.codigo === "fr") ? "en" : "es";
const I = VERSION === "en" ? 1 : 0;
const $ = (id) => document.getElementById(id);
let mundo, paso, respuestas;
const mezclar = (l) => l.map((x) => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
// [emoji, [pregunta es, en], [[[opción es, en], puntos], ...]]
const MUNDOS = [
  { id: "zombis", emoji: "🧟", nombre: ["Apocalipsis zombi", "Zombie apocalypse"], preguntas: [
    ["🚨", ["Suenan las alarmas: hay zombis en tu ciudad. ¿Qué haces?", "Sirens: there are zombies in your city. What do you do?"], [[["Salgo a ver qué pasa", "Go outside to see what's happening"], 0], [["Grabo un vídeo para redes", "Film it for social media"], 0], [["Cierro puertas y ventanas", "Lock the doors and windows"], 2], [["Cojo la mochila y me voy al campo", "Grab a backpack and head for the countryside"], 3]]],
    ["🏏", ["¿Qué arma eliges?", "Pick a weapon"], [[["Una sartén", "A frying pan"], 1], [["Un bate", "A baseball bat"], 3], [["Una motosierra (hace mucho ruido)", "A chainsaw (very noisy)"], 0], [["Ninguna, me escondo", "None, I'll hide"], 1]]],
    ["🩹", ["A tu amigo le ha mordido uno. «Es pequeñito», dice.", "Your friend got bitten. «It's tiny», they say."], [[["Lo cuido, seguro que no es nada", "Look after them, it's probably nothing"], 0], [["Lo dejo atrás, llorando", "Leave them behind, crying"], 3], [["Lo encierro y lo vigilo", "Lock them up and keep watch"], 2], [["Le doy un abrazo", "Give them a hug"], 0]]],
    ["🏚️", ["¿Dónde te refugias?", "Where do you take shelter?"], [[["En un centro comercial", "A shopping mall"], 1], [["En una cárcel", "A prison"], 2], [["En una casa aislada en el bosque", "A remote cabin in the woods"], 3], [["En un hospital", "A hospital"], 0]]],
    ["🥫", ["Se acaba la comida.", "You're running out of food."], [[["Asalto el súper de noche", "Raid the supermarket at night"], 1], [["Cazo y pesco", "Hunt and fish"], 3], [["Racionamos lo que queda", "Ration what's left"], 2], [["Como lo que sea, aunque huela raro", "Eat anything, even if it smells weird"], 0]]],
    ["🚪", ["Oyes un ruido en el sótano.", "You hear a noise in the basement."], [[["Bajo a mirar solo", "Go down alone to look"], 0], [["Bajamos todos y armados", "We all go down, armed"], 2], [["Cierro esa puerta y me largo", "Lock that door and leave"], 3], [["Pregunto «¿hola?»", "Call out «hello?»"], 0]]],
  ] },
  { id: "isla", emoji: "🏝️", nombre: ["Isla desierta", "Desert island"], preguntas: [
    ["🚢", ["Tu barco se hunde. ¿Qué te llevas?", "Your ship is sinking. What do you grab?"], [[["El móvil", "My phone"], 0], [["Un cuchillo", "A knife"], 3], [["Una caja de galletas", "A box of biscuits"], 1], [["Mi maleta con ropa", "My suitcase of clothes"], 0]]],
    ["☀️", ["Primer día en la isla.", "First day on the island."], [[["Busco agua dulce", "Look for fresh water"], 3], [["Tomo el sol, ya vendrán a por mí", "Sunbathe, someone will come"], 0], [["Hago un refugio", "Build a shelter"], 2], [["Exploro la selva de noche", "Explore the jungle at night"], 0]]],
    ["🫐", ["Encuentras unas bayas que no conoces.", "You find berries you don't recognise."], [[["Me las como todas", "Eat them all"], 0], [["Pruebo una y espero", "Try one and wait"], 2], [["No las toco", "Don't touch them"], 1], [["Miro si se las comen los pájaros", "See if the birds eat them"], 3]]],
    ["🛳️", ["¡Un barco a lo lejos!", "A ship in the distance!"], [[["Hago una hoguera enorme", "Light a huge fire"], 3], [["Grito y salto", "Shout and jump"], 1], [["Nado hacia él", "Swim towards it"], 0], [["Escribo SOS en la arena", "Write SOS in the sand"], 2]]],
    ["⛈️", ["Se acerca una tormenta.", "A storm is coming."], [[["Me subo a un árbol alto", "Climb a tall tree"], 0], [["Me meto en una cueva", "Hide in a cave"], 3], [["Refuerzo mi refugio", "Reinforce my shelter"], 2], [["Me quedo en la playa mirando", "Stay on the beach watching"], 0]]],
    ["🥥", ["Llevas un mes solo.", "You've been alone for a month."], [[["Le pongo nombre a un coco y hablo con él", "Name a coconut and talk to it"], 2], [["Construyo una balsa", "Build a raft"], 3], [["Me rindo", "Give up"], 0], [["Escribo un diario", "Keep a diary"], 1]]],
  ] },
  { id: "medieval", emoji: "🏰", nombre: ["Edad Media", "Middle Ages"], preguntas: [
    ["⏳", ["Te despiertas en el año 1350. ¿Qué haces primero?", "You wake up in 1350. What do you do first?"], [[["Busco trabajo en el castillo", "Look for work at the castle"], 2], [["Digo que vengo del futuro", "Say I'm from the future"], 0], [["Me hago monje", "Become a monk"], 3], [["Robo un caballo", "Steal a horse"], 1]]],
    ["💧", ["Te ofrecen agua del río.", "They offer you river water."], [[["Me la bebo, tengo sed", "Drink it, I'm thirsty"], 0], [["La hiervo antes", "Boil it first"], 3], [["Mejor cerveza", "Beer instead"], 2], [["No bebo nada", "Drink nothing"], 0]]],
    ["👑", ["El rey te pregunta qué te parece su nuevo retrato.", "The king asks what you think of his new portrait."], [[["Es feísimo, majestad", "It's hideous, Your Majesty"], 0], [["Una obra maestra", "A masterpiece"], 3], [["Le corrijo la nariz", "I'd fix the nose"], 1], [["Cambio de tema", "Change the subject"], 2]]],
    ["🐀", ["Llega la peste a tu pueblo.", "The plague reaches your village."], [[["Me voy al campo", "Flee to the countryside"], 3], [["Ayudo a los enfermos", "Help the sick"], 1], [["Voy a la plaza a ver qué pasa", "Go to the square to see"], 0], [["Me encierro en casa", "Lock myself at home"], 2]]],
    ["⚔️", ["Un caballero te reta a un duelo.", "A knight challenges you to a duel."], [[["Acepto, ¿qué puede salir mal?", "Accept, what could go wrong?"], 0], [["Le pido perdón", "Apologise"], 2], [["Huyo esa misma noche", "Flee that night"], 3], [["Pago a alguien para que luche por mí", "Pay someone to fight for me"], 2]]],
    ["📱", ["Te acusan de brujería por tu móvil.", "You're accused of witchcraft because of your phone."], [[["Les enseño a hacerse selfis", "Teach them selfies"], 0], [["Lo tiro al río", "Throw it in the river"], 3], [["Digo que es un espejo mágico", "Say it's a magic mirror"], 1], [["Salgo corriendo", "Run away"], 2]]],
  ] },
];
const TX = {
  es: { elige: "Elige dónde quieres sobrevivir", pregunta: "Situación $1 de $2", sub: "En «$1» durarías…", dias: "$1 días", dia: "1 día", horas: "Unas horas", siempre: "¡Para siempre!", titulos: ["Primera víctima 💀", "Carne de cañón 😬", "Superviviente decente 🙂", "Líder del grupo 💪", "Leyenda viva 👑"], textos: ["Lo siento, no habrías llegado ni a la noche.", "Aguantarías un poco, pero no mucho.", "Te defiendes. Con suerte, llegas lejos.", "Tomas buenas decisiones. El grupo te seguiría.", "Nada puede contigo. Contarán historias sobre ti."], comparte: "En «$1» duraría $2 😅 Soy: $3\n¿Y tú cuánto durarías?", reaccion: ["💀 Mala idea…", "😬 Arriesgado", "🙂 Bien pensado", "💪 ¡Decisión perfecta!"], mejor: "Tu mejor marca: $1", nuevo: "¡Nueva mejor marca! 🏆", copiar: "Compartir resultado", copiado: "¡Copiado! Pégalo donde quieras" },
  en: { elige: "Pick where you want to survive", pregunta: "Situation $1 of $2", sub: "In «$1» you'd last…", dias: "$1 days", dia: "1 day", horas: "A few hours", siempre: "Forever!", titulos: ["First victim 💀", "Cannon fodder 😬", "Decent survivor 🙂", "Group leader 💪", "Living legend 👑"], textos: ["Sorry, you wouldn't have made it to nightfall.", "You'd hang on a bit, but not for long.", "You can hold your own. With luck, you'll go far.", "You make good calls. The group would follow you.", "Nothing can stop you. They'll tell stories about you."], comparte: "In «$1» I'd last $2 😅 I'm: $3\nHow long would you last?", reaccion: ["💀 Bad idea…", "😬 Risky", "🙂 Good thinking", "💪 Perfect call!"], mejor: "Your best: $1", nuevo: "New personal best! 🏆", copiar: "Share result", copiado: "Copied! Paste it anywhere" },
}[VERSION];
const textoDias = (dias) => (dias === 1 ? TX.dia : TX.dias.replace("$1", dias));
const diasDe = (pts) => (pts <= 1 ? 0 : Math.round(Math.pow(1.48, pts)));
const duracion = (pts) => (pts <= 1 ? TX.horas : pts >= 18 ? TX.siempre : textoDias(diasDe(pts)));
// Mejor marca de cada mundo, en puntos (null si no has jugado)
const mejorDe = (id) => { const v = localStorage.getItem("durarias-record-" + id); return v === null ? null : Number(v); };
function resultado(m, valores) {
  const pts = valores.reduce((s, v) => s + v, 0); // de 0 a 18
  const texto = duracion(pts);
  const n = pts < 5 ? 0 : pts < 9 ? 1 : pts < 13 ? 2 : pts < 16 ? 3 : 4;
  return { pts: pts, sub: TX.sub.replace("$1", m.nombre[I]), grande: texto, titulo: TX.titulos[n], texto: TX.textos[n], malo: n === 0,
    comparte: TX.comparte.replace("$1", m.nombre[I]).replace("$2", texto.toLowerCase()).replace("$3", TX.titulos[n]), evento: "durarias-" + m.id + "-" + n };
}

function inicio() {
  $("resultado").hidden = true; $("pregunta").hidden = true; $("relleno").style.width = "0";
  if (MUNDOS.length === 1) return elegirMundo(MUNDOS[0]);
  $("progreso").textContent = TX.elige; $("mundos").hidden = false;
  const caja = $("mundos"); caja.textContent = "";
  MUNDOS.forEach((m) => {
    const b = document.createElement("button"); b.className = "boton opcion-dde mundo-quiz";
    b.innerHTML = "<b></b><span></span>"; b.querySelector("b").textContent = m.emoji; b.querySelector("span").textContent = m.nombre[I];
    if (mejorDe(m.id) !== null) { const e = document.createElement("small"); e.textContent = "🏆 " + duracion(mejorDe(m.id)); b.appendChild(e); }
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
    b.onclick = () => responder(b, valor);
    caja.appendChild(b);
  });
  const p = $("pregunta"); p.classList.remove("entra"); void p.offsetWidth; p.classList.add("entra");
}
// Tras elegir, un momento para ver si ha sido buena idea
function responder(boton, valor) {
  respuestas.push(valor); paso++;
  $("opciones").querySelectorAll("button").forEach((b) => (b.disabled = true));
  boton.classList.add("elegida", "nota-" + valor);
  $("progreso").textContent = TX.reaccion[valor];
  $("relleno").style.width = (paso / mundo.preguntas.length) * 100 + "%";
  Efectos.sonido(valor === 0 ? "fallo" : valor === 3 ? "estrella" : "clic");
  if (valor === 0) Efectos.vibrar(40);
  setTimeout(() => (paso < mundo.preguntas.length ? pintar() : final()), 850);
}
function contarDias(pts) {
  const meta = diasDe(pts);
  if (pts >= 18 || meta < 2 || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const inicio = performance.now();
  (function sube() {
    const f = Math.min(1, (performance.now() - inicio) / 900);
    $("grande").textContent = textoDias(Math.max(1, Math.round(meta * f * f)));
    if (f < 1) setTimeout(sube, 16);
  })();
}
function final() {
  const r = resultado(mundo, respuestas); // { sub, grande, emoji?, titulo, texto, comparte, evento }
  $("relleno").style.width = "100%";
  $("pregunta").hidden = true; $("resultado").hidden = false; $("progreso").textContent = mundo.nombre[I];
  $("sub").textContent = r.sub; $("grande").textContent = r.grande; $("grande").classList.toggle("emoji-grande", !!r.emoji); $("grande").classList.toggle("largo", r.grande.length > 9);
  const antes = mejorDe(mundo.id), nuevo = antes === null || r.pts > antes;
  if (nuevo) localStorage.setItem("durarias-record-" + mundo.id, r.pts);
  $("marca").textContent = nuevo ? (antes === null ? "" : TX.nuevo) : TX.mejor.replace("$1", duracion(antes));
  contarDias(r.pts);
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
