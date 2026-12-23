/* =========================================================
   ¿CUÁNTO CUESTA?
   - 10 cosas reales. Escribe cuánto crees que cuestan.
   - Cuanto más cerca, más puntos (hasta 100 por ronda, 1000 en total).
   - Precios aproximados en España (2026).
   ========================================================= */
const L = typeof Idioma !== "undefined" ? Idioma.codigo : "es";
const IDX = { es: 1, en: 2, pt: 3, fr: 4 }[L] || 1;
// [emoji, español, inglés, portugués, francés, precio en €]
const COSAS = [
  ["🥖", "Una barra de pan", "A baguette", "Uma baguete", "Une baguette", 1],
  ["☕", "Un café solo en un bar", "An espresso at a café", "Um cafezinho num bar", "Un expresso au comptoir", 1.5],
  ["🥛", "Un litro de leche", "A litre of milk", "Um litro de leite", "Un litre de lait", 1],
  ["🥚", "Una docena de huevos", "A dozen eggs", "Uma dúzia de ovos", "Une douzaine d'œufs", 2.8],
  ["💧", "Una botella de agua de 1,5 litros en el súper", "A 1.5-litre bottle of water at the supermarket", "Uma garrafa de água de 1,5 litro no supermercado", "Une bouteille d'eau de 1,5 litre au supermarché", 0.45],
  ["🍬", "Un paquete de chicles", "A pack of chewing gum", "Um pacote de chicletes", "Un paquet de chewing-gums", 1.2],
  ["🖊️", "Un bolígrafo de los de siempre", "A plain ballpoint pen", "Uma caneta esferográfica simples", "Un stylo bille classique", 0.4],
  ["💡", "Una bombilla LED", "An LED light bulb", "Uma lâmpada LED", "Une ampoule LED", 2.5],
  ["🍌", "Un kilo de plátanos", "A kilo of bananas", "Um quilo de bananas", "Un kilo de bananes", 2.5],
  ["🥤", "Un refresco en un bar", "A soft drink at a bar", "Um refrigerante num bar", "Un soda dans un bar", 2.5],
  ["🍽️", "Un menú del día en un restaurante", "A set lunch menu at a restaurant", "Um prato feito num restaurante", "Un menu du jour au restaurant", 14],
  ["🍕", "Una pizza mediana a domicilio", "A medium pizza delivered", "Uma pizza média em casa", "Une pizza moyenne livrée", 13],
  ["🍔", "Un menú de hamburguesa en comida rápida", "A burger meal at a fast-food place", "Um combo de hambúrguer num fast-food", "Un menu burger dans un fast-food", 9],
  ["🎬", "Una entrada de cine", "A cinema ticket", "Um ingresso de cinema", "Une place de cinéma", 8],
  ["💇", "Un corte de pelo en la peluquería del barrio", "A haircut at a local barber's", "Um corte de cabelo no salão do bairro", "Une coupe chez le coiffeur du quartier", 15],
  ["📚", "Un libro nuevo de tapa blanda", "A new paperback book", "Um livro novo de capa mole", "Un livre neuf en format poche", 20],
  ["🎟️", "Un décimo de la Lotería de Navidad", "A tenth of a Spanish Christmas Lottery ticket", "Um décimo da Lotaria de Natal espanhola", "Un dixième de billet de la Loterie de Noël espagnole", 20],
  ["🦷", "Un empaste en el dentista", "A filling at the dentist", "Uma obturação no dentista", "Un plombage chez le dentiste", 60],
  ["👟", "Unas zapatillas de deporte de marca", "Branded running shoes", "Um tênis de marca", "Des baskets de marque", 100],
  ["⛽", "Llenar un depósito de 50 litros de gasolina", "Filling a 50-litre tank with petrol", "Encher um tanque de 50 litros de gasolina", "Faire le plein de 50 litres d'essence", 75],
  ["🎢", "Una entrada a un gran parque de atracciones", "A ticket to a big theme park", "Um ingresso para um grande parque de diversões", "Une entrée dans un grand parc d'attractions", 55],
  ["🛂", "Sacarse el pasaporte (la tasa)", "Getting a passport (the fee)", "Tirar o passaporte (a taxa)", "Faire son passeport (la taxe)", 30],
  ["🏋️", "Un año de gimnasio barato", "A year at a budget gym", "Um ano de academia barata", "Un an de salle de sport pas chère", 300],
  ["📺", "Una tele de 55 pulgadas", "A 55-inch TV", "Uma TV de 55 polegadas", "Une télé de 55 pouces", 450],
  ["🫧", "Una lavadora nueva", "A new washing machine", "Uma máquina de lavar nova", "Un lave-linge neuf", 400],
  ["🎮", "Una consola de videojuegos nueva", "A new games console", "Um videogame novo", "Une console de jeux neuve", 500],
  ["📱", "Un móvil de gama alta", "A high-end smartphone", "Um celular top de linha", "Un smartphone haut de gamme", 1200],
  ["🚲", "Una bicicleta eléctrica", "An electric bike", "Uma bicicleta elétrica", "Un vélo électrique", 1500],
  ["🚘", "El carné de conducir (con autoescuela)", "A driving licence (with lessons)", "A carteira de motorista (com autoescola)", "Le permis de conduire (auto-école comprise)", 900],
  ["🎓", "Un curso en una universidad pública", "One year at a public university", "Um ano numa universidade pública", "Une année dans une université publique", 1100],
  ["☀️", "Placas solares para una casa (instaladas)", "Solar panels for a house (installed)", "Painéis solares para uma casa (instalados)", "Des panneaux solaires pour une maison (posés)", 6000],
  ["🚗", "Un coche pequeño nuevo", "A new small car", "Um carro pequeno novo", "Une petite voiture neuve", 18000],
  ["🏠", "Un piso de 80 m² en Madrid capital", "An 80 m² flat in central Madrid", "Um apartamento de 80 m² em Madrid", "Un appartement de 80 m² à Madrid", 450000],
  ["🏎️", "Un superdeportivo nuevo de 12 cilindros", "A new 12-cylinder supercar", "Um superesportivo novo de 12 cilindros", "Une supercar neuve à 12 cylindres", 400000],
  ["🛥️", "Un yate de lujo de 50 metros", "A 50-metre luxury yacht", "Um iate de luxo de 50 metros", "Un yacht de luxe de 50 mètres", 40000000],
  ["✈️", "Un avión de pasajeros grande nuevo", "A new wide-body passenger jet", "Um avião de passageiros grande novo", "Un gros avion de ligne neuf", 350000000],
  ["⚽", "El fichaje más caro de la historia del fútbol (2017)", "The most expensive football transfer ever (2017)", "A transferência mais cara da história do futebol (2017)", "Le transfert le plus cher de l'histoire du foot (2017)", 222000000],
  ["🚀", "Un viaje de turista a la Estación Espacial Internacional", "A tourist trip to the International Space Station", "Uma viagem turística à Estação Espacial Internacional", "Un voyage touristique vers la Station spatiale internationale", 50000000],
  ["📰", "Un periódico entre semana", "A weekday newspaper", "Um jornal em dia de semana", "Un journal en semaine", 2],
  ["🍅", "Un kilo de tomates", "A kilo of tomatoes", "Um quilo de tomates", "Un kilo de tomates", 2.5],
  ["🍚", "Un kilo de arroz", "A kilo of rice", "Um quilo de arroz", "Un kilo de riz", 1.4],
  ["🫒", "Un litro de aceite de oliva virgen extra", "A litre of extra virgin olive oil", "Um litro de azeite extravirgem", "Un litre d'huile d'olive vierge extra", 5],
  ["🍗", "Un kilo de pechuga de pollo", "A kilo of chicken breast", "Um quilo de peito de frango", "Un kilo de blanc de poulet", 8],
  ["🐟", "Un kilo de salmón fresco", "A kilo of fresh salmon", "Um quilo de salmão fresco", "Un kilo de saumon frais", 16],
  ["🍦", "Un helado de dos bolas", "A two-scoop ice cream", "Um sorvete de duas bolas", "Une glace deux boules", 4],
  ["🥙", "Un kebab", "A kebab", "Um kebab", "Un kebab", 6],
  ["🥪", "Un bocadillo de tortilla en un bar", "A Spanish omelette sandwich at a bar", "Um sanduíche de tortilha num bar", "Un sandwich à la tortilla dans un bar", 4.5],
  ["🌻", "Una bolsa de pipas", "A bag of sunflower seeds", "Um pacote de sementes de girassol", "Un paquet de graines de tournesol", 1.5],
  ["🧻", "Un paquete de 12 rollos de papel higiénico", "A 12-pack of toilet paper", "Um pacote de 12 rolos de papel higiênico", "Un paquet de 12 rouleaux de papier toilette", 5],
  ["🧴", "Un bote de champú", "A bottle of shampoo", "Um frasco de xampu", "Une bouteille de shampoing", 3.5],
  ["🪥", "Un tubo de pasta de dientes", "A tube of toothpaste", "Um tubo de pasta de dente", "Un tube de dentifrice", 2],
  ["🔋", "Cuatro pilas AA", "Four AA batteries", "Quatro pilhas AA", "Quatre piles AA", 4],
  ["☂️", "Un paraguas básico", "A basic umbrella", "Um guarda-chuva simples", "Un parapluie basique", 10],
  ["🃏", "Una baraja de cartas", "A deck of cards", "Um baralho", "Un jeu de cartes", 4],
  ["🌹", "Una rosa en una floristería", "A single rose at a florist's", "Uma rosa numa floricultura", "Une rose chez le fleuriste", 3],
  ["🚌", "Un billete sencillo de autobús urbano", "A single city bus ticket", "Uma passagem de ônibus urbano", "Un ticket de bus en ville", 1.5],
  ["👕", "Una camiseta básica", "A plain T-shirt", "Uma camiseta básica", "Un t-shirt basique", 8],
  ["🧦", "Un paquete de 3 pares de calcetines", "A pack of 3 pairs of socks", "Um pacote com 3 pares de meias", "Un lot de 3 paires de chaussettes", 6],
  ["🖍️", "Una caja de 12 lápices de colores", "A box of 12 coloured pencils", "Uma caixa de 12 lápis de cor", "Une boîte de 12 crayons de couleur", 4],
  ["📄", "Un paquete de 500 folios", "A pack of 500 sheets of paper", "Um pacote de 500 folhas de papel", "Une ramette de 500 feuilles", 5],
  ["🪪", "Renovar el DNI (la tasa)", "Renewing a Spanish ID card (the fee)", "Renovar a identidade espanhola (a taxa)", "Renouveler la carte d'identité espagnole (la taxe)", 12],
  ["🎵", "Un mes de música sin anuncios en una aplicación", "A month of ad-free music streaming", "Um mês de música sem anúncios num aplicativo", "Un mois de musique en streaming sans pub", 12],
  ["🏊", "Un baño en una piscina municipal", "A swim at a public pool", "Um dia na piscina municipal", "Une entrée à la piscine municipale", 5],
  ["💐", "Un ramo de 12 rosas", "A bouquet of 12 roses", "Um buquê de 12 rosas", "Un bouquet de 12 roses", 35],
  ["🎒", "Una mochila escolar", "A school backpack", "Uma mochila escolar", "Un cartable", 35],
  ["⚽", "La camiseta oficial de un gran equipo de fútbol", "A big football club's official shirt", "A camisa oficial de um grande time de futebol", "Le maillot officiel d'un grand club de foot", 100],
  ["🎧", "Unos auriculares inalámbricos de gama alta", "High-end wireless headphones", "Fones de ouvido sem fio top de linha", "Un casque sans fil haut de gamme", 300],
  ["🪑", "Una silla gamer", "A gaming chair", "Uma cadeira gamer", "Une chaise gamer", 170],
  ["🛴", "Un patinete eléctrico", "An electric scooter", "Um patinete elétrico", "Une trottinette électrique", 350],
  ["💻", "Un portátil normal", "An average laptop", "Um notebook comum", "Un ordinateur portable classique", 650],
  ["🛋️", "Un sofá de tres plazas", "A three-seater sofa", "Um sofá de três lugares", "Un canapé trois places", 700],
  ["🛏️", "Un colchón de matrimonio", "A double mattress", "Um colchão de casal", "Un matelas deux places", 450],
  ["🧊", "Un frigorífico combi", "A fridge-freezer", "Uma geladeira com freezer", "Un réfrigérateur-congélateur", 600],
  ["🧹", "Un robot aspirador", "A robot vacuum cleaner", "Um robô aspirador", "Un robot aspirateur", 250],
  ["🎸", "Una guitarra española para empezar", "A beginner's classical guitar", "Um violão para iniciantes", "Une guitare classique pour débuter", 120],
  ["👓", "Unas gafas graduadas", "Prescription glasses", "Óculos de grau", "Des lunettes de vue", 180],
  ["😁", "Un aparato dental completo", "A full set of braces", "Um aparelho dentário completo", "Un appareil dentaire complet", 3000],
  ["🏨", "Una noche en un hotel de 4 estrellas en Madrid", "A night at a 4-star hotel in Madrid", "Uma noite num hotel 4 estrelas em Madri", "Une nuit dans un hôtel 4 étoiles à Madrid", 150],
  ["🗽", "Un vuelo Madrid–Nueva York, ida y vuelta", "A Madrid–New York return flight", "Um voo Madri–Nova York, ida e volta", "Un vol Madrid–New York aller-retour", 500],
  ["🎤", "Una entrada para un concierto en un estadio", "A ticket to a stadium concert", "Um ingresso para um show num estádio", "Une place de concert dans un stade", 90],
  ["🧱", "Un juego de construcción de 1.000 piezas", "A 1,000-piece building set", "Um jogo de montar de 1.000 peças", "Un jeu de construction de 1 000 pièces", 90],
  ["👰", "Un vestido de novia", "A wedding dress", "Um vestido de noiva", "Une robe de mariée", 1500],
  ["🛞", "Cambiar las cuatro ruedas de un coche", "Replacing a car's four tyres", "Trocar os quatro pneus do carro", "Changer les quatre pneus d'une voiture", 320],
  ["📸", "Una cámara de fotos profesional sin objetivo", "A professional camera body", "Uma câmera fotográfica profissional sem lente", "Un appareil photo professionnel sans objectif", 2500],
  ["🔑", "El alquiler de un mes de un piso de 80 m² en Madrid", "One month's rent for an 80 m² flat in Madrid", "Um mês de aluguel de um apartamento de 80 m² em Madri", "Un mois de loyer pour 80 m² à Madrid", 1700],
  ["🏍️", "Una moto grande nueva", "A new big motorbike", "Uma moto grande nova", "Une grosse moto neuve", 12000],
  ["💍", "Una boda con 100 invitados", "A wedding with 100 guests", "Um casamento com 100 convidados", "Un mariage avec 100 invités", 22000],
  ["🔌", "Un coche eléctrico familiar", "An electric family car", "Um carro elétrico familiar", "Une voiture électrique familiale", 38000],
  ["🚐", "Una autocaravana nueva", "A new motorhome", "Um motorhome novo", "Un camping-car neuf", 70000],
  ["🌊", "Hacer una piscina en el jardín", "Building a garden pool", "Construir uma piscina no jardim", "Faire construire une piscine", 20000],
  ["🍳", "Reformar la cocina entera", "Renovating a whole kitchen", "Reformar a cozinha inteira", "Refaire toute la cuisine", 10000],
  ["🔨", "Reformar un piso entero de 80 m²", "Renovating a whole 80 m² flat", "Reformar um apartamento inteiro de 80 m²", "Rénover un appartement entier de 80 m²", 55000],
  ["🧗", "Subir al Everest con una expedición", "Climbing Everest with an expedition", "Escalar o Everest com uma expedição", "Gravir l'Everest avec une expédition", 45000],
  ["🛳️", "Una vuelta al mundo en crucero", "A round-the-world cruise", "Uma volta ao mundo em cruzeiro", "Un tour du monde en croisière", 20000],
  ["🎹", "Un piano de cola de concierto", "A concert grand piano", "Um piano de cauda de concerto", "Un piano à queue de concert", 180000],
  ["🚛", "Un camión tráiler nuevo (la cabeza)", "A new lorry (tractor unit)", "Um caminhão novo (o cavalo mecânico)", "Un tracteur routier neuf", 110000],
  ["🚍", "Un autobús urbano eléctrico", "An electric city bus", "Um ônibus urbano elétrico", "Un bus électrique", 550000],
  ["🚁", "Un helicóptero pequeño nuevo", "A small new helicopter", "Um helicóptero pequeno novo", "Un petit hélicoptère neuf", 500000],
  ["🎄", "El Gordo de Navidad por décimo (sin quitar impuestos)", "Spain's Christmas jackpot per ticket share (before tax)", "O prêmio máximo da Loteria de Natal espanhola por décimo (sem descontar impostos)", "Le gros lot de Noël espagnol par dixième (avant impôts)", 400000],
  ["🏈", "30 segundos de anuncio en la Super Bowl", "A 30-second Super Bowl ad", "30 segundos de anúncio no Super Bowl", "30 secondes de pub au Super Bowl", 7000000],
  ["🚄", "Un tren de alta velocidad", "A high-speed train", "Um trem de alta velocidade", "Un train à grande vitesse", 30000000],
  ["🖼️", "El cuadro más caro vendido en una subasta (2017)", "The most expensive painting ever auctioned (2017)", "O quadro mais caro vendido num leilão (2017)", "Le tableau le plus cher vendu aux enchères (2017)", 380000000],
  ["🏙️", "Construir el Burj Khalifa, el edificio más alto", "Building the Burj Khalifa, the tallest building", "Construir o Burj Khalifa, o prédio mais alto", "Construire la Burj Khalifa, la plus haute tour", 1300000000],
  ["🔭", "El telescopio espacial James Webb", "The James Webb Space Telescope", "O telescópio espacial James Webb", "Le télescope spatial James Webb", 9000000000]
];
const RONDAS = 10;
const CLAVE_RECORD = "cuanto-cuesta-record";
const T = {
  es: { ronda: "Ronda", de: "de", ok: "¡Comprobar!", sig: "Siguiente ▸", fin: "Ver resultado ▸", otra: "Jugar otra vez", clavado: "¡CLAVADO! 🎯", corto: "Te has quedado corto", pasado: "Te has pasado", cuesta: "Cuesta", tu: "Tú dijiste", escribe: "Escribe un precio", pts: "puntos", total: "Total", record: "¡Nuevo récord! 🏆", copiar: "Compartir resultado", copiado: "¡Copiado! Pégalo donde quieras", compartir: "He sacado $1/1000 en ¿Cuánto cuesta? 💸\n$2\n¿Me superas?" },
  en: { ronda: "Round", de: "of", ok: "Check!", sig: "Next ▸", fin: "See result ▸", otra: "Play again", clavado: "SPOT ON! 🎯", corto: "Too low", pasado: "Too high", cuesta: "It costs", tu: "You said", escribe: "Type a price", pts: "points", total: "Total", record: "New record! 🏆", copiar: "Share result", copiado: "Copied! Paste it anywhere", compartir: "I scored $1/1000 in How much does it cost? 💸\n$2\nCan you beat me?" },
  pt: { ronda: "Rodada", de: "de", ok: "Verificar!", sig: "Seguinte ▸", fin: "Ver resultado ▸", otra: "Jogar outra vez", clavado: "EM CHEIO! 🎯", corto: "Ficou abaixo", pasado: "Passou", cuesta: "Custa", tu: "Você disse", escribe: "Digite um preço", pts: "pontos", total: "Total", record: "Novo recorde! 🏆", copiar: "Compartilhar resultado", copiado: "Copiado! Cole onde quiser", compartir: "Fiz $1/1000 em Quanto custa? 💸\n$2\nVocê consegue me superar?" },
  fr: { ronda: "Manche", de: "sur", ok: "Vérifier !", sig: "Suivant ▸", fin: "Voir le résultat ▸", otra: "Rejouer", clavado: "PILE POIL ! 🎯", corto: "Trop bas", pasado: "Trop haut", cuesta: "Ça coûte", tu: "Tu as dit", escribe: "Écris un prix", pts: "points", total: "Total", record: "Nouveau record ! 🏆", copiar: "Partager le résultat", copiado: "Copié ! Colle-le où tu veux", compartir: "J'ai fait $1/1000 à Combien ça coûte ? 💸\n$2\nTu me bats ?" },
}[L] || null;
const tx = T || { };

