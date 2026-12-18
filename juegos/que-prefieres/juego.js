/* =========================================================
   ¿QUÉ PREFIERES?
   - 10 dilemas al azar. Eliges y ves qué votó el mundo.
   - Los votos se guardan en la hoja de Google (anónimos).
   - Al final: % de veces que pensaste distinto a la mayoría.
   ========================================================= */
const VERSION = typeof Idioma !== "undefined" && (Idioma.codigo === "en" || Idioma.codigo === "fr") ? "en" : "es";
const I = VERSION === "en" ? 1 : 0;
// [clave, [opción A es, en], [opción B es, en], emoji A, emoji B] — la clave es la misma en todos los idiomas
const DILEMAS = [
  ["volar-invisible", ["Poder volar", "Be able to fly"], ["Ser invisible", "Be invisible"], "🦸", "👻"],
  ["musica-series", ["No volver a escuchar música", "Never listen to music again"], ["No volver a ver una serie", "Never watch a series again"], "🎧", "📺"],
  ["frio-calor", ["Pasar frío siempre", "Always be cold"], ["Pasar calor siempre", "Always be hot"], "🥶", "🥵"],
  ["pasado-futuro", ["Viajar al pasado", "Travel to the past"], ["Viajar al futuro", "Travel to the future"], "🏰", "🚀"],
  ["movil-amigos", ["Un año sin móvil", "A year without your phone"], ["Un año sin ver a tus amigos", "A year without seeing your friends"], "📵", "🫂"],
  ["leer-mentes", ["Leer mentes", "Read minds"], ["Ver el futuro", "See the future"], "🧠", "🔮"],
  ["playa-montana", ["Vacaciones en la playa", "Beach holidays"], ["Vacaciones en la montaña", "Mountain holidays"], "🏖️", "🏔️"],
  ["rico-feliz", ["Ser rico y aburrirte", "Be rich and bored"], ["Ser normal y divertirte", "Be average and have fun"], "💰", "🎉"],
  ["pizza-hamburguesa", ["Solo pizza para siempre", "Only pizza forever"], ["Solo hamburguesa para siempre", "Only burgers forever"], "🍕", "🍔"],
  ["hablar-animales", ["Hablar con los animales", "Talk to animals"], ["Hablar todos los idiomas", "Speak every language"], "🐶", "🌍"],
  ["madrugar-trasnochar", ["Madrugar siempre", "Always wake up early"], ["Trasnochar siempre", "Always stay up late"], "🌅", "🌙"],
  ["famoso-anonimo", ["Ser famoso", "Be famous"], ["Ser rico pero que nadie te conozca", "Be rich but unknown"], "🌟", "🕶️"],
  ["perro-gato", ["Tener perro", "Have a dog"], ["Tener gato", "Have a cat"], "🐕", "🐈"],
  ["sin-internet-sin-agua-caliente", ["Un mes sin internet", "A month without internet"], ["Un mes sin agua caliente", "A month without hot water"], "📶", "🚿"],
  ["saber-muerte-fecha", ["Saber cuándo morirás", "Know when you'll die"], ["Saber cómo morirás", "Know how you'll die"], "📅", "❓"],
  ["teletransporte-tiempo", ["Teletransportarte", "Teleport"], ["Parar el tiempo", "Stop time"], "✨", "⏸️"],
  ["sin-redes-sin-tele", ["Sin redes sociales", "No social media"], ["Sin tele ni plataformas", "No TV or streaming"], "📱", "🍿"],
  ["dulce-salado", ["Sin dulces para siempre", "No sweets forever"], ["Sin patatas fritas para siempre", "No crisps or fries forever"], "🍩", "🍟"],
  ["10-anos-menos", ["Tener 10 años menos", "Be 10 years younger"], ["Tener 10 millones más", "Have 10 million more"], "👶", "💸"],
  ["ciudad-campo", ["Vivir en una gran ciudad", "Live in a big city"], ["Vivir en el campo", "Live in the countryside"], "🏙️", "🌾"],
  ["espacio-oceano", ["Viajar al espacio", "Travel to space"], ["Bajar al fondo del océano", "Go to the bottom of the ocean"], "🪐", "🐙"],
  ["memoria-fuerza", ["Memoria perfecta", "Perfect memory"], ["Fuerza sobrehumana", "Superhuman strength"], "📚", "💪"],
  ["siempre-verdad", ["Decir siempre la verdad", "Always tell the truth"], ["Que nunca te crean", "Never be believed"], "🤥", "🙉"],
  ["un-amigo-cien", ["Un amigo de verdad", "One true friend"], ["Cien amigos normales", "A hundred ordinary friends"], "🤝", "👥"],
  ["videojuegos-deporte", ["Ser el mejor en videojuegos", "Be the best at video games"], ["Ser el mejor en un deporte", "Be the best at a sport"], "🎮", "⚽"],
  ["sin-cafe-sin-chocolate", ["Sin café para siempre", "No coffee forever"], ["Sin chocolate para siempre", "No chocolate forever"], "☕", "🍫"],
  ["robot-dinosaurio", ["Un robot que haga tus deberes", "A robot that does your chores"], ["Un dinosaurio de mascota", "A pet dinosaur"], "🤖", "🦖"],
  ["pelicula-libro", ["Vivir dentro de una película", "Live inside a movie"], ["Vivir dentro de un videojuego", "Live inside a video game"], "🎬", "🕹️"],
  ["susurrar-gritar", ["Solo poder susurrar", "Only be able to whisper"], ["Solo poder gritar", "Only be able to shout"], "🤫", "📢"],
  ["nunca-dormir-nunca-comer", ["No tener que dormir", "Never need to sleep"], ["No tener que comer", "Never need to eat"], "😴", "🍽️"],
];
const RONDAS = 10, JUEGO = "prefieres";
const TX = {
  es: { prog: "$1 de $2", votos: "$1 votos", primero: "¡Eres de los primeros en votar esta!", sig: "Siguiente ▸", fin: "Ver mi resultado ▸", raro: "% raro", frases: ["Piensas como casi todo el mundo 🐑", "Bastante normal 🙂", "Tienes tu punto raro 😏", "Eres un bicho raro 🦄", "Nadie piensa como tú 👽"], pocos: "Aún hay pocos votos: vuelve en un rato y será más exacto.", comparte: "Soy un $1% raro según ¿Qué prefieres? 🦄\n¿Y tú?", copiar: "Compartir resultado", copiado: "¡Copiado! Pégalo donde quieras" },
  en: { prog: "$1 of $2", votos: "$1 votes", primero: "You're one of the first to vote on this one!", sig: "Next ▸", fin: "See my result ▸", raro: "% weird", frases: ["You think like almost everyone 🐑", "Pretty normal 🙂", "You've got a weird side 😏", "You're a weirdo 🦄", "Nobody thinks like you 👽"], pocos: "Not many votes yet: come back later and it'll be more accurate.", comparte: "I'm $1% weird according to Would you rather? 🦄\nWhat about you?", copiar: "Share result", copiado: "Copied! Paste it anywhere" },
}[VERSION];
const $ = (id) => document.getElementById(id);
let votos = null, lista, paso, distintos, contados, cargado = false;
const mezclar = (l) => l.map((x) => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
const fmt = (n) => n.toLocaleString(VERSION === "en" ? "en-GB" : "es");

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
  $("raro").innerHTML = (contados < 3 ? "?" : pct) + "<small></small>"; $("raro").querySelector("small").textContent = TX.raro;
  $("frase").textContent = contados < 3 ? TX.pocos : TX.frases[pct < 15 ? 0 : pct < 35 ? 1 : pct < 55 ? 2 : pct < 75 ? 3 : 4];
  Efectos.sonido("ganar"); Efectos.confeti(80);
  $("compartir").textContent = TX.copiar;
  $("compartir").onclick = () => {
    const texto = TX.comparte.replace("$1", pct) + " " + location.href.split("?")[0] + (VERSION === "en" ? "?idioma=en" : "");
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
