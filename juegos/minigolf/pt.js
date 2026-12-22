Idioma.agregar({
  "Minigolf": "Minigolfe",
  "Hoyo": "Buraco", "hoyo": "buraco", "Golpes": "Tacadas", "Par": "Par", "Récord": "Recorde", "Jugador": "Jogador", "Tú": "Você",
  "Arrastra hacia atrás desde la bola y suelta para tirar": "Arraste para trás a partir da bola e solte para tacar",
  "Campo de minigolf": "Campo de minigolfe",
  "¿Cuántos jugáis?": "Quantos vão jogar?",
  "Con amigos, os pasáis el móvil: cada uno juega el hoyo entero y luego le toca al siguiente.": "Com amigos, vocês passam o celular: cada um joga o buraco inteiro e depois é a vez do próximo.",
  "Tarjeta": "Cartão", "Nueva partida": "Novo jogo", "Cerrar": "Fechar",
  "Cuanto más estires, más fuerte. Cuidado con el agua (+1 golpe), la arena frena y las flechas empujan la bola.": "Quanto mais você puxar, mais forte. Cuidado com a água (+1 tacada); a areia freia e as setas empurram a bola.",
  "Máximo 8 golpes por hoyo. Dos campos de 9 hoyos, cada uno con su ranking.": "Máximo de 8 tacadas por buraco. Dois campos de 9 buracos, cada um com seu ranking.",
  "💦 ¡Al agua! +1 golpe": "💦 Na água! +1 tacada",
  "¡HOYO EN UNO! 🏆": "HOLE IN ONE! 🏆", "¡Eagle! 🦅": "Eagle! 🦅", "¡Birdie! 🐦": "Birdie! 🐦", "Par 👍": "Par 👍", "Bogey": "Bogey",
  "¡Nuevo récord! 🏆": "Novo recorde! 🏆",
  "Minigolf online gratis": "Minigolfe online grátis",
  "Arrastra hacia atrás desde la bola, como un tirachinas, y suelta para tirar: cuanto más estires, más fuerte. Mete la bola en el hoyo con los menos golpes posibles.": "Arraste para trás a partir da bola, como um estilingue, e solte para tacar: quanto mais você puxar, mais forte. Coloque a bola no buraco com o menor número de tacadas.",
  "Hay 18 hoyos en dos campos: el Clásico, con molinos, agua, arena y rampas, y el Cósmico, con rebotadores y portales. Juega solo o con hasta 4 amigos pasándoos el móvil.": "São 18 buracos em dois campos: o Clássico, com moinhos, água, areia e rampas, e o Cósmico, com rebatedores e portais. Jogue sozinho ou com até 4 amigos passando o celular.",
}, [
  [/^Máximo de golpes: te apuntas (\d+)$/, "Limite de tacadas: você marca $1"],
  [/^(.+) · (\d+) golpes?$/, function (r, n) { return Idioma.t(r) + " · " + n + (n === "1" ? " tacada" : " tacadas"); }],
  [/^(\d+) golpes \(par (\d+)\)(.*)$/, function (n, p, r) { return n + " tacadas (par " + p + ")" + (r ? "\n" + Idioma.t(r.trim()) : ""); }],
  [/^¡Empate! (\d+) golpes$/, "Empate! $1 tacadas"],
  [/^¡Gana el jugador (\d+)!$/, "Vence o jogador $1!"],
  [/^(\d+) golpes$/, "$1 tacadas"],
]);

// Dos campos, estrellas y consejos
Idioma.agregar({
  "Clásico": "Clássico",
  "Cósmico": "Cósmico",
  "Elige campo y jugadores": "Escolha campo e jogadores",
  "Arrastra atrás y suelta": "Arraste para trás e solte",
  "Pasa el molino a tiempo": "Passe o moinho na hora certa",
  "El agua cuesta 1 golpe más": "A água custa 1 tacada a mais",
  "Las flechas empujan la bola": "As setas empurram a bola",
  "Espera a que se abra el hueco": "Espere o espaço abrir",
  "Los rebotadores lanzan la bola": "Os rebatedores lançam a bola",
  "El portal te lleva al otro lado": "O portal leva ao outro lado",
  "Flechas: apuntar · Espacio: tirar": "Setas: mirar · Espaço: tacar",
  "¡Tienes todas las estrellas de este campo! ⭐": "Você tem todas as estrelas deste campo! ⭐"
}, [
  [/^Te faltan estrellas en: (.+)$/, "Faltam estrelas em: $1"],
]);
