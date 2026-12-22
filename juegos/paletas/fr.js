Idioma.agregar({
  "Paletas neón": "Raquettes néon",
  "Rival": "Adversaire", "Tú": "Toi", "Victorias": "Victoires", "Arriba": "Haut", "Abajo": "Bas",
  "Modo:": "Mode :",
  "Contra la máquina · Fácil": "Contre l'ordinateur · Facile",
  "Contra la máquina · Normal": "Contre l'ordinateur · Normal",
  "Contra la máquina · Difícil": "Contre l'ordinateur · Difficile",
  "2 jugadores (mismo móvil)": "2 joueurs (même téléphone)",
  "Campo de Paletas neón": "Terrain de Raquettes néon",
  "Toca para empezar": "Touche pour commencer",
  "Gana quien llegue antes a 7. Mueve tu paleta con el dedo o el ratón.": "Le premier à 7 gagne. Déplace ta raquette au doigt ou à la souris.",
  "Cada uno toca en su mitad de la pantalla. Gana quien llegue antes a 7.": "Chacun touche sa moitié de l'écran. Le premier à 7 gagne.",
  "Teclado: ← → (a 2 jugadores, el de arriba usa A y D) · P pausa": "Clavier : ← → (à 2 joueurs, celui du haut utilise A et D) · P pause",
  "¡Gana el de abajo!": "Le joueur du bas gagne !", "¡Gana el de arriba!": "Le joueur du haut gagne !", "Gana la máquina": "L'ordinateur gagne",
  "Pausa": "Pause", "Toca para seguir": "Touche pour continuer", 
  "Paletas neón · juego de tenis de mesa retro gratis": "Raquettes néon · jeu de tennis de table rétro gratuit",
  "Juega contra la máquina en tres niveles o contra un amigo en el mismo móvil: cada uno toca en su mitad de la pantalla.": "Joue contre l'ordinateur sur trois niveaux ou contre un ami sur le même téléphone : chacun touche sa moitié de l'écran.",
}, [
  [/^¡Gana el de abajo!\n(.+)$/, "Le joueur du bas gagne !\n$1"],
  [/^¡Gana el de arriba!\n(.+)$/, "Le joueur du haut gagne !\n$1"],
  [/^¡Ganas (\d+) - (\d+)! 🏆$/, "Tu gagnes $1 - $2 ! 🏆"],
  [/^Gana la máquina\n(.+)$/, "L'ordinateur gagne\n$1"],
]);
Idioma.agregar({ "¡Punto de partido!": "Balle de match !" });

// Paletas revivido (dic 2026): efecto, premios y pantalla final
Idioma.agregar({
  "Mueve la paleta justo al golpear y la bola saldrá con efecto. Haz pasar la bola por los premios del centro.": "Bouge la raquette au moment de frapper et la balle prend de l'effet. Fais passer la balle dans les bonus du centre.",
  "Mueve tu paleta para devolver la bola. Si le das con el borde, sale con más ángulo; si la mueves al golpear, hace curva. Cada golpe la acelera. Gana quien llegue antes a 7 puntos.": "Déplace ta raquette pour renvoyer la balle. Avec le bord, elle part avec plus d'angle ; si tu bouges en frappant, elle prend de l'effet. Chaque coup l'accélère. Le premier à 7 points gagne.",
  "¡Paleta grande!": "Grande raquette !",
  "¡Rival pequeño!": "Petit rival !",
  "¡Rival grande!": "Grand rival !",
  "¡Te encoge!": "Tu rétrécis !",
  "¡Con efecto!": "Avec effet !",
  "Peloteo más largo": "Plus long échange",
  "Tu mejor peloteo": "Ton meilleur échange",
  "¿Te atreves con un nivel más?": "Un niveau de plus ?",
  "¡Casi! Pide la revancha": "Presque ! Demande la revanche"
}, [
  [/^¡Peloteo de (\d+)!$/, "Échange de $1 !"],
]);
