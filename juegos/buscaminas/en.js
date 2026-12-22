Idioma.agregar({
  "Buscaminas": "Minesweeper",
  "Minas": "Mines",
  "El primer toque siempre es seguro": "The first tap is always safe",
  "Campo de minas": "Minefield",
  "Bandera: no": "Flag: off",
  "Bandera: sí": "Flag: on",
  "Bandera:": "Flag:",
  "Fácil · 9×9": "Easy · 9×9", "Medio · 10×14": "Medium · 10×14", "Difícil · 12×18": "Hard · 12×18",
  "Ordenador: clic para destapar, clic derecho para poner bandera.": "Computer: click to reveal, right-click to place a flag.",
  "Móvil: toca para destapar, mantén pulsado (o usa el botón Bandera) para marcar.": "Phone: tap to reveal, long-press (or use the Flag button) to mark.",
  "Toca un número con todas sus banderas puestas para destapar lo de alrededor.": "Tap a number whose flags are all placed to reveal everything around it.",
  "Casilla tapada": "Hidden square",
  "¡Suerte!": "Good luck!",
  "minas alrededor": "mines around",
  "Vacía": "Empty",
  "Bandera": "Flag",
  "💥 ¡Boom! Pisaste una mina": "💥 Boom! You stepped on a mine",
  "🏆 ¡Campo limpio en": "🏆 Field cleared in",
  "s! Nuevo récord": "s! New best",
  "✨ ¡Campo limpio en": "✨ Field cleared in",
  "Ya casi… cuidado ahora 😬": "Almost there… careful now 😬",
});

// Texto para Google (título y «Cómo se juega»)
Idioma.agregar({
  "Buscaminas online gratis": "Free online Minesweeper",
  "Destapa todas las casillas que no tienen mina. Cada número te dice cuántas minas hay en las 8 casillas de alrededor.": "Uncover every square that doesn't hide a mine. Each number tells you how many mines are in the 8 surrounding squares.",
  "El primer toque siempre es seguro. Pon una bandera con clic derecho o manteniendo pulsado donde creas que hay una mina.": "Your first tap is always safe. Place a flag with right-click or a long press where you think there's a mine."
});

// Revivido (dic 2026)
Idioma.agregar({
  "Cavar": "Dig",
  "Limpia el campo para la primera estrella": "Clear the field for your first star",
  "¡Nivel dominado!": "Level mastered!",
  "💥 ¡Boom!": "💥 Boom!",
  "Limpiado": "Cleared",
  "Mejor tiempo": "Best time",
  "¡Qué rabia! Solo te quedaba 1 casilla": "So close! Only 1 square left",
  "Fíjate en los números: siempre dan la pista": "Watch the numbers: they always give the clue",
  "¡Campo limpio!": "Field cleared!",
  "¡Tres estrellas! Eres de los buenos": "Three stars! You're one of the best",
  "¡Tres estrellas! Prueba un campo más grande": "Three stars! Try a bigger field",
  "El primer toque siempre es seguro y todos los campos se pueden resolver pensando, sin adivinar. Pon una bandera con clic derecho o manteniendo pulsado donde creas que hay una mina.": "Your first tap is always safe, and every field can be solved by thinking, with no guessing. Place a flag with right-click or a long press where you think there's a mine.",
}, [
  [/^Bájalo a (\d+) s para otra estrella$/, "Get it down to $1 s for another star"],
  [/^¡Casi! Solo te quedaban (\d+) casillas$/, "So close! Only $1 squares left"],
  [/^Adiós a tu racha de (\d+)$/, "Goodbye to your streak of $1"],
  [/^Te han sobrado (\d+) s para otra estrella$/, "$1 s too slow for another star"],
]);
