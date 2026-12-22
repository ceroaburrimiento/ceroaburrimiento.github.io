Idioma.agregar({
  "Piedra, papel o tijera": "Rock, Paper, Scissors",
  "Empates": "Draws",
  "Racha:": "Streak:",
  "Récord:": "Best:",
  "Te adivina:": "Guesses you:",
  "🔒 La máquina ya ha elegido": "🔒 The computer has already chosen",
  "Elige tu jugada. Te estoy observando… 🤖": "Pick your move. I'm watching you… 🤖",
  "Piedra": "Rock", "Papel": "Paper", "Tijera": "Scissors",
  "piedra": "rock", "papel": "paper", "tijera": "scissors",
  "La máquina elige ANTES que tú, pero recuerda lo que sueles jugar después de cada jugada.": "The computer picks BEFORE you, but it remembers what you usually play after each move.",
  "Te lo veía venir 😏": "Saw that coming 😏",
  "Eres un libro abierto 📖": "You're an open book 📖",
  "Me sé tus trucos 🤖": "I know your tricks 🤖",
  "Demasiado fácil…": "Too easy…",
  "Sabía que harías eso": "I knew you'd do that",
  "Suerte de principiante…": "Beginner's luck…",
  "Esa no la vi venir 😳": "Didn't see that one coming 😳",
  "Vale… esta vez sí": "OK… this time you got me",
  "Hmm, estás aprendiendo": "Hmm, you're learning",
  "¡Bah! Casualidad": "Bah! Pure luck",
  "¿Cómo lo haces? 😰": "How do you do it? 😰",
  "Me estás leyendo la mente…": "You're reading my mind…",
  "¡Esto no estaba en mis cálculos!": "This wasn't in my calculations!",
  "Pensamos igual 🤝": "Great minds think alike 🤝",
  "Empate… te sigo estudiando": "Draw… I'm still studying you",
  "Mentes gemelas": "Twin minds",
  "Piedra…": "Rock…", "Papel…": "Paper…", "¡Tijera!": "Scissors!",
  "¡Ganas!": "You win!",
  "¡Ganas! Récord:": "You win! Best:",
  "Pierdes": "You lose",
  "Pierdes (adiós racha de": "You lose (bye-bye streak of",
}, [
  [/^🤖 ¿Otra vez (\w+)\? Qué predecible…$/, "🤖 $1 again? So predictable…"],
  [/^🤖 (\w+), \w+, \w+… 🥱$/, "🤖 $1, $1, $1… 🥱"],
]);

// Texto para Google (título y «Cómo se juega»)
Idioma.agregar({
  "Piedra, papel o tijera online": "Rock, Paper, Scissors online",
  "Elige piedra, papel o tijera y mira qué saca la máquina. La piedra gana a la tijera, la tijera al papel y el papel a la piedra.": "Pick rock, paper or scissors and see what the computer plays. Rock beats scissors, scissors beat paper and paper beats rock.",
  "Encadena victorias para batir tu récord de racha.": "Chain wins together to beat your best streak."
});

// Revivido (dic 2026)
Idioma.agregar({
  "Bronce": "Bronze",
  "Plata": "Silver",
  "Oro": "Gold",
  "Diamante": "Diamond",
  "¡Todas las medallas! Ahora, a por el récord": "All the medals! Now go for the record",
  "Teclado: 1 piedra · 2 papel · 3 tijera": "Keyboard: 1 rock · 2 paper · 3 scissors",
  "Con 3 seguidas ganas la medalla de bronce; con 5, la de plata; con 8, la de oro, y con 12, la de diamante. El empate no rompe la racha.": "Win 3 in a row for the bronze medal, 5 for silver, 8 for gold and 12 for diamond. A draw doesn't break your streak.",
}, [
  [/^¿Otra vez (\S+)\? Qué predecible…$/, "$1 again? So predictable…"],
  [/^(\S+), \S+, \S+… 🥱$/, "$1, $1, $1… 🥱"],
  [/^(🥉|🥈|🥇|💎) ¡Medalla de (.+)!$/, "$1 $2 medal!"],
  [/^(?:(🥉|🥈|🥇) )?Gana (\d+) seguidas para (.+)$/, "$1 Win $2 in a row for $3"],
  [/^(?:(🥉|🥈|🥇) )?¡Una más y ganas la medalla de (.+)!$/, "$1 One more for the $2 medal!"],
]);
