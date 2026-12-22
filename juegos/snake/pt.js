Idioma.agregar({
  "Velocidad": "Velocidade",
  "Tablero de Snake": "Tabuleiro do Snake",
  "Pulsa para empezar": "Toque para começar",
  "Ordenador: flechas o WASD · Móvil: desliza el dedo": "Computador: setas ou WASD · Celular: deslize o dedo",
  "Controles": "Controles", "Arriba": "Cima", "Izquierda": "Esquerda", "Pausa": "Pausa", "Derecha": "Direita", "Abajo": "Baixo",
  "¡Has llenado el tablero! 🏆": "Você encheu o tabuleiro! 🏆",
  "¡Fin!": "Fim!",
  "puntos": "pontos",
  "¡Nuevo récord!": "Novo recorde!",
  "Snake online gratis": "Snake online grátis (jogo da cobrinha)",
  "Se juega con las flechas o WASD, deslizando el dedo o con la cruceta de la pantalla. Si vas a chocar, la casilla brilla en rojo para avisarte.": "Joga-se com as setas ou WASD, deslizando o dedo ou com o direcional da tela. Se você for bater, a casa brilha em vermelho para avisar.",
});

// Snake revivido (dic 2026): paisajes, frutas especiales y pantalla final
Idioma.agregar({
  "Guía a la serpiente para que coma manzanas. Cada manzana suma un punto, la hace más larga y un poco más rápida. La manzana de oro vale 3 y la mora te acorta la cola. Pierdes si chocas con la pared o con tu propia cola.": "Guie a cobra para comer maçãs. Cada maçã vale um ponto e a deixa mais comprida e um pouco mais rápida. A maçã de ouro vale 3 e a amora encurta a cauda. Você perde se bater na parede ou na própria cauda.",
  "Manzana de oro: +3 puntos · Mora: te acorta la cola": "Maçã de ouro: +3 pontos · Amora: encurta a cauda",
  "Jardín": "Jardim",
  "Desierto": "Deserto",
  "Nieve": "Neve",
  "Volcán": "Vulcão",
  "Espacio": "Espaço",
  "¡Récord superado!": "Recorde batido!",
  "¡Oro! +3": "Ouro! +3",
  "¡Más corta!": "Mais curta!",
  "Largo": "Tamanho"
}, [
  [/^¡Casi! Te han faltado (\d+) puntos$/, "Quase! Faltaram $1 pontos"],
  [/^Con (\d+) puntos llegas a: (.+)$/, "Próxima paisagem com $1 pontos: $2"],
]);
