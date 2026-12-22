Idioma.agregar({
  "Ahorcado": "Hangman",
  "Fallos": "Misses",
  "Categoría": "Category",
  "Categoría:": "Category:",
  "¡Adivina la palabra!": "Guess the word!",
  "Teclado": "Keyboard",
  "Todas": "All", "Animales": "Animals", "Comida": "Food", "Países": "Countries", "Deportes": "Sports", "Objetos": "Objects",
  "Otra palabra": "Another word",
  "Puedes usar el teclado del ordenador. Las tildes no importan: con la A vale la Á.": "You can use your keyboard. Accents don't matter: A also counts for Á.",
  "espacio": "space",
  "Palabra de": "Word with",
  "letras": "letters",
  "Uy…": "Oops…", "¡Esa no!": "Not that one!", "Frío, frío…": "Cold, cold…", "Cuidado…": "Careful…",
  "⚠️ ¡Último intento!": "⚠️ Last try!",
  "🏆 ¡Bien! Racha de": "🏆 Nice! Streak of",
  ": ¡nuevo récord!": ": new best!",
  "✨ ¡Perfecta, sin fallos!": "✨ Perfect, no misses!",
  "✨ ¡Acertaste!": "✨ You got it!",
  "💀 Era «": "💀 It was «",
  ". Adiós a tu racha de": ". Goodbye to your streak of",
});

// Texto para Google (título y «Cómo se juega»)
Idioma.agregar({
  "Ahorcado online gratis en español": "Free online Hangman",
  "Adivina la palabra pulsando letras. Cada letra que no está dibuja una parte del ahorcado: con 6 fallos, pierdes.": "Guess the word by choosing letters. Every wrong letter draws part of the hangman: 6 misses and you lose.",
  "Las tildes no cuentan, pero la Ñ sí es una letra distinta. Acierta palabras seguidas para hacer racha.": "Accents don't matter. Guess words in a row to build a streak."
});

// Revivido (dic 2026): escena, pistas y palabras descubiertas
Idioma.agregar({
  "💡 Pista": "💡 Hint",
  "La pista enseña una letra, pero te cuesta un fallo.": "The hint shows a letter, but it costs you a miss.",
  "💡 Ahí va una letra (te cuesta un fallo)": "💡 Here's a letter (costs a miss)",
  "Descubiertas": "Discovered",
  "Siguiente palabra": "Next word",
  "¡La próxima la salvas!": "You'll save it next time!",
}, [
  [/^¡Una más y llegas a una racha de (\d+)!$/, "One more for a streak of $1!"],
  [/^Te faltan (\d+) para una racha de (\d+)$/, "$1 more for a streak of $2"],
  [/^Tu récord es una racha de (\d+)\. ¿Lo intentas otra vez\?$/, "Your best streak is $1. Try again?"],
]);
