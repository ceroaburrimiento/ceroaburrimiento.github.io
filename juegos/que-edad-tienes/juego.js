/* =========================================================
   ¿QUÉ EDAD TIENES?
   - 10 preguntas sobre cosas que has vivido.
   - Cada respuesta encaja con unos años de nacimiento.
   - El año en que encajan más respuestas es tu año.
   ========================================================= */
const VERSION = typeof Idioma !== "undefined" && (Idioma.codigo === "en" || Idioma.codigo === "fr") ? "en" : "es";
// [emoji, [pregunta es, en], [[[texto es, en], nacido desde, hasta], ...]]
const PREGUNTAS = [
  ["🎵", ["De adolescente, ¿con qué escuchabas música?", "As a teenager, how did you listen to music?"], [[["Discos de vinilo y la radio", "Vinyl records and the radio"], 1940, 1962], [["Cintas de casete", "Cassette tapes"], 1955, 1980], [["CDs", "CDs"], 1972, 1990], [["Reproductor MP3", "MP3 player"], 1982, 1996], [["Streaming en el móvil", "Streaming on my phone"], 1993, 2016]]],
  ["☎️", ["¿Qué teléfono recuerdas en casa de pequeño?", "What phone do you remember at home as a kid?"], [[["De rueda, para marcar girando", "Rotary dial"], 1940, 1980], [["De teclas, con cable", "Push-button, with a cord"], 1965, 1995], [["Inalámbrico", "Cordless"], 1980, 2002], [["Solo había móviles", "Only mobile phones"], 1995, 2016]]],
  ["📺", ["De niño, la tele de casa era…", "As a kid, the TV at home was…"], [[["En blanco y negro", "Black and white"], 1940, 1968], [["De tubo, gorda y en color", "A chunky colour tube TV"], 1960, 1998], [["Plana, colgada en la pared", "A flat screen on the wall"], 1995, 2016], [["Veía más cosas en la tablet", "I watched more on a tablet"], 2005, 2016]]],
  ["🎮", ["Tu primera consola de videojuegos fue…", "Your first video game console was…"], [[["No había consolas", "There were no consoles"], 1940, 1965], [["Una de cartuchos", "One with cartridges"], 1965, 1990], [["Una de discos", "One with discs"], 1983, 2002], [["Jugaba en el móvil o la tablet", "I played on a phone or tablet"], 2000, 2016]]],
  ["📸", ["Las fotos de tus cumpleaños de pequeño son…", "The photos of your childhood birthdays are…"], [[["En papel, de carrete", "Printed from film"], 1940, 1993], [["De cámara digital", "From a digital camera"], 1988, 2005], [["Hechas con el móvil", "Taken on a phone"], 2000, 2016]]],
  ["💬", ["Con 14 años, ¿cómo hablabas con tus amigos fuera de clase?", "At 14, how did you talk to friends after school?"], [[["Carta o llamando a su casa", "Letters or calling their home"], 1940, 1980], [["SMS contando las letras", "Texts, counting characters"], 1978, 1993], [["Chat en el ordenador", "Chat on the computer"], 1982, 1997], [["Apps de mensajes en el móvil", "Messaging apps on my phone"], 1994, 2016]]],
  ["📼", ["¿Cómo veíais películas en casa cuando eras niño?", "How did your family watch films at home when you were a kid?"], [[["Solo las que echaban en la tele", "Only what was on TV"], 1940, 1968], [["Alquilando cintas de vídeo", "Renting video tapes"], 1965, 1990], [["En DVD", "On DVD"], 1984, 2000], [["En plataformas de streaming", "On streaming platforms"], 1998, 2016]]],
  ["🔍", ["Para un trabajo del colegio buscabas en…", "For school homework you looked things up in…"], [[["Enciclopedias de papel", "Paper encyclopedias"], 1940, 1982], [["Una enciclopedia en CD", "An encyclopedia on CD"], 1976, 1990], [["Un buscador de internet", "An internet search engine"], 1984, 2008], [["Le preguntaba a una IA", "I asked an AI"], 2006, 2016]]],
  ["🌐", ["La primera vez que usaste internet…", "The first time you used the internet…"], [[["Ya era adulto", "I was already an adult"], 1940, 1975], [["El módem hacía ruido al conectarse", "The modem screeched when connecting"], 1970, 1992], [["Ya había wifi", "There was already wifi"], 1988, 2008], [["Siempre lo he tenido", "I've always had it"], 2002, 2016]]],
  ["🗺️", ["De viaje en coche con tu familia, ¿cómo sabíais el camino?", "On family road trips, how did you find the way?"], [[["Mapa de papel y preguntando", "Paper maps and asking people"], 1940, 1988], [["Imprimiendo la ruta de internet", "Printing the route from the internet"], 1978, 1994], [["Con el GPS o el móvil", "With a GPS or phone"], 1990, 2016]]],
];
const TX = {
  es: { pregunta: "Pregunta $1 de $2", listo: "¡Ya lo tenemos!", anos: "años", nacido: "Naciste hacia $1 · $2", comparte: "Según mis recuerdos tengo $1 años 😅\n¿Acierta contigo?", copiar: "Compartir resultado", copiado: "¡Copiado! Pégalo donde quieras", gen: ["Generación silenciosa", "Baby boomer", "Generación X", "Millennial", "Generación Z", "Generación Alfa"] },
  en: { pregunta: "Question $1 of $2", listo: "Got it!", anos: "years old", nacido: "Born around $1 · $2", comparte: "According to my memories I'm $1 years old 😅\nDoes it get you right?", copiar: "Share result", copiado: "Copied! Paste it anywhere", gen: ["Silent generation", "Baby boomer", "Generation X", "Millennial", "Generation Z", "Generation Alpha"] },
}[VERSION];
const I = VERSION === "en" ? 1 : 0;
const $ = (id) => document.getElementById(id);
let paso, rangos;
const mezclar = (l) => l.map((x) => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);

