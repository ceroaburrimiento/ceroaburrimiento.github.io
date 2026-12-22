Idioma.agregar({
  "Reflejos": "Reflexes",
  "Intento": "Try",
  "Mejor media": "Best average",
  "Mejor toque": "Fastest tap",
  "Cuando la pantalla se ponga": "When the screen turns",
  "verde": "green",
  ", toca lo más rápido que puedas.": ", tap as fast as you can.",
  "Si tocas antes, no vale.": "Tapping too early doesn't count.",
  "Tiempos de esta ronda": "Times this round",
  "Difícil · con trampas": "Hard · with tricks",
  "Ordenador: también vale la barra espaciadora.": "Computer: the space bar works too.",
  "Rayo": "Lightning", "Guepardo": "Cheetah", "Zorro": "Fox", "Conejo": "Rabbit", "Tortuga": "Turtle", "Perezoso": "Sloth",
  "mejor": "best",
  "Espera…": "Wait…",
  "Toca cuando se ponga": "Tap when it turns",
  "¿YA?": "NOW?",
  "Solo vale el": "Only",
  "¡YA!": "NOW!",
  "¡Demasiado pronto!": "Too soon!",
  "Este intento no cuenta.": "This try doesn't count.",
  "Toca para repetirlo.": "Tap to retry.",
  "🔥 ¡Tu toque más rápido!": "🔥 Your fastest tap!",
  "Toca para el siguiente intento": "Tap for the next try",
  "🏆 ¡Nueva mejor media!": "🏆 New best average!",
  "Tu media:": "Your average:",
  "Toca para otra ronda": "Tap for another round",
  "Cuidado: habrá colores falsos.": "Careful: there will be fake colours.",
  "En pausa": "Paused",
  "Toca para repetir el intento": "Tap to retry",
}, [
  [/^Solo vale el$/, "Only"],
]);

// Texto para Google (título y «Cómo se juega»)
Idioma.agregar({
  "Test de reflejos y tiempo de reacción": "Reaction time test",
  "Espera a que la pantalla se ponga verde y toca lo más rápido que puedas. Si tocas antes, no vale. Tras cinco intentos verás tu media en milisegundos.": "Wait for the screen to turn green and tap as fast as you can. Tapping early doesn't count. After five tries you'll see your average in milliseconds.",
  "En Difícil aparecen colores falsos para engañarte: solo vale el verde. ¿Eres tortuga o rayo?": "On Hard, fake colours appear to trick you: only green counts. Are you a tortoise or lightning?"
});

// Revivido (dic 2026): carrera contra tu récord
Idioma.agregar({
  "El coche azul es tu mejor toque: ¡gánale!": "The blue car is your fastest tap: beat it!",
  "Tu récord": "Your best",
  "Rival": "Rival",
  "¡Eso ha sido adivinar!": "That was a guess!",
  "Más rápido": "Fastest",
  "Más lento": "Slowest",
  "¡No hay nadie más rápido que tú!": "Nobody is faster than you!",
}, [
  [/^Tu récord te gana por (\d+) ms$/, "Your best beats you by $1 ms"],
  [/^A (\d+) ms de: (.+) (\S+)$/, "$1 ms away from: $2 $3"],
]);
