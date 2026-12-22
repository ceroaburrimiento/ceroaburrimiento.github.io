Idioma.agregar({
  "Solitario": "Solitaire",
  "↶ Deshacer": "↶ Undo", "⚡ Autocompletar": "⚡ Auto-finish",
  "Robar:": "Draw:",
  "1 carta · Fácil": "1 card · Easy", "3 cartas · Difícil": "3 cards · Hard",
  "Lleva todas las cartas arriba a la derecha, de As a Rey": "Move every card to the top right, from Ace to King",
  "Mesa del solitario": "Solitaire table",
  "Toca una carta y se va sola al mejor sitio, o arrástrala. En las columnas: alterna rojo y negro, de mayor a menor.": "Tap a card and it moves to the best spot by itself, or drag it. In the columns: alternate red and black, high to low.",
  "Solo un Rey puede ir a una columna vacía.": "Only a King can go to an empty column.",
  "carta": "card",
  "Mejor tiempo": "Best time",
  "· menos movimientos": "· fewest moves",
  "¡Ya lo tienes! Pulsa «Autocompletar»": "You've got it! Press «Auto-finish»",
  "movimientos": "moves",
  "🏆 ¡Ganaste en": "🏆 You won in",
  "! Nuevo récord": "! New best",
  "✨ ¡Ganaste en": "✨ You won in",
});

// Texto para Google (título y «Cómo se juega»)
Idioma.agregar({
  "Solitario clásico online gratis": "Free classic Solitaire (Klondike)",
  "Lleva todas las cartas a las cuatro pilas de arriba, de As a Rey y del mismo palo. En las columnas, las cartas van de mayor a menor alternando rojo y negro.": "Move every card to the four piles at the top, from Ace to King in the same suit. In the columns, cards go from high to low, alternating red and black.",
  "Toca una carta para que vaya sola al mejor sitio o arrástrala. Puedes robar de 1 en 1 o de 3 en 3 y deshacer sin límite.": "Tap a card to send it to the best spot, or drag it. Draw 1 or 3 cards at a time and undo as much as you like."
});

// Revivido (dic 2026)
Idioma.agregar({
  "Te ha sobrado 1 movimiento para otra estrella": "1 move too many for another star",
  "Te ha sobrado 1 s para otra estrella": "1 s too slow for another star",
  "💡 Pista": "💡 Hint",
  "Teclado: Espacio robar · H pista · P pausa · Ctrl+Z deshacer": "Keyboard: Space draw · H hint · P pause · Ctrl+Z undo",
  "Todas las partidas que se reparten se pueden ganar. Si te atascas, pulsa «Pista» o deshaz unos pasos.": "Every deal can be won. If you get stuck, press «Hint» or undo a few moves.",
  "Desde aquí no veo salida: deshaz unos pasos": "I see no way out from here: undo a few moves",
  "Pista: roba del mazo": "Hint: draw from the deck",
  "Pista: junta las dos que brillan": "Hint: join the two that glow",
  "Gana una partida para la primera estrella": "Win a game for your first star",
  "¡Nivel dominado!": "Level mastered!",
  "¡Solitario resuelto!": "Solitaire solved!",
  "Victorias": "Wins",
  "¡Tres estrellas! Prueba a robar de 3 en 3": "Three stars! Now try drawing 3 at a time",
  "¡Tres estrellas! Eres de los buenos": "Three stars! You're one of the best",
}, [
  [/^Tres estrellas: (\d+) movimientos o menos y ([\d:]+) o menos$/, "Three stars: $1 moves or fewer and $2 or less"],
  [/^Te han sobrado (\d+) movimientos para otra estrella$/, "$1 moves too many for another star"],
  [/^Te han sobrado (\d+) s para otra estrella$/, "$1 s too slow for another star"],
]);