function empezar() {
  paso = 0; rangos = [];
  $("resultado").hidden = true; $("pregunta").hidden = false;
  pintar();
}
function pintar() {
  const [emoji, texto, opciones] = PREGUNTAS[paso];
  $("progreso").textContent = TX.pregunta.replace("$1", paso + 1).replace("$2", PREGUNTAS.length);
  $("relleno").style.width = (paso / PREGUNTAS.length) * 100 + "%";
  $("emoji").textContent = emoji; $("enunciado").textContent = texto[I];
  const caja = $("opciones"); caja.textContent = "";
  mezclar(opciones).forEach(([t, desde, hasta]) => {
    const b = document.createElement("button");
    b.className = "boton opcion-dde"; b.textContent = t[I];
    b.onclick = () => { Efectos.sonido("clic"); rangos.push([desde, hasta]); paso++; paso < PREGUNTAS.length ? pintar() : final(); };
    caja.appendChild(b);
  });
  const p = $("pregunta"); p.classList.remove("entra"); void p.offsetWidth; p.classList.add("entra");
}
function final() {
  // Cuántas respuestas encajan con cada año; nos quedamos con el centro de los mejores
  let mejor = 0, anos = [];
  for (let a = 1940; a <= 2016; a++) {
    const n = rangos.filter(([d, h]) => a >= d && a <= h).length;
    if (n > mejor) { mejor = n; anos = [a]; } else if (n === mejor) anos.push(a);
  }
  const nacido = Math.round(anos.reduce((s, a) => s + a, 0) / anos.length);
  const hoy = new Date().getFullYear(), edad = hoy - nacido;
  const g = nacido < 1946 ? 0 : nacido < 1965 ? 1 : nacido < 1981 ? 2 : nacido < 1997 ? 3 : nacido < 2013 ? 4 : 5;
  $("relleno").style.width = "100%";
  $("pregunta").hidden = true; $("resultado").hidden = false;
  $("progreso").textContent = TX.listo;
  $("edad").innerHTML = edad + " <small></small>"; $("edad").querySelector("small").textContent = TX.anos;
  $("detalle").textContent = TX.nacido.replace("$1", nacido).replace("$2", TX.gen[g]);
  Efectos.sonido("ganar"); Efectos.confeti(90);
  $("compartir").textContent = TX.copiar;
  $("compartir").onclick = () => {
    const texto = TX.comparte.replace("$1", edad) + " " + location.href.split("?")[0] + (VERSION === "en" ? "?idioma=en" : "");
    if (navigator.share) navigator.share({ text: texto }).catch(function () {});
    else navigator.clipboard.writeText(texto).then(() => ($("compartir").textContent = TX.copiado));
  };
  if (window.goatcounter && goatcounter.count) goatcounter.count({ path: "edad-" + Math.floor(nacido / 10) * 10, title: "Qué edad tienes: " + nacido, event: true });
}
$("otra").onclick = empezar;
empezar();
