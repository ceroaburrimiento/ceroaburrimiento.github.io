Idioma.agregar({
  "Esquiva": "Esquive",
  "Zona de juego de Esquiva": "Zone de jeu d'Esquive",
  "¡Por los pelos!": "De justesse !",
  "¡Boom!": "Boum !",
  "puntos": "points",
  "¡Nuevo récord!": "Nouveau record !",
  "Esquiva meteoros · juego de naves gratis": "Esquive les météores · jeu de vaisseau gratuit",
  "Pilota una nave y esquiva la lluvia de meteoros. Ganas puntos por cada segundo que aguantas, por cada estrella que recoges y por pasar rozando un meteoro.": "Pilote un vaisseau et esquive la pluie de météores. Tu gagnes des points pour chaque seconde tenue, chaque étoile ramassée et chaque météore frôlé.",
});

// Esquiva revivido (dic 2026): ayudas, sectores y pantalla final
Idioma.agregar({
  "Arrastra el dedo por cualquier sitio y vuela · Ordenador: ratón o flechas": "Glisse le doigt n'importe où pour voler · Ordinateur : souris ou flèches",
  "Coge ⭐ y ayudas. Pasa rozando los meteoros para encadenar puntos.": "Attrape les ⭐ et les bonus. Frôle les météores pour enchaîner les points.",
  "Solo tienes una vida, pero hay ayudas: escudo, imán y onda. Cada 30 segundos llegas a un sector nuevo, y los meteoros caen más rápido, en zigzag o más grandes. Se juega arrastrando el dedo, con el ratón o con las flechas.": "Tu n'as qu'une vie, mais il y a des bonus : bouclier, aimant et onde. Toutes les 30 secondes tu atteins un nouveau secteur, et les météores tombent plus vite, en zigzag ou plus gros. On joue en glissant le doigt, à la souris ou avec les flèches.",
  "¡Récord superado!": "Record battu !",
  "¡Escudo!": "Bouclier !",
  "¡Imán!": "Aimant !",
  "¡Onda!": "Onde de choc !",
  "¡Uf! Sin escudo": "Ouf ! Plus de bouclier",
  "Imán": "Aimant",
  "Estrellas": "Étoiles"
}, [
  [/^¡Por los pelos! \+(\d+)$/, "De justesse ! +$1"],
  [/^Racha x(\d)$/, "Série x$1"],
  [/^Sector (\d+)$/, "Secteur $1"],
  [/^¡Casi! Te han faltado (\d+) puntos$/, "Presque ! Il te manquait $1 points"],
]);
