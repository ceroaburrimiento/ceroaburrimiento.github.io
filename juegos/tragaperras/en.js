Idioma.agregar({
 "Fichas": "Chips",
 "Apuesta": "Bet",
 "Récord": "Record",
 "Te has quedado sin fichas. ¡Te regalamos otras 1000! 🎁": "You're out of chips. Here are another 1000! 🎁",
 "Más juegos de casino ▸": "More casino games ▸",
 "Gratis, sin anuncios ni registro. Funciona en el móvil y en el ordenador, y tu récord se guarda solo.": "Free, no ads, no sign-up. Works on phone and computer, and your record is saved automatically.",
 "Cómo se juega": "How to play",
 "Premios": "Prizes",
 "Tragaperras": "Slot Machine",
 "Tragaperras online gratis": "Free online slot machine",
 "Tragaperras online gratis · Cero Aburrimiento": "Free online slot machine · Cero Aburrimiento",
 "Elige tu apuesta y tira": "Choose your bet and spin",
 "🎰 ¡Tirar!": "🎰 Spin!",
 "Máquina": "Machine",
 "¡Girando! 🎰": "Spinning! 🎰",
 "Nada esta vez. ¿Otra? 🎰": "Nothing this time. Again? 🎰",
 "Dos iguales": "Two of a kind",
 "Tres iguales pagan según la tabla (×50 con 7 7 7). Dos iguales pagan ×1,5.": "Three of a kind pays as shown (×50 for 7 7 7). Two of a kind pays ×1.5.",
 "Teclado: Espacio o Enter para tirar": "Keyboard: Space or Enter to spin",
 "Elige cuántas fichas apuestas y pulsa Tirar. Si los tres rodillos sacan el mismo símbolo, ganas según la tabla de premios; con tres 7 te llevas el premio gordo. Con dos iguales también cobras algo.": "Choose how many chips to bet and press Spin. If all three reels show the same symbol, you win according to the prize table; three 7s hit the jackpot. Two of a kind also pays a little.",
 "Se juega con fichas de mentira: nunca hay dinero real. Las fichas son las mismas en Ruleta, Póker y Tragaperras, y si te quedas sin ninguna te regalamos otras 1000.": "You play with pretend chips: never real money. Chips are shared between Roulette, Poker and Slot Machine, and if you run out we give you another 1000."
}, [
[/^¡¡JACKPOT!! 7 7 7 · \+(\d+) 🤑$/, "JACKPOT!! 7 7 7 · +$1 🤑"],
[/^¡Tres iguales! \+(\d+)( · ¡Récord de fichas! 🏆)?$/, function (_, n, r) { return "Three of a kind! +" + n + (r ? " · Chip record! 🏆" : ""); }],
[/^Pareja: \+(\d+)$/, "Two of a kind: +$1"]
]);
