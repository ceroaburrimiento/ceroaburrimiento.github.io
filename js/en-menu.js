/* Textos del menú en inglés (ver js/idioma.js) */
Idioma.agregar({
  "Chispa contra el Aburrimiento": "Spark vs Boredom",
  "Pruebas locas de 5 segundos. Despierta al Aburrimiento y devuelve el color.": "Wild 5-second challenges. Wake Boredom up and bring back the colour.",
  "Cero Aburrimiento": "Cero Aburrimiento",
  "Gratis, sin anuncios y sin descargar": "Free, no ads, no downloads",
  "Minijuegos para matar el aburrimiento": "Mini games to kill boredom",
  "Hecho con HTML, CSS y JavaScript · Sin anuncios, sin registro": "Made with HTML, CSS and JavaScript · No ads, no sign-up",
  "Todos": "All",
  "Arcade": "Arcade",
  "Pensar": "Brain",
  "Cartas y mesa": "Cards & board",
  "Fútbol": "Football",
  "Jugar ▸": "Play ▸",
  "Próximamente": "Coming soon",
  "Aún sin récord. ¡Estrénalo!": "No best score yet. Be the first!",
  "Filtrar juegos por categoría": "Filter games by category",

  "Tres en raya": "Tic-Tac-Toe",
  "Gana a la máquina… si puedes. En Imposible, aguanta.": "Beat the computer… if you can. On Impossible, just survive.",
  "Memoria": "Memory",
  "Encuentra las parejas antes de que se acabe el tiempo.": "Find all the pairs before time runs out.",
  "Snake": "Snake",
  "Come, crece y acelera. ¿Hasta dónde llegas?": "Eat, grow and speed up. How far can you go?",
  "Esquiva": "Dodge",
  "Pilota la nave entre una lluvia de meteoros. Una sola vida.": "Fly your ship through a meteor shower. Only one life.",
  "Reflejos": "Reflexes",
  "Toca en cuanto se ponga verde. ¿Eres tortuga o rayo?": "Tap as soon as it turns green. Turtle or lightning?",
  "Carriles": "Lanes",
  "Cambia de carril y esquiva el tráfico sin frenar.": "Switch lanes and dodge the traffic without braking.",
  "Corredor": "Runner",
  "Salta y agáchate por una ciudad de neón cada vez más rápida.": "Jump and duck through a neon city that keeps getting faster.",
  "Rompebloques": "Brick Breaker",
  "Ábrete paso a través de un muro de ladrillos de neón.": "Smash your way through a wall of neon bricks.",
  "Mini fútbol": "Mini Football",
  "Uno contra uno: contra la máquina o contra un amigo.": "One on one: against the computer or a friend.",
  "Mayor o menor": "Higher or Lower",
  "¿La siguiente carta será mayor o menor? Encadena aciertos.": "Will the next card be higher or lower? Build a streak.",
  "Piedra, papel o tijera": "Rock, Paper, Scissors",
  "La máquina aprende cómo juegas. ¿Podrás despistarla?": "The computer learns how you play. Can you trick it?",
  "Buscaminas": "Minesweeper",
  "Destapa todo el campo sin pisar ninguna mina.": "Clear the whole field without stepping on a mine.",
  "Ahorcado": "Hangman",
  "Adivina la bandera": "Guess the flag",
  "¿A qué país pertenece? Empieza fácil y cada vez cuesta más. ¡Tienes 3 vidas!": "Which country does it belong to? It starts easy and gets harder. You have 3 lives!",
  "Adivina la palabra letra a letra antes de que sea tarde.": "Guess the word letter by letter before it's too late.",
  "Sudoku": "Sudoku",
  "Del 1 al 9 sin repetir. Con notas, pistas y tres niveles.": "1 to 9 with no repeats. With notes, hints and three levels.",
  "Puzle deslizante": "Sliding Puzzle",
  "Ordena los números deslizando las fichas por el hueco.": "Put the numbers in order by sliding tiles into the gap.",
  "Hundir la flota": "Sink the Fleet",
  "Coloca tus barcos y hunde los de la máquina antes que ella.": "Place your ships and sink the computer's fleet first.",
  "Solitario": "Solitaire",
  "El clásico de siete columnas. Ordena la baraja de As a Rey.": "The seven-column classic. Sort the deck from Ace to King.",
  "Ajedrez": "Chess",
  "Todas las reglas. Contra la máquina o contra un amigo.": "Every rule included. Against the computer or a friend.",
  "Parchís": "Parchís",
  "Come, cuenta veinte y llega a casa. Contra la máquina o con amigos.": "The classic Spanish board game: capture, count 20 and get home. Vs the computer or friends.",
  "¡Última!": "¡Última!",
  "Cartas de colores: empareja color o número y quédate sin cartas. Y no olvides gritar ¡Última!": "Colour card game: match colour or number and get rid of your cards. Don't forget to shout ¡Última! (Last card!)",
  "Dominó": "Dominoes",
  "Fichas del doble 6: a 2 con pozo o a 4 por parejas. ¡Cierra la partida y gana!": "Double-six dominoes: 2 players with a boneyard or 4 in pairs. Block the game and win!",
  "Palabra del día": "Word of the Day",
  "Adivina la palabra de 5 letras en 6 intentos. Una nueva cada día, la misma para todos.": "Guess the 5-letter word in 6 tries. A new one every day, the same for everyone.",
  "Encaja": "Encaja",
  "Bloques que caen: gíralos, completa filas y aguanta cuando todo va más rápido.": "Falling blocks: rotate them, clear rows and hold on as it speeds up.",
  "Blackjack": "Blackjack",
  "Acércate a 21 sin pasarte y gánale a la banca. Fichas de mentira, emoción de verdad.": "Get close to 21 without going over and beat the dealer. Fake chips, real thrills.",
  "Paletas neón": "Neon Paddles",
  "Dos paletas y una bola que no para de acelerar. Contra la máquina o contra un amigo.": "Two paddles and a ball that keeps speeding up. Against the computer or a friend.",
  "Fábrica de chispas": "Spark Factory",
  "Toca, fabrica y compra máquinas que trabajan por ti… incluso con la web cerrada.": "Tap, build and buy machines that work for you… even when the site is closed.",
  "Minigolf": "Mini Golf",
  "18 hoyos con molinos, agua y portales. Solo o con amigos pasando el móvil.": "18 holes with windmills, water and portals. Solo or with friends passing the phone.",
}, [
  [/^Récord: (.+)$/, function (r) { return "Best: " + recordEnIngles(r); }],
]);

