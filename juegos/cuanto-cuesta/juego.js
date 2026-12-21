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
  const suf = s.match(/(millones|millón|millon|million|millions|milhões|milhão|mill|mil|m|k)$/);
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
function elegir() {
  const mezcla = COSAS.slice().sort(() => Math.random() - 0.5);
  const baratas = mezcla.filter((c) => c[5] < 20).slice(0, 4);
  const medias = mezcla.filter((c) => c[5] >= 20 && c[5] < 5000).slice(0, 3);
  const caras = mezcla.filter((c) => c[5] >= 5000).slice(0, 3);
  return baratas.concat(medias, caras).sort(() => Math.random() - 0.5);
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