const $ = (id) => document.getElementById(id);
const rondaEl = $("ronda"), puntosEl = $("puntos"), recordEl = $("record");
const emojiEl = $("emoji"), cosaEl = $("cosa"), entrada = $("precio"), vistaEl = $("vista");
const botonOk = $("comprobar"), resultadoEl = $("resultado"), finEl = $("fin"), juegoEl = $("tablero");
let partida, ronda, puntos, fase, notas, vistoDesde = 0;
let record = Number(localStorage.getItem(CLAVE_RECORD)) || 0;
recordEl.textContent = record;

function euros(n) {
  const d = n < 10 && n % 1 ? 2 : 0;
  return n.toLocaleString(L === "en" ? "en-GB" : L, { minimumFractionDigits: d, maximumFractionDigits: d }) + " €";
}
// «1,5» «1.500» «2 mil» «3k» «1,2 millones» → número
function leerPrecio(texto) {
  let s = texto.toLowerCase().replace(/€|eur|euros?|\s/g, "");
  let mult = 1;
  const milesDeMillones = s.match(/(mil?millones|milmillion|billion|billions|bilhões|bilhão|mil?milhões|milliards?|bn)$/);
  if (milesDeMillones) { mult = 1e9; s = s.slice(0, -milesDeMillones[1].length); }
  const suf = !milesDeMillones && s.match(/(millones|millón|millon|million|millions|milhões|milhão|mill|mil|m|k)$/);
  if (suf) { mult = /^(mil|k)$/.test(suf[1]) ? 1e3 : 1e6; s = s.slice(0, -suf[1].length); }
  if (!s) return null;
  if (s.indexOf(",") >= 0 && s.indexOf(".") >= 0) s = s.lastIndexOf(",") > s.lastIndexOf(".") ? s.replace(/\./g, "").replace(",", ".") : s.replace(/,/g, "");
  else if (s.indexOf(",") >= 0) s = /^\d{1,3}(,\d{3})+$/.test(s) && L === "en" ? s.replace(/,/g, "") : s.replace(",", ".");
  else if (/^\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, "");
  const n = Number(s) * mult;
  return isFinite(n) && n > 0 ? n : null;
}
function puntuar(dicho, real) {
  const error = Math.abs(Math.log(dicho / real));
  if (error < 0.02) return 100;
  return Math.max(0, Math.round(100 * (1 - error / Math.log(3))));
}
function mezclar(l) { l = l.slice(); for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; }
// Lo que ya ha salido no vuelve a salir hasta que se acaban las demás cosas de su grupo
const CLAVE_VISTAS = "cuanto-cuesta-vistas";
function elegir() {
  let vistas; try { vistas = new Set(JSON.parse(localStorage.getItem(CLAVE_VISTAS)) || []); } catch (e) { vistas = new Set(); }
  const saca = function (grupo, n) {
    let nuevas = mezclar(grupo.filter((c) => !vistas.has(c[1])));
    if (nuevas.length < n) { grupo.forEach((c) => vistas.delete(c[1])); nuevas = nuevas.concat(mezclar(grupo.filter((c) => !nuevas.includes(c)))); }
    nuevas = nuevas.slice(0, n); nuevas.forEach((c) => vistas.add(c[1])); return nuevas;
  };
  const sale = saca(COSAS.filter((c) => c[5] < 20), 4).concat(saca(COSAS.filter((c) => c[5] >= 20 && c[5] < 5000), 3), saca(COSAS.filter((c) => c[5] >= 5000), 3));
  localStorage.setItem(CLAVE_VISTAS, JSON.stringify([...vistas]));
  return mezclar(sale);
}

