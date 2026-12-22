Idioma.agregar({
  "Palabra del día": "Mot du jour",
  "Acertadas": "Trouvés",
  "📅 Del día": "📅 Du jour",
  "♾️ Libre": "♾️ Libre",
  "Escribe una palabra de 5 letras": "Écris un mot de 5 lettres",
  "Tus intentos": "Tes essais",
  "Compartir resultado": "Partager le résultat",
  "Jugar otra (libre)": "Rejouer (libre)",
  "Teclado": "Clavier",
  "letra en su sitio ·": "lettre bien placée ·",
  "está, pero en otro sitio ·": "présente, mais ailleurs ·",
  "no está.": "absente.",
  "Hay una palabra nueva cada día, la misma para todos. En «Libre» puedes jugar todas las que quieras. Sin tildes.":
    "Il y a un nouveau mot chaque jour, le même pour tous. En mode « Libre », tu peux jouer autant que tu veux. Sans accents.",
  "¡Increíble! 🤯": "Incroyable ! 🤯", "¡Genial! 🔥": "Génial ! 🔥", "¡Muy bien! ⭐": "Très bien ! ⭐",
  "¡Bien hecho! 👏": "Bien joué ! 👏", "¡Bien! 😄": "Bien ! 😄", "¡Por los pelos! 😅": "De justesse ! 😅",
  "ENVIAR": "ENTRÉE", "Borrar": "Effacer",
  "Modo libre: palabra al azar": "Mode libre : mot au hasard",
  "No está en el diccionario": "Pas dans le dictionnaire",
  "Faltan letras": "Il manque des lettres",
  "¡Último intento! 😬": "Dernier essai ! 😬",
  "¡Ya la acertaste hoy! 🎉": "Tu as déjà trouvé celui d'aujourd'hui ! 🎉",
  "¡Casi! 😢": "Presque ! 😢",
  "Hoy no pudo ser": "Pas aujourd'hui",
  "¡Copiado! Pégalo donde quieras 📋": "Copié ! Colle-le où tu veux 📋",
  "No se pudo copiar": "Impossible de copier",
  "Palabra del día · adivina la palabra en español": "Mot du jour · devine le mot de 5 lettres",
  "Adivina la palabra de 5 letras en 6 intentos. Verde: la letra está bien colocada. Ámbar: está en la palabra, pero en otro sitio. Gris: no está.": "Devine le mot de 5 lettres en 6 essais. Vert : la lettre est bien placée. Ambre : elle est dans le mot, mais ailleurs. Gris : elle n'y est pas.",
  "Hay una palabra nueva cada día, la misma para todos. Cuando acabes, comparte tu resultado sin desvelar la palabra.": "Il y a un nouveau mot chaque jour, le même pour tous. Quand tu as fini, partage ton résultat sans dévoiler le mot.",
}, [
  [/^Sigue: te quedan (\d+) intentos$/, "Continue : il te reste $1 essais"],
  [/^Te quedan (\d+) intentos$/, "Il te reste $1 essais"],
  [/^Palabra del día nº (\d+): ¡a por ella!$/, "Mot du jour n° $1 : à toi de jouer !"],
  [/^Era «(.+)» · en (\d+) intentos?$/, function (p, n) { return "C'était «" + p + "» · en " + n + (n === "1" ? " essai" : " essais"); }],
  [/^Racha de (\d+) días 🔥$/, "Série de $1 jours 🔥"],
  [/^La palabra era «(.+)»$/, "Le mot était «$1»"],
  [/^Nueva palabra en (\d+) h (\d+) min$/, "Nouveau mot dans $1 h $2 min"],
  [/^nº (\d+)$/, "n° $1"],
]);

// Revivido (dic 2026)
Idioma.agregar({
  "Debajo del resultado verás en cuántos intentos sueles acertar. ¿Consigues que ganen los números bajos?": "Sous le résultat, tu verras en combien d'essais tu trouves d'habitude. Arriveras-tu à faire gagner les petits nombres ?",
  "Tus aciertos por número de intentos": "Tes réussites par nombre d'essais",
}, [
]);
