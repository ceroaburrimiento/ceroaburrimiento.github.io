Idioma.agregar({
  "Ahorcado": "Pendu",
  "Fallos": "Erreurs",
  "Categoría": "Catégorie",
  "Categoría:": "Catégorie :",
  "¡Adivina la palabra!": "Devine le mot !",
  "Teclado": "Clavier",
  "Todas": "Toutes", "Animales": "Animaux", "Comida": "Nourriture", "Países": "Pays", "Deportes": "Sports", "Objetos": "Objets",
  "Otra palabra": "Autre mot",
  "Puedes usar el teclado del ordenador. Las tildes no importan: con la A vale la Á.": "Tu peux utiliser le clavier de l'ordinateur. Les accents ne comptent pas : le E vaut aussi pour É, È et Ê, et le C pour Ç.",
  "espacio": "espace",
  "Palabra de": "Mot de",
  "letras": "lettres",
  "Uy…": "Oups…", "¡Esa no!": "Pas celle-là !", "Frío, frío…": "Froid, froid…", "Cuidado…": "Attention…",
  "⚠️ ¡Último intento!": "⚠️ Dernier essai !",
  "🏆 ¡Bien! Racha de": "🏆 Bravo ! Série de",
  ": ¡nuevo récord!": " : nouveau record !",
  "✨ ¡Perfecta, sin fallos!": "✨ Parfait, sans erreur !",
  "✨ ¡Acertaste!": "✨ Trouvé !",
  "💀 Era «": "💀 C'était «",
  ". Adiós a tu racha de": ". Adieu ta série de",
  "Ahorcado online gratis en español": "Jeu du pendu en ligne gratuit",
  "Adivina la palabra pulsando letras. Cada letra que no está dibuja una parte del ahorcado: con 6 fallos, pierdes.": "Devine le mot en choisissant des lettres. Chaque lettre absente dessine une partie du pendu : après 6 erreurs, tu perds.",
  "Las tildes no cuentan, pero la Ñ sí es una letra distinta. Acierta palabras seguidas para hacer racha.": "Les accents et le Ç ne comptent pas. Trouve des mots d'affilée pour faire une série.",
});

// Revivido (dic 2026): escena, pistas y palabras descubiertas
Idioma.agregar({
  "💡 Pista": "💡 Indice",
  "La pista enseña una letra, pero te cuesta un fallo.": "L'indice montre une lettre, mais te coûte une erreur.",
  "💡 Ahí va una letra (te cuesta un fallo)": "💡 Voici une lettre (coûte une erreur)",
  "Descubiertas": "Découverts",
  "Siguiente palabra": "Mot suivant",
  "¡La próxima la salvas!": "Tu le sauveras la prochaine fois !",
}, [
  [/^¡Una más y llegas a una racha de (\d+)!$/, "Encore un et tu fais une série de $1 !"],
  [/^Te faltan (\d+) para una racha de (\d+)$/, "Encore $1 pour une série de $2"],
  [/^Tu récord es una racha de (\d+)\. ¿Lo intentas otra vez\?$/, "Ton record est une série de $1. On réessaie ?"],
]);
