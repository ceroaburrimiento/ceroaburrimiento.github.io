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
      ["🇪🇹", ["Etiopía", "Ethiopia", "Etiópia", "Éthiopie"], 132000000],
      ["🇮🇷", ["Irán", "Iran", "Irã", "Iran"], 91000000],
      ["🇹🇭", ["Tailandia", "Thailand", "Tailândia", "Thaïlande"], 72000000],
      ["🇰🇪", ["Kenia", "Kenya", "Quênia", "Kenya"], 56000000],
      ["🇩🇿", ["Argelia", "Algeria", "Argélia", "Algérie"], 47000000],
      ["🇸🇦", ["Arabia Saudí", "Saudi Arabia", "Arábia Saudita", "Arabie saoudite"], 34000000],
      ["🇷🇴", ["Rumanía", "Romania", "Romênia", "Roumanie"], 19000000],
      ["🇪🇨", ["Ecuador", "Ecuador", "Equador", "Équateur"], 18000000],
      ["🇬🇹", ["Guatemala", "Guatemala", "Guatemala", "Guatemala"], 18400000],
      ["🇧🇴", ["Bolivia", "Bolivia", "Bolívia", "Bolivie"], 12400000],
      ["🇧🇪", ["Bélgica", "Belgium", "Bélgica", "Belgique"], 11800000],
      ["🇩🇴", ["República Dominicana", "Dominican Republic", "República Dominicana", "République dominicaine"], 11400000],
      ["🇭🇳", ["Honduras", "Honduras", "Honduras", "Honduras"], 10800000],
      ["🇦🇹", ["Austria", "Austria", "Áustria", "Autriche"], 9200000],
      ["🇵🇾", ["Paraguay", "Paraguay", "Paraguai", "Paraguay"], 6900000],
      ["🇩🇰", ["Dinamarca", "Denmark", "Dinamarca", "Danemark"], 6000000],
      ["🇫🇮", ["Finlandia", "Finland", "Finlândia", "Finlande"], 5600000],
      ["🇨🇷", ["Costa Rica", "Costa Rica", "Costa Rica", "Costa Rica"], 5100000],
      ["🇵🇦", ["Panamá", "Panama", "Panamá", "Panama"], 4500000],
      ["🇭🇷", ["Croacia", "Croatia", "Croácia", "Croatie"], 3900000],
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
      ["🗻", ["El monte Fuji", "Mount Fuji", "O monte Fuji", "Le mont Fuji"], 3776],
      ["🏔️", ["El Cervino", "The Matterhorn", "O Matterhorn", "Le Cervin"], 4478],
      ["⛰️", ["El Mulhacén", "Mulhacén", "O Mulhacén", "Le Mulhacén"], 3479],
      ["🏔️", ["El Denali (Alaska)", "Denali (Alaska)", "O Denali (Alasca)", "Le Denali (Alaska)"], 6190],
      ["🌋", ["El Vesubio", "Mount Vesuvius", "O Vesúvio", "Le Vésuve"], 1281],
      ["🏙️", ["La Torre de Shanghái", "Shanghai Tower", "A Torre de Xangai", "La tour de Shanghai"], 632],
      ["🎡", ["El London Eye", "The London Eye", "A London Eye", "Le London Eye"], 135],
      ["🌉", ["Las torres del Golden Gate", "The Golden Gate Bridge towers", "As torres da Golden Gate", "Les tours du Golden Gate"], 227],
      ["🕌", ["El Taj Mahal", "The Taj Mahal", "O Taj Mahal", "Le Taj Mahal"], 73],
      ["🏟️", ["El Coliseo de Roma", "The Colosseum in Rome", "O Coliseu de Roma", "Le Colisée de Rome"], 48],
      ["🔔", ["La Giralda de Sevilla", "The Giralda in Seville", "A Giralda de Sevilha", "La Giralda de Séville"], 104],
      ["💧", ["Las cataratas del Niágara", "Niagara Falls", "As Cataratas do Niágara", "Les chutes du Niagara"], 51],
      ["🚪", ["Una puerta de casa", "A house door", "Uma porta de casa", "Une porte de maison"], 2],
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
      ["🛰️", ["La Estación Espacial Internacional", "The International Space Station", "A Estação Espacial Internacional", "La Station spatiale internationale"], 27600],
      ["🌍", ["La Tierra girando alrededor del Sol", "Earth orbiting the Sun", "A Terra girando ao redor do Sol", "La Terre autour du Soleil"], 107000],
      ["🛫", ["El Concorde", "Concorde", "O Concorde", "Le Concorde"], 2180],
      ["🚅", ["El récord de un tren (levitación magnética)", "The train speed record (maglev)", "O recorde de um trem (levitação magnética)", "Le record d'un train (à sustentation magnétique)"], 603],
      ["🎾", ["El saque de tenis más rápido", "The fastest tennis serve", "O saque de tênis mais rápido", "Le service de tennis le plus rapide"], 263],
      ["🛗", ["Uno de los ascensores más rápidos del mundo", "One of the world's fastest lifts", "Um dos elevadores mais rápidos do mundo", "L'un des ascenseurs les plus rapides du monde"], 73],
      ["🚶", ["Una persona caminando", "A person walking", "Uma pessoa caminhando", "Une personne qui marche"], 5],
      ["🛴", ["Un patinete eléctrico (límite en España)", "An electric scooter (limit in Spain)", "Um patinete elétrico (limite na Espanha)", "Une trottinette électrique (limite en Espagne)"], 25],
      ["🦓", ["Una cebra", "A zebra", "Uma zebra", "Un zèbre"], 64],
      ["🐺", ["Un lobo", "A wolf", "Um lobo", "Un loup"], 60],
      ["🪶", ["Un avestruz", "An ostrich", "Um avestruz", "Une autruche"], 70],
      ["🐬", ["Un delfín", "A dolphin", "Um golfinho", "Un dauphin"], 37],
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
      ["🚢", ["El Titanic", "The Titanic", "O Titanic", "Le Titanic"], 52000000],
      ["🗼", ["La Torre Eiffel", "The Eiffel Tower", "A Torre Eiffel", "La tour Eiffel"], 10100000],
      ["✈️", ["El avión de pasajeros más grande (vacío)", "The largest passenger plane (empty)", "O maior avião de passageiros (vazio)", "Le plus gros avion de ligne (à vide)"], 277000],
      ["🦬", ["Un bisonte americano", "An American bison", "Um bisão-americano", "Un bison d'Amérique"], 900],
      ["🐪", ["Un dromedario", "A dromedary camel", "Um dromedário", "Un dromadaire"], 500],
      ["🪶", ["Un avestruz", "An ostrich", "Um avestruz", "Une autruche"], 120],
      ["🦘", ["Un canguro rojo macho", "A male red kangaroo", "Um canguru-vermelho macho", "Un kangourou roux mâle"], 85],
      ["🐺", ["Un lobo", "A wolf", "Um lobo", "Un loup"], 40],
      ["🦅", ["Un águila real", "A golden eagle", "Uma águia-real", "Un aigle royal"], 5],
      ["🎳", ["Una bola de bolos grande", "A heavy bowling ball", "Uma bola de boliche pesada", "Une grosse boule de bowling"], 7],
      ["🏀", ["Un balón de baloncesto", "A basketball", "Uma bola de basquete", "Un ballon de basket"], 0.62],
      ["🥚", ["Un huevo de gallina", "A hen's egg", "Um ovo de galinha", "Un œuf de poule"], 0.06],
      ["🪙", ["Una moneda de 1 euro", "A 1-euro coin", "Uma moeda de 1 euro", "Une pièce de 1 euro"], 0.0075],
      ["🏌️", ["Una pelota de golf", "A golf ball", "Uma bola de golfe", "Une balle de golf"], 0.046],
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
  {
    pregunta: ["superficie", "surface area", "superfície", "superficie"],
    formato: (v) => (v >= 1e6 ? num(v / 1e6, 2) + [" millones de", " million", " milhões de", " millions de"][IDX] : num(v, v < 1 ? 2 : 0)) + " km²",
    cosas: [
      ["🇷🇺", ["Rusia", "Russia", "Rússia", "Russie"], 17100000],
      ["🇨🇦", ["Canadá", "Canada", "Canadá", "Canada"], 9980000],
      ["🇧🇷", ["Brasil", "Brazil", "Brasil", "Brésil"], 8510000],
      ["🇦🇺", ["Australia", "Australia", "Austrália", "Australie"], 7690000],
      ["🇮🇳", ["India", "India", "Índia", "Inde"], 3290000],
      ["🇦🇷", ["Argentina", "Argentina", "Argentina", "Argentine"], 2780000],
      ["🇩🇿", ["Argelia", "Algeria", "Argélia", "Algérie"], 2380000],
      ["🇬🇱", ["Groenlandia", "Greenland", "Groenlândia", "Groenland"], 2170000],
      ["🇲🇽", ["México", "Mexico", "México", "Mexique"], 1960000],
      ["🇵🇪", ["Perú", "Peru", "Peru", "Pérou"], 1285000],
      ["🇨🇴", ["Colombia", "Colombia", "Colômbia", "Colombie"], 1140000],
      ["🇪🇬", ["Egipto", "Egypt", "Egito", "Égypte"], 1000000],
      ["🇨🇱", ["Chile", "Chile", "Chile", "Chili"], 756000],
      ["🇪🇸", ["España", "Spain", "Espanha", "Espagne"], 506000],
      ["🇯🇵", ["Japón", "Japan", "Japão", "Japon"], 378000],
      ["🇩🇪", ["Alemania", "Germany", "Alemanha", "Allemagne"], 357000],
      ["🇮🇹", ["Italia", "Italy", "Itália", "Italie"], 302000],
      ["🇬🇧", ["Reino Unido", "United Kingdom", "Reino Unido", "Royaume-Uni"], 244000],
      ["🇺🇾", ["Uruguay", "Uruguay", "Uruguai", "Uruguay"], 176000],
      ["🇬🇷", ["Grecia", "Greece", "Grécia", "Grèce"], 132000],
      ["🇨🇺", ["Cuba", "Cuba", "Cuba", "Cuba"], 110000],
      ["🇮🇸", ["Islandia", "Iceland", "Islândia", "Islande"], 103000],
      ["🇵🇹", ["Portugal", "Portugal", "Portugal", "Portugal"], 92000],
      ["🇨🇭", ["Suiza", "Switzerland", "Suíça", "Suisse"], 41300],
      ["🇯🇲", ["Jamaica", "Jamaica", "Jamaica", "Jamaïque"], 11000],
      ["🇦🇩", ["Andorra", "Andorra", "Andorra", "Andorre"], 468],
      ["🇲🇹", ["Malta", "Malta", "Malta", "Malte"], 316],
      ["🇲🇨", ["Mónaco", "Monaco", "Mônaco", "Monaco"], 2],
      ["🇻🇦", ["El Vaticano", "Vatican City", "O Vaticano", "Le Vatican"], 0.44],
    ],
  },
  {
    pregunta: ["longitud", "length", "comprimento", "longueur"],
    formato: (v) => v < 1 ? num(v * 1000) + " m" : num(v, v < 100 ? 1 : 0) + " km",
    cosas: [
      ["🌍", ["La vuelta a la Tierra por el ecuador", "Around the Earth at the equator", "A volta à Terra pelo equador", "Le tour de la Terre à l'équateur"], 40075],
      ["🧱", ["La Gran Muralla China (con todos sus tramos)", "The Great Wall of China (all sections)", "A Grande Muralha da China (todos os trechos)", "La Grande Muraille de Chine (tous les tronçons)"], 21196],
      ["🚂", ["El tren Transiberiano", "The Trans-Siberian Railway", "A ferrovia Transiberiana", "Le Transsibérien"], 9289],
      ["🏔️", ["La cordillera de los Andes", "The Andes mountains", "A Cordilheira dos Andes", "La cordillère des Andes"], 7000],
      ["🐊", ["El río Nilo", "The Nile", "O rio Nilo", "Le Nil"], 6650],
      ["🛣️", ["La Ruta 66", "Route 66", "A Rota 66", "La Route 66"], 3940],
      ["🏞️", ["El río Danubio", "The Danube", "O rio Danúbio", "Le Danube"], 2850],
      ["🐠", ["La Gran Barrera de Coral", "The Great Barrier Reef", "A Grande Barreira de Corais", "La Grande Barrière de corail"], 2300],
      ["🏰", ["El río Rin", "The Rhine", "O rio Reno", "Le Rhin"], 1230],
      ["🌊", ["El río Ebro", "The river Ebro", "O rio Ebro", "L'Èbre"], 930],
      ["🥾", ["El Camino de Santiago francés", "The French Way of St James", "O Caminho Francês de Santiago", "Le Camino francés de Compostelle"], 780],
      ["🎡", ["El río Támesis", "The river Thames", "O rio Tâmisa", "La Tamise"], 346],
      ["🚢", ["El canal de Suez", "The Suez Canal", "O canal de Suez", "Le canal de Suez"], 193],
      ["🌉", ["El puente más largo del mundo", "The longest bridge in the world", "A ponte mais longa do mundo", "Le plus long pont du monde"], 165],
      ["🛳️", ["El canal de Panamá", "The Panama Canal", "O canal do Panamá", "Le canal de Panama"], 82],
      ["🚇", ["El túnel de San Gotardo", "The Gotthard rail tunnel", "O túnel de São Gotardo", "Le tunnel du Saint-Gothard"], 57],
      ["🏃", ["Una maratón", "A marathon", "Uma maratona", "Un marathon"], 42.195],
      ["⛵", ["El estrecho de Gibraltar (lo más angosto)", "The Strait of Gibraltar (narrowest point)", "O estreito de Gibraltar (parte mais estreita)", "Le détroit de Gibraltar (au plus étroit)"], 14],
      ["🌁", ["El puente Golden Gate", "The Golden Gate Bridge", "A ponte Golden Gate", "Le pont du Golden Gate"], 2.7],
      ["🛰️", ["La Estación Espacial Internacional", "The International Space Station", "A Estação Espacial Internacional", "La Station spatiale internationale"], 0.109],
      ["🚤", ["El Titanic", "The Titanic", "O Titanic", "Le Titanic"], 0.269],
      ["🏊", ["Una piscina olímpica", "An Olympic pool", "Uma piscina olímpica", "Une piscine olympique"], 0.05],
      ["🐋", ["Una ballena azul", "A blue whale", "Uma baleia-azul", "Une baleine bleue"], 0.028],
      ["🚌", ["Un autobús urbano", "A city bus", "Um ônibus urbano", "Un bus de ville"], 0.012],
    ],
  },
  {
    pregunta: ["calorías por 100 gramos", "calories per 100 grams", "calorias por 100 gramas", "calories pour 100 grammes"],
    formato: (v) => num(v) + " kcal",
    cosas: [
      ["🫒", ["El aceite de oliva", "Olive oil", "O azeite de oliva", "L'huile d'olive"], 884],
      ["🧈", ["La mantequilla", "Butter", "A manteiga", "Le beurre"], 717],
      ["🌰", ["Las almendras", "Almonds", "As amêndoas", "Les amandes"], 580],
      ["🍫", ["El chocolate con leche", "Milk chocolate", "O chocolate ao leite", "Le chocolat au lait"], 535],
      ["🥐", ["Un cruasán", "A croissant", "Um croissant", "Un croissant"], 406],
      ["🍬", ["El azúcar", "Sugar", "O açúcar", "Le sucre"], 387],
      ["🍯", ["La miel", "Honey", "O mel", "Le miel"], 304],
      ["🥖", ["El pan blanco", "White bread", "O pão branco", "Le pain blanc"], 265],
      ["🍗", ["La pechuga de pollo a la plancha", "Grilled chicken breast", "O peito de frango grelhado", "Le blanc de poulet grillé"], 165],
      ["🥑", ["El aguacate", "Avocado", "O abacate", "L'avocat"], 160],
      ["🍚", ["El arroz cocido", "Cooked rice", "O arroz cozido", "Le riz cuit"], 130],
      ["🍌", ["El plátano", "Banana", "A banana", "La banane"], 89],
      ["🥛", ["La leche entera", "Whole milk", "O leite integral", "Le lait entier"], 61],
      ["🍎", ["La manzana", "Apple", "A maçã", "La pomme"], 52],
      ["🥤", ["Un refresco de cola", "Cola", "Um refrigerante de cola", "Un cola"], 42],
      ["🥕", ["La zanahoria", "Carrot", "A cenoura", "La carotte"], 41],
      ["🍓", ["La fresa", "Strawberry", "O morango", "La fraise"], 32],
      ["🍅", ["El tomate", "Tomato", "O tomate", "La tomate"], 18],
      ["🥒", ["El pepino", "Cucumber", "O pepino", "Le concombre"], 15],
      ["🥓", ["El beicon frito", "Fried bacon", "O bacon frito", "Le bacon grillé"], 540],
      ["🐟", ["El salmón", "Salmon", "O salmão", "Le saumon"], 208],
      ["🥔", ["La patata cocida", "Boiled potato", "A batata cozida", "La pomme de terre bouillie"], 87],
    ],
  },
  {
    pregunta: ["diámetro", "diameter", "diâmetro", "diamètre"],
    formato: (v) => v < 0.001 ? num(v * 1e5, 1) + " cm" : v < 1 ? num(v * 1000) + " m" : num(v, v < 10 ? 1 : 0) + " km",
    cosas: [
      ["☀️", ["El Sol", "The Sun", "O Sol", "Le Soleil"], 1391000],
      ["🪐", ["Júpiter", "Jupiter", "Júpiter", "Jupiter"], 139800],
      ["🪐", ["Saturno (sin anillos)", "Saturn (without rings)", "Saturno (sem os anéis)", "Saturne (sans les anneaux)"], 116500],
      ["🔵", ["Urano", "Uranus", "Urano", "Uranus"], 50700],
      ["🌍", ["La Tierra", "Earth", "A Terra", "La Terre"], 12742],
      ["🔴", ["Marte", "Mars", "Marte", "Mars"], 6779],
      ["☿️", ["Mercurio", "Mercury", "Mercúrio", "Mercure"], 4879],
      ["🌕", ["La Luna", "The Moon", "A Lua", "La Lune"], 3474],
      ["❄️", ["Plutón", "Pluto", "Plutão", "Pluton"], 2377],
      ["🌑", ["Ceres, el mayor asteroide", "Ceres, the largest asteroid", "Ceres, o maior asteroide", "Cérès, le plus gros astéroïde"], 940],
      ["💥", ["El cráter del asteroide de los dinosaurios", "The dinosaur asteroid's crater", "A cratera do asteroide dos dinossauros", "Le cratère de l'astéroïde des dinosaures"], 180],
      ["☄️", ["El asteroide que mató a los dinosaurios", "The asteroid that killed the dinosaurs", "O asteroide que matou os dinossauros", "L'astéroïde qui a tué les dinosaures"], 10],
      ["🕳️", ["El cráter Barringer (Arizona)", "Barringer Crater (Arizona)", "A cratera de Barringer (Arizona)", "Le Meteor Crater (Arizona)"], 1.2],
      ["🎡", ["La noria London Eye", "The London Eye wheel", "A roda-gigante London Eye", "La grande roue London Eye"], 0.12],
      ["🏀", ["El aro de una canasta", "A basketball hoop", "O aro da cesta de basquete", "Un cercle de panier de basket"], 0.00045],
      ["⚽", ["Un balón de fútbol", "A football", "Uma bola de futebol", "Un ballon de foot"], 0.00022],
      ["🎾", ["Una pelota de tenis", "A tennis ball", "Uma bola de tênis", "Une balle de tennis"], 6.7e-05],
      ["🏌️", ["Una pelota de golf", "A golf ball", "Uma bola de golfe", "Une balle de golf"], 4.27e-05],
      ["🪙", ["Una moneda de 1 euro", "A 1-euro coin", "Uma moeda de 1 euro", "Une pièce de 1 euro"], 2.325e-05],
      ["🏓", ["Una pelota de ping-pong", "A table tennis ball", "Uma bola de pingue-pongue", "Une balle de ping-pong"], 4e-05],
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
let tema, a, b, racha, enTema, ocupado, usados, bolsa = [];
// Lo que ya ha salido hoy deja paso a lo que no; cuando un tema se acaba, vuelve a empezar
const vistas = new Set();
function apuntar(c) {
  usados.add(c); vistas.add(c);
  if (tema.cosas.every((x) => vistas.has(x))) tema.cosas.forEach((x) => x !== c && vistas.delete(x));
}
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
  // Todos los temas salen una vez antes de repetir
  if (!bolsa.length) bolsa = TEMAS.filter((t) => t !== tema);
  tema = bolsa.splice(Math.floor(Math.random() * bolsa.length), 1)[0]; enTema = 0; usados = new Set();
  const nuevas = tema.cosas.filter((c) => !vistas.has(c));
  a = azar(nuevas.length ? nuevas : tema.cosas); apuntar(a);
  b = siguiente();
}
function siguiente() {
  const nuevas = tema.cosas.filter((c) => !vistas.has(c) && c !== a && distintos(c, a));
  const libres = tema.cosas.filter((c) => !usados.has(c) && c !== a && distintos(c, a));
  const todos = tema.cosas.filter((c) => c !== a && distintos(c, a));
  // Busca del nivel que toca; si no hay, prueba el más cercano
  for (let n = nivel(); n >= 0; n--) {
    const [min, max] = NIVELES[n];
    for (const lista of [nuevas, libres, todos]) {
      const ok = lista.filter((c) => { const v = veces(c, a); return v >= min && v <= max; });
      if (ok.length) { const c = azar(ok); apuntar(c); return c; }
    }
  }
  const c = azar(todos); apuntar(c); return c;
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
