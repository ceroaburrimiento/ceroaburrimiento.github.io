Idioma.agregar({
 "Fichas": "Chips",
 "Apuesta": "Bet",
 "Récord": "Record",
 "Te has quedado sin fichas. ¡Te regalamos otras 1000! 🎁": "You're out of chips. Here are another 1000! 🎁",
 "Más juegos de casino ▸": "More casino games ▸",
 "Gratis, sin anuncios ni registro. Funciona en el móvil y en el ordenador, y tu récord se guarda solo.": "Free, no ads, no sign-up. Works on phone and computer, and your record is saved automatically.",
 "Cómo se juega": "How to play",
 "Premios": "Prizes",
 "Ruleta": "Roulette",
 "Ruleta online gratis": "Free online roulette",
 "Ruleta online gratis · Cero Aburrimiento": "Free online roulette · Cero Aburrimiento",
 "Elige ficha y toca el tapete": "Pick a chip and tap the table",
 "Rueda de la ruleta": "Roulette wheel",
 "Últimos números": "Last numbers",
 "Tapete": "Table",
 "Quitar apuestas": "Clear bets",
 "Repetir": "Same bet",
 "Girar": "Spin",
 "Rojo": "Red",
 "Negro": "Black",
 "Par": "Even",
 "Impar": "Odd",
 "1ª docena": "1st dozen",
 "2ª docena": "2nd dozen",
 "3ª docena": "3rd dozen",
 "No va más… 🎡": "No more bets… 🎡",
 "No te quedan fichas para eso": "You don't have enough chips for that",
 "No te llega para repetir": "Not enough chips to repeat",
 "Un número paga 35 a 1. Docena, 2 a 1. Rojo/Negro, Par/Impar y 1-18/19-36, 1 a 1.": "A number pays 35 to 1. Dozen, 2 to 1. Red/Black, Even/Odd and 1-18/19-36, 1 to 1.",
 "Teclado: Espacio o Enter para girar": "Keyboard: Space or Enter to spin",
 "Elige el valor de la ficha y toca en el tapete donde quieres apostar: un número, un color, par o impar, una mitad o una docena. Puedes poner varias apuestas a la vez. Después pulsa Girar y mira dónde cae la bola.": "Choose a chip value and tap the table where you want to bet: a number, a color, even or odd, a half or a dozen. You can place several bets at once. Then press Spin and watch where the ball lands.",
 "Es una ruleta europea, con un solo 0. Se juega con fichas de mentira: nunca hay dinero real. Las fichas son las mismas en Ruleta, Póker y Tragaperras.": "It's a European roulette, with a single 0. You play with pretend chips: never real money. Chips are shared between Roulette, Poker and Slot Machine."
}, [
[/^Apostado: (\d+)\. Pon más o gira$/, "Bet: $1. Add more or spin"],
[/^Apostado: (\d+)\. ¡A girar!$/, "Bet: $1. Let's spin!"],
[/^Sale el (\d+) (rojo|negro|verde)(.*)$/, function (n, c, r) { const col = { rojo: "red", negro: "black", verde: "green" }[c]; return n + " " + col + r.replace(" · ¡¡PLENO!! ", " · STRAIGHT UP!! ").replace(" · ¡Ganas! ", " · You win! ").replace(" · ¡Récord! 🏆", " · Record! 🏆").replace(". Esta vez no 😬", ". Not this time 😬"); }]
]);

// Revivido (dic 2026)
Idioma.agregar({
  "⭐ Números acertados de pleno:": "⭐ Numbers hit straight up:",
  "Cada número que aciertes de pleno se queda con su estrella en el tapete. ¿Los conseguirás todos? Si tienes prisa, toca la rueda mientras gira y acaba al momento.": "Every number you hit straight up keeps its star on the table. Can you get them all? If you're in a hurry, tap the wheel while it spins and it finishes right away.",
}, [
]);