function empezar() {
  partida = elegir(); ronda = 0; puntos = 0; notas = [];
  finEl.hidden = true; juegoEl.hidden = false;
  mostrarRonda();
}
function mostrarRonda() {
  const c = partida[ronda];
  fase = "escribir";
  rondaEl.textContent = (ronda + 1) + "/" + RONDAS;
  puntosEl.textContent = puntos;
  emojiEl.textContent = c[0];
  cosaEl.textContent = c[IDX];
  juegoEl.classList.remove("revelado");
  juegoEl.classList.add("nueva"); void juegoEl.offsetWidth; juegoEl.classList.remove("nueva");
  entrada.value = ""; entrada.disabled = false; vistaEl.textContent = "";
  resultadoEl.innerHTML = "";
  botonOk.textContent = tx.ok || "¡Comprobar!";
  entrada.focus({ preventScroll: true });
}
entrada.addEventListener("input", function () {
  const n = leerPrecio(entrada.value);
  vistaEl.textContent = n ? "= " + euros(n) : "";
});

function comprobar() {
  if (fase === "ver" && performance.now() - vistoDesde < 700) return; // doble toque: que dé tiempo a ver el precio
  if (fase === "ver") { ronda++; return ronda < RONDAS ? mostrarRonda() : terminar(); }
  const dicho = leerPrecio(entrada.value);
  if (!dicho) { vistaEl.textContent = tx.escribe || "Escribe un precio"; entrada.focus(); Efectos.sonido("fallo"); return; }
  const c = partida[ronda], real = c[5], p = puntuar(dicho, real);
  fase = "ver"; vistoDesde = performance.now(); entrada.disabled = true;
  puntos += p; notas.push(p);
  juegoEl.classList.add("revelado");
  const lejos = p === 100 ? (tx.clavado || "¡CLAVADO! 🎯") : dicho < real ? (tx.corto || "Te has quedado corto") + " ⬆️" : (tx.pasado || "Te has pasado") + " ⬇️";
  resultadoEl.innerHTML = '<div class="real">' + (tx.cuesta || "Cuesta") + ' <b id="cifra">0 €</b></div>' +
    '<div class="dicho">' + (tx.tu || "Tú dijiste") + " " + euros(dicho) + " · " + lejos + "</div>" +
    '<div class="nota n' + (p >= 80 ? 3 : p >= 40 ? 2 : 1) + '">+' + p + " " + (tx.pts || "puntos") + "</div>";
  // La cifra sube rodando hasta el precio de verdad
  const cifra = $("cifra"), t0 = performance.now(), dura = 900;
  const reloj = setInterval(function () {
    const q = Math.min(1, (performance.now() - t0) / dura), e = 1 - Math.pow(1 - q, 3);
    cifra.textContent = euros(q < 1 ? Math.round(real * e * 100) / 100 : real);
    if (q < 1) return;
    clearInterval(reloj);
    Efectos.sonido(p >= 80 ? "ganar" : p >= 40 ? "tic" : "fallo");
  }, 30);
  if (p === 100) Efectos.confeti(80);
  puntosEl.textContent = puntos;
  botonOk.textContent = ronda + 1 < RONDAS ? (tx.sig || "Siguiente ▸") : (tx.fin || "Ver resultado ▸");
  botonOk.focus({ preventScroll: true });
}
botonOk.addEventListener("click", comprobar);
entrada.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); comprobar(); } });
document.addEventListener("keydown", function (e) { if (e.key === "Enter" && fase === "ver" && document.activeElement !== entrada && document.activeElement.tagName !== "INPUT") { e.preventDefault(); comprobar(); } });

