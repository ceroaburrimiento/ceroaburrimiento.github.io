Idioma.agregar({
  "Ahorcado": "Forca",
  "Fallos": "Erros",
  "Categoría": "Categoria",
  "Categoría:": "Categoria:",
  "¡Adivina la palabra!": "Adivinhe a palavra!",
  "Teclado": "Teclado",
  "Todas": "Todas", "Animales": "Animais", "Comida": "Comida", "Países": "Países", "Deportes": "Esportes", "Objetos": "Objetos",
  "Otra palabra": "Outra palavra",
  "Puedes usar el teclado del ordenador. Las tildes no importan: con la A vale la Á.": "Você pode usar o teclado do computador. Os acentos não importam: a A também vale para Á e a C para Ç.",
  "espacio": "espaço",
  "Palabra de": "Palavra de",
  "letras": "letras",
  "Uy…": "Ops…", "¡Esa no!": "Essa não!", "Frío, frío…": "Frio, frio…", "Cuidado…": "Cuidado…",
  "⚠️ ¡Último intento!": "⚠️ Última tentativa!",
  "🏆 ¡Bien! Racha de": "🏆 Boa! Sequência de",
  ": ¡nuevo récord!": ": novo recorde!",
  "✨ ¡Perfecta, sin fallos!": "✨ Perfeita, sem erros!",
  "✨ ¡Acertaste!": "✨ Acertou!",
  "💀 Era «": "💀 Era «",
  ". Adiós a tu racha de": ". Adeus à sua sequência de",
  "Ahorcado online gratis en español": "Jogo da forca online grátis",
  "Adivina la palabra pulsando letras. Cada letra que no está dibuja una parte del ahorcado: con 6 fallos, pierdes.": "Adivinhe a palavra escolhendo letras. Cada letra errada desenha uma parte do boneco: com 6 erros, você perde.",
  "Las tildes no cuentan, pero la Ñ sí es una letra distinta. Acierta palabras seguidas para hacer racha.": "Os acentos e o Ç não contam. Acerte palavras seguidas para fazer sequência.",
});

// Revivido (dic 2026): escena, pistas y palabras descubiertas
Idioma.agregar({
  "💡 Pista": "💡 Dica",
  "La pista enseña una letra, pero te cuesta un fallo.": "A dica mostra uma letra, mas custa um erro.",
  "💡 Ahí va una letra (te cuesta un fallo)": "💡 Aí vai uma letra (custa um erro)",
  "Descubiertas": "Descobertas",
  "Siguiente palabra": "Próxima palavra",
  "¡La próxima la salvas!": "Na próxima você salva!",
}, [
  [/^¡Una más y llegas a una racha de (\d+)!$/, "Mais uma e você chega a $1 seguidas!"],
  [/^Te faltan (\d+) para una racha de (\d+)$/, "Faltam $1 para uma sequência de $2"],
  [/^Tu récord es una racha de (\d+)\. ¿Lo intentas otra vez\?$/, "Seu recorde é uma sequência de $1. Tenta de novo?"],
]);
