Idioma.agregar({
 "Fichas": "Fichas",
 "Apuesta": "Aposta",
 "Récord": "Recorde",
 "Te has quedado sin fichas. ¡Te regalamos otras 1000! 🎁": "Você ficou sem fichas. Ganhe mais 1000! 🎁",
 "Más juegos de casino ▸": "Mais jogos de cassino ▸",
 "Gratis, sin anuncios ni registro. Funciona en el móvil y en el ordenador, y tu récord se guarda solo.": "Grátis, sem anúncios e sem cadastro. Funciona no celular e no computador, e seu recorde é salvo sozinho.",
 "Cómo se juega": "Como jogar",
 "Premios": "Prêmios",
 "Póker": "Pôquer",
 "Póker online gratis": "Pôquer online grátis",
 "Póker online gratis · Cero Aburrimiento": "Pôquer online grátis · Cero Aburrimiento",
 "Elige tu apuesta y reparte": "Escolha sua aposta e distribua",
 "Carta boca abajo": "Carta virada para baixo",
 "Mesa": "Mesa",
 "Repartir": "Distribuir",
 "Cambiar cartas": "Trocar cartas",
 "Guardada": "Guardada",
 "Repartiendo…": "Distribuindo…",
 "Toca las cartas que guardas y cambia el resto": "Toque nas cartas que vai guardar e troque o resto",
 "Sin jugada. ¿Otra mano?": "Sem jogada. Outra mão?",
 "Escalera real": "Royal flush",
 "Escalera de color": "Straight flush",
 "Full": "Full",
 "Color": "Flush",
 "Escalera": "Sequência",
 "Trío": "Trinca",
 "Doble pareja": "Dois pares",
 "Pareja de J o más": "Par de valetes ou mais",
 "Toca las cartas que quieres guardar y cambia las demás una vez.": "Toque nas cartas que quer guardar e troque as outras uma vez.",
 "Teclado: 1-5 guardar carta · Espacio o Enter repartir / cambiar": "Teclado: 1-5 guardar carta · Espaço ou Enter distribuir / trocar",
 "Apuestas y recibes cinco cartas. Toca las que quieres guardar y pulsa Cambiar cartas: las demás se cambian por otras nuevas. Cobras según la jugada que tengas al final, desde una pareja de J o más hasta la escalera real.": "Aposte e receba cinco cartas. Toque nas que quer guardar e aperte Trocar cartas: as outras são substituídas. Você ganha conforme a jogada final, de um par de valetes até o royal flush.",
 "Se juega con fichas de mentira: nunca hay dinero real. Las fichas son las mismas en Ruleta, Póker y Tragaperras.": "Joga-se com fichas de mentira: nunca há dinheiro real. As fichas são as mesmas na Roleta, Pôquer e Caça-níqueis."
}, [
[/^Llevas (.+?)\. Toca las cartas que guardas y cambia el resto$/, function (j) { return "Você tem " + Idioma.t(j) + ". Toque nas cartas que vai guardar e troque o resto"; }],
[/^(.+?)! (\+\d+|Recuperas tu apuesta)( · ¡Récord de fichas! 🏆)?$/, function (j, g, r) { return Idioma.t(j) + "! " + (g[0] === "+" ? g : "Você recupera a aposta") + (r ? " · Recorde de fichas! 🏆" : ""); }],
[/^(.+) de (corazones|diamantes|picas|treboles)( \(guardada\))?$/, function (c, p, g) { return c + " de " + { corazones: "copas", diamantes: "ouros", picas: "espadas", treboles: "paus" }[p] + (g ? " (guardada)" : ""); }]
]);

// Revivido (dic 2026)
Idioma.agregar({
  "Consejo": "Dica",
  "Lo mejor: guardar las marcadas": "O melhor: guardar as marcadas",
  "Lo mejor: cambiarlas todas": "O melhor: trocar todas",
  "¡Has conseguido las 9 jugadas! 🏆": "Você conseguiu as 9 jogadas! 🏆",
  "El botón 💡 te marca las mejores cartas para guardar.": "O botão 💡 marca as melhores cartas para guardar.",
  "Teclado: 1-5 guardar carta · C consejo · Espacio o Enter repartir / cambiar": "Teclado: 1-5 guardar carta · C dica · Espaço ou Enter distribuir / trocar",
  "Cada jugada que consigues queda marcada en la tabla: intenta completar las nueve.": "Cada jogada que você consegue fica marcada na tabela: tente completar as nove.",
}, [
  [/^Jugadas conseguidas: (\d+) de (\d+)$/, "Jogadas conseguidas: $1 de $2"],
  [/^⭐ Jugada nueva: (.+)$/, function (j) { return "⭐ Jogada nova: " + Idioma.t(j); }],
]);
