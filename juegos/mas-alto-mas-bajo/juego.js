/* =========================================================
   MÁS ALTO O MÁS BAJO
   - Dos cosas del mismo tema. Ves el dato de la primera.
   - ¿La segunda tiene más o menos? Cada acierto suma a la racha.
   - Cada 4 aciertos cambia el tema. Un fallo y se acaba.
   ========================================================= */
const L = typeof Idioma !== "undefined" ? Idioma.codigo : "es";
const IDX = { es: 0, en: 1, pt: 2, fr: 3 }[L] || 0;
const LOC = L === "en" ? "en-GB" : L;
const num = (n, d) => n.toLocaleString(LOC, { maximumFractionDigits: d || 0 });

// Cada tema: [nombre en 4 idiomas], cómo se escribe el dato, y la lista [emoji, nombres, valor]
const TEMAS = [
  {
    pregunta: ["habitantes", "people", "habitantes", "habitants"],
    formato: (v) => v >= 1e6 ? num(v / 1e6, v < 1e7 ? 1 : 0) + [" millones", " million", " milhões", " millions"][IDX] : num(v),
    cosas: [
      ["🇮🇳", ["India", "India", "Índia", "Inde"], 1450e6], ["🇨🇳", ["China", "China", "China", "Chine"], 1410e6],
      ["🇺🇸", ["Estados Unidos", "United States", "Estados Unidos", "États-Unis"], 340e6], ["🇮🇩", ["Indonesia", "Indonesia", "Indonésia", "Indonésie"], 283e6],
      ["🇧🇷", ["Brasil", "Brazil", "Brasil", "Brésil"], 212e6], ["🇳🇬", ["Nigeria", "Nigeria", "Nigéria", "Nigeria"], 233e6],
      ["🇷🇺", ["Rusia", "Russia", "Rússia", "Russie"], 144e6], ["🇲🇽", ["México", "Mexico", "México", "Mexique"], 131e6],
      ["🇯🇵", ["Japón", "Japan", "Japão", "Japon"], 124e6], ["🇪🇬", ["Egipto", "Egypt", "Egito", "Égypte"], 116e6],
      ["🇩🇪", ["Alemania", "Germany", "Alemanha", "Allemagne"], 84e6], ["🇹🇷", ["Turquía", "Turkey", "Turquia", "Turquie"], 86e6],
      ["🇬🇧", ["Reino Unido", "United Kingdom", "Reino Unido", "Royaume-Uni"], 69e6], ["🇫🇷", ["Francia", "France", "França", "France"], 68e6],
      ["🇮🇹", ["Italia", "Italy", "Itália", "Italie"], 59e6], ["🇿🇦", ["Sudáfrica", "South Africa", "África do Sul", "Afrique du Sud"], 64e6],
      ["🇨🇴", ["Colombia", "Colombia", "Colômbia", "Colombie"], 53e6], ["🇪🇸", ["España", "Spain", "Espanha", "Espagne"], 49e6],
      ["🇦🇷", ["Argentina", "Argentina", "Argentina", "Argentine"], 46e6], ["🇨🇦", ["Canadá", "Canada", "Canadá", "Canada"], 41e6],
      ["🇲🇦", ["Marruecos", "Morocco", "Marrocos", "Maroc"], 38e6], ["🇵🇪", ["Perú", "Peru", "Peru", "Pérou"], 34e6],
      ["🇦🇺", ["Australia", "Australia", "Austrália", "Australie"], 27e6], ["🇨🇱", ["Chile", "Chile", "Chile", "Chili"], 20e6],
      ["🇳🇱", ["Países Bajos", "Netherlands", "Países Baixos", "Pays-Bas"], 18e6], ["🇵🇹", ["Portugal", "Portugal", "Portugal", "Portugal"], 10.7e6],
      ["🇬🇷", ["Grecia", "Greece", "Grécia", "Grèce"], 10.4e6], ["🇨🇭", ["Suiza", "Switzerland", "Suíça", "Suisse"], 9e6],
      ["🇳🇴", ["Noruega", "Norway", "Noruega", "Norvège"], 5.6e6], ["🇮🇪", ["Irlanda", "Ireland", "Irlanda", "Irlande"], 5.3e6],
      ["🇺🇾", ["Uruguay", "Uruguay", "Uruguai", "Uruguay"], 3.4e6], ["🇮🇸", ["Islandia", "Iceland", "Islândia", "Islande"], 390000],
      ["🇦🇩", ["Andorra", "Andorra", "Andorra", "Andorre"], 80000], ["🇲🇨", ["Mónaco", "Monaco", "Mónaco", "Monaco"], 39000],
      ["🇵🇰", ["Pakistán", "Pakistan", "Paquistão", "Pakistan"], 251e6], ["🇧🇩", ["Bangladés", "Bangladesh", "Bangladesh", "Bangladesh"], 174e6],
      ["🇵🇭", ["Filipinas", "Philippines", "Filipinas", "Philippines"], 116e6], ["🇻🇳", ["Vietnam", "Vietnam", "Vietnã", "Viêt Nam"], 101e6],
      ["🇰🇷", ["Corea del Sur", "South Korea", "Coreia do Sul", "Corée du Sud"], 52e6], ["🇵🇱", ["Polonia", "Poland", "Polônia", "Pologne"], 38e6],
      ["🇻🇪", ["Venezuela", "Venezuela", "Venezuela", "Venezuela"], 28e6], ["🇸🇪", ["Suecia", "Sweden", "Suécia", "Suède"], 10.6e6],
      ["🇨🇺", ["Cuba", "Cuba", "Cuba", "Cuba"], 11e6], ["🇳🇿", ["Nueva Zelanda", "New Zealand", "Nova Zelândia", "Nouvelle-Zélande"], 5.2e6],
      ["🇯🇲", ["Jamaica", "Jamaica", "Jamaica", "Jamaïque"], 2.8e6], ["🇱🇺", ["Luxemburgo", "Luxembourg", "Luxemburgo", "Luxembourg"], 670000],
      ["🇲🇹", ["Malta", "Malta", "Malta", "Malte"], 540000], ["🇻🇦", ["El Vaticano", "Vatican City", "O Vaticano", "Le Vatican"], 800],
    ],
  },
  {
    pregunta: ["altura", "height", "altura", "hauteur"],
    formato: (v) => num(v, v < 10 ? 1 : 0) + " m",
    cosas: [
      ["🏔️", ["El Everest", "Mount Everest", "O Everest", "L'Everest"], 8849], ["⛰️", ["El K2", "K2", "O K2", "Le K2"], 8611],
      ["🗻", ["El Aconcagua", "Aconcagua", "O Aconcagua", "L'Aconcagua"], 6961], ["🌄", ["El Kilimanjaro", "Kilimanjaro", "O Kilimanjaro", "Le Kilimandjaro"], 5895],
      ["🏔️", ["El Mont Blanc", "Mont Blanc", "O Mont Blanc", "Le mont Blanc"], 4806], ["🌋", ["El Teide", "Mount Teide", "O Teide", "Le Teide"], 3715],
      ["🏙️", ["El Burj Khalifa", "Burj Khalifa", "O Burj Khalifa", "La Burj Khalifa"], 828], ["🗼", ["La Torre Eiffel", "The Eiffel Tower", "A Torre Eiffel", "La tour Eiffel"], 330],
      ["⛪", ["La Sagrada Familia (torre más alta)", "Sagrada Família (tallest tower)", "A Sagrada Família (torre mais alta)", "La Sagrada Família (plus haute tour)"], 172],
      ["🔺", ["La Gran Pirámide de Guiza", "The Great Pyramid of Giza", "A Grande Pirâmide de Gizé", "La grande pyramide de Gizeh"], 139],
      ["🌲", ["El árbol más alto del mundo", "The tallest tree in the world", "A árvore mais alta do mundo", "Le plus grand arbre du monde"], 116],
      ["🗽", ["La Estatua de la Libertad (hasta la antorcha)", "Statue of Liberty (to the torch)", "A Estátua da Liberdade (até a tocha)", "La statue de la Liberté (jusqu'à la torche)"], 93],
      ["🏛️", ["La Torre de Pisa", "The Leaning Tower of Pisa", "A Torre de Pisa", "La tour de Pise"], 56],
      ["✝️", ["El Cristo Redentor (con pedestal)", "Christ the Redeemer (with pedestal)", "O Cristo Redentor (com pedestal)", "Le Christ Rédempteur (avec socle)"], 38],
      ["💦", ["El Salto Ángel (la cascada más alta)", "Angel Falls (tallest waterfall)", "O Salto Ángel (a cascata mais alta)", "Le Salto Ángel (plus haute cascade)"], 979],
      ["🦒", ["Una jirafa adulta", "An adult giraffe", "Uma girafa adulta", "Une girafe adulte"], 5.5],
      ["🐘", ["Un elefante africano (hasta el lomo)", "An African elephant (at the shoulder)", "Um elefante africano (até o dorso)", "Un éléphant d'Afrique (au garrot)"], 3.3],
      ["🧍", ["Una persona adulta media", "An average adult", "Uma pessoa adulta média", "Un adulte moyen"], 1.7],
      ["🏢", ["El Empire State", "The Empire State Building", "O Empire State", "L'Empire State Building"], 443],
      ["🕰️", ["El Big Ben", "Big Ben", "O Big Ben", "Big Ben"], 96], ["⛪", ["La catedral de Colonia", "Cologne Cathedral", "A catedral de Colônia", "La cathédrale de Cologne"], 157],
      ["⛰️", ["Montserrat", "Montserrat", "Montserrat", "Montserrat"], 1236], ["🌊", ["La ola más grande surfeada", "The biggest wave ever surfed", "A maior onda já surfada", "La plus grande vague surfée"], 26],
      ["🦖", ["Un T-Rex (de alto)", "A T. rex (height)", "Um T-Rex (de altura)", "Un T-Rex (hauteur)"], 4], ["🚌", ["Un autobús de dos pisos", "A double-decker bus", "Um ônibus de dois andares", "Un bus à impériale"], 4.4],
      ["🏀", ["Una canasta de baloncesto", "A basketball hoop", "Uma cesta de basquete", "Un panier de basket"], 3.05], ["🥅", ["Una portería de fútbol", "A football goal", "Um gol de futebol", "Un but de foot"], 2.44],
    ],
  },
  {
    pregunta: ["velocidad máxima", "top speed", "velocidade máxima", "vitesse maximale"],
    formato: (v) => num(v, v < 1 ? 2 : 0) + " km/h",
    cosas: [
      ["🦅", ["Un halcón peregrino en picado", "A peregrine falcon diving", "Um falcão-peregrino em mergulho", "Un faucon pèlerin en piqué"], 320],
      ["🐆", ["Un guepardo", "A cheetah", "Um guepardo", "Un guépard"], 110], ["🦁", ["Un león", "A lion", "Um leão", "Un lion"], 80],
      ["🦘", ["Un canguro", "A kangaroo", "Um canguru", "Un kangourou"], 70], ["🐈", ["Un gato doméstico", "A house cat", "Um gato doméstico", "Un chat domestique"], 48],
      ["🏃", ["El humano más rápido (récord)", "The fastest human (record)", "O humano mais rápido (recorde)", "L'humain le plus rapide (record)"], 44],
      ["🐘", ["Un elefante", "An elephant", "Um elefante", "Un éléphant"], 40], ["🦛", ["Un hipopótamo", "A hippo", "Um hipopótamo", "Un hippopotame"], 30],
      ["🐊", ["Un cocodrilo en tierra", "A crocodile on land", "Um crocodilo em terra", "Un crocodile sur terre"], 17],
      ["🐢", ["Una tortuga de tierra", "A land tortoise", "Uma tartaruga terrestre", "Une tortue terrestre"], 0.3],
      ["🐌", ["Un caracol", "A snail", "Um caracol", "Un escargot"], 0.05],
      ["🚄", ["Un tren de alta velocidad español", "A Spanish high-speed train", "Um trem-bala espanhol", "Un train à grande vitesse espagnol"], 310],
      ["🏎️", ["Un coche de Fórmula 1", "A Formula 1 car", "Um carro de Fórmula 1", "Une Formule 1"], 360],
      ["✈️", ["Un avión de pasajeros en crucero", "A passenger jet cruising", "Um avião de passageiros em cruzeiro", "Un avion de ligne en croisière"], 900],
      ["🔊", ["El sonido en el aire", "Sound in air", "O som no ar", "Le son dans l'air"], 1235],
      ["🚗", ["Un Bugatti Chiron", "A Bugatti Chiron", "Um Bugatti Chiron", "Une Bugatti Chiron"], 490], ["🏍️", ["Una moto de MotoGP", "A MotoGP bike", "Uma moto de MotoGP", "Une moto de MotoGP"], 366],
      ["🐕", ["Un galgo", "A greyhound", "Um galgo", "Un lévrier"], 72], ["🐻", ["Un oso pardo", "A brown bear", "Um urso-pardo", "Un ours brun"], 56],
      ["🐝", ["Una abeja", "A bee", "Uma abelha", "Une abeille"], 25], ["🦈", ["Un tiburón blanco", "A great white shark", "Um tubarão-branco", "Un grand requin blanc"], 40],
      ["🐎", ["Un caballo de carreras", "A racehorse", "Um cavalo de corrida", "Un cheval de course"], 88], ["🚴", ["Un ciclista al esprint", "A cyclist sprinting", "Um ciclista no sprint", "Un cycliste au sprint"], 70],
    ],
  },
  {
    pregunta: ["peso", "weight", "peso", "poids"],
    formato: (v) => v < 1 ? num(v * 1000, 0) + " g" : v >= 1000 ? num(v / 1000, 1) + " t" : num(v, 1) + " kg",
    cosas: [
      ["🐋", ["Una ballena azul", "A blue whale", "Uma baleia-azul", "Une baleine bleue"], 150000], ["🐘", ["Un elefante africano", "An African elephant", "Um elefante africano", "Un éléphant d'Afrique"], 6000],
      ["🦏", ["Un rinoceronte blanco", "A white rhino", "Um rinoceronte-branco", "Un rhinocéros blanc"], 2300], ["🦛", ["Un hipopótamo", "A hippo", "Um hipopótamo", "Un hippopotame"], 1500],
      ["🚗", ["Un coche pequeño", "A small car", "Um carro pequeno", "Une petite voiture"], 1100], ["🐻‍❄️", ["Un oso polar", "A polar bear", "Um urso-polar", "Un ours polaire"], 450],
      ["🐅", ["Un tigre", "A tiger", "Um tigre", "Un tigre"], 220], ["🦍", ["Un gorila macho", "A male gorilla", "Um gorila macho", "Un gorille mâle"], 160],
      ["🧍", ["Una persona adulta", "An adult person", "Uma pessoa adulta", "Un adulte"], 70], ["🐧", ["Un pingüino emperador", "An emperor penguin", "Um pinguim-imperador", "Un manchot empereur"], 30],
      ["🐈", ["Un gato", "A cat", "Um gato", "Un chat"], 4.5], ["🐔", ["Una gallina", "A hen", "Uma galinha", "Une poule"], 2],
      ["🐹", ["Un hámster", "A hamster", "Um hamster", "Un hamster"], 0.1], ["🐦", ["Un colibrí", "A hummingbird", "Um beija-flor", "Un colibri"], 0.004],
      ["🦖", ["Un T-Rex", "A T. rex", "Um T-Rex", "Un T-Rex"], 8000], ["🦒", ["Una jirafa", "A giraffe", "Uma girafa", "Une girafe"], 1200],
      ["🐄", ["Una vaca", "A cow", "Uma vaca", "Une vache"], 700], ["🦁", ["Un león", "A lion", "Um leão", "Un lion"], 190],
      ["🐼", ["Un panda gigante", "A giant panda", "Um panda-gigante", "Un panda géant"], 110], ["🐕", ["Un labrador", "A labrador", "Um labrador", "Un labrador"], 30],
      ["⚽", ["Un balón de fútbol", "A football", "Uma bola de futebol", "Un ballon de foot"], 0.43], ["📱", ["Un móvil", "A smartphone", "Um celular", "Un smartphone"], 0.2],
      ["🐊", ["Un cocodrilo del Nilo", "A Nile crocodile", "Um crocodilo-do-nilo", "Un crocodile du Nil"], 400], ["🏍️", ["Una moto grande", "A big motorbike", "Uma moto grande", "Une grosse moto"], 250],
    ],
  },
  {
    pregunta: ["temperatura", "temperature", "temperatura", "température"],
    kelvin: true,
    formato: (v) => num(v) + " °C",
    cosas: [
      ["☀️", ["La superficie del Sol", "The surface of the Sun", "A superfície do Sol", "La surface du Soleil"], 5500], ["🌋", ["La lava de un volcán", "Volcano lava", "A lava de um vulcão", "La lave d'un volcan"], 1100],
      ["🪐", ["La superficie de Venus", "The surface of Venus", "A superfície de Vênus", "La surface de Vénus"], 465], ["🍕", ["Un horno de casa al máximo", "A home oven at full blast", "Um forno doméstico no máximo", "Un four de cuisine au maximum"], 250],
      ["♨️", ["El agua hirviendo", "Boiling water", "A água fervendo", "L'eau bouillante"], 100], ["🏜️", ["El récord de calor en la Tierra", "Earth's heat record", "O recorde de calor na Terra", "Le record de chaleur sur Terre"], 57],
      ["🌡️", ["El cuerpo humano", "The human body", "O corpo humano", "Le corps humain"], 37], ["🧊", ["Un congelador de casa", "A home freezer", "Um congelador doméstico", "Un congélateur"], -18],
      ["🔴", ["La media de Marte", "Mars on average", "A média de Marte", "La moyenne sur Mars"], -63], ["🥶", ["El récord de frío en la Tierra", "Earth's cold record", "O recorde de frio na Terra", "Le record de froid sur Terre"], -89],
      ["🧪", ["El nitrógeno líquido", "Liquid nitrogen", "O nitrogênio líquido", "L'azote liquide"], -196], ["🌑", ["La superficie de Plutón", "The surface of Pluto", "A superfície de Plutão", "La surface de Pluton"], -230],
      ["🐧", ["La Antártida (media del año)", "Antarctica (yearly average)", "A Antártida (média do ano)", "L'Antarctique (moyenne annuelle)"], -49],
      ["☕", ["Un café recién hecho", "A freshly made coffee", "Um café recém-feito", "Un café tout juste fait"], 70], ["🧖", ["Una sauna", "A sauna", "Uma sauna", "Un sauna"], 90],
      ["🌕", ["La Luna de día", "The Moon by day", "A Lua de dia", "La Lune le jour"], 120], ["💨", ["El hielo seco", "Dry ice", "O gelo seco", "La glace carbonique"], -78],
      ["☿️", ["Mercurio de día", "Mercury by day", "Mercúrio de dia", "Mercure le jour"], 430], ["💡", ["El filamento de una bombilla", "A light bulb filament", "O filamento de uma lâmpada", "Le filament d'une ampoule"], 2500],
      ["🕯️", ["La llama de una vela", "A candle flame", "A chama de uma vela", "La flamme d'une bougie"], 1000], ["🏖️", ["Un día de verano en Sevilla", "A summer day in Seville", "Um dia de verão em Sevilha", "Un jour d'été à Séville"], 40],
    ],
  },
];
const CLAVE_RECORD = "mas-alto-record";
const POR_TEMA = 4;
const T = {
  es: { mas: "▲ Más", menos: "▼ Menos", tiene: "tiene", q1: "¿Tiene más o menos", q2: "?", falta: "te faltan $1 para superar tu récord", fallo: "¡Fallaste! Racha de $1", record: "¡Nuevo récord! 🏆", otra: "Jugar otra vez", copiar: "Compartir resultado", copiado: "¡Copiado! Pégalo donde quieras", compartir: "He hecho una racha de $1 en Más alto o más bajo 📈📉\n¿Llegas tú más lejos?", tema: "Nuevo tema:", acierto: "¡Bien! 🔥" },
  en: { mas: "▲ Higher", menos: "▼ Lower", tiene: "has", q1: "Higher or lower", q2: "?", falta: "$1 more to beat your record", fallo: "Wrong! Streak of $1", record: "New record! 🏆", otra: "Play again", copiar: "Share result", copiado: "Copied! Paste it anywhere", compartir: "I got a streak of $1 in Higher or Lower 📈📉\nCan you go further?", tema: "New topic:", acierto: "Nice! 🔥" },
  pt: { mas: "▲ Mais", menos: "▼ Menos", tiene: "tem", q1: "Tem mais ou menos", q2: "?", falta: "faltam $1 para superar seu recorde", fallo: "Errou! Sequência de $1", record: "Novo recorde! 🏆", otra: "Jogar outra vez", copiar: "Compartilhar resultado", copiado: "Copiado! Cole onde quiser", compartir: "Fiz uma sequência de $1 em Mais alto ou mais baixo 📈📉\nVocê chega mais longe?", tema: "Novo tema:", acierto: "Boa! 🔥" },
  fr: { mas: "▲ Plus", menos: "▼ Moins", tiene: "a", q1: "Plus ou moins de", q2: " ?", falta: "encore $1 pour battre ton record", fallo: "Raté ! Série de $1", record: "Nouveau record ! 🏆", otra: "Rejouer", copiar: "Partager le résultat", copiado: "Copié ! Colle-le où tu veux", compartir: "J'ai fait une série de $1 à Plus haut ou plus bas 📈📉\nTu fais mieux ?", tema: "Nouveau thème :", acierto: "Bien ! 🔥" },
}[L];

