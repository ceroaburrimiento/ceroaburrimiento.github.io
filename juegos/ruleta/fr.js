Idioma.agregar({
 "Fichas": "Jetons",
 "Apuesta": "Mise",
 "Récord": "Record",
 "Te has quedado sin fichas. ¡Te regalamos otras 1000! 🎁": "Tu n'as plus de jetons. En voici 1000 de plus ! 🎁",
 "Más juegos de casino ▸": "Plus de jeux de casino ▸",
 "Gratis, sin anuncios ni registro. Funciona en el móvil y en el ordenador, y tu récord se guarda solo.": "Gratuit, sans pub ni inscription. Fonctionne sur mobile et ordinateur, et ton record est enregistré tout seul.",
 "Cómo se juega": "Comment jouer",
 "Premios": "Gains",
 "Ruleta": "Roulette",
 "Ruleta online gratis": "Roulette en ligne gratuite",
 "Ruleta online gratis · Cero Aburrimiento": "Roulette en ligne gratuite · Cero Aburrimiento",
 "Elige ficha y toca el tapete": "Choisis un jeton et touche le tapis",
 "Rueda de la ruleta": "Roue de la roulette",
 "Últimos números": "Derniers numéros",
 "Tapete": "Tapis",
 "Quitar apuestas": "Retirer les mises",
 "Repetir": "Répéter",
 "Girar": "Lancer",
 "Rojo": "Rouge",
 "Negro": "Noir",
 "Par": "Pair",
 "Impar": "Impair",
 "1ª docena": "1re douzaine",
 "2ª docena": "2e douzaine",
 "3ª docena": "3e douzaine",
 "No va más… 🎡": "Rien ne va plus… 🎡",
 "No te quedan fichas para eso": "Tu n'as plus assez de jetons",
 "No te llega para repetir": "Pas assez pour répéter",
 "Un número paga 35 a 1. Docena, 2 a 1. Rojo/Negro, Par/Impar y 1-18/19-36, 1 a 1.": "Un numéro paie 35 contre 1. Douzaine, 2 contre 1. Rouge/Noir, Pair/Impair et 1-18/19-36, 1 contre 1.",
 "Teclado: Espacio o Enter para girar": "Clavier : Espace ou Entrée pour lancer",
 "Elige el valor de la ficha y toca en el tapete donde quieres apostar: un número, un color, par o impar, una mitad o una docena. Puedes poner varias apuestas a la vez. Después pulsa Girar y mira dónde cae la bola.": "Choisis la valeur du jeton et touche le tapis là où tu veux miser : un numéro, une couleur, pair ou impair, une moitié ou une douzaine. Tu peux placer plusieurs mises. Puis appuie sur Lancer et regarde où tombe la bille.",
 "Es una ruleta europea, con un solo 0. Se juega con fichas de mentira: nunca hay dinero real. Las fichas son las mismas en Ruleta, Póker y Tragaperras.": "C'est une roulette européenne, avec un seul 0. On joue avec des jetons pour de faux : jamais d'argent réel. Les jetons sont partagés entre Roulette, Poker et Machine à sous."
}, [
[/^Apostado: (\d+)\. Pon más o gira$/, "Misé : $1. Mise encore ou lance"],
[/^Apostado: (\d+)\. ¡A girar!$/, "Misé : $1. On lance !"],
[/^Sale el (\d+) (rojo|negro|verde)(.*)$/, function (n, c, r) { const col = { rojo: "rouge", negro: "noir", verde: "vert" }[c]; return n + " " + col + r.replace(" · ¡¡PLENO!! ", " · PLEIN !! ").replace(" · ¡Ganas! ", " · Gagné ! ").replace(" · ¡Récord! 🏆", " · Record ! 🏆").replace(". Esta vez no 😬", ". Pas cette fois 😬"); }]
]);

// Revivido (dic 2026)
Idioma.agregar({
  "⭐ Números acertados de pleno:": "⭐ Numéros trouvés en plein :",
  "Cada número que aciertes de pleno se queda con su estrella en el tapete. ¿Los conseguirás todos? Si tienes prisa, toca la rueda mientras gira y acaba al momento.": "Chaque numéro trouvé en plein garde son étoile sur le tapis. Les auras-tu tous ? Si tu es pressé, touche la roue pendant qu'elle tourne et elle s'arrête aussitôt.",
}, [
]);
