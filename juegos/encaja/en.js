Idioma.agregar({
  "Líneas": "Lines",
  "Zona de juego de Encaja": "Encaja play area",
  "Móvil: desliza para mover, toca para girar, desliza abajo para soltar": "Phone: swipe to move, tap to rotate, swipe down to drop",
  "Ordenador: flechas, ↑ gira, espacio suelta, C guarda": "Computer: arrows, ↑ rotates, space drops, C holds",
  "Guardar pieza": "Hold piece", "Guardar": "Hold",
  "Mover a la izquierda": "Move left", "Girar": "Rotate", "Mover a la derecha": "Move right", "Soltar pieza": "Drop piece",
  "Completa una fila entera para borrarla. Varias a la vez dan muchos más puntos.": "Fill a whole row to clear it. Several at once give way more points.",
  "Cada 10 líneas sube el nivel y las piezas caen más rápido. «Guardar» aparta una pieza para luego.": "Every 10 lines the level goes up and pieces fall faster. «Hold» saves a piece for later.",
  "¡Se llenó!": "It's full!",
  "¡Doble!": "Double!", "¡Triple!": "Triple!",
  "SIGUEN": "NEXT", "GUARDADA": "HOLD", "NIVEL": "LEVEL", "PARA SUBIR": "TO LEVEL UP",
}, [
  [/^(\d+) líneas · nivel (\d+) · Toca para jugar otra vez$/, "$1 lines · level $2 · Tap to play again"],
  [/^¡Nivel (\d+)!$/, "Level $1!"],
  [/^¡Doble! \+(\d+)$/, "Double! +$1"],
  [/^¡Triple! \+(\d+)$/, "Triple! +$1"],
]);

// Texto para Google (título y «Cómo se juega»)
Idioma.agregar({
  "Encaja · juego de bloques que caen gratis": "Encaja · free falling blocks game",
  "Gira y mueve las piezas que caen para completar filas. Cada fila completa desaparece y suma puntos; cuantas más a la vez, mejor.": "Rotate and move the falling pieces to complete rows. Each full row disappears and scores points; the more at once, the better.",
  "Puedes ver las siguientes piezas y guardar una para más tarde. Cada 10 filas, sube de nivel y cae más rápido.": "You can see the next pieces and hold one for later. Every 10 rows the level goes up and pieces fall faster."
});

// Revivido (dic 2026): cristal, paisajes y rachas
Idioma.agregar({
  "Borra con varias piezas seguidas y ganas racha. «Guardar» aparta una pieza para luego.": "Clear lines with several pieces in a row to build a streak. «Hold» saves a piece for later.",
  "¡Récord superado!": "Record beaten!",
  "puntos": "points",
}, [
  [/^¡Casi! Te han faltado (\d+) puntos$/, "So close! Just $1 points short"],
  [/^Te faltaba 1 línea para el nivel (\d+)$/, "1 line short of level $1"],
  [/^Te faltaban (\d+) líneas para el nivel (\d+)$/, "$1 lines short of level $2"],
  [/^Racha ×(\d+)$/, "Streak ×$1"],
]);
