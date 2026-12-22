Idioma.agregar({
  "Paletas neón": "Raquetes neon",
  "Rival": "Rival", "Tú": "Você", "Victorias": "Vitórias", "Arriba": "Cima", "Abajo": "Baixo",
  "Modo:": "Modo:",
  "Contra la máquina · Fácil": "Contra a máquina · Fácil",
  "Contra la máquina · Normal": "Contra a máquina · Normal",
  "Contra la máquina · Difícil": "Contra a máquina · Difícil",
  "2 jugadores (mismo móvil)": "2 jogadores (mesmo celular)",
  "Campo de Paletas neón": "Quadra do Raquetes neon",
  "Toca para empezar": "Toque para começar",
  "Gana quien llegue antes a 7. Mueve tu paleta con el dedo o el ratón.": "Vence quem chegar primeiro a 7. Mova sua raquete com o dedo ou o mouse.",
  "Cada uno toca en su mitad de la pantalla. Gana quien llegue antes a 7.": "Cada um toca na sua metade da tela. Vence quem chegar primeiro a 7.",
  "Teclado: ← → (a 2 jugadores, el de arriba usa A y D) · P pausa": "Teclado: ← → (com 2 jogadores, o de cima usa A e D) · P pausa",
  "¡Gana el de abajo!": "Vence o de baixo!", "¡Gana el de arriba!": "Vence o de cima!", "Gana la máquina": "A máquina vence",
  "Pausa": "Pausa", "Toca para seguir": "Toque para continuar", 
  "Paletas neón · juego de tenis de mesa retro gratis": "Raquetes neon · jogo de pingue-pongue retrô grátis",
  "Juega contra la máquina en tres niveles o contra un amigo en el mismo móvil: cada uno toca en su mitad de la pantalla.": "Jogue contra a máquina em três níveis ou contra um amigo no mesmo celular: cada um toca na sua metade da tela.",
}, [
  [/^¡Gana el de abajo!\n(.+)$/, "Vence o de baixo!\n$1"],
  [/^¡Gana el de arriba!\n(.+)$/, "Vence o de cima!\n$1"],
  [/^¡Ganas (\d+) - (\d+)! 🏆$/, "Você vence por $1 - $2! 🏆"],
  [/^Gana la máquina\n(.+)$/, "A máquina vence\n$1"],
]);
Idioma.agregar({ "¡Punto de partido!": "Ponto do jogo!" });

// Paletas revivido (dic 2026): efecto, premios y pantalla final
Idioma.agregar({
  "Mueve la paleta justo al golpear y la bola saldrá con efecto. Haz pasar la bola por los premios del centro.": "Mexa a raquete na hora de bater e a bola faz curva. Passe a bola pelos prêmios do centro.",
  "Mueve tu paleta para devolver la bola. Si le das con el borde, sale con más ángulo; si la mueves al golpear, hace curva. Cada golpe la acelera. Gana quien llegue antes a 7 puntos.": "Mova sua raquete para devolver a bola. Se pegar com a borda, ela sai com mais ângulo; se mexer ao bater, faz curva. Cada batida a acelera. Vence quem chegar primeiro a 7 pontos.",
  "¡Paleta grande!": "Raquete grande!",
  "¡Rival pequeño!": "Rival pequeno!",
  "¡Rival grande!": "Rival grande!",
  "¡Te encoge!": "Você encolheu!",
  "¡Con efecto!": "Com efeito!",
  "Peloteo más largo": "Maior troca",
  "Tu mejor peloteo": "Sua melhor troca",
  "¿Te atreves con un nivel más?": "Que tal um nível mais difícil?",
  "¡Casi! Pide la revancha": "Quase! Peça a revanche"
}, [
  [/^¡Peloteo de (\d+)!$/, "Troca de $1!"],
]);