function cuadros() { return notas.map((p) => (p >= 80 ? "🟩" : p >= 40 ? "🟨" : "🟥")).join(""); }
function terminar() {
  juegoEl.hidden = true; finEl.hidden = false; fase = "fin";
  const nuevo = puntos > record;
  if (nuevo) { record = puntos; localStorage.setItem(CLAVE_RECORD, record); recordEl.textContent = record; }
  $("total").textContent = puntos;
  $("cuadros").textContent = cuadros();
  $("aviso-record").textContent = nuevo ? (tx.record || "¡Nuevo récord! 🏆") : "";
  Efectos.sonido(nuevo ? "record" : "ganar");
  if (puntos >= 600) Efectos.confeti(nuevo ? 160 : 80);
  if (typeof Ranking !== "undefined") Ranking.mostrar("cuanto-cuesta", puntos);
}
$("otra").addEventListener("click", empezar);
$("compartir").addEventListener("click", function () {
  const texto = (tx.compartir || T.compartir).replace("$1", puntos).replace("$2", cuadros()) + "\n" + location.origin + location.pathname;
  if (navigator.share) navigator.share({ text: texto }).catch(function () {});
  else navigator.clipboard.writeText(texto).then(function () { $("compartir").textContent = tx.copiado; });
});
if (T) { $("otra").textContent = tx.otra; $("compartir").textContent = tx.copiar; }
empezar();
