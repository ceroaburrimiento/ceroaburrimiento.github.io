Idioma.agregar({
  "Palabra del día": "Palavra do dia",
  "Acertadas": "Acertadas",
  "📅 Del día": "📅 Do dia",
  "♾️ Libre": "♾️ Livre",
  "Escribe una palabra de 5 letras": "Escreva uma palavra de 5 letras",
  "Tus intentos": "Suas tentativas",
  "Compartir resultado": "Compartilhar resultado",
  "Jugar otra (libre)": "Jogar outra (livre)",
  "Teclado": "Teclado",
  "letra en su sitio ·": "letra no lugar certo ·",
  "está, pero en otro sitio ·": "está, mas em outro lugar ·",
  "no está.": "não está.",
  "Hay una palabra nueva cada día, la misma para todos. En «Libre» puedes jugar todas las que quieras. Sin tildes.":
    "Há uma palavra nova a cada dia, a mesma para todos. No modo «Livre» você pode jogar quantas quiser. Sem acentos.",
  "¡Increíble! 🤯": "Incrível! 🤯", "¡Genial! 🔥": "Genial! 🔥", "¡Muy bien! ⭐": "Muito bem! ⭐",
  "¡Bien hecho! 👏": "Mandou bem! 👏", "¡Bien! 😄": "Boa! 😄", "¡Por los pelos! 😅": "Por um triz! 😅",
  "ENVIAR": "ENVIAR", "Borrar": "Apagar",
  "Modo libre: palabra al azar": "Modo livre: palavra aleatória",
  "No está en el diccionario": "Não está no dicionário",
  "Faltan letras": "Faltam letras",
  "¡Último intento! 😬": "Última tentativa! 😬",
  "¡Ya la acertaste hoy! 🎉": "Você já acertou a de hoje! 🎉",
  "¡Casi! 😢": "Quase! 😢",
  "Hoy no pudo ser": "Hoje não deu",
  "¡Copiado! Pégalo donde quieras 📋": "Copiado! Cole onde quiser 📋",
  "No se pudo copiar": "Não foi possível copiar",
  "Palabra del día · adivina la palabra en español": "Palavra do dia · adivinhe a palavra de 5 letras",
  "Adivina la palabra de 5 letras en 6 intentos. Verde: la letra está bien colocada. Ámbar: está en la palabra, pero en otro sitio. Gris: no está.": "Adivinhe a palavra de 5 letras em 6 tentativas. Verde: a letra está no lugar certo. Âmbar: está na palavra, mas em outro lugar. Cinza: não está.",
  "Hay una palabra nueva cada día, la misma para todos. Cuando acabes, comparte tu resultado sin desvelar la palabra.": "Há uma palavra nova a cada dia, a mesma para todos. Quando terminar, compartilhe seu resultado sem revelar a palavra.",
}, [
  [/^Sigue: te quedan (\d+) intentos$/, "Continue: restam $1 tentativas"],
  [/^Te quedan (\d+) intentos$/, "Restam $1 tentativas"],
  [/^Palabra del día nº (\d+): ¡a por ella!$/, "Palavra do dia nº $1: vamos lá!"],
  [/^Era «(.+)» · en (\d+) intentos?$/, function (p, n) { return "Era «" + p + "» · em " + n + (n === "1" ? " tentativa" : " tentativas"); }],
  [/^Racha de (\d+) días 🔥$/, "Sequência de $1 dias 🔥"],
  [/^La palabra era «(.+)»$/, "A palavra era «$1»"],
  [/^Nueva palabra en (\d+) h (\d+) min$/, "Nova palavra em $1 h $2 min"],
  [/^nº (\d+)$/, "nº $1"],
]);

// Revivido (dic 2026)
Idioma.agregar({
  "Debajo del resultado verás en cuántos intentos sueles acertar. ¿Consigues que ganen los números bajos?": "Abaixo do resultado você vê em quantas tentativas costuma acertar. Consegue fazer os números baixos ganharem?",
  "Tus aciertos por número de intentos": "Seus acertos por número de tentativas",
}, [
]);
