Idioma.agregar({
  "Líneas": "Linhas",
  "Zona de juego de Encaja": "Área de jogo do Encaja",
  "Móvil: desliza para mover, toca para girar, desliza abajo para soltar": "Celular: deslize para mover, toque para girar, deslize para baixo para soltar",
  "Ordenador: flechas, ↑ gira, espacio suelta, C guarda": "Computador: setas, ↑ gira, espaço solta, C guarda",
  "Guardar pieza": "Guardar peça", "Guardar": "Guardar",
  "Mover a la izquierda": "Mover para a esquerda", "Girar": "Girar", "Mover a la derecha": "Mover para a direita", "Soltar pieza": "Soltar peça",
  "Completa una fila entera para borrarla. Varias a la vez dan muchos más puntos.": "Complete uma linha inteira para apagá-la. Várias de uma vez dão muito mais pontos.",
  "Cada 10 líneas sube el nivel y las piezas caen más rápido. «Guardar» aparta una pieza para luego.": "A cada 10 linhas o nível sobe e as peças caem mais rápido. «Guardar» separa uma peça para depois.",
  "¡Se llenó!": "Encheu!",
  "¡Doble!": "Dupla!", "¡Triple!": "Tripla!",
  "SIGUEN": "PRÓXIMAS", "GUARDADA": "GUARDADA", "NIVEL": "NÍVEL", "PARA SUBIR": "PARA SUBIR",
  "Encaja · juego de bloques que caen gratis": "Encaja · jogo de blocos que caem grátis",
  "Gira y mueve las piezas que caen para completar filas. Cada fila completa desaparece y suma puntos; cuantas más a la vez, mejor.": "Gire e mova as peças que caem para completar linhas. Cada linha completa desaparece e soma pontos; quanto mais de uma vez, melhor.",
  "Puedes ver las siguientes piezas y guardar una para más tarde. Cada 10 filas, sube de nivel y cae más rápido.": "Você pode ver as próximas peças e guardar uma para depois. A cada 10 linhas, o nível sobe e tudo cai mais rápido.",
}, [
  [/^(\d+) líneas · nivel (\d+) · Toca para jugar otra vez$/, "$1 linhas · nível $2 · Toque para jogar de novo"],
  [/^¡Nivel (\d+)!$/, "Nível $1!"],
  [/^¡Doble! \+(\d+)$/, "Dupla! +$1"],
  [/^¡Triple! \+(\d+)$/, "Tripla! +$1"],
]);

// Revivido (dic 2026): cristal, paisajes y rachas
Idioma.agregar({
  "Borra con varias piezas seguidas y ganas racha. «Guardar» aparta una pieza para luego.": "Limpe linhas com várias peças seguidas e ganhe sequência. «Guardar» separa uma peça para depois.",
  "¡Récord superado!": "Recorde batido!",
  "puntos": "pontos",
}, [
  [/^¡Casi! Te han faltado (\d+) puntos$/, "Quase! Faltaram $1 pontos"],
  [/^Te faltaba 1 línea para el nivel (\d+)$/, "Faltou 1 linha para o nível $1"],
  [/^Te faltaban (\d+) líneas para el nivel (\d+)$/, "Faltaram $1 linhas para o nível $2"],
  [/^Racha ×(\d+)$/, "Sequência ×$1"],
]);
