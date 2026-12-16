Idioma.agregar({
  "Mini fútbol": "Mini Football",
  "Campo de Mini fútbol": "Mini Football pitch",
  "Toca para sacar": "Tap to kick off",
  "Arrastra tu jugador (el rosa, abajo) y golpea el balón. Gana quien llegue a 5 goles o vaya ganando a los 90 segundos.": "Drag your player (pink, at the bottom) and hit the ball. First to 5 goals, or whoever is ahead after 90 seconds, wins.",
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
  "Toca para jugar otro partido": "Tap to play another match",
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
  "Un partido de fútbol visto desde arriba. Arrastra a tu jugador y golpea el balón: cuanto más rápido lo muevas, más fuerte sale el disparo.": "A top-down football match. Drag your player and hit the ball: the faster you move, the harder the shot.",
  "Juega contra la máquina o contra un amigo en la misma pantalla. Gana quien marque 5 goles o quien vaya ganando a los 90 segundos; si hay empate, ¡gol de oro!": "Play against the computer or a friend on the same screen. First to 5 goals, or whoever is ahead after 90 seconds, wins; if it's a draw, golden goal!"
});
