/* =========================================================
   ¿CUÁNTO DURARÍAS?
   - Eliges mundo (zombis, isla, Edad Media) y 6 decisiones.
   - Cada respuesta vale de 0 a 3 puntos de supervivencia.
   - Los puntos se pasan a días: más puntos, muchos más días.
   ========================================================= */
// ---------- Motor común: mundos → preguntas → resultado ----------
const LENGUAS = ["es", "en", "pt", "fr"]; // en este orden van los textos de cada lista
const VERSION = typeof Idioma !== "undefined" && LENGUAS.includes(Idioma.codigo) ? Idioma.codigo : "es";
const I = LENGUAS.indexOf(VERSION);
const $ = (id) => document.getElementById(id);
let mundo, paso, respuestas;
const mezclar = (l) => l.map((x) => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
// [emoji, [pregunta es, en, pt, fr], [[[opción es, en, pt, fr], puntos], ...]]
const MUNDOS = [
  { id: "zombis", emoji: "🧟", nombre: ["Apocalipsis zombi", "Zombie apocalypse", "Apocalipse zumbi", "Apocalypse zombie"], preguntas: [
    ["🚨", ["Suenan las alarmas: hay zombis en tu ciudad. ¿Qué haces?", "Sirens: there are zombies in your city. What do you do?", "As sirenes tocam: há zumbis na sua cidade. O que você faz?", "Les sirènes sonnent : il y a des zombies dans ta ville. Que fais-tu ?"], [[["Salgo a ver qué pasa", "Go outside to see what's happening", "Saio para ver o que está acontecendo", "Je sors voir ce qui se passe"], 0], [["Grabo un vídeo para redes", "Film it for social media", "Gravo um vídeo para as redes", "Je filme pour les réseaux"], 0], [["Cierro puertas y ventanas", "Lock the doors and windows", "Tranco portas e janelas", "Je ferme portes et fenêtres"], 2], [["Cojo la mochila y me voy al campo", "Grab a backpack and head for the countryside", "Pego a mochila e vou para o interior", "Je prends mon sac et je pars à la campagne"], 3]]],
    ["🏏", ["¿Qué arma eliges?", "Pick a weapon", "Que arma você escolhe?", "Quelle arme choisis-tu ?"], [[["Una sartén", "A frying pan", "Uma frigideira", "Une poêle"], 1], [["Un bate", "A baseball bat", "Um taco de beisebol", "Une batte"], 3], [["Una motosierra (hace mucho ruido)", "A chainsaw (very noisy)", "Uma motosserra (faz muito barulho)", "Une tronçonneuse (très bruyante)"], 0], [["Ninguna, me escondo", "None, I'll hide", "Nenhuma, eu me escondo", "Aucune, je me cache"], 1]]],
    ["🩹", ["A tu amigo le ha mordido uno. «Es pequeñito», dice.", "Your friend got bitten. «It's tiny», they say.", "Seu amigo foi mordido. «É pequenininha», diz ele.", "Ton ami s'est fait mordre. « C'est tout petit », dit-il."], [[["Lo cuido, seguro que no es nada", "Look after them, it's probably nothing", "Cuido dele, não deve ser nada", "Je le soigne, ce n'est sûrement rien"], 0], [["Lo dejo atrás, llorando", "Leave them behind, crying", "Deixo ele para trás, chorando", "Je le laisse derrière, en pleurant"], 3], [["Lo encierro y lo vigilo", "Lock them up and keep watch", "Tranco ele e fico de olho", "Je l'enferme et je le surveille"], 2], [["Le doy un abrazo", "Give them a hug", "Dou um abraço nele", "Je le prends dans mes bras"], 0]]],
    ["🏚️", ["¿Dónde te refugias?", "Where do you take shelter?", "Onde você se refugia?", "Où te réfugies-tu ?"], [[["En un centro comercial", "A shopping mall", "Num shopping", "Dans un centre commercial"], 1], [["En una cárcel", "A prison", "Numa prisão", "Dans une prison"], 2], [["En una casa aislada en el bosque", "A remote cabin in the woods", "Numa casa isolada na floresta", "Dans une maison isolée en forêt"], 3], [["En un hospital", "A hospital", "Num hospital", "Dans un hôpital"], 0]]],
    ["🥫", ["Se acaba la comida.", "You're running out of food.", "A comida está acabando.", "Il n'y a presque plus à manger."], [[["Asalto el súper de noche", "Raid the supermarket at night", "Assalto o mercado à noite", "Je pille le supermarché la nuit"], 1], [["Cazo y pesco", "Hunt and fish", "Caço e pesco", "Je chasse et je pêche"], 3], [["Racionamos lo que queda", "Ration what's left", "Racionamos o que sobrou", "On rationne ce qui reste"], 2], [["Como lo que sea, aunque huela raro", "Eat anything, even if it smells weird", "Como qualquer coisa, mesmo com cheiro estranho", "Je mange n'importe quoi, même si ça sent bizarre"], 0]]],
    ["🚪", ["Oyes un ruido en el sótano.", "You hear a noise in the basement.", "Você ouve um barulho no porão.", "Tu entends un bruit à la cave."], [[["Bajo a mirar solo", "Go down alone to look", "Desço sozinho para olhar", "Je descends voir tout seul"], 0], [["Bajamos todos y armados", "We all go down, armed", "Descemos todos, armados", "On descend tous, armés"], 2], [["Cierro esa puerta y me largo", "Lock that door and leave", "Tranco essa porta e vou embora", "Je ferme cette porte et je file"], 3], [["Pregunto «¿hola?»", "Call out «hello?»", "Pergunto «oi?»", "Je demande « il y a quelqu'un ? »"], 0]]],
  ] },
  { id: "isla", emoji: "🏝️", nombre: ["Isla desierta", "Desert island", "Ilha deserta", "Île déserte"], preguntas: [
    ["🚢", ["Tu barco se hunde. ¿Qué te llevas?", "Your ship is sinking. What do you grab?", "Seu barco está afundando. O que você leva?", "Ton bateau coule. Que prends-tu ?"], [[["El móvil", "My phone", "O celular", "Mon téléphone"], 0], [["Un cuchillo", "A knife", "Uma faca", "Un couteau"], 3], [["Una caja de galletas", "A box of biscuits", "Uma caixa de biscoitos", "Une boîte de biscuits"], 1], [["Mi maleta con ropa", "My suitcase of clothes", "Minha mala de roupas", "Ma valise de vêtements"], 0]]],
    ["☀️", ["Primer día en la isla.", "First day on the island.", "Primeiro dia na ilha.", "Premier jour sur l'île."], [[["Busco agua dulce", "Look for fresh water", "Procuro água doce", "Je cherche de l'eau douce"], 3], [["Tomo el sol, ya vendrán a por mí", "Sunbathe, someone will come", "Tomo sol, logo vêm me buscar", "Je bronze, on viendra bien me chercher"], 0], [["Hago un refugio", "Build a shelter", "Faço um abrigo", "Je construis un abri"], 2], [["Exploro la selva de noche", "Explore the jungle at night", "Exploro a selva à noite", "J'explore la jungle la nuit"], 0]]],
    ["🫐", ["Encuentras unas bayas que no conoces.", "You find berries you don't recognise.", "Você encontra umas frutinhas que não conhece.", "Tu trouves des baies que tu ne connais pas."], [[["Me las como todas", "Eat them all", "Como todas", "Je les mange toutes"], 0], [["Pruebo una y espero", "Try one and wait", "Provo uma e espero", "J'en goûte une et j'attends"], 2], [["No las toco", "Don't touch them", "Não toco nelas", "Je n'y touche pas"], 1], [["Miro si se las comen los pájaros", "See if the birds eat them", "Vejo se os pássaros comem", "Je regarde si les oiseaux en mangent"], 3]]],
    ["🛳️", ["¡Un barco a lo lejos!", "A ship in the distance!", "Um navio ao longe!", "Un bateau au loin !"], [[["Hago una hoguera enorme", "Light a huge fire", "Faço uma fogueira enorme", "Je fais un énorme feu"], 3], [["Grito y salto", "Shout and jump", "Grito e pulo", "Je crie et je saute"], 1], [["Nado hacia él", "Swim towards it", "Nado até ele", "Je nage vers lui"], 0], [["Escribo SOS en la arena", "Write SOS in the sand", "Escrevo SOS na areia", "J'écris SOS dans le sable"], 2]]],
    ["⛈️", ["Se acerca una tormenta.", "A storm is coming.", "Uma tempestade se aproxima.", "Une tempête approche."], [[["Me subo a un árbol alto", "Climb a tall tree", "Subo numa árvore alta", "Je grimpe à un grand arbre"], 0], [["Me meto en una cueva", "Hide in a cave", "Entro numa caverna", "Je me réfugie dans une grotte"], 3], [["Refuerzo mi refugio", "Reinforce my shelter", "Reforço meu abrigo", "Je renforce mon abri"], 2], [["Me quedo en la playa mirando", "Stay on the beach watching", "Fico na praia olhando", "Je reste sur la plage à regarder"], 0]]],
    ["🥥", ["Llevas un mes solo.", "You've been alone for a month.", "Você está sozinho há um mês.", "Ça fait un mois que tu es seul."], [[["Le pongo nombre a un coco y hablo con él", "Name a coconut and talk to it", "Dou nome a um coco e converso com ele", "Je donne un nom à une noix de coco et je lui parle"], 2], [["Construyo una balsa", "Build a raft", "Construo uma jangada", "Je construis un radeau"], 3], [["Me rindo", "Give up", "Desisto", "J'abandonne"], 0], [["Escribo un diario", "Keep a diary", "Escrevo um diário", "Je tiens un journal"], 1]]],
  ] },
  { id: "medieval", emoji: "🏰", nombre: ["Edad Media", "Middle Ages", "Idade Média", "Moyen Âge"], preguntas: [
    ["⏳", ["Te despiertas en el año 1350. ¿Qué haces primero?", "You wake up in 1350. What do you do first?", "Você acorda no ano de 1350. O que faz primeiro?", "Tu te réveilles en 1350. Que fais-tu d'abord ?"], [[["Busco trabajo en el castillo", "Look for work at the castle", "Procuro trabalho no castelo", "Je cherche du travail au château"], 2], [["Digo que vengo del futuro", "Say I'm from the future", "Digo que vim do futuro", "Je dis que je viens du futur"], 0], [["Me hago monje", "Become a monk", "Viro monge", "Je deviens moine"], 3], [["Robo un caballo", "Steal a horse", "Roubo um cavalo", "Je vole un cheval"], 1]]],
    ["💧", ["Te ofrecen agua del río.", "They offer you river water.", "Oferecem a você água do rio.", "On t'offre de l'eau de la rivière."], [[["Me la bebo, tengo sed", "Drink it, I'm thirsty", "Bebo, estou com sede", "Je la bois, j'ai soif"], 0], [["La hiervo antes", "Boil it first", "Fervo antes", "Je la fais bouillir d'abord"], 3], [["Mejor cerveza", "Beer instead", "Melhor uma cerveja", "Plutôt une bière"], 2], [["No bebo nada", "Drink nothing", "Não bebo nada", "Je ne bois rien"], 0]]],
    ["👑", ["El rey te pregunta qué te parece su nuevo retrato.", "The king asks what you think of his new portrait.", "O rei pergunta o que você acha do novo retrato dele.", "Le roi te demande ce que tu penses de son nouveau portrait."], [[["Es feísimo, majestad", "It's hideous, Your Majesty", "É horrível, majestade", "Il est affreux, Majesté"], 0], [["Una obra maestra", "A masterpiece", "Uma obra-prima", "Un chef-d'œuvre"], 3], [["Le corrijo la nariz", "I'd fix the nose", "Corrijo o nariz", "Je corrige le nez"], 1], [["Cambio de tema", "Change the subject", "Mudo de assunto", "Je change de sujet"], 2]]],
    ["🐀", ["Llega la peste a tu pueblo.", "The plague reaches your village.", "A peste chega à sua aldeia.", "La peste arrive dans ton village."], [[["Me voy al campo", "Flee to the countryside", "Vou para o campo", "Je pars à la campagne"], 3], [["Ayudo a los enfermos", "Help the sick", "Ajudo os doentes", "J'aide les malades"], 1], [["Voy a la plaza a ver qué pasa", "Go to the square to see", "Vou à praça ver o que está acontecendo", "Je vais voir sur la place"], 0], [["Me encierro en casa", "Lock myself at home", "Eu me tranco em casa", "Je m'enferme chez moi"], 2]]],
    ["⚔️", ["Un caballero te reta a un duelo.", "A knight challenges you to a duel.", "Um cavaleiro desafia você para um duelo.", "Un chevalier te provoque en duel."], [[["Acepto, ¿qué puede salir mal?", "Accept, what could go wrong?", "Aceito, o que pode dar errado?", "J'accepte, que peut-il arriver ?"], 0], [["Le pido perdón", "Apologise", "Peço desculpas", "Je m'excuse"], 2], [["Huyo esa misma noche", "Flee that night", "Fujo na mesma noite", "Je m'enfuis la nuit même"], 3], [["Pago a alguien para que luche por mí", "Pay someone to fight for me", "Pago alguém para lutar por mim", "Je paie quelqu'un pour se battre à ma place"], 2]]],
    ["📱", ["Te acusan de brujería por tu móvil.", "You're accused of witchcraft because of your phone.", "Acusam você de bruxaria por causa do celular.", "On t'accuse de sorcellerie à cause de ton téléphone."], [[["Les enseño a hacerse selfis", "Teach them selfies", "Ensino eles a tirar selfies", "Je leur apprends à faire des selfies"], 0], [["Lo tiro al río", "Throw it in the river", "Jogo ele no rio", "Je le jette dans la rivière"], 3], [["Digo que es un espejo mágico", "Say it's a magic mirror", "Digo que é um espelho mágico", "Je dis que c'est un miroir magique"], 1], [["Salgo corriendo", "Run away", "Saio correndo", "Je m'enfuis en courant"], 2]]],
  ] },
];
const TX = {
  es: { elige: "Elige dónde quieres sobrevivir", pregunta: "Situación $1 de $2", sub: "En «$1» durarías…", dias: "$1 días", dia: "1 día", horas: "Unas horas", siempre: "¡Para siempre!", titulos: ["Primera víctima 💀", "Carne de cañón 😬", "Superviviente decente 🙂", "Líder del grupo 💪", "Leyenda viva 👑"], textos: ["Lo siento, no habrías llegado ni a la noche.", "Aguantarías un poco, pero no mucho.", "Te defiendes. Con suerte, llegas lejos.", "Tomas buenas decisiones. El grupo te seguiría.", "Nada puede contigo. Contarán historias sobre ti."], comparte: "En «$1» duraría $2 😅 Soy: $3\n¿Y tú cuánto durarías?", reaccion: ["💀 Mala idea…", "😬 Arriesgado", "🙂 Bien pensado", "💪 ¡Decisión perfecta!"], mejor: "Tu mejor marca: $1", nuevo: "¡Nueva mejor marca! 🏆", copiar: "Compartir resultado", copiado: "¡Copiado! Pégalo donde quieras" },
  en: { elige: "Pick where you want to survive", pregunta: "Situation $1 of $2", sub: "In «$1» you'd last…", dias: "$1 days", dia: "1 day", horas: "A few hours", siempre: "Forever!", titulos: ["First victim 💀", "Cannon fodder 😬", "Decent survivor 🙂", "Group leader 💪", "Living legend 👑"], textos: ["Sorry, you wouldn't have made it to nightfall.", "You'd hang on a bit, but not for long.", "You can hold your own. With luck, you'll go far.", "You make good calls. The group would follow you.", "Nothing can stop you. They'll tell stories about you."], comparte: "In «$1» I'd last $2 😅 I'm: $3\nHow long would you last?", reaccion: ["💀 Bad idea…", "😬 Risky", "🙂 Good thinking", "💪 Perfect call!"], mejor: "Your best: $1", nuevo: "New personal best! 🏆", copiar: "Share result", copiado: "Copied! Paste it anywhere" },
  pt: { elige: "Escolha onde quer sobreviver", pregunta: "Situação $1 de $2", sub: "Em «$1» você duraria…", dias: "$1 dias", dia: "1 dia", horas: "Umas horas", siempre: "Para sempre!", titulos: ["Primeira vítima 💀", "Bucha de canhão 😬", "Sobrevivente razoável 🙂", "Líder do grupo 💪", "Lenda viva 👑"], textos: ["Sinto muito, você não chegaria nem à noite.", "Você aguentaria um pouco, mas não muito.", "Você se vira. Com sorte, vai longe.", "Você toma boas decisões. O grupo seguiria você.", "Nada pode com você. Vão contar histórias a seu respeito."], comparte: "Em «$1» eu duraria $2 😅 Sou: $3\nE você, quanto duraria?", reaccion: ["💀 Má ideia…", "😬 Arriscado", "🙂 Bem pensado", "💪 Decisão perfeita!"], mejor: "Sua melhor marca: $1", nuevo: "Nova melhor marca! 🏆", copiar: "Compartilhar resultado", copiado: "Copiado! Cole onde quiser" },
  fr: { elige: "Choisis où tu veux survivre", pregunta: "Situation $1 sur $2", sub: "Dans « $1 », tu tiendrais…", dias: "$1 jours", dia: "1 jour", horas: "Quelques heures", siempre: "Pour toujours !", titulos: ["Première victime 💀", "Chair à canon 😬", "Survie correcte 🙂", "Leader du groupe 💪", "Légende vivante 👑"], textos: ["Désolé, tu n'aurais même pas tenu jusqu'à la nuit.", "Tu tiendrais un peu, mais pas longtemps.", "Tu te débrouilles. Avec de la chance, tu iras loin.", "Tu prends de bonnes décisions. Le groupe te suivrait.", "Rien ne peut t'arrêter. On racontera des histoires sur toi."], comparte: "Dans « $1 », je tiendrais $2 😅 Je suis : $3\nEt toi, combien de temps ?", reaccion: ["💀 Mauvaise idée…", "😬 Risqué", "🙂 Bien vu", "💪 Décision parfaite !"], mejor: "Ton record : $1", nuevo: "Nouveau record ! 🏆", copiar: "Partager le résultat", copiado: "Copié ! Colle-le où tu veux" },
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
    const texto = r.comparte + "\n" + location.href.split("?")[0] + (VERSION === "es" ? "" : "?idioma=" + VERSION);
    if (navigator.share) navigator.share({ text: texto }).catch(function () {});
    else navigator.clipboard.writeText(texto).then(() => ($("compartir").textContent = TX.copiado));
  };
  if (window.goatcounter && goatcounter.count) goatcounter.count({ path: r.evento, event: true });
}
$("otra").onclick = inicio;
inicio();
