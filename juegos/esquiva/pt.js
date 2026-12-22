Idioma.agregar({
  "Esquiva": "Desvie",
  "Zona de juego de Esquiva": "Área de jogo do Desvie",
  "¡Por los pelos!": "Por um triz!",
  "¡Boom!": "Bum!",
  "puntos": "pontos",
  "¡Nuevo récord!": "Novo recorde!",
  "Esquiva meteoros · juego de naves gratis": "Desvie dos meteoros · jogo de nave grátis",
  "Pilota una nave y esquiva la lluvia de meteoros. Ganas puntos por cada segundo que aguantas, por cada estrella que recoges y por pasar rozando un meteoro.": "Pilote uma nave e desvie da chuva de meteoros. Você ganha pontos por cada segundo que aguenta, por cada estrela que pega e por passar raspando num meteoro.",
});

// Esquiva revivido (dic 2026): ayudas, sectores y pantalla final
Idioma.agregar({
  "Arrastra el dedo por cualquier sitio y vuela · Ordenador: ratón o flechas": "Arraste o dedo em qualquer lugar para voar · Computador: mouse ou setas",
  "Coge ⭐ y ayudas. Pasa rozando los meteoros para encadenar puntos.": "Pegue ⭐ e ajudas. Passe raspando nos meteoros para encadear pontos.",
  "Solo tienes una vida, pero hay ayudas: escudo, imán y onda. Cada 30 segundos llegas a un sector nuevo, y los meteoros caen más rápido, en zigzag o más grandes. Se juega arrastrando el dedo, con el ratón o con las flechas.": "Você só tem uma vida, mas há ajudas: escudo, ímã e onda. A cada 30 segundos você chega a um novo setor, e os meteoros caem mais rápido, em zigue-zague ou maiores. Joga-se arrastando o dedo, com o mouse ou com as setas.",
  "¡Récord superado!": "Recorde batido!",
  "¡Escudo!": "Escudo!",
  "¡Imán!": "Ímã!",
  "¡Onda!": "Onda de choque!",
  "¡Uf! Sin escudo": "Ufa! Sem escudo",
  "Imán": "Ímã",
  "Estrellas": "Estrelas"
}, [
  [/^¡Por los pelos! \+(\d+)$/, "Por um triz! +$1"],
  [/^Racha x(\d)$/, "Sequência x$1"],
  [/^Sector (\d+)$/, "Setor $1"],
  [/^¡Casi! Te han faltado (\d+) puntos$/, "Quase! Faltaram $1 pontos"],
]);
