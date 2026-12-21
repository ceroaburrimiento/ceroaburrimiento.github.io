/* =========================================================
   ¿QUÉ EDAD TIENES?
   - 10 preguntas sobre cosas que has vivido.
   - Cada respuesta encaja con unos años de nacimiento.
   - El año en que encajan más respuestas es tu año.
   ========================================================= */
const LENGUAS = ["es", "en", "pt", "fr"]; // en este orden van los textos de cada lista
const VERSION = typeof Idioma !== "undefined" && LENGUAS.includes(Idioma.codigo) ? Idioma.codigo : "es";
// [emoji, [pregunta es, en, pt, fr], [[[texto es, en, pt, fr], nacido desde, hasta], ...]]
const PREGUNTAS = [
  ["🎵", ["De adolescente, ¿con qué escuchabas música?", "As a teenager, how did you listen to music?", "Na adolescência, como você ouvia música?", "Ado, avec quoi écoutais-tu de la musique ?"], [[["Discos de vinilo y la radio", "Vinyl records and the radio", "Discos de vinil e rádio", "Des vinyles et la radio"], 1940, 1962], [["Cintas de casete", "Cassette tapes", "Fitas cassete", "Des cassettes"], 1955, 1980], [["CDs", "CDs", "CDs", "Des CD"], 1972, 1990], [["Reproductor MP3", "MP3 player", "Tocador de MP3", "Un lecteur MP3"], 1982, 1996], [["Streaming en el móvil", "Streaming on my phone", "Streaming no celular", "Le streaming sur mon téléphone"], 1993, 2016]]],
  ["☎️", ["¿Qué teléfono recuerdas en casa de pequeño?", "What phone do you remember at home as a kid?", "Que telefone você lembra em casa na infância?", "Quel téléphone y avait-il chez toi, enfant ?"], [[["De rueda, para marcar girando", "Rotary dial", "De disco, para girar", "À cadran rotatif"], 1940, 1980], [["De teclas, con cable", "Push-button, with a cord", "De teclas, com fio", "À touches, avec un fil"], 1965, 1995], [["Inalámbrico", "Cordless", "Sem fio", "Sans fil"], 1980, 2002], [["Solo había móviles", "Only mobile phones", "Só havia celulares", "Il n'y avait que des portables"], 1995, 2016]]],
  ["📺", ["De niño, la tele de casa era…", "As a kid, the TV at home was…", "Na infância, a TV de casa era…", "Enfant, la télé de la maison était…"], [[["En blanco y negro", "Black and white", "Em preto e branco", "En noir et blanc"], 1940, 1968], [["De tubo, gorda y en color", "A chunky colour tube TV", "De tubo, grandona e em cores", "Cathodique, épaisse et en couleur"], 1960, 1998], [["Plana, colgada en la pared", "A flat screen on the wall", "Plana, pendurada na parede", "Plate, accrochée au mur"], 1995, 2016], [["Veía más cosas en la tablet", "I watched more on a tablet", "Eu via mais coisas no tablet", "Je regardais plutôt la tablette"], 2005, 2016]]],
  ["🎮", ["Tu primera consola de videojuegos fue…", "Your first video game console was…", "Seu primeiro videogame foi…", "Ta première console de jeux était…"], [[["No había consolas", "There were no consoles", "Não existia videogame", "Il n'y avait pas de consoles"], 1940, 1965], [["Una de cartuchos", "One with cartridges", "Um de cartuchos", "Une console à cartouches"], 1965, 1990], [["Una de discos", "One with discs", "Um de discos", "Une console à disques"], 1983, 2002], [["Jugaba en el móvil o la tablet", "I played on a phone or tablet", "Eu jogava no celular ou no tablet", "Je jouais sur téléphone ou tablette"], 2000, 2016]]],
  ["📸", ["Las fotos de tus cumpleaños de pequeño son…", "The photos of your childhood birthdays are…", "As fotos dos seus aniversários de infância são…", "Les photos de tes anniversaires d'enfance sont…"], [[["En papel, de carrete", "Printed from film", "Em papel, de filme", "Sur papier, à la pellicule"], 1940, 1993], [["De cámara digital", "From a digital camera", "De câmera digital", "Prises avec un appareil numérique"], 1988, 2005], [["Hechas con el móvil", "Taken on a phone", "Tiradas com o celular", "Prises avec un téléphone"], 2000, 2016]]],
  ["💬", ["Con 14 años, ¿cómo hablabas con tus amigos fuera de clase?", "At 14, how did you talk to friends after school?", "Aos 14 anos, como você falava com os amigos fora da escola?", "À 14 ans, comment parlais-tu à tes amis après les cours ?"], [[["Carta o llamando a su casa", "Letters or calling their home", "Carta ou ligando para a casa deles", "Par lettre ou en appelant chez eux"], 1940, 1980], [["SMS contando las letras", "Texts, counting characters", "SMS contando as letras", "Par SMS, en comptant les lettres"], 1978, 1993], [["Chat en el ordenador", "Chat on the computer", "Chat no computador", "Par chat sur l'ordinateur"], 1982, 1997], [["Apps de mensajes en el móvil", "Messaging apps on my phone", "Apps de mensagens no celular", "Avec des applis de messages"], 1994, 2016]]],
  ["📼", ["¿Cómo veíais películas en casa cuando eras niño?", "How did your family watch films at home when you were a kid?", "Como sua família via filmes em casa na sua infância?", "Comment regardiez-vous des films à la maison, enfant ?"], [[["Solo las que echaban en la tele", "Only what was on TV", "Só os que passavam na TV", "Seulement ceux qui passaient à la télé"], 1940, 1968], [["Alquilando cintas de vídeo", "Renting video tapes", "Alugando fitas de vídeo", "En louant des cassettes vidéo"], 1965, 1990], [["En DVD", "On DVD", "Em DVD", "En DVD"], 1984, 2000], [["En plataformas de streaming", "On streaming platforms", "Em plataformas de streaming", "Sur des plateformes de streaming"], 1998, 2016]]],
  ["🔍", ["Para un trabajo del colegio buscabas en…", "For school homework you looked things up in…", "Para um trabalho da escola, você pesquisava em…", "Pour un exposé à l'école, tu cherchais dans…"], [[["Enciclopedias de papel", "Paper encyclopedias", "Enciclopédias de papel", "Des encyclopédies en papier"], 1940, 1982], [["Una enciclopedia en CD", "An encyclopedia on CD", "Uma enciclopédia em CD", "Une encyclopédie sur CD"], 1976, 1990], [["Un buscador de internet", "An internet search engine", "Um buscador da internet", "Un moteur de recherche"], 1984, 2008], [["Le preguntaba a una IA", "I asked an AI", "Eu perguntava a uma IA", "Je demandais à une IA"], 2006, 2016]]],
  ["🌐", ["La primera vez que usaste internet…", "The first time you used the internet…", "A primeira vez que você usou a internet…", "La première fois que tu as utilisé internet…"], [[["Ya era adulto", "I was already an adult", "Eu já era uma pessoa adulta", "J'étais déjà adulte"], 1940, 1975], [["El módem hacía ruido al conectarse", "The modem screeched when connecting", "O modem fazia barulho ao conectar", "Le modem faisait du bruit en se connectant"], 1970, 1992], [["Ya había wifi", "There was already wifi", "Já tinha wi-fi", "Il y avait déjà le wifi"], 1988, 2008], [["Siempre lo he tenido", "I've always had it", "Eu sempre tive", "Je l'ai toujours eu"], 2002, 2016]]],
  ["🗺️", ["De viaje en coche con tu familia, ¿cómo sabíais el camino?", "On family road trips, how did you find the way?", "Nas viagens de carro em família, como vocês sabiam o caminho?", "En voiture avec ta famille, comment trouviez-vous la route ?"], [[["Mapa de papel y preguntando", "Paper maps and asking people", "Mapa de papel e perguntando", "Carte en papier et en demandant"], 1940, 1988], [["Imprimiendo la ruta de internet", "Printing the route from the internet", "Imprimindo a rota da internet", "En imprimant l'itinéraire depuis internet"], 1978, 1994], [["Con el GPS o el móvil", "With a GPS or phone", "Com o GPS ou o celular", "Avec le GPS ou le téléphone"], 1990, 2016]]],
];
const TX = {
  es: { pregunta: "Pregunta $1 de $2", listo: "¡Ya lo tenemos!", anos: "años", nacido: "Naciste hacia $1 · $2", comparte: "Según mis recuerdos tengo $1 años 😅\n¿Acierta contigo?", copiar: "Compartir resultado", copiado: "¡Copiado! Pégalo donde quieras", gen: ["Generación silenciosa", "Baby boomer", "Generación X", "Millennial", "Generación Z", "Generación Alfa"] },
  en: { pregunta: "Question $1 of $2", listo: "Got it!", anos: "years old", nacido: "Born around $1 · $2", comparte: "According to my memories I'm $1 years old 😅\nDoes it get you right?", copiar: "Share result", copiado: "Copied! Paste it anywhere", gen: ["Silent generation", "Baby boomer", "Generation X", "Millennial", "Generation Z", "Generation Alpha"] },
  pt: { pregunta: "Pergunta $1 de $2", listo: "Já sabemos!", anos: "anos", nacido: "Você nasceu por volta de $1 · $2", comparte: "Pelas minhas lembranças, tenho $1 anos 😅\nSerá que acerta a sua idade?", copiar: "Compartilhar resultado", copiado: "Copiado! Cole onde quiser", gen: ["Geração silenciosa", "Baby boomer", "Geração X", "Millennial", "Geração Z", "Geração Alfa"] },
  fr: { pregunta: "Question $1 sur $2", listo: "On a trouvé !", anos: "ans", nacido: "Naissance vers $1 · $2", comparte: "D'après mes souvenirs, j'ai $1 ans 😅\nEst-ce que ça marche pour toi ?", copiar: "Partager le résultat", copiado: "Copié ! Colle-le où tu veux", gen: ["Génération silencieuse", "Baby-boomer", "Génération X", "Millennial", "Génération Z", "Génération Alpha"] },
}[VERSION];
const I = LENGUAS.indexOf(VERSION);
const $ = (id) => document.getElementById(id);
let paso, rangos;
const mezclar = (l) => l.map((x) => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);

function empezar() {
  paso = 0; rangos = [];
  $("resultado").hidden = true; $("pregunta").hidden = false;
  pintar();
}
// Marca la elegida un momento y bloquea el resto: un doble toque no contesta la siguiente
function marcar(boton, seguir) {
  Efectos.sonido("clic"); Efectos.vibrar(12);
  $("opciones").querySelectorAll("button").forEach((b) => (b.disabled = true));
  boton.classList.add("elegida");
  setTimeout(seguir, 320);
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
    b.onclick = () => marcar(b, () => { rangos.push([desde, hasta]); paso++; paso < PREGUNTAS.length ? pintar() : final(); });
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
    const texto = TX.comparte.replace("$1", edad) + " " + location.href.split("?")[0] + (VERSION === "es" ? "" : "?idioma=" + VERSION);
    if (navigator.share) navigator.share({ text: texto }).catch(function () {});
    else navigator.clipboard.writeText(texto).then(() => ($("compartir").textContent = TX.copiado));
  };
  if (window.goatcounter && goatcounter.count) goatcounter.count({ path: "edad-" + Math.floor(nacido / 10) * 10, title: "Qué edad tienes: " + nacido, event: true });
}
$("otra").onclick = empezar;
empezar();
