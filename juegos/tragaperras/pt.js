Idioma.agregar({
 "Fichas": "Fichas",
 "Apuesta": "Aposta",
 "Récord": "Recorde",
 "Te has quedado sin fichas. ¡Te regalamos otras 1000! 🎁": "Você ficou sem fichas. Ganhe mais 1000! 🎁",
 "Más juegos de casino ▸": "Mais jogos de cassino ▸",
 "Gratis, sin anuncios ni registro. Funciona en el móvil y en el ordenador, y tu récord se guarda solo.": "Grátis, sem anúncios e sem cadastro. Funciona no celular e no computador, e seu recorde é salvo sozinho.",
 "Cómo se juega": "Como jogar",
 "Premios": "Prêmios",
 "Tragaperras": "Caça-níqueis",
 "Tragaperras online gratis": "Caça-níqueis online grátis",
 "Tragaperras online gratis · Cero Aburrimiento": "Caça-níqueis online grátis · Cero Aburrimiento",
 "Elige tu apuesta y tira": "Escolha sua aposta e gire",
 "🎰 ¡Tirar!": "🎰 Girar!",
 "Máquina": "Máquina",
 "¡Girando! 🎰": "Girando! 🎰",
 "Nada esta vez. ¿Otra? 🎰": "Nada desta vez. Outra? 🎰",
 "Dos iguales": "Dois iguais",
 "Tres iguales pagan según la tabla (×50 con 7 7 7). Dos iguales pagan ×1,5.": "Três iguais pagam conforme a tabela (×50 com 7 7 7). Dois iguais pagam ×1,5.",
 "Teclado: Espacio o Enter para tirar": "Teclado: Espaço ou Enter para girar",
 "Elige cuántas fichas apuestas y pulsa Tirar. Si los tres rodillos sacan el mismo símbolo, ganas según la tabla de premios; con tres 7 te llevas el premio gordo. Con dos iguales también cobras algo.": "Escolha quantas fichas apostar e aperte Girar. Se os três rolos mostrarem o mesmo símbolo, você ganha conforme a tabela; com três 7 leva o prêmio máximo. Com dois iguais também ganha algo.",
 "Se juega con fichas de mentira: nunca hay dinero real. Las fichas son las mismas en Ruleta, Póker y Tragaperras, y si te quedas sin ninguna te regalamos otras 1000.": "Joga-se com fichas de mentira: nunca há dinheiro real. As fichas são as mesmas na Roleta, Pôquer e Caça-níqueis, e se acabarem você ganha mais 1000."
}, [
[/^¡¡JACKPOT!! 7 7 7 · \+(\d+) 🤑$/, "JACKPOT!! 7 7 7 · +$1 🤑"],
[/^¡Tres iguales! \+(\d+)( · ¡Récord de fichas! 🏆)?$/, function (_, n, r) { return "Três iguais! +" + n + (r ? " · Recorde de fichas! 🏆" : ""); }],
[/^Pareja: \+(\d+)$/, "Dois iguais: +$1"]
]);
