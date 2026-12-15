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
