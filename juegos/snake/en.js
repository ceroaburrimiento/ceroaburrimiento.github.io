Idioma.agregar({
  "Velocidad": "Speed",
  "Tablero de Snake": "Snake board",
  "Pulsa para empezar": "Tap to start",
  "Ordenador: flechas o WASD · Móvil: desliza el dedo": "Computer: arrows or WASD · Phone: swipe",
  "Controles": "Controls", "Arriba": "Up", "Izquierda": "Left", "Pausa": "Pause", "Derecha": "Right", "Abajo": "Down",
  "¡Has llenado el tablero! 🏆": "You filled the board! 🏆",
  "¡Fin!": "Game over!",
  "puntos": "points",
  "¡Nuevo récord!": "New best!",
});

// Texto para Google (título y «Cómo se juega»)
Idioma.agregar({
  "Snake online gratis": "Free online Snake game",
  "Se juega con las flechas o WASD, deslizando el dedo o con la cruceta de la pantalla. Si vas a chocar, la casilla brilla en rojo para avisarte.": "Play with the arrow keys or WASD, by swiping, or with the on-screen D-pad. If you're about to crash, the square glows red to warn you."
});

// Snake revivido (dic 2026): paisajes, frutas especiales y pantalla final
Idioma.agregar({
  "Guía a la serpiente para que coma manzanas. Cada manzana suma un punto, la hace más larga y un poco más rápida. La manzana de oro vale 3 y la mora te acorta la cola. Pierdes si chocas con la pared o con tu propia cola.": "Steer the snake to eat apples. Each apple scores a point and makes it longer and a little faster. The golden apple is worth 3 and the berry shortens your tail. You lose if you hit the wall or your own tail.",
  "Manzana de oro: +3 puntos · Mora: te acorta la cola": "Golden apple: +3 points · Berry: shortens your tail",
  "Jardín": "Garden",
  "Desierto": "Desert",
  "Nieve": "Snow",
  "Volcán": "Volcano",
  "Espacio": "Space",
  "¡Récord superado!": "Record beaten!",
  "¡Oro! +3": "Gold! +3",
  "¡Más corta!": "Shorter!",
  "Frutas": "Fruit",
  "Largo": "Length"
}, [
  [/^¡Casi! Te han faltado (\d+) puntos$/, "So close! Just $1 points short"],
  [/^Con (\d+) puntos llegas a: (.+)$/, "Next landscape at $1 points: $2"],
]);
