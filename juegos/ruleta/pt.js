Idioma.agregar({
 "Fichas": "Fichas",
 "Apuesta": "Aposta",
 "Récord": "Recorde",
 "Te has quedado sin fichas. ¡Te regalamos otras 1000! 🎁": "Você ficou sem fichas. Ganhe mais 1000! 🎁",
 "Más juegos de casino ▸": "Mais jogos de cassino ▸",
 "Gratis, sin anuncios ni registro. Funciona en el móvil y en el ordenador, y tu récord se guarda solo.": "Grátis, sem anúncios e sem cadastro. Funciona no celular e no computador, e seu recorde é salvo sozinho.",
 "Cómo se juega": "Como jogar",
 "Premios": "Prêmios",
 "Ruleta": "Roleta",
 "Ruleta online gratis": "Roleta online grátis",
 "Ruleta online gratis · Cero Aburrimiento": "Roleta online grátis · Cero Aburrimiento",
 "Elige ficha y toca el tapete": "Escolha a ficha e toque na mesa",
 "Rueda de la ruleta": "Roda da roleta",
 "Últimos números": "Últimos números",
 "Tapete": "Mesa",
 "Quitar apuestas": "Tirar apostas",
 "Repetir": "Repetir",
 "Girar": "Girar",
 "Rojo": "Vermelho",
 "Negro": "Preto",
 "Par": "Par",
 "Impar": "Ímpar",
 "1ª docena": "1ª dúzia",
 "2ª docena": "2ª dúzia",
 "3ª docena": "3ª dúzia",
 "No va más… 🎡": "Apostas encerradas… 🎡",
 "No te quedan fichas para eso": "Você não tem fichas para isso",
 "No te llega para repetir": "Não dá para repetir",
 "Un número paga 35 a 1. Docena, 2 a 1. Rojo/Negro, Par/Impar y 1-18/19-36, 1 a 1.": "Um número paga 35 para 1. Dúzia, 2 para 1. Vermelho/Preto, Par/Ímpar e 1-18/19-36, 1 para 1.",
 "Teclado: Espacio o Enter para girar": "Teclado: Espaço ou Enter para girar",
 "Elige el valor de la ficha y toca en el tapete donde quieres apostar: un número, un color, par o impar, una mitad o una docena. Puedes poner varias apuestas a la vez. Después pulsa Girar y mira dónde cae la bola.": "Escolha o valor da ficha e toque na mesa onde quer apostar: um número, uma cor, par ou ímpar, uma metade ou uma dúzia. Pode fazer várias apostas ao mesmo tempo. Depois aperte Girar e veja onde a bola cai.",
 "Es una ruleta europea, con un solo 0. Se juega con fichas de mentira: nunca hay dinero real. Las fichas son las mismas en Ruleta, Póker y Tragaperras.": "É uma roleta europeia, com um só 0. Joga-se com fichas de mentira: nunca há dinheiro real. As fichas são as mesmas na Roleta, Pôquer e Caça-níqueis."
}, [
[/^Apostado: (\d+)\. Pon más o gira$/, "Apostado: $1. Aposte mais ou gire"],
[/^Apostado: (\d+)\. ¡A girar!$/, "Apostado: $1. Vamos girar!"],
[/^Sale el (\d+) (rojo|negro|verde)(.*)$/, function (n, c, r) { const col = { rojo: "vermelho", negro: "preto", verde: "verde" }[c]; return "Deu " + n + " " + col + r.replace(" · ¡¡PLENO!! ", " · NÚMERO PLENO!! ").replace(" · ¡Ganas! ", " · Você ganha! ").replace(" · ¡Récord! 🏆", " · Recorde! 🏆").replace(". Esta vez no 😬", ". Desta vez não 😬"); }]
]);

// Revivido (dic 2026)
Idioma.agregar({
  "⭐ Números acertados de pleno:": "⭐ Números acertados em cheio:",
  "Cada número que aciertes de pleno se queda con su estrella en el tapete. ¿Los conseguirás todos? Si tienes prisa, toca la rueda mientras gira y acaba al momento.": "Cada número que você acertar em cheio ganha sua estrela na mesa. Vai conseguir todos? Se tiver pressa, toque na roda enquanto gira e ela termina na hora.",
}, [
]);
