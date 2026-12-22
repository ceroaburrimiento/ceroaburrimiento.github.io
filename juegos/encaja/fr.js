Idioma.agregar({
  "Líneas": "Lignes",
  "Zona de juego de Encaja": "Zone de jeu d'Encaja",
  "Móvil: desliza para mover, toca para girar, desliza abajo para soltar": "Mobile : glisse pour déplacer, touche pour tourner, glisse vers le bas pour lâcher",
  "Ordenador: flechas, ↑ gira, espacio suelta, C guarda": "Ordinateur : flèches, ↑ tourne, espace lâche, C garde",
  "Guardar pieza": "Garder la pièce", "Guardar": "Garder",
  "Mover a la izquierda": "Aller à gauche", "Girar": "Tourner", "Mover a la derecha": "Aller à droite", "Soltar pieza": "Lâcher la pièce",
  "Completa una fila entera para borrarla. Varias a la vez dan muchos más puntos.": "Complète une ligne entière pour l'effacer. Plusieurs à la fois rapportent beaucoup plus de points.",
  "Cada 10 líneas sube el nivel y las piezas caen más rápido. «Guardar» aparta una pieza para luego.": "Toutes les 10 lignes, le niveau monte et les pièces tombent plus vite. « Garder » met une pièce de côté pour plus tard.",
  "¡Se llenó!": "C'est plein !",
  "¡Doble!": "Double !", "¡Triple!": "Triple !",
  "SIGUEN": "SUIVANTES", "GUARDADA": "GARDÉE", "NIVEL": "NIVEAU", "PARA SUBIR": "POUR MONTER",
  "Encaja · juego de bloques que caen gratis": "Encaja · jeu de blocs qui tombent gratuit",
  "Gira y mueve las piezas que caen para completar filas. Cada fila completa desaparece y suma puntos; cuantas más a la vez, mejor.": "Tourne et déplace les pièces qui tombent pour compléter des lignes. Chaque ligne complète disparaît et rapporte des points ; plus il y en a d'un coup, mieux c'est.",
  "Puedes ver las siguientes piezas y guardar una para más tarde. Cada 10 filas, sube de nivel y cae más rápido.": "Tu vois les pièces suivantes et tu peux en garder une pour plus tard. Toutes les 10 lignes, le niveau monte et tout tombe plus vite.",
}, [
  [/^(\d+) líneas · nivel (\d+) · Toca para jugar otra vez$/, "$1 lignes · niveau $2 · Touche pour rejouer"],
  [/^¡Nivel (\d+)!$/, "Niveau $1 !"],
  [/^¡Doble! \+(\d+)$/, "Double ! +$1"],
  [/^¡Triple! \+(\d+)$/, "Triple ! +$1"],
]);

// Revivido (dic 2026): cristal, paisajes y rachas
Idioma.agregar({
  "Borra con varias piezas seguidas y ganas racha. «Guardar» aparta una pieza para luego.": "Efface des lignes avec plusieurs pièces d'affilée pour faire une série. «Garder» met une pièce de côté.",
  "¡Récord superado!": "Record battu !",
  "puntos": "points",
}, [
  [/^¡Casi! Te han faltado (\d+) puntos$/, "Presque ! Il t'a manqué $1 points"],
  [/^Te faltaba 1 línea para el nivel (\d+)$/, "Il te manquait 1 ligne pour le niveau $1"],
  [/^Te faltaban (\d+) líneas para el nivel (\d+)$/, "Il te manquait $1 lignes pour le niveau $2"],
  [/^Racha ×(\d+)$/, "Série ×$1"],
]);
