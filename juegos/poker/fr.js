Idioma.agregar({
 "Fichas": "Jetons",
 "Apuesta": "Mise",
 "Récord": "Record",
 "Te has quedado sin fichas. ¡Te regalamos otras 1000! 🎁": "Tu n'as plus de jetons. En voici 1000 de plus ! 🎁",
 "Más juegos de casino ▸": "Plus de jeux de casino ▸",
 "Gratis, sin anuncios ni registro. Funciona en el móvil y en el ordenador, y tu récord se guarda solo.": "Gratuit, sans pub ni inscription. Fonctionne sur mobile et ordinateur, et ton record est enregistré tout seul.",
 "Cómo se juega": "Comment jouer",
 "Premios": "Gains",
 "Póker": "Poker",
 "Póker online gratis": "Poker en ligne gratuit",
 "Póker online gratis · Cero Aburrimiento": "Poker en ligne gratuit · Cero Aburrimiento",
 "Elige tu apuesta y reparte": "Choisis ta mise et distribue",
 "Carta boca abajo": "Carte face cachée",
 "Mesa": "Table",
 "Repartir": "Distribuer",
 "Cambiar cartas": "Changer les cartes",
 "Guardada": "Gardée",
 "Repartiendo…": "Distribution…",
 "Toca las cartas que guardas y cambia el resto": "Touche les cartes à garder et change le reste",
 "Sin jugada. ¿Otra mano?": "Rien. Une autre main ?",
 "Escalera real": "Quinte flush royale",
 "Escalera de color": "Quinte flush",
 "Full": "Full",
 "Color": "Couleur",
 "Escalera": "Quinte",
 "Trío": "Brelan",
 "Doble pareja": "Double paire",
 "Pareja de J o más": "Paire de valets ou mieux",
 "Toca las cartas que quieres guardar y cambia las demás una vez.": "Touche les cartes à garder et change les autres une fois.",
 "Teclado: 1-5 guardar carta · Espacio o Enter repartir / cambiar": "Clavier : 1-5 garder une carte · Espace ou Entrée distribuer / changer",
 "Apuestas y recibes cinco cartas. Toca las que quieres guardar y pulsa Cambiar cartas: las demás se cambian por otras nuevas. Cobras según la jugada que tengas al final, desde una pareja de J o más hasta la escalera real.": "Mise et reçois cinq cartes. Touche celles à garder et appuie sur Changer les cartes : les autres sont remplacées. Tu gagnes selon ta main finale, de la paire de valets à la quinte flush royale.",
 "Se juega con fichas de mentira: nunca hay dinero real. Las fichas son las mismas en Ruleta, Póker y Tragaperras.": "On joue avec des jetons pour de faux : jamais d'argent réel. Les jetons sont partagés entre Roulette, Poker et Machine à sous."
}, [
[/^Llevas (.+?)\. Toca las cartas que guardas y cambia el resto$/, function (j) { return "Tu as " + Idioma.t(j) + ". Touche les cartes à garder et change le reste"; }],
[/^(.+?)! (\+\d+|Recuperas tu apuesta)( · ¡Récord de fichas! 🏆)?$/, function (j, g, r) { return Idioma.t(j) + " ! " + (g[0] === "+" ? g : "Tu récupères ta mise") + (r ? " · Record de jetons ! 🏆" : ""); }],
[/^(.+) de (corazones|diamantes|picas|treboles)( \(guardada\))?$/, function (c, p, g) { return c + " de " + { corazones: "cœur", diamantes: "carreau", picas: "pique", treboles: "trèfle" }[p] + (g ? " (gardée)" : ""); }]
]);

// Revivido (dic 2026)
Idioma.agregar({
  "Consejo": "Conseil",
  "Lo mejor: guardar las marcadas": "Le mieux : garder les cartes marquées",
  "Lo mejor: cambiarlas todas": "Le mieux : toutes les changer",
  "¡Has conseguido las 9 jugadas! 🏆": "Tu as réussi les 9 mains ! 🏆",
  "El botón 💡 te marca las mejores cartas para guardar.": "Le bouton 💡 marque les meilleures cartes à garder.",
  "Teclado: 1-5 guardar carta · C consejo · Espacio o Enter repartir / cambiar": "Clavier : 1-5 garder une carte · C conseil · Espace ou Entrée distribuer / changer",
  "Cada jugada que consigues queda marcada en la tabla: intenta completar las nueve.": "Chaque main réussie reste marquée dans le tableau : essaie de compléter les neuf.",
}, [
  [/^Jugadas conseguidas: (\d+) de (\d+)$/, "Mains réussies : $1 sur $2"],
  [/^⭐ Jugada nueva: (.+)$/, function (j) { return "⭐ Nouvelle main : " + Idioma.t(j); }],
]);
