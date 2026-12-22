Idioma.agregar({
  "Memoria": "Memory",
  "Da la vuelta a dos cartas": "Flip two cards",
  "Fácil · sin reloj": "Easy · no timer",
  "Normal · contrarreloj": "Normal · against the clock",
  "Difícil · contrarreloj": "Hard · against the clock",
  "estrella": "star", "corazón": "heart", "rayo": "lightning", "diamante": "diamond", "luna": "moon",
  "corona": "crown", "planeta": "planet", "nota": "note", "fuego": "fire", "trébol": "clover",
  "Quedan": "Left",
  "El reloj empieza con la primera carta": "The clock starts with the first card",
  "Carta boca abajo": "Face-down card",
  "¡Encuentra las parejas!": "Find the pairs!",
  "Carta": "Card",
  "¡Combo x": "Combo x",
  "¡Date prisa! ⏱️": "Hurry up! ⏱️",
  "¡Nuevo récord!": "New best!",
  "movimientos 🏆": "moves 🏆",
  "¡Lo lograste en": "You did it in",
  "movimientos! 🎉": "moves! 🎉",
  "¡Se acabó el tiempo! ⏱️": "Time's up! ⏱️",
});

// Texto para Google (título y «Cómo se juega»)
Idioma.agregar({
  "Juego de memoria de parejas gratis": "Free memory matching game",
  "Da la vuelta a dos cartas. Si son iguales, se quedan boca arriba; si no, se vuelven a girar. Encuentra todas las parejas con los menos movimientos posibles.": "Flip two cards. If they match, they stay face up; if not, they turn back over. Find all the pairs in as few moves as possible.",
  "En Fácil juegas sin reloj. En Normal y Difícil juegas contrarreloj: cada pareja te da un segundo más y los combos, todavía más.": "Easy has no timer. Normal and Hard are against the clock: every pair gives you an extra second, and combos give even more."
});

// Revivido (dic 2026)
Idioma.agregar({
  "Toca una carta para empezar": "Tap a card to start",
  "Experto · contrarreloj": "Expert · against the clock",
  "ancla": "anchor",
  "seta": "mushroom",
  "Encuentra todas para la primera estrella": "Find them all for your first star",
  "¡Nivel dominado!": "Level mastered!",
  "¡Todas las parejas!": "All the pairs!",
  "Mejor combo": "Best combo",
  "Parejas": "Pairs",
  "Te ha sobrado 1 movimiento para otra estrella": "1 move too many for another star",
  "¡Tres estrellas! Memoria de elefante 🐘": "Three stars! Memory like an elephant 🐘",
  "¡Tres estrellas! Prueba un nivel más": "Three stars! Try the next level",
  "¡Qué rabia! Solo te faltaba 1 pareja": "So close! Only 1 pair left",
  "Truco: los combos te dan más segundos": "Tip: combos give you more seconds",
  "En Fácil juegas sin reloj. En los demás niveles juegas contrarreloj: cada pareja te da un segundo más y los combos, todavía más. Cuantos menos movimientos, más estrellas.": "Easy has no timer. The other levels are against the clock: every pair gives you an extra second, and combos give even more. The fewer moves, the more stars.",
}, [
  [/^Hazlo en (\d+) movimientos para otra estrella$/, "Do it in $1 moves for another star"],
  [/^Te han sobrado (\d+) movimientos para otra estrella$/, "$1 moves too many for another star"],
  [/^¡Casi! Solo te faltaban (\d+) parejas$/, "So close! Only $1 pairs left"],
]);
