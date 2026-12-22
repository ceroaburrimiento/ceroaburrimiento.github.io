Idioma.agregar({
  "Fichas": "Chips",
  "Apuesta": "Bet",
  "Banca": "Dealer",
  "Tú": "You",
  "Mesa": "Table",
  "Elige tu apuesta y reparte": "Choose your bet and deal",
  "Quitar apuesta": "Clear bet",
  "Repetir": "Same bet",
  "Repartir": "Deal",
  "Pedir": "Hit",
  "Plantarse": "Stand",
  "Doblar": "Double",
  "Repartiendo…": "Dealing…",
  "¡21! Te plantas": "21! You stand",
  "¡Doblas! Una carta más y te plantas": "Double down! One more card and you stand",
  "Juega la banca…": "Dealer's turn…",
  "Los dos tenéis Blackjack. Empate": "You both have Blackjack. Push",
  "¡BLACKJACK! 🃏": "BLACKJACK! 🃏",
  "La banca tiene Blackjack": "The dealer has Blackjack",
  "Te has quedado sin fichas. ¡Te regalamos otras 1000! 🎁": "You're out of chips. Here are another 1000! 🎁",
  "Carta boca abajo": "Face-down card",
  "Acércate a 21 sin pasarte. Las figuras valen 10 y el As 1 u 11.": "Get close to 21 without going over. Face cards are worth 10 and the Ace 1 or 11.",
  "La banca pide hasta llegar a 17. Blackjack (As + 10 de entrada) paga 3 a 2.": "The dealer hits until 17. Blackjack (Ace + 10 to start) pays 3 to 2.",
  "Teclado: P pedir · Espacio plantarse · D doblar · Enter repartir": "Keyboard: P hit · Space stand · D double · Enter deal",
  "corazones": "hearts", "diamantes": "diamonds", "picas": "spades", "treboles": "clubs",
  " · ¡Récord de fichas! 🏆": " · New chip record! 🏆",
}, [
  [/^Apuesta: (\d+)\. ¿Repartimos\?$/, "Bet: $1. Deal?"],
  [/^Tienes (.+)\. ¿Pides o te plantas\?$/, "You have $1. Hit or stand?"],
  [/^Tienes (.+)\. ¿Otra\?$/, "You have $1. Another?"],
  [/^Te has pasado con (\d+) 💥(.*)$/, function (n, r) { return "Bust with " + n + " 💥" + r; }],
  [/^La banca tiene (\d+) y pide…$/, "Dealer has $1 and hits…"],
  [/^¡La banca se pasa con (\d+)! Ganas(.*)$/, function (n, r) { return "Dealer busts with " + n + "! You win" + Idioma.t(r); }],
  [/^¡Ganas! (\d+) contra (\d+)(.*)$/, function (a, b, r) { return "You win! " + a + " vs " + b + Idioma.t(r); }],
  [/^Gana la banca: (\d+) contra (\d+)(.*)$/, function (a, b, r) { return "Dealer wins: " + a + " vs " + b + r; }],
  [/^Empate a (\d+)\. Recuperas tu apuesta$/, "Push at $1. You get your bet back"],
  [/^¡BLACKJACK! 🃏(.*)$/, function (r) { return "BLACKJACK! 🃏" + Idioma.t(r); }],
  [/^(.+) de (corazones|diamantes|picas|treboles)$/, function (c, p) { return c + " of " + Idioma.t(p); }],
]);

// Texto para Google (título y «Cómo se juega»)
Idioma.agregar({
  "Blackjack 21 online gratis": "Free online Blackjack 21",
  "Acércate a 21 sin pasarte. Las figuras valen 10 y el As vale 1 u 11. Pide carta, plántate o dobla tu apuesta; la banca pide hasta llegar a 17.": "Get as close to 21 as you can without going over. Face cards are worth 10 and the Ace 1 or 11. Hit, stand or double down; the dealer hits until 17.",
  "Se juega con fichas de mentira: empiezas con 1000. Un Blackjack de salida (As y una carta de 10) paga 3 a 2.": "You play with pretend chips: you start with 1000. A natural Blackjack (an Ace and a 10-value card) pays 3 to 2."
});
Idioma.agregar({}, [[/^Otra mano · (\d+)$/, "Next hand · $1"]]);

// Revivido (dic 2026)
Idioma.agregar({
  "💡 Consejo": "💡 Hint",
  "Blackjack paga 3 a 2": "Blackjack pays 3 to 2",
  "Lo mejor ahora: pedir": "Best move now: hit",
  "Lo mejor ahora: plantarse": "Best move now: stand",
  "Lo mejor ahora: doblar": "Best move now: double",
  "¡Todas las medallas! Ahora, a por el récord": "All the medals! Now go for the record",
  "Teclado: P pedir · Espacio plantarse · D doblar · C consejo · Enter repartir": "Keyboard: P hit · Space stand · D double · C hint · Enter deal",
  "¿Dudas? Pulsa «Consejo» y verás la mejor jugada. Si juegas bien la mano sin ayuda, sumas a tu racha de manos bien jugadas.": "Not sure? Press «Hint» to see the best move. Play the hand well without help and your streak of well-played hands grows.",
}, [
  [/^Con (.+) contra (.+), lo mejor era (pedir|plantarse|doblar)$/, function (a, b, q) { return "With " + a + " vs " + b + ", the best move was to " + { pedir: "hit", plantarse: "stand", doblar: "double" }[q]; }],
  [/^✔ Mano bien jugada · seguidas: (\d+) · mejor: (\d+)$/, "✔ Well played · in a row: $1 · best: $2"],
  [/^(🥉 |🥈 |🥇 |💎 )?Te faltan (\d+) para (Bronce|Plata|Oro|Diamante)$/, function (m, n, q) { return (m || "") + n + " to go for " + { Bronce: "Bronze", Plata: "Silver", Oro: "Gold", Diamante: "Diamond" }[q]; }],
  [/^(.+) ¡Medalla de (Bronce|Plata|Oro|Diamante)!$/, function (m, q) { return m + " " + { Bronce: "Bronze", Plata: "Silver", Oro: "Gold", Diamante: "Diamond" }[q] + " medal!"; }],
]);
