Idioma.agregar({
  "Esquiva": "Dodge",
  "Zona de juego de Esquiva": "Dodge play area",
  "¡Por los pelos!": "Close call!",
  "¡Boom!": "Boom!",
  "puntos": "points",
  "¡Nuevo récord!": "New best!",
});

// Texto para Google (título y «Cómo se juega»)
Idioma.agregar({
  "Esquiva meteoros · juego de naves gratis": "Dodge the meteors · free space game",
  "Pilota una nave y esquiva la lluvia de meteoros. Ganas puntos por cada segundo que aguantas, por cada estrella que recoges y por pasar rozando un meteoro.": "Fly a ship and dodge the meteor shower. You score points for every second you survive, every star you collect and every close call.",
});

// Esquiva revivido (dic 2026): ayudas, sectores y pantalla final
Idioma.agregar({
  "Arrastra el dedo por cualquier sitio y vuela · Ordenador: ratón o flechas": "Drag your finger anywhere to fly · Computer: mouse or arrows",
  "Coge ⭐ y ayudas. Pasa rozando los meteoros para encadenar puntos.": "Grab ⭐ and power-ups. Skim past meteors to chain points.",
  "Solo tienes una vida, pero hay ayudas: escudo, imán y onda. Cada 30 segundos llegas a un sector nuevo, y los meteoros caen más rápido, en zigzag o más grandes. Se juega arrastrando el dedo, con el ratón o con las flechas.": "You only have one life, but there are power-ups: shield, magnet and shockwave. Every 30 seconds you reach a new sector, and the meteors fall faster, in zigzags or bigger. Play by dragging your finger, with the mouse or with the arrow keys.",
  "¡Récord superado!": "Record beaten!",
  "¡Escudo!": "Shield!",
  "¡Imán!": "Magnet!",
  "¡Onda!": "Shockwave!",
  "¡Uf! Sin escudo": "Phew! Shield gone",
  "Imán": "Magnet",
  "Estrellas": "Stars"
}, [
  [/^¡Por los pelos! \+(\d+)$/, "Close call! +$1"],
  [/^Racha x(\d)$/, "Streak x$1"],
  [/^¡Casi! Te han faltado (\d+) puntos$/, "So close! Just $1 points short"],
]);