const $ = (id) => document.getElementById(id);
const rachaEl = $("racha"), recordEl = $("record"), temaEl = $("tema"), mensajeEl = $("mensaje");
const aEl = $("carta-a"), bEl = $("carta-b"), botonMas = $("mas"), botonMenos = $("menos"), finEl = $("fin"), botonesEl = $("botones");
let tema, a, b, racha, enTema, ocupado, usados;
let record = Number(localStorage.getItem(CLAVE_RECORD)) || 0;
recordEl.textContent = record;
botonMas.textContent = T.mas; botonMenos.textContent = T.menos;

const azar = (lista) => lista[Math.floor(Math.random() * lista.length)];
// Cuánto se parecen dos cosas: cuántas veces es mayor una que otra (1 = iguales).
// La temperatura se compara desde el cero absoluto para que tenga sentido.
const medir = (c) => tema.kelvin ? c[2] + 273 : Math.abs(c[2]);
function veces(x, y) { const p = medir(x), q = medir(y); return Math.max(p, q) / Math.min(p, q); }
// Que no estén demasiado cerca (sería injusto)
function distintos(x, y) { return veces(x, y) >= 1.15; }
// Cuanto más larga la racha, más parecidas son las dos cosas
const NIVELES = [[2.5, Infinity], [1.5, 8], [1.2, 3], [1.15, 1.7]];
function nivel() { return racha < 3 ? 0 : racha < 7 ? 1 : racha < 12 ? 2 : 3; }
function nuevoTema() {
  let otro; do otro = azar(TEMAS); while (TEMAS.length > 1 && otro === tema);
  tema = otro; enTema = 0; usados = new Set();
  a = azar(tema.cosas); usados.add(a);
  b = siguiente();
}
function siguiente() {
  const libres = tema.cosas.filter((c) => !usados.has(c) && c !== a && distintos(c, a));
  const todos = tema.cosas.filter((c) => c !== a && distintos(c, a));
  // Busca del nivel que toca; si no hay, prueba el más cercano
  for (let n = nivel(); n >= 0; n--) {
    const [min, max] = NIVELES[n];
    for (const lista of [libres, todos]) {
      const ok = lista.filter((c) => { const v = veces(c, a); return v >= min && v <= max; });
      if (ok.length) { const c = azar(ok); usados.add(c); return c; }
    }
  }
  const c = azar(todos); usados.add(c); return c;
}
function pintarCarta(el, c, conDato) {
  el.innerHTML = '<div class="emoji-carta">' + c[0] + '</div><div class="nombre-carta">' + c[1][IDX] + "</div>" +
    '<div class="dato-carta">' + (conDato ? tema.formato(c[2]) : "?") + "</div>";
}
function pintar() {
  temaEl.textContent = tema.pregunta[IDX];
  pintarCarta(aEl, a, true);
  pintarCarta(bEl, b, false);
  bEl.className = "carta-dato";
  mensajeEl.textContent = T.q1 + " " + tema.pregunta[IDX] + T.q2;
}
function empezar() {
  racha = 0; ocupado = false; tema = null;
  rachaEl.textContent = 0;
  finEl.hidden = true; botonesEl.hidden = false;
  nuevoTema(); pintar();
}
function responder(mas) {
  if (ocupado) return;
  ocupado = true;
  Efectos.sonido("clic");
  const bien = mas ? b[2] > a[2] : b[2] < a[2];
  // El dato de la derecha sube rodando hasta su valor
  const dato = bEl.querySelector(".dato-carta"), t0 = performance.now(), dura = 1000, fin = b[2];
  // Con temporizador (no requestAnimationFrame) para que nunca se quede parado
  const reloj = setInterval(function () {
    const q = Math.min(1, (performance.now() - t0) / dura), e = 1 - Math.pow(1 - q, 3);
    dato.textContent = tema.formato(q < 1 ? fin * e : fin);
    if (q < 1) return;
    clearInterval(reloj);
    bEl.classList.add(bien ? "bien" : "mal");
    if (bien) acierto(); else fallo();
  }, 30);
}
function acierto() {
  racha++; enTema++;
  rachaEl.textContent = racha;
  if (racha % 5 === 0) Efectos.sonido("combo", Math.min(5, racha / 5 + 1)); else Efectos.sonido("ganar");
  Efectos.vibrar(15);
  mensajeEl.textContent = T.acierto;
  setTimeout(function () {
    if (enTema >= POR_TEMA) { nuevoTema(); mensajeEl.textContent = T.tema + " " + tema.pregunta[IDX]; }
    else { a = b; b = siguiente(); }
    aEl.classList.add("cambia"); bEl.classList.add("cambia");
    setTimeout(function () {
      pintar();
      if (enTema === 0) mensajeEl.textContent = T.tema + " " + tema.pregunta[IDX] + " · " + T.q1 + " " + tema.pregunta[IDX] + T.q2;
      aEl.classList.remove("cambia"); bEl.classList.remove("cambia");
      ocupado = false;
    }, 260);
  }, 900);
}
function fallo() {
  Efectos.sonido("fallo");
  Efectos.sacudir && Efectos.sacudir();
  Efectos.vibrar([60, 40, 60]);
  const nuevo = racha > record;
  if (nuevo) { record = racha; localStorage.setItem(CLAVE_RECORD, record); recordEl.textContent = record; }
  mensajeEl.textContent = T.fallo.replace("$1", racha) + (nuevo ? " · " + T.record : record > racha ? " · " + T.falta.replace("$1", record - racha + 1) : "");
  if (nuevo && racha >= 3) Efectos.confeti(120);
  botonesEl.hidden = true;
  setTimeout(function () {
    finEl.hidden = false;
    if (typeof Ranking !== "undefined") Ranking.mostrar("mas-alto-mas-bajo", racha);
  }, 700);
}
botonMas.addEventListener("click", function () { responder(true); });
botonMenos.addEventListener("click", function () { responder(false); });
document.addEventListener("keydown", function (e) {
  if (e.target.tagName === "INPUT") return;
  if (e.key === "ArrowUp") { e.preventDefault(); responder(true); }
  if (e.key === "ArrowDown") { e.preventDefault(); responder(false); }
});
$("otra").textContent = T.otra; $("compartir").textContent = T.copiar;
$("otra").addEventListener("click", empezar);
$("compartir").addEventListener("click", function () {
  const texto = T.compartir.replace("$1", racha) + "\n" + location.origin + location.pathname;
  if (navigator.share) navigator.share({ text: texto }).catch(function () {});
  else navigator.clipboard.writeText(texto).then(function () { $("compartir").textContent = T.copiado; });
});
empezar();
