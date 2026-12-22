Idioma.agregar({
  "Paletas neón": "Neon Paddles",
  "Rival": "Rival", "Tú": "You", "Victorias": "Wins", "Arriba": "Top", "Abajo": "Bottom",
  "Modo:": "Mode:",
  "Contra la máquina · Fácil": "Vs computer · Easy",
  "Contra la máquina · Normal": "Vs computer · Normal",
  "Contra la máquina · Difícil": "Vs computer · Hard",
  "2 jugadores (mismo móvil)": "2 players (same phone)",
  "Campo de Paletas neón": "Neon Paddles court",
  "Toca para empezar": "Tap to start",
  "Gana quien llegue antes a 7. Mueve tu paleta con el dedo o el ratón.": "First to 7 wins. Move your paddle with your finger or mouse.",
  "Cada uno toca en su mitad de la pantalla. Gana quien llegue antes a 7.": "Each player touches their half of the screen. First to 7 wins.",
  "Teclado: ← → (a 2 jugadores, el de arriba usa A y D) · P pausa": "Keyboard: ← → (in 2-player mode, top player uses A and D) · P pause",
  "¡Gana el de abajo!": "Bottom player wins!", "¡Gana el de arriba!": "Top player wins!", "Gana la máquina": "The computer wins",
  "Pausa": "Paused", "Toca para seguir": "Tap to continue", 
}, [
  [/^¡Gana el de abajo!\n(.+)$/, "Bottom player wins!\n$1"],
  [/^¡Gana el de arriba!\n(.+)$/, "Top player wins!\n$1"],
  [/^¡Ganas (\d+) - (\d+)! 🏆$/, "You win $1 - $2! 🏆"],
  [/^Gana la máquina\n(.+)$/, "The computer wins\n$1"],
]);

// Texto para Google (título y «Cómo se juega»)
Idioma.agregar({
  "Paletas neón · juego de tenis de mesa retro gratis": "Neon Paddles · free retro table tennis game",
  "Juega contra la máquina en tres niveles o contra un amigo en el mismo móvil: cada uno toca en su mitad de la pantalla.": "Play the computer at three levels or a friend on the same phone: each player touches their own half of the screen."
});
Idioma.agregar({ "¡Punto de partido!": "Match point!" });

// Paletas revivido (dic 2026): efecto, premios y pantalla final
Idioma.agregar({
  "Mueve la paleta justo al golpear y la bola saldrá con efecto. Haz pasar la bola por los premios del centro.": "Move the paddle as you hit and the ball will curve. Send the ball through the bonuses in the middle.",
  "Mueve tu paleta para devolver la bola. Si le das con el borde, sale con más ángulo; si la mueves al golpear, hace curva. Cada golpe la acelera. Gana quien llegue antes a 7 puntos.": "Move your paddle to return the ball. Hit it with the edge for a sharper angle; move as you hit and it curves. Every hit speeds it up. First to 7 points wins.",
  "¡Paleta grande!": "Big paddle!",
  "¡Rival pequeño!": "Tiny rival!",
  "¡Rival grande!": "Big rival!",
  "¡Te encoge!": "You shrink!",
  "¡Con efecto!": "Curve ball!",
  "Peloteo más largo": "Longest rally",
  "Tu mejor peloteo": "Your best rally",
  "¿Te atreves con un nivel más?": "Fancy a harder level?",
  "¡Casi! Pide la revancha": "So close! Ask for a rematch"
}, [
  [/^¡Peloteo de (\d+)!$/, "$1-hit rally!"],
]);
