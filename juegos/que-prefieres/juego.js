/* =========================================================
   ¿QUÉ PREFIERES?
   - 10 dilemas al azar. Eliges y ves qué votó el mundo.
   - Los votos se guardan en la hoja de Google (anónimos).
   - Al final: % de veces que pensaste distinto a la mayoría.
   ========================================================= */
const LENGUAS = ["es", "en", "pt", "fr"]; // en este orden van los textos de cada lista
const VERSION = typeof Idioma !== "undefined" && LENGUAS.includes(Idioma.codigo) ? Idioma.codigo : "es";
const I = LENGUAS.indexOf(VERSION);
// [clave, [opción A es, en, pt, fr], [opción B es, en, pt, fr], emoji A, emoji B] — la clave es la misma en todos los idiomas
const DILEMAS = [
  ["volar-invisible", ["Poder volar", "Be able to fly", "Poder voar", "Pouvoir voler"], ["Ser invisible", "Be invisible", "Ser invisível", "Être invisible"], "🦸", "👻"],
  ["musica-series", ["No volver a escuchar música", "Never listen to music again", "Nunca mais ouvir música", "Ne plus jamais écouter de musique"], ["No volver a ver una serie", "Never watch a series again", "Nunca mais ver uma série", "Ne plus jamais voir de série"], "🎧", "📺"],
  ["frio-calor", ["Pasar frío siempre", "Always be cold", "Sentir frio sempre", "Avoir toujours froid"], ["Pasar calor siempre", "Always be hot", "Sentir calor sempre", "Avoir toujours chaud"], "🥶", "🥵"],
  ["pasado-futuro", ["Viajar al pasado", "Travel to the past", "Viajar para o passado", "Voyager dans le passé"], ["Viajar al futuro", "Travel to the future", "Viajar para o futuro", "Voyager dans le futur"], "🏰", "🚀"],
  ["movil-amigos", ["Un año sin móvil", "A year without your phone", "Um ano sem celular", "Un an sans téléphone"], ["Un año sin ver a tus amigos", "A year without seeing your friends", "Um ano sem ver seus amigos", "Un an sans voir tes amis"], "📵", "🫂"],
  ["leer-mentes", ["Leer mentes", "Read minds", "Ler mentes", "Lire dans les pensées"], ["Ver el futuro", "See the future", "Ver o futuro", "Voir l'avenir"], "🧠", "🔮"],
  ["playa-montana", ["Vacaciones en la playa", "Beach holidays", "Férias na praia", "Vacances à la plage"], ["Vacaciones en la montaña", "Mountain holidays", "Férias na montanha", "Vacances à la montagne"], "🏖️", "🏔️"],
  ["rico-feliz", ["Ser rico y aburrirte", "Be rich and bored", "Ser rico e viver no tédio", "Être riche et t'ennuyer"], ["Ser normal y divertirte", "Be average and have fun", "Ser normal e se divertir", "Être normal et t'amuser"], "💰", "🎉"],
  ["pizza-hamburguesa", ["Solo pizza para siempre", "Only pizza forever", "Só pizza para sempre", "Que des pizzas pour toujours"], ["Solo hamburguesa para siempre", "Only burgers forever", "Só hambúrguer para sempre", "Que des burgers pour toujours"], "🍕", "🍔"],
  ["hablar-animales", ["Hablar con los animales", "Talk to animals", "Falar com os animais", "Parler avec les animaux"], ["Hablar todos los idiomas", "Speak every language", "Falar todos os idiomas", "Parler toutes les langues"], "🐶", "🌍"],
  ["madrugar-trasnochar", ["Madrugar siempre", "Always wake up early", "Acordar cedo sempre", "Toujours te lever tôt"], ["Trasnochar siempre", "Always stay up late", "Dormir tarde sempre", "Toujours te coucher tard"], "🌅", "🌙"],
  ["famoso-anonimo", ["Ser famoso", "Be famous", "Ter fama", "Être célèbre"], ["Ser rico pero que nadie te conozca", "Be rich but unknown", "Ser rico, mas ninguém te conhecer", "Être riche mais inconnu"], "🌟", "🕶️"],
  ["perro-gato", ["Tener perro", "Have a dog", "Ter um cachorro", "Avoir un chien"], ["Tener gato", "Have a cat", "Ter um gato", "Avoir un chat"], "🐕", "🐈"],
  ["sin-internet-sin-agua-caliente", ["Un mes sin internet", "A month without internet", "Um mês sem internet", "Un mois sans internet"], ["Un mes sin agua caliente", "A month without hot water", "Um mês sem água quente", "Un mois sans eau chaude"], "📶", "🚿"],
  ["saber-muerte-fecha", ["Saber cuándo morirás", "Know when you'll die", "Saber quando você vai morrer", "Savoir quand tu mourras"], ["Saber cómo morirás", "Know how you'll die", "Saber como você vai morrer", "Savoir comment tu mourras"], "📅", "❓"],
  ["teletransporte-tiempo", ["Teletransportarte", "Teleport", "Se teletransportar", "Te téléporter"], ["Parar el tiempo", "Stop time", "Parar o tempo", "Arrêter le temps"], "✨", "⏸️"],
  ["sin-redes-sin-tele", ["Sin redes sociales", "No social media", "Sem redes sociais", "Sans réseaux sociaux"], ["Sin tele ni plataformas", "No TV or streaming", "Sem TV nem streaming", "Sans télé ni streaming"], "📱", "🍿"],
  ["dulce-salado", ["Sin dulces para siempre", "No sweets forever", "Sem doces para sempre", "Plus jamais de sucreries"], ["Sin patatas fritas para siempre", "No crisps or fries forever", "Sem batata frita para sempre", "Plus jamais de frites"], "🍩", "🍟"],
  ["10-anos-menos", ["Tener 10 años menos", "Be 10 years younger", "Ter 10 anos a menos", "Avoir 10 ans de moins"], ["Tener 10 millones más", "Have 10 million more", "Ter 10 milhões a mais", "Avoir 10 millions de plus"], "👶", "💸"],
  ["ciudad-campo", ["Vivir en una gran ciudad", "Live in a big city", "Morar numa cidade grande", "Vivre dans une grande ville"], ["Vivir en el campo", "Live in the countryside", "Morar no campo", "Vivre à la campagne"], "🏙️", "🌾"],
  ["espacio-oceano", ["Viajar al espacio", "Travel to space", "Viajar para o espaço", "Voyager dans l'espace"], ["Bajar al fondo del océano", "Go to the bottom of the ocean", "Descer ao fundo do oceano", "Descendre au fond de l'océan"], "🪐", "🐙"],
  ["memoria-fuerza", ["Memoria perfecta", "Perfect memory", "Memória perfeita", "Une mémoire parfaite"], ["Fuerza sobrehumana", "Superhuman strength", "Força sobre-humana", "Une force surhumaine"], "📚", "💪"],
  ["siempre-verdad", ["Decir siempre la verdad", "Always tell the truth", "Dizer sempre a verdade", "Toujours dire la vérité"], ["Que nunca te crean", "Never be believed", "Que nunca acreditem em você", "Qu'on ne te croie jamais"], "🤥", "🙉"],
  ["un-amigo-cien", ["Un amigo de verdad", "One true friend", "Um amigo de verdade", "Un vrai ami"], ["Cien amigos normales", "A hundred ordinary friends", "Cem amigos normais", "Cent amis ordinaires"], "🤝", "👥"],
  ["videojuegos-deporte", ["Ser el mejor en videojuegos", "Be the best at video games", "Ser o melhor nos videogames", "Être le meilleur aux jeux vidéo"], ["Ser el mejor en un deporte", "Be the best at a sport", "Ser o melhor em um esporte", "Être le meilleur dans un sport"], "🎮", "⚽"],
  ["sin-cafe-sin-chocolate", ["Sin café para siempre", "No coffee forever", "Sem café para sempre", "Plus jamais de café"], ["Sin chocolate para siempre", "No chocolate forever", "Sem chocolate para sempre", "Plus jamais de chocolat"], "☕", "🍫"],
  ["robot-dinosaurio", ["Un robot que haga tus deberes", "A robot that does your chores", "Um robô que faça suas tarefas", "Un robot qui fait tes corvées"], ["Un dinosaurio de mascota", "A pet dinosaur", "Um dinossauro de estimação", "Un dinosaure de compagnie"], "🤖", "🦖"],
  ["pelicula-libro", ["Vivir dentro de una película", "Live inside a movie", "Viver dentro de um filme", "Vivre dans un film"], ["Vivir dentro de un videojuego", "Live inside a video game", "Viver dentro de um videogame", "Vivre dans un jeu vidéo"], "🎬", "🕹️"],
  ["susurrar-gritar", ["Solo poder susurrar", "Only be able to whisper", "Só poder sussurrar", "Ne pouvoir que chuchoter"], ["Solo poder gritar", "Only be able to shout", "Só poder gritar", "Ne pouvoir que crier"], "🤫", "📢"],
  ["nunca-dormir-nunca-comer", ["No tener que dormir", "Never need to sleep", "Não precisar dormir", "Ne plus avoir à dormir"], ["No tener que comer", "Never need to eat", "Não precisar comer", "Ne plus avoir à manger"], "😴", "🍽️"],
];
const RONDAS = 10, JUEGO = "prefieres";
const TX = {
  es: { sinPct: "10 dilemas imposibles en ¿Qué prefieres? 🤯\n¿Tú qué elegirías?", prog: "$1 de $2", votos: "$1 votos", primero: "¡Eres de los primeros en votar esta!", sig: "Siguiente ▸", fin: "Ver mi resultado ▸", raro: "% raro", frases: ["Piensas como casi todo el mundo 🐑", "Bastante normal 🙂", "Tienes tu punto raro 😏", "Eres un bicho raro 🦄", "Nadie piensa como tú 👽"], pocos: "Aún hay pocos votos: vuelve en un rato y será más exacto.", comparte: "Soy un $1% raro según ¿Qué prefieres? 🦄\n¿Y tú?", copiar: "Compartir resultado", copiado: "¡Copiado! Pégalo donde quieras" },
  en: { sinPct: "10 impossible dilemmas in Would you rather? 🤯\nWhat would you pick?", prog: "$1 of $2", votos: "$1 votes", primero: "You're one of the first to vote on this one!", sig: "Next ▸", fin: "See my result ▸", raro: "% weird", frases: ["You think like almost everyone 🐑", "Pretty normal 🙂", "You've got a weird side 😏", "You're a weirdo 🦄", "Nobody thinks like you 👽"], pocos: "Not many votes yet: come back later and it'll be more accurate.", comparte: "I'm $1% weird according to Would you rather? 🦄\nWhat about you?", copiar: "Share result", copiado: "Copied! Paste it anywhere" },
  pt: { sinPct: "10 dilemas impossíveis em O que você prefere? 🤯\nO que você escolheria?", prog: "$1 de $2", votos: "$1 votos", primero: "Você é uma das primeiras pessoas a votar nesta!", sig: "Próximo ▸", fin: "Ver meu resultado ▸", raro: "% diferente", frases: ["Você pensa como quase todo mundo 🐑", "Bem normal 🙂", "Você tem seu lado estranho 😏", "Você é uma figura rara 🦄", "Ninguém pensa como você 👽"], pocos: "Ainda há poucos votos: volte daqui a pouco e será mais exato.", comparte: "Sou $1% diferente segundo O que você prefere? 🦄\nE você?", copiar: "Compartilhar resultado", copiado: "Copiado! Cole onde quiser" },
  fr: { sinPct: "10 dilemmes impossibles dans Tu préfères ? 🤯\nTu choisirais quoi ?", prog: "$1 sur $2", votos: "$1 votes", primero: "Tu es parmi les premiers à voter pour celui-ci !", sig: "Suivant ▸", fin: "Voir mon résultat ▸", raro: "% bizarre", frases: ["Tu penses comme presque tout le monde 🐑", "Plutôt normal 🙂", "Tu as ton petit côté bizarre 😏", "Tu es un drôle d'oiseau 🦄", "Personne ne pense comme toi 👽"], pocos: "Il y a encore peu de votes : reviens plus tard, ce sera plus précis.", comparte: "Je suis $1 % bizarre selon Tu préfères ? 🦄\nEt toi ?", copiar: "Partager le résultat", copiado: "Copié ! Colle-le où tu veux" },
}[VERSION];
const $ = (id) => document.getElementById(id);
let votos = null, lista, paso, distintos, contados, cargado = false;
const mezclar = (l) => l.map((x) => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
const fmt = (n) => n.toLocaleString({ es: "es", en: "en-GB", pt: "pt-BR", fr: "fr" }[VERSION]);

function empezar() {
  lista = mezclar(DILEMAS).slice(0, RONDAS); paso = 0; distintos = 0; contados = 0;
  $("resultado").hidden = true; $("dilema").hidden = false;
  pintar();
}
function pintar() {
  const [, a, b, ea, eb] = lista[paso];
  $("progreso").textContent = TX.prog.replace("$1", paso + 1).replace("$2", RONDAS);
  $("relleno").style.width = (paso / RONDAS) * 100 + "%";
  [["op-a", a, ea], ["op-b", b, eb]].forEach(([id, t, e]) => {
    const el = $(id); el.disabled = false; el.className = "opcion-dilema " + id.slice(-1);
    el.querySelector(".emo").textContent = e;
    el.querySelector(".txt").textContent = t[I]; el.querySelector(".pct").textContent = ""; el.querySelector(".llenado").style.width = "0";
  });
  $("siguiente").hidden = true;
  const v = $("votos-dilema"); if (v) v.remove();
  const d = $("dilema"); d.classList.remove("entra"); void d.offsetWidth; d.classList.add("entra");
}
function elegir(lado) {
  const [clave] = lista[paso];
  Efectos.sonido("clic");
  if (typeof Ranking !== "undefined") Ranking.votar(JUEGO, clave + "-" + lado);
  const c = votos || {};
  const va = (c[clave + "-a"] || 0) + (lado === "a" ? 1 : 0), vb = (c[clave + "-b"] || 0) + (lado === "b" ? 1 : 0), total = va + vb;
  const pa = Math.round((va / total) * 100), pb = 100 - pa;
  $("op-a").disabled = $("op-b").disabled = true;
  $("op-" + lado).classList.add("elegida"); $("op-" + (lado === "a" ? "b" : "a")).classList.add("otra");
  [["op-a", pa], ["op-b", pb]].forEach(([id, p]) => {
    $(id).querySelector(".pct").textContent = p + "%";
    setTimeout(() => ($(id).querySelector(".llenado").style.width = p + "%"), 50);
  });
  // Cuenta para "lo raro" solo si ya votaron al menos 5 personas antes que tú
  if (total - 1 >= 5) { contados++; const mia = lado === "a" ? va : vb; if (mia / total < 0.5) distintos++; }
  const p = document.createElement("p"); p.id = "votos-dilema"; p.className = "votos-dilema";
  p.textContent = total <= 1 ? TX.primero : TX.votos.replace("$1", fmt(total));
  $("siguiente").before(p);
  $("siguiente").textContent = paso + 1 < RONDAS ? TX.sig : TX.fin; $("siguiente").hidden = false;
  if (votos) { votos[clave + "-" + lado] = (votos[clave + "-" + lado] || 0) + 1; }
}
function siguiente() { paso++; paso < RONDAS ? pintar() : final(); }
function final() {
  $("relleno").style.width = "100%";
  $("dilema").hidden = true; $("resultado").hidden = false;
  $("progreso").textContent = "";
  const pct = contados ? Math.round((distintos / contados) * 100) : 0;
  $("raro").innerHTML = (contados < 3 ? "🤔" : pct) + "<small></small>"; $("raro").querySelector("small").textContent = contados < 3 ? "" : TX.raro;
  $("frase").textContent = contados < 3 ? TX.pocos : TX.frases[pct < 15 ? 0 : pct < 35 ? 1 : pct < 55 ? 2 : pct < 75 ? 3 : 4];
  Efectos.sonido("ganar"); Efectos.confeti(80);
  $("compartir").textContent = TX.copiar;
  $("compartir").onclick = () => {
    const texto = (contados < 3 ? TX.sinPct : TX.comparte.replace("$1", pct)) + " " + location.href.split("?")[0] + (VERSION === "es" ? "" : "?idioma=" + VERSION);
    if (navigator.share) navigator.share({ text: texto }).catch(function () {});
    else navigator.clipboard.writeText(texto).then(() => ($("compartir").textContent = TX.copiado));
  };
}
$("op-a").onclick = () => elegir("a");
$("op-b").onclick = () => elegir("b");
$("siguiente").onclick = siguiente;
$("otra").onclick = empezar;
window.addEventListener("load", () => { if (typeof Ranking !== "undefined") Ranking.contar(JUEGO, (c) => (votos = c)); });
empezar();