// "Récord: 3 victorias contra la máquina" → "Best: 3 wins vs the computer"
function recordEnIngles(r) {
  const cambios = [
    [/^(\d+) empates? seguidos en Imposible$/, function (_, n) { return n + (n === "1" ? " draw" : " draws") + " in a row on Impossible"; }],
    [/^(\d+) movimientos \(Normal\)$/, "$1 moves (Normal)"],
    [/^(\d+) movimientos \(3×3\)$/, "$1 moves (3×3)"],
    [/^media de (\d+) ms$/, "$1 ms average"],
    [/^(\d+) puntos \(nivel (\d+)\)$/, "$1 points (level $2)"],
    [/^(\d+) victorias? contra la máquina$/, function (_, n) { return n + (n === "1" ? " win" : " wins") + " vs the computer"; }],
    [/^(\d+) victorias? seguidas$/, function (_, n) { return n + (n === "1" ? " win" : " wins") + " in a row"; }],
    [/^(\d+) victorias?$/, function (_, n) { return n + (n === "1" ? " win" : " wins"); }],
    [/^racha de (\d+)$/, "streak of $1"],
    [/^(\d+) s en Fácil$/, "$1 s on Easy"],
    [/^(\d+) palabras? seguidas$/, function (_, n) { return n + (n === "1" ? " word" : " words") + " in a row"; }],
    [/^(\S+) en Fácil$/, "$1 on Easy"],
    [/^ganaste en (\d+) disparos$/, "won in $1 shots"],
    [/^ganado en (\S+)$/, "won in $1"],
    [/^Mejor racha: (\d+) días?$/, function (_, n) { return "best streak " + n + (n === "1" ? " day" : " days"); }],
    [/^(\d+) puntos$/, "$1 points"],
    [/^(\d+) fichas$/, "$1 chips"],
    [/^(.+) chispas fabricadas$/, "$1 sparks made"],
    [/^(\d+) golpes en 9 hoyos$/, "$1 strokes over 9 holes"],
  ];
  for (let i = 0; i < cambios.length; i++) {
    if (cambios[i][0].test(r)) return r.replace(cambios[i][0], cambios[i][1]);
  }
  return r;
}
Idioma.agregar({
  "Nuevo": "New",
  "🔍 Buscar juego…": "🔍 Search games…",
  "Buscar juego": "Search games",
  "No hay ningún juego con ese nombre 😅": "No game with that name 😅",
  "Sigue jugando:": "Keep playing:",
  "🎲 Al azar": "🎲 Random",
});
Idioma.agregar({
  "📤 Pásale la web a un amigo": "📤 Share with a friend",
  "✅ Enlace copiado": "✅ Link copied",
  "45 minijuegos gratis online sin descargar": "45 free online mini games, no download",
  "Todos los juegos": "All games",
  "Todos los juegos:": "All games:",
  "Minijuegos gratis sin anuncios: snake, ajedrez, parchís, dominó, sudoku y muchos más 🎮": "Free mini games, no ads: snake, chess, dominoes, sudoku and lots more 🎮",
});
Idioma.agregar({ "Logros": "Achievements" });
Idioma.agregar({ "Buscar juego…": "Search games…", "Al azar": "Random", "Sigue jugando:": "Keep playing:" });
Idioma.agregar({ "Pásale la web a un amigo": "Share with a friend" });
Idioma.agregar({ "Logros y récords": "Achievements and records" });

// Los récords se traducen con esta función (la usan el menú, Logros y «Reta a un amigo»)
if (Idioma.codigo === "en") Idioma.record = recordEnIngles;

