/* =========================================================
   ¿QUÉ PERSONAJE DE TERROR ERES?
   - 8 situaciones de película de miedo.
   - Cada respuesta suma a un personaje; gana el que más tenga.
   ========================================================= */
// ---------- Motor común: mundos → preguntas → resultado ----------
const LENGUAS = ["es", "en", "pt", "fr"]; // en este orden van los textos de cada lista
const VERSION = typeof Idioma !== "undefined" && LENGUAS.includes(Idioma.codigo) ? Idioma.codigo : "es";
const I = LENGUAS.indexOf(VERSION);
const $ = (id) => document.getElementById(id);
let mundo, paso, respuestas;
const mezclar = (l) => l.map((x) => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
// p = muere primero · s = «separémonos» · l = listo · h = héroe · c = cobarde con suerte · v = villano
const MUNDOS = [
  { id: "cabana", emoji: "🔪", nombre: ["La cabaña del bosque", "The cabin in the woods", "A cabana na floresta", "La cabane dans les bois"], preguntas: [
    ["🏚️", ["Vais de excursión a una cabaña en el bosque, sin cobertura.", "You go on a trip to a cabin in the woods, no signal.", "Vocês viajam para uma cabana na floresta, sem sinal.", "Vous partez dans une cabane au fond des bois, sans réseau."], [[["¡Qué guay, sin móvil!", "Cool, no phones!", "Que legal, sem celular!", "Trop bien, sans téléphone !"], "p"], [["Prefiero quedarme en el coche", "I'd rather stay in the car", "Prefiro ficar no carro", "Je préfère rester dans la voiture"], "c"], [["Busco por dónde hay cobertura", "I look for a signal", "Procuro onde tem sinal", "Je cherche où il y a du réseau"], "l"], [["Reparto las habitaciones", "I assign the rooms", "Divido os quartos", "Je répartis les chambres"], "h"], [["Yo ya conocía esta cabaña…", "I've been to this cabin before…", "Eu já conhecia esta cabana…", "Je connaissais déjà cette cabane…"], "v"]]],
    ["🕯️", ["Se va la luz.", "The power goes out.", "A luz acaba.", "Coupure de courant."], [[["Bajo al sótano a mirar los fusibles", "Go to the basement to check the fuses", "Desço ao porão para ver os fusíveis", "Je descends à la cave voir les fusibles"], "p"], [["Propongo separarnos para buscar velas", "Suggest we split up to find candles", "Proponho nos separarmos para achar velas", "Je propose qu'on se sépare pour chercher des bougies"], "s"], [["Linterna, y todos juntos", "Torch, and we stay together", "Lanterna, e todo mundo junto", "Lampe torche, et on reste ensemble"], "l"], [["Me escondo debajo de la manta", "Hide under the blanket", "Eu me escondo embaixo do cobertor", "Je me cache sous la couverture"], "c"], [["Sonrío en la oscuridad", "Smile in the dark", "Sorrio no escuro", "Je souris dans le noir"], "v"]]],
    ["📖", ["Encontráis un libro antiguo con letras raras.", "You find an old book with strange letters.", "Vocês encontram um livro antigo com letras estranhas.", "Vous trouvez un vieux livre aux lettres étranges."], [[["Lo leo en voz alta", "Read it out loud", "Leio em voz alta", "Je le lis à voix haute"], "p"], [["Lo quemo", "Burn it", "Queimo o livro", "Je le brûle"], "h"], [["Me lo guardo para venderlo", "Keep it to sell", "Guardo para vender", "Je le garde pour le vendre"], "v"], [["Le hago una foto y lo busco luego", "Take a photo, look it up later", "Tiro uma foto e pesquiso depois", "Je le prends en photo et je cherche plus tard"], "l"], [["Me voy de la habitación", "Leave the room", "Saio do quarto", "Je quitte la pièce"], "c"]]],
    ["😱", ["Alguien grita fuera.", "Someone screams outside.", "Alguém grita lá fora.", "Quelqu'un crie dehors."], [[["Salgo a ver qué pasa", "Go out to see", "Saio para ver o que está acontecendo", "Je sors voir ce qui se passe"], "p"], [["Salimos todos, con algo para defendernos", "We all go out, armed with something", "Saímos todos, com algo para nos defender", "On sort tous, avec de quoi se défendre"], "h"], [["Yo por la izquierda, vosotros por la derecha", "I'll go left, you go right", "Eu pela esquerda, vocês pela direita", "Moi à gauche, vous à droite"], "s"], [["Cierro con llave", "Lock the door", "Tranco com chave", "Je ferme à clé"], "l"], [["Me hago el dormido", "Pretend to be asleep", "Finjo que estou dormindo", "Je fais semblant de dormir"], "c"]]],
    ["🚪", ["El asesino está dentro. ¿Dónde te escondes?", "The killer is inside. Where do you hide?", "O assassino está dentro. Onde você se esconde?", "Le tueur est à l'intérieur. Où te caches-tu ?"], [[["En el armario", "In the wardrobe", "No armário", "Dans l'armoire"], "p"], [["Debajo de la cama", "Under the bed", "Embaixo da cama", "Sous le lit"], "c"], [["Salgo por la ventana y corro", "Out the window and run", "Saio pela janela e corro", "Je sors par la fenêtre et je cours"], "l"], [["No me escondo: le espero", "I don't hide: I wait for him", "Não me escondo: espero por ele", "Je ne me cache pas : je l'attends"], "h"], [["En ningún sitio, yo sé dónde está", "Nowhere, I know where he is", "Em lugar nenhum, eu sei onde ele está", "Nulle part, je sais où il est"], "v"]]],
    ["🌲", ["Corres por el bosque y…", "You're running through the woods and…", "Você corre pela floresta e…", "Tu cours dans la forêt et…"], [[["Me tropiezo", "I trip over", "Tropeço", "Je trébuche"], "p"], [["Miro atrás todo el rato", "Keep looking back", "Olho para trás o tempo todo", "Je regarde sans arrêt derrière moi"], "c"], [["Voy en zigzag hacia la carretera", "Zigzag towards the road", "Vou em zigue-zague até a estrada", "Je zigzague vers la route"], "l"], [["Vuelvo a por mis amigos", "Go back for my friends", "Volto para buscar meus amigos", "Je retourne chercher mes amis"], "h"], [["Propongo separarnos para despistarle", "Suggest we split up to lose him", "Proponho nos separarmos para despistá-lo", "Je propose qu'on se sépare pour le semer"], "s"]]],
    ["👋", ["Tu amigo dice: «Ahora vuelvo».", "Your friend says: «I'll be right back».", "Seu amigo diz: «Já volto».", "Ton ami dit : « Je reviens tout de suite »."], [[["Le digo «vale»", "Say «okay»", "Digo «tá bom»", "Je lui dis « d'accord »"], "s"], [["Voy con él", "Go with them", "Vou com ele", "J'y vais avec lui"], "h"], [["Le digo que NI DE BROMA", "Tell them NO WAY", "Digo que NEM PENSAR", "Je lui dis SÛREMENT PAS"], "l"], [["Aprovecho para irme yo también", "Use the chance to leave too", "Aproveito para ir embora também", "J'en profite pour partir aussi"], "c"], [["Le sigo en silencio…", "Follow them silently…", "Sigo ele em silêncio…", "Je le suis en silence…"], "v"]]],
    ["🚗", ["Al final, el coche no arranca.", "In the end, the car won't start.", "No fim, o carro não pega.", "Finalement, la voiture ne démarre pas."], [[["Lo intento veinte veces", "Try twenty times", "Tento vinte vezes", "J'essaie vingt fois"], "p"], [["Huyo a pie", "Run away on foot", "Fujo a pé", "Je m'enfuis à pied"], "c"], [["Busco las llaves del otro coche", "Look for the other car's keys", "Procuro as chaves do outro carro", "Je cherche les clés de l'autre voiture"], "l"], [["Lo arreglo con lo que hay", "Fix it with what I've got", "Conserto com o que tenho", "Je la répare avec les moyens du bord"], "h"], [["Ya me encargué yo de que no arrancara", "I made sure it wouldn't start", "Eu mesmo cuidei para que não pegasse", "J'ai fait en sorte qu'elle ne démarre pas"], "v"]]],
  ] },
];
const PERSONAJES = {
  p: ["💀", ["El que muere primero", "The one who dies first", "Quem morre primeiro", "La première victime"], ["Curioso, valiente y un poco despistado. Siempre vas a mirar qué ha sido ese ruido… y ya no vuelves.", "Curious, brave and a bit clueless. You always go check what that noise was… and never come back.", "Curiosidade, coragem e um pouco de distração. Você sempre vai ver que barulho foi aquele… e não volta mais.", "De la curiosité, du courage et la tête un peu en l'air. Tu vas toujours voir d'où vient ce bruit… et tu ne reviens jamais."]],
  s: ["🔦", ["El que dice «¡separémonos!»", "The one who says «let's split up!»", "Quem diz «vamos nos separar!»", "La personne qui dit « séparons-nous ! »"], ["Tienes muchas ideas, pero casi todas son terribles. Gracias a ti, el asesino lo tiene facilísimo.", "You're full of ideas, but most are terrible. Thanks to you, the killer has it easy.", "Você tem muitas ideias, mas quase todas são péssimas. Graças a você, fica facílimo para o assassino.", "Tu as plein d'idées, mais presque toutes sont terribles. Grâce à toi, le tueur a la vie facile."]],
  l: ["🧠", ["El listo que sobrevive", "The smart one who survives", "A mente esperta que sobrevive", "Le cerveau qui survit"], ["Has visto demasiadas pelis de miedo. No bajas al sótano, no lees libros raros y llegas al final.", "You've seen too many horror films. No basements, no creepy books, and you make it to the end.", "Você já viu filmes de terror demais. Não desce ao porão, não lê livros estranhos e chega até o fim.", "Tu as vu trop de films d'horreur. Pas de cave, pas de livres bizarres, et tu arrives jusqu'à la fin."]],
  h: ["🦸", ["El héroe", "The hero", "O herói do grupo", "Le héros du groupe"], ["Proteges al grupo y te enfrentas al peligro. Puede que no sobrevivas, pero serás recordado.", "You protect the group and face the danger. You might not survive, but you'll be remembered.", "Você protege o grupo e enfrenta o perigo. Talvez não sobreviva, mas ninguém vai esquecer você.", "Tu protèges le groupe et tu affrontes le danger. Tu ne survivras peut-être pas, mais on se souviendra de toi."]],
  c: ["🏃", ["El cobarde con suerte", "The lucky coward", "O medroso com sorte", "Le froussard chanceux"], ["Huyes de todo, te escondes en todas partes… y, contra todo pronóstico, sales vivo.", "You run from everything, hide everywhere… and, against all odds, you make it out alive.", "Você foge de tudo, se esconde em todo lugar… e, contra todas as previsões, sai com vida.", "Tu fuis tout, tu te caches partout… et, contre toute attente, tu t'en sors."]],
  v: ["🔪", ["El villano secreto", "The secret villain", "O vilão secreto", "Le méchant secret"], ["Plot twist: eras tú desde el principio. Nadie lo vio venir.", "Plot twist: it was you all along. Nobody saw it coming.", "Reviravolta: era você desde o começo. Ninguém percebeu.", "Coup de théâtre : c'était toi depuis le début. Personne ne l'a vu venir."]],
};
const TX = {
  es: { vistos: "Has descubierto $1 de $2 personajes", todos: "¡Los has descubierto todos! 🏆", elige: "", pregunta: "Situación $1 de $2", sub: "En una peli de miedo serías…", comparte: "En una peli de miedo yo sería: $1 $2\n¿Y tú?", copiar: "Compartir resultado", copiado: "¡Copiado! Pégalo donde quieras" },
  en: { vistos: "You've found $1 of $2 characters", todos: "You found them all! 🏆", elige: "", pregunta: "Situation $1 of $2", sub: "In a horror film you'd be…", comparte: "In a horror film I'd be: $1 $2\nWhat about you?", copiar: "Share result", copiado: "Copied! Paste it anywhere" },
  pt: { vistos: "Você descobriu $1 de $2 personagens", todos: "Você descobriu todos! 🏆", elige: "", pregunta: "Situação $1 de $2", sub: "Num filme de terror você seria…", comparte: "Num filme de terror eu seria: $1 $2\nE você?", copiar: "Compartilhar resultado", copiado: "Copiado! Cole onde quiser" },
  fr: { vistos: "Tu as découvert $1 personnages sur $2", todos: "Tu les as tous découverts ! 🏆", elige: "", pregunta: "Situation $1 sur $2", sub: "Dans un film d'horreur, tu serais…", comparte: "Dans un film d'horreur, je serais : $1 $2\nEt toi ?", copiar: "Partager le résultat", copiado: "Copié ! Colle-le où tu veux" },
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
// Marca la elegida un momento y bloquea el resto: un doble toque no contesta la siguiente
function marcar(boton, seguir) {
  Efectos.sonido("clic"); Efectos.vibrar(12);
  $("opciones").querySelectorAll("button").forEach((b) => (b.disabled = true));
  boton.classList.add("elegida");
  setTimeout(seguir, 320);
}
function pintar() {
  const [emoji, texto, opciones] = mundo.preguntas[paso];
  $("progreso").textContent = TX.pregunta.replace("$1", paso + 1).replace("$2", mundo.preguntas.length);
  $("relleno").style.width = (paso / mundo.preguntas.length) * 100 + "%";
  $("emoji").textContent = emoji; $("enunciado").textContent = texto[I];
  const caja = $("opciones"); caja.textContent = "";
  mezclar(opciones).forEach(([t, valor]) => {
    const b = document.createElement("button"); b.className = "boton opcion-dde"; b.textContent = t[I];
    b.onclick = () => marcar(b, () => { respuestas.push(valor); paso++; paso < mundo.preguntas.length ? pintar() : final(); });
    caja.appendChild(b);
  });
  const p = $("pregunta"); p.classList.remove("entra"); void p.offsetWidth; p.classList.add("entra");
}
const CLAVE = "terror-vistos";
// Resultados distintos que ya te han salido: anima a repetir
function coleccion(id, total) {
  let vistos = (localStorage.getItem(CLAVE) || "").split(",").filter(Boolean);
  if (!vistos.includes(id)) { vistos.push(id); localStorage.setItem(CLAVE, vistos.join(",")); }
  let p = $("marca");
  if (!p) { p = document.createElement("p"); p.id = "marca"; p.className = "marca-quiz"; $("texto").after(p); }
  p.textContent = vistos.length >= total ? TX.todos : TX.vistos.replace("$1", vistos.length).replace("$2", total);
}
function final() {
  const r = resultado(mundo, respuestas); // { sub, grande, emoji?, titulo, texto, comparte, evento }
  $("relleno").style.width = "100%";
  $("pregunta").hidden = true; $("resultado").hidden = false; $("progreso").textContent = mundo.nombre[I];
  $("sub").textContent = r.sub; $("grande").textContent = r.grande; $("grande").classList.toggle("emoji-grande", !!r.emoji);
  $("titulo").textContent = r.titulo; $("texto").textContent = r.texto; coleccion(r.evento.slice(7), Object.keys(PERSONAJES).length);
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
