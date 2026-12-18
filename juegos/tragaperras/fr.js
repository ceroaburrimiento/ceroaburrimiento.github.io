Idioma.agregar({
 "Fichas": "Jetons",
 "Apuesta": "Mise",
 "Récord": "Record",
 "Te has quedado sin fichas. ¡Te regalamos otras 1000! 🎁": "Tu n'as plus de jetons. En voici 1000 de plus ! 🎁",
 "Más juegos de casino ▸": "Plus de jeux de casino ▸",
 "Gratis, sin anuncios ni registro. Funciona en el móvil y en el ordenador, y tu récord se guarda solo.": "Gratuit, sans pub ni inscription. Fonctionne sur mobile et ordinateur, et ton record est enregistré tout seul.",
 "Cómo se juega": "Comment jouer",
 "Premios": "Gains",
 "Tragaperras": "Machine à sous",
 "Tragaperras online gratis": "Machine à sous en ligne gratuite",
 "Tragaperras online gratis · Cero Aburrimiento": "Machine à sous en ligne gratuite · Cero Aburrimiento",
 "Elige tu apuesta y tira": "Choisis ta mise et lance",
 "🎰 ¡Tirar!": "🎰 Lancer !",
 "Máquina": "Machine",
 "¡Girando! 🎰": "Ça tourne ! 🎰",
 "Nada esta vez. ¿Otra? 🎰": "Rien cette fois. Encore ? 🎰",
 "Dos iguales": "Deux identiques",
 "Tres iguales pagan según la tabla (×50 con 7 7 7). Dos iguales pagan ×1,5.": "Trois identiques paient selon le tableau (×50 avec 7 7 7). Deux identiques paient ×1,5.",
 "Teclado: Espacio o Enter para tirar": "Clavier : Espace ou Entrée pour lancer",
 "Elige cuántas fichas apuestas y pulsa Tirar. Si los tres rodillos sacan el mismo símbolo, ganas según la tabla de premios; con tres 7 te llevas el premio gordo. Con dos iguales también cobras algo.": "Choisis combien de jetons miser et appuie sur Lancer. Si les trois rouleaux montrent le même symbole, tu gagnes selon le tableau ; trois 7, c'est le jackpot. Deux identiques rapportent aussi un peu.",
 "Se juega con fichas de mentira: nunca hay dinero real. Las fichas son las mismas en Ruleta, Póker y Tragaperras, y si te quedas sin ninguna te regalamos otras 1000.": "On joue avec des jetons pour de faux : jamais d'argent réel. Les jetons sont partagés entre Roulette, Poker et Machine à sous, et si tu n'en as plus on t'en donne 1000."
}, [
[/^¡¡JACKPOT!! 7 7 7 · \+(\d+) 🤑$/, "JACKPOT !! 7 7 7 · +$1 🤑"],
[/^¡Tres iguales! \+(\d+)( · ¡Récord de fichas! 🏆)?$/, function (_, n, r) { return "Trois identiques ! +" + n + (r ? " · Record de jetons ! 🏆" : ""); }],
[/^Pareja: \+(\d+)$/, "Deux identiques : +$1"]
]);