// Enlaces a las páginas por tema
Idioma.agregar({"Por temas:": "By topic:", "Juegos por tema": "Games by topic", "Juegos de cartas": "Card games", "Juegos de mesa": "Board games", "Juegos arcade": "Arcade games", "Juegos de lógica": "Logic games", "Juegos de deportes": "Sports games", "Juegos para 2": "2-player games", "Juegos para mayores": "Games for seniors", "Juegos sin internet": "Offline games", "Juegos para un descanso": "Games for a break"});

// Tanda casino
Idioma.agregar({
 "Casino": "Casino",
 "Ruleta": "Roulette",
 "Póker": "Poker",
 "Tragaperras": "Slot Machine",
 "Apuesta a tu número, color o docena y gira la rueda. Con fichas de mentira.": "Bet on your number, color or dozen and spin the wheel. With pretend chips.",
 "Cinco cartas: guarda las buenas, cambia el resto y busca la escalera real.": "Five cards: hold the good ones, draw the rest and chase the royal flush.",
 "Tira y saca tres iguales. Con tres 7, premio gordo. Con fichas de mentira.": "Spin and get three of a kind. Three 7s hit the jackpot. With pretend chips.",
 "📲 Instalar la app": "📲 Install the app",
 "🔆 Modo cómodo: sí": "🔆 Comfort mode: on",
 "🔅 Modo cómodo: no": "🔅 Comfort mode: off",
 "En iPhone: pulsa Compartir y luego «Añadir a pantalla de inicio».": "On iPhone: tap Share, then “Add to Home Screen”.",
 "Juegos de casino": "Casino games",
 "¡Jackpot!": "Jackpot!",
 "Saca 7 7 7 en la Tragaperras": "Get 7 7 7 on the Slot Machine",
 "Pleno": "Straight up",
 "Acierta el número exacto en la Ruleta": "Hit the exact number in Roulette",
 "Escalera": "Straight",
 "Consigue una escalera o mejor en Póker": "Get a straight or better in Poker"
});

Idioma.agregar({
 "¿Cuánto cuesta?": "How much does it cost?",
 "Más alto o más bajo": "Higher or Lower",
 "Adivina el precio de cosas reales, del pan a un avión. ¿Cuánto te acercas?": "Guess the price of real things, from bread to a plane. How close can you get?",
 "¿Qué país tiene más gente? ¿Qué animal corre más? Haz la racha más larga.": "Which country has more people? Which animal runs faster? Build the longest streak.",
 "Adivina el precio de cosas reales, del pan a un avión. Con ranking mundial.": "Guess the price of real things, from bread to a plane. With a world ranking.",
 "¿De dónde eres?": "Where are you from? (Spanish)",
 "Dinos cómo dices las cosas y adivinamos de qué país eres.": "Tell us how you say things in Spanish and we'll guess your country.",
 "Círculo perfecto": "Perfect circle",
 "Dibuja un círculo a mano. ¿Cómo de perfecto te sale?": "Draw a circle by hand. How perfect is it?",
 "¿Qué edad tienes?": "How old are you?",
 "Adivinamos tu edad por las cosas que recuerdas.": "We guess your age from the things you remember.",
 "Edad mental": "Mental age",
 "5 pruebas rápidas: ¿cuántos años tiene tu cerebro?": "5 quick tests: how old is your brain?",
 "¿Qué prefieres?": "Would you rather?",
 "Dilemas imposibles y lo que ha votado el resto del mundo.": "Impossible dilemmas and what the rest of the world voted.",
 "¿Cuánto durarías?": "How long would you last?",
 "Zombis, isla desierta o Edad Media: ¿cuántos días sobrevivirías?": "Zombies, desert island or Middle Ages: how many days would you survive?",
 "¿Qué personaje de terror eres?": "Which horror character are you?",
 "¿El que muere primero o el listo que sobrevive? Descúbrelo.": "The one who dies first or the smart survivor? Find out.",
 "¿Cuánto es un minuto?": "How long is a minute?",
 "Pulsa cuando creas que ha pasado un minuto, sin reloj.": "Tap when you think a minute has passed, no clock.",
 "¿Qué famoso eres?": "Which celebrity are you?",
 "¿Qué futbolista o cantante eres según tu forma de ser?": "Which footballer or singer are you, based on your personality?"
});

Idioma.agregar({ "Juegos de Navidad": "Christmas games" });
Idioma.agregar({ "Empieza por uno que ya conoces": "Start with one you already know", "Chispa": "Spark" });
Idioma.agregar({"Carreras en 3D con derrapes y objetos: 10 pilotos, 4 circuitos y copas.": "3D racing with drifts and items: 10 drivers, 4 tracks and cups.", "Chispa Karts": "Chispa Karts", "Carreras en 3D con derrapes y objetos": "3D racing with drifts and items", "¡A correr! ▸": "Let's race! ▸"});
Idioma.agregar({"Pausa la bola": "Pause the Ball", "Toca justo cuando la bola pase por el hoyo. Cada vez más rápido.": "Tap right when the ball is over the hole. Faster and faster."});
