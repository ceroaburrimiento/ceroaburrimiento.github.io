Idioma.agregar({
  "Palabra del día": "Word of the Day",
  "Acertadas": "Solved",
  "📅 Del día": "📅 Daily",
  "♾️ Libre": "♾️ Free play",
  "Escribe una palabra de 5 letras": "Type a 5-letter word",
  "Tus intentos": "Your guesses",
  "Compartir resultado": "Share result",
  "Jugar otra (libre)": "Play another (free play)",
  "Teclado": "Keyboard",
  "letra en su sitio ·": "right letter, right spot ·",
  "está, pero en otro sitio ·": "in the word, wrong spot ·",
  "no está.": "not in the word.",
  "Hay una palabra nueva cada día, la misma para todos. En «Libre» puedes jugar todas las que quieras. Sin tildes.":
    "There's a new word every day, the same for everyone. In «Free play» you can play as many as you like. No accents needed.",
  "¡Increíble! 🤯": "Incredible! 🤯", "¡Genial! 🔥": "Brilliant! 🔥", "¡Muy bien! ⭐": "Great! ⭐",
  "¡Bien hecho! 👏": "Well done! 👏", "¡Bien! 😄": "Nice! 😄", "¡Por los pelos! 😅": "Phew, just in time! 😅",
  "ENVIAR": "ENTER", "Borrar": "Delete",
  "Modo libre: palabra al azar": "Free play: random word",
  "No está en el diccionario": "Not in the dictionary",
  "Faltan letras": "Not enough letters",
  "¡Último intento! 😬": "Last try! 😬",
  "¡Ya la acertaste hoy! 🎉": "You already solved today's! 🎉",
  "¡Casi! 😢": "So close! 😢",
  "Hoy no pudo ser": "Not today",
  "¡Copiado! Pégalo donde quieras 📋": "Copied! Paste it anywhere 📋",
  "No se pudo copiar": "Couldn't copy",
}, [
  [/^Sigue: te quedan (\d+) intentos$/, "Keep going: $1 tries left"],
  [/^Te quedan (\d+) intentos$/, "$1 tries left"],
  [/^Palabra del día nº (\d+): ¡a por ella!$/, "Word of the day #$1: go for it!"],
  [/^Era «(.+)» · en (\d+) intentos?$/, function (p, n) { return "It was «" + p + "» · in " + n + (n === "1" ? " try" : " tries"); }],
  [/^Racha de (\d+) días 🔥$/, "Streak of $1 days 🔥"],
  [/^La palabra era «(.+)»$/, "The word was «$1»"],
  [/^Nueva palabra en (\d+) h (\d+) min$/, "New word in $1 h $2 min"],
  [/^nº (\d+)$/, "#$1"],
]);

// Texto para Google (título y «Cómo se juega»)
Idioma.agregar({
  "Palabra del día · adivina la palabra en español": "Word of the day · guess the 5-letter word",
  "Adivina la palabra de 5 letras en 6 intentos. Verde: la letra está bien colocada. Ámbar: está en la palabra, pero en otro sitio. Gris: no está.": "Guess the 5-letter word in 6 tries. Green: the letter is in the right place. Amber: it's in the word but somewhere else. Grey: it's not in the word.",
  "Hay una palabra nueva cada día, la misma para todos. Cuando acabes, comparte tu resultado sin desvelar la palabra.": "There's a new word every day, the same for everyone. When you finish, share your result without giving the word away."
});

// Revivido (dic 2026)
Idioma.agregar({
  "Debajo del resultado verás en cuántos intentos sueles acertar. ¿Consigues que ganen los números bajos?": "Below your result you'll see how many tries you usually need. Can you make the low numbers win?",
  "Tus aciertos por número de intentos": "Your wins by number of tries",
}, [
]);
