Idioma.agregar({
  "Mayor o menor": "Higher or Lower",
  "Mazo": "Deck",
  "¿La siguiente será mayor o menor?": "Will the next one be higher or lower?",
  "Mayor": "Higher", "Menor": "Lower",
  "Últimas cartas": "Last cards",
  "El As es la carta más alta. Si sale igual, te salvas pero no sumas.": "The Ace is the highest card. If it's the same, you're safe but don't score.",
  "Teclado: ↑ mayor · ↓ menor": "Keyboard: ↑ higher · ↓ lower",
  "🔀 Baraja nueva": "🔀 New deck",
  "¡Igual! Te salvas 😅": "Same! You're safe 😅",
  "¡Bien!": "Nice!", "¡Acertaste!": "Correct!", "¡Sigue así!": "Keep going!", "¡Eso es!": "That's it!",
  "… no la pierdas": "… don't lose it",
  "¡A la próxima!": "Better luck next time!",
  "corazones": "hearts", "diamantes": "diamonds", "picas": "spades", "treboles": "clubs",
}, [
  [/^🔥 ¡Racha de (\d+)!$/, "🔥 Streak of $1!"],
  [/^Racha de (\d+)(.*)$/, "Streak of $1$2"],
  [/^Era un As\. (.*)$/, function (resto) { return "It was an Ace. " + Idioma.t(resto); }],
  [/^Era un (\S+)\. (.*)$/, function (c, resto) { return "It was a " + c + ". " + Idioma.t(resto); }],
  [/^¡Pero has hecho récord: (\d+)! 🏆$/, "But it's a new best: $1! 🏆"],
  [/^(\S+) de (\w+)$/, "$1 of $2"],
]);

// Texto para Google (título y «Cómo se juega»)
Idioma.agregar({
  "Mayor o menor · juego de cartas gratis": "Higher or Lower · free card game",
  "Mira la carta y adivina si la siguiente será mayor o menor. Cada acierto suma uno a tu racha; un fallo y vuelves a empezar.": "Look at the card and guess whether the next one will be higher or lower. Every right guess adds to your streak; one miss and you start over.",
  "El As es la carta más alta. Si sale una carta igual, te salvas pero no sumas.": "The Ace is the highest card. If the same value comes up, you're safe but don't score."
});
