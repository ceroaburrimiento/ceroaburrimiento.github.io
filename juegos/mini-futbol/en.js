Idioma.agregar({
  "Mini fútbol": "Mini Football",
  "Campo de Mini fútbol": "Mini Football pitch",
  "Toca para sacar": "Tap to kick off",
  "Contra la máquina · Fácil": "Vs computer · Easy",
  "Contra la máquina · Normal": "Vs computer · Normal",
  "Contra la máquina · Difícil": "Vs computer · Hard",
  "2 jugadores · misma pantalla": "2 players · same screen",
  "Nuevo partido": "New match",
  "Ordenador: ratón o flechas. En 2 jugadores, el de arriba usa W A S D.": "Computer: mouse or arrows. In 2-player mode, the top player uses W A S D.",
  "Azul": "Blue", "Rosa": "Pink", "ORO": "GOLD",
  "¡GOOOL!": "GOOOAL!",
  "¡Golazo tuyo!": "What a goal!",
  "Gol de la máquina": "Computer scores",
  "¡GOL DE ORO!": "GOLDEN GOAL!",
  "El próximo gol gana": "Next goal wins",
  "Tú eres el rosa (abajo). ¡A por ellos!": "You're pink (bottom). Go get them!",
  "Rosa abajo, Azul arriba. Cada uno con su dedo en su mitad.": "Pink at the bottom, Blue at the top. Each player uses their own half.",
}, [
  [/^Gol de (\S+)$/, "$1 scores"],
  [/^¡Has ganado (\d+-\d+)! 🏆$/, "You win $1! 🏆"],
  [/^Ha ganado la máquina (\d+-\d+)$/, "The computer wins $1"],
  [/^¡Gana (\S+)! (\d+-\d+)$/, "$1 wins! $2"],
]);

// Texto para Google (título y «Cómo se juega»)
Idioma.agregar({
  "Mini fútbol 1 contra 1 gratis": "Free 1v1 mini football game",
});

// Mini fútbol revivido (dic 2026): copa, efecto y pantalla final
Idioma.agregar({
  "Arrastra el dedo para mover al rosa y golpea el balón. Gana quien llegue a 5 goles o vaya ganando a los 90 segundos.": "Drag your finger to move the pink player and hit the ball. First to 5 goals, or whoever is ahead after 90 seconds, wins.",
  "Un partido de fútbol visto desde arriba. Arrastra a tu jugador y golpea el balón: cuanto más rápido lo muevas, más fuerte sale el disparo. Si le das de lado, hace curva.": "A top-down football match. Drag your player and hit the ball: the faster you move, the harder the shot. Hit it off-centre and it curves.",
  "Juega contra la máquina, gana la copa contra 4 rivales o reta a un amigo en la misma pantalla. Gana quien marque 5 goles o quien vaya ganando a los 90 segundos; si hay empate, ¡gol de oro!": "Play against the computer, win the cup against 4 rivals or challenge a friend on the same screen. First to 5 goals, or whoever is ahead after 90 seconds, wins; if it's a draw, golden goal!",
  "★ MINI FÚTBOL ★": "★ MINI FOOTBALL ★",
  "🏆 Copa · 4 rivales": "🏆 Cup · 4 rivals",
  "Los Novatos": "The Rookies",
  "Los Rayos": "The Bolts",
  "Los Titanes": "The Titans",
  "Los Invencibles": "The Unbeatables",
  "Gol del rival": "Rival scores",
  "¡Campeón de la copa! 🏆": "Cup champions! 🏆",
  "Otra copa": "New cup",
  "Siguiente partido": "Next match",
  "Revancha": "Rematch",
  "Otro partido": "Play again",
  "Tiros": "Shots",
  "Copas": "Cups"
}, [
  [/^Ha ganado el rival (\d+-\d+)$/, "The rival wins $1"],
  [/^Siguiente rival: (.+)$/, "Next rival: $1"],
  [/^Copa · Partido (\d) de 4$/, "Cup · Match $1 of 4"],
  [/^Rival: (.+)\. A 3 goles o 60 segundos\.$/, "Rival: $1. First to 3 goals, or 60 seconds."],
]);
