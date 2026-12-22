Idioma.agregar({
 "Fichas": "Chips",
 "Apuesta": "Bet",
 "Récord": "Record",
 "Te has quedado sin fichas. ¡Te regalamos otras 1000! 🎁": "You're out of chips. Here are another 1000! 🎁",
 "Más juegos de casino ▸": "More casino games ▸",
 "Gratis, sin anuncios ni registro. Funciona en el móvil y en el ordenador, y tu récord se guarda solo.": "Free, no ads, no sign-up. Works on phone and computer, and your record is saved automatically.",
 "Cómo se juega": "How to play",
 "Premios": "Prizes",
 "Póker": "Poker",
 "Póker online gratis": "Free online poker",
 "Póker online gratis · Cero Aburrimiento": "Free online poker · Cero Aburrimiento",
 "Elige tu apuesta y reparte": "Choose your bet and deal",
 "Carta boca abajo": "Face-down card",
 "Mesa": "Table",
 "Repartir": "Deal",
 "Cambiar cartas": "Draw",
 "Guardada": "Held",
 "Repartiendo…": "Dealing…",
 "Toca las cartas que guardas y cambia el resto": "Tap the cards to hold and draw the rest",
 "Sin jugada. ¿Otra mano?": "No hand. Another one?",
 "Escalera real": "Royal flush",
 "Escalera de color": "Straight flush",
 "Full": "Full",
 "Color": "Flush",
 "Escalera": "Straight",
 "Trío": "Three of a kind",
 "Doble pareja": "Two pair",
 "Pareja de J o más": "Jacks or better",
 "Toca las cartas que quieres guardar y cambia las demás una vez.": "Tap the cards you want to hold and draw the rest once.",
 "Teclado: 1-5 guardar carta · Espacio o Enter repartir / cambiar": "Keyboard: 1-5 hold card · Space or Enter deal / draw",
 "Apuestas y recibes cinco cartas. Toca las que quieres guardar y pulsa Cambiar cartas: las demás se cambian por otras nuevas. Cobras según la jugada que tengas al final, desde una pareja de J o más hasta la escalera real.": "Bet and get five cards. Tap the ones you want to hold and press Draw: the rest are replaced. You win according to your final hand, from jacks or better up to a royal flush.",
 "Se juega con fichas de mentira: nunca hay dinero real. Las fichas son las mismas en Ruleta, Póker y Tragaperras.": "You play with pretend chips: never real money. Chips are shared between Roulette, Poker and Slot Machine."
}, [
[/^Llevas (.+?)\. Toca las cartas que guardas y cambia el resto$/, function (j) { return "You have " + Idioma.t(j) + ". Tap the cards to hold and draw the rest"; }],
[/^(.+?)! (\+\d+|Recuperas tu apuesta)( · ¡Récord de fichas! 🏆)?$/, function (j, g, r) { return Idioma.t(j) + "! " + (g[0] === "+" ? g : "You get your bet back") + (r ? " · Chip record! 🏆" : ""); }],
[/^(.+) de (corazones|diamantes|picas|treboles)( \(guardada\))?$/, function (c, p, g) { return c + " of " + { corazones: "hearts", diamantes: "diamonds", picas: "spades", treboles: "clubs" }[p] + (g ? " (held)" : ""); }]
]);

// Revivido (dic 2026)
Idioma.agregar({
  "Consejo": "Hint",
  "Lo mejor: guardar las marcadas": "Best: hold the marked cards",
  "Lo mejor: cambiarlas todas": "Best: draw all five",
  "¡Has conseguido las 9 jugadas! 🏆": "You've made all 9 hands! 🏆",
  "El botón 💡 te marca las mejores cartas para guardar.": "The 💡 button marks the best cards to hold.",
  "Teclado: 1-5 guardar carta · C consejo · Espacio o Enter repartir / cambiar": "Keyboard: 1-5 hold card · C hint · Space or Enter deal / draw",
  "Cada jugada que consigues queda marcada en la tabla: intenta completar las nueve.": "Every hand you make stays marked in the table: try to complete all nine.",
}, [
  [/^Jugadas conseguidas: (\d+) de (\d+)$/, "Hands made: $1 of $2"],
  [/^⭐ Jugada nueva: (.+)$/, function (j) { return "⭐ New hand: " + Idioma.t(j); }],
]);
