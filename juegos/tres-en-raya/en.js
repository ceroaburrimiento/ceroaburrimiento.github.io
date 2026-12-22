Idioma.agregar({
  "Tres en raya": "Tic-Tac-Toe",
  "Empates": "Draws",
  "Te toca: pon tu": "Your turn: place your",
  "Imposible 💀": "Impossible 💀",
  "🥉 Bronce": "🥉 Bronze", "🥈 Plata": "🥈 Silver", "🥇 Oro": "🥇 Gold", "💎 Leyenda": "💎 Legend",
  "Mmm… interesante. Error, pero interesante.": "Hmm… interesting. A mistake, but interesting.",
  "¿Seguro? Yo me lo pensaría.": "Are you sure? I'd think twice.",
  "Ya he visto cómo acaba esto.": "I've already seen how this ends.",
  "Calculando 255.168 partidas… sigues perdiendo.": "Calculating 255,168 games… you still lose.",
  "Bonita casilla. Lástima.": "Nice square. Shame.",
  "No está mal… para un humano.": "Not bad… for a human.",
  "Demasiado fácil. ¿Otra? 😏": "Too easy. Again? 😏",
  "Has caído en la trampa. Como todos.": "You fell into the trap. Like everyone.",
  "Ni lo he tenido que pensar.": "I didn't even have to think.",
  "¿Eso era todo? Vuelve a intentarlo.": "Was that it? Try again.",
  "Empate… has tenido suerte.": "Draw… you got lucky.",
  "Vale, esta vez aguantaste. No te acostumbres.": "OK, you held on this time. Don't get used to it.",
  "Hmpf. Empate. A la próxima no te libras.": "Hmph. Draw. You won't escape next time.",
  "¿Otra vez empate? Me estás empezando a caer mal.": "Another draw? I'm starting to dislike you.",
  "Casilla": "Square",
  "La máquina está pensando…": "The computer is thinking…",
  "¡Has ganado! 🎉": "You win! 🎉",
  "Gana la máquina 🤖": "The computer wins 🤖",
  "¡Empate! 🤝": "Draw! 🤝",
  "Adiós a tu racha de": "Goodbye to your streak of",
  "¡Medalla": "Medal:",
  "¡Nuevo récord! 🔥": "New best! 🔥",
  "Empates seguidos:": "Draws in a row:",
  "· Récord:": "· Best:",
  "Aguanta": "Hold on for",
  "más para": "more for",
  "Eres una leyenda. Nadie llega tan lejos.": "You're a legend. Nobody gets this far.",
  "La máquina empieza…": "The computer goes first…",
  "🤖 A ver cuánto aguantas.": "🤖 Let's see how long you last.",
});

// Texto para Google (título y «Cómo se juega»)
Idioma.agregar({
  "Tres en raya online gratis": "Free online Tic-Tac-Toe",
  "Pon tres fichas en línea (en fila, en columna o en diagonal) antes que la máquina. Si se llena el tablero sin tres en raya, es empate.": "Get three in a row (across, down or diagonally) before the computer does. If the board fills up with no line, it's a draw.",
  "Hay tres niveles. En Imposible la máquina no falla nunca: el reto es aguantar sin perder y encadenar empates.": "There are three levels. On Impossible the computer never makes a mistake: the challenge is to hold on and chain draws."
});

// Revivido (dic 2026): robot, estrellas y resultado
Idioma.agregar({
  "A ver cuánto aguantas.": "Let's see how long you last.",
  "Ganadas": "Wins",
  "Empates seguidos": "Draws in a row",
  "Gana 1, 3 y 5 seguidas": "Win 1, 3 and 5 in a row",
  "¡Has ganado una estrella! ⭐": "You won a star! ⭐",
  "¡Tres estrellas! Este nivel es tuyo ⭐⭐⭐": "Three stars! This level is yours ⭐⭐⭐",
  "Gana 1 más para otra estrella": "Win 1 more for another star",
  "Ahora prueba el Imposible": "Now try Impossible",
  "¿Te atreves con un nivel más?": "Dare to go up a level?",
  "En Fácil, Medio y Difícil, gana 1, 3 y 5 partidas seguidas para llevarte sus tres estrellas. En Imposible la máquina no falla nunca: el reto es aguantar sin perder y encadenar empates.": "On Easy, Medium and Hard, win 1, 3 and 5 games in a row to earn all three stars. On Impossible the computer never makes a mistake: the challenge is to hold on and chain draws.",
}, [
  [/^Gana (\d+) seguidas para otra estrella$/, "Win $1 in a row for another star"],
  [/^Adiós a tu racha de (\d+)$/, "Goodbye to your streak of $1"],
]);
