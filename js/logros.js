/* =========================================================
   LOGROS
   - Lleva la cuenta de qué juegos has abierto y cuántos días has jugado.
   - Comprueba los logros mirando los récords que ya guarda cada juego.
   - Cuando consigues uno nuevo, sale un aviso arriba con sonido.
   - La página logros/ los enseña todos.
   Se carga en todas las páginas, después de efectos.js.
   ========================================================= */

const Logros = (function () {
  function leer(clave) { return Number(localStorage.getItem(clave)) || 0; }
  function leerJSON(clave, defecto) {
    try { return JSON.parse(localStorage.getItem(clave)) || defecto; } catch (e) { return defecto; }
  }
  // El mejor valor de todas las claves que empiezan igual (p. ej. "sudoku-record-")
  function algunaClave(prefijo) {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k.indexOf(prefijo) === 0 && Number(localStorage.getItem(k)) > 0) return true;
    }
    return false;
  }
  function juegosProbados() { return Object.keys(leerJSON("visitas-juegos", {})).length; }
  function diasJugados() { return leerJSON("dias-jugados", []).length; }

  // icono, nombre, cómo se consigue, comprobación, progreso [actual, meta] (opcional)
  const LISTA = [
    { id: "primero", icono: "👋", nombre: "Primer paso", como: "Abre tu primer juego", ok: function () { return juegosProbados() >= 1; } },
    { id: "curioso", icono: "🧭", nombre: "Curioso", como: "Prueba 5 juegos distintos", meta: 5, valor: juegosProbados },
    { id: "explorador", icono: "🗺️", nombre: "Explorador", como: "Prueba 12 juegos distintos", meta: 12, valor: juegosProbados },
    { id: "todos", icono: "🌟", nombre: "Lo he probado todo", como: "Prueba todos los juegos", meta: function () { return typeof JUEGOS !== "undefined" ? JUEGOS.length : 23; }, valor: juegosProbados },
    { id: "constante", icono: "📅", nombre: "Constante", como: "Juega 3 días distintos", meta: 3, valor: diasJugados },
    { id: "fiel", icono: "💜", nombre: "Fiel", como: "Juega 7 días distintos", meta: 7, valor: diasJugados },
    { id: "serpiente", icono: "🐍", nombre: "Serpiente larga", como: "Haz 100 puntos en Snake", meta: 100, valor: function () { return leer("snake-record"); } },
    { id: "piloto", icono: "☄️", nombre: "Piloto", como: "Haz 500 puntos en Esquiva", meta: 500, valor: function () { return leer("esquiva-record"); } },
    { id: "rayo", icono: "⚡", nombre: "Rayo", como: "Media de menos de 300 ms en Reflejos (Normal)", ok: function () { const r = leer("reflejos-record-normal"); return r > 0 && r < 300; } },
    { id: "muro", icono: "🧱", nombre: "Derribador", como: "Llega al nivel 3 en Rompebloques", meta: 3, valor: function () { return leer("rompebloques-nivel"); } },
    { id: "encaja", icono: "🟦", nombre: "Todo encaja", como: "Haz 2.000 puntos en Encaja", meta: 2000, valor: function () { return leer("encaja-record"); } },
    { id: "imposible", icono: "🤖", nombre: "Duro de pelar", como: "Empata 3 seguidas en Tres en raya (Imposible)", meta: 3, valor: function () { return leer("tres-en-raya-record-imposible"); } },
    { id: "mate", icono: "♛", nombre: "Jaque mate", como: "Gana a la máquina al ajedrez", ok: function () { return leer("ajedrez-victorias") > 0; } },
    { id: "sudoku", icono: "🔢", nombre: "Cerebrito", como: "Resuelve un sudoku", ok: function () { return algunaClave("sudoku-record-"); } },
    { id: "minas", icono: "🚩", nombre: "Artificiero", como: "Limpia un campo de Buscaminas", ok: function () { return algunaClave("buscaminas-record-"); } },
    { id: "solitario", icono: "🂡", nombre: "Paciencia", como: "Gana un Solitario", ok: function () { return algunaClave("solitario-record-"); } },
    { id: "flota", icono: "⚓", nombre: "Almirante", como: "Hunde la flota de la máquina", ok: function () { return leer("flota-record") > 0; } },
    { id: "gol", icono: "⚽", nombre: "Goleador", como: "Gana un partido de Mini fútbol", ok: function () { return leer("mini-futbol-victorias") > 0; } },
    { id: "parchis", icono: "🎲", nombre: "A casa", como: "Gana una partida de Parchís", ok: function () { return leer("parchis-victorias") > 0; } },
    { id: "ultima", icono: "🃏", nombre: "¡Última!", como: "Gana una partida de ¡Última!", ok: function () { return leer("ultima-victorias") > 0; } },
    { id: "domino", icono: "🁫", nombre: "¡Dominó!", como: "Gana una partida de Dominó", ok: function () { return leer("domino-victorias") > 0; } },
    { id: "palabras", icono: "🔤", nombre: "Diccionario", como: "Acierta la palabra del día 3 días seguidos", meta: 3, valor: function () { return leer("palabra-record"); } },
    { id: "adivino", icono: "🔮", nombre: "Adivino", como: "Racha de 10 en Mayor o menor", meta: 10, valor: function () { return leer("mayor-menor-record"); } },
    { id: "ahorcado", icono: "🪢", nombre: "Salvador", como: "Acierta 5 palabras seguidas en Ahorcado", meta: 5, valor: function () { return leer("ahorcado-record"); } },
    { id: "veintiuno", icono: "🃏", nombre: "Veintiuno", como: "Saca un Blackjack de salida", ok: function () { return leer("blackjack-naturales") > 0; } },
    { id: "banca", icono: "💰", nombre: "Rompe la banca", como: "Llega a 2.000 fichas en Blackjack", meta: 2000, valor: function () { return leer("blackjack-record"); } },
    { id: "jackpot", icono: "🎰", nombre: "¡Jackpot!", como: "Saca 7 7 7 en la Tragaperras", ok: function () { return leer("tragaperras-jackpots") > 0; } },
    { id: "pleno", icono: "🎡", nombre: "Pleno", como: "Acierta el número exacto en la Ruleta", ok: function () { return leer("ruleta-plenos") > 0; } },
    { id: "escalera", icono: "🂮", nombre: "Escalera", como: "Consigue una escalera o mejor en Póker", ok: function () { return leer("poker-escaleras") > 0; } },
    { id: "paletas", icono: "🏓", nombre: "Muñeca de oro", como: "Gana a la máquina en Paletas neón (Difícil)", ok: function () { return leer("paletas-victorias-dificil") > 0; } },
    { id: "fabrica", icono: "🏭", nombre: "Magnate", como: "Fabrica un millón de chispas", meta: 1000000, valor: function () { return leer("clicker-total"); } },
    { id: "hoyo1", icono: "⛳", nombre: "Hoyo en uno", como: "Mete la bola de un solo golpe en Minigolf", ok: function () { return leer("minigolf-hoyos-en-uno") > 0; } },
    { id: "golf", icono: "🏌️", nombre: "Bajo par", como: "Termina el campo Clásico de Minigolf en 28 golpes o menos", ok: function () { const r = leer("minigolf-record"); return r > 0 && r <= 28; } },
    { id: "chispa", icono: "👑", nombre: "Amigos para siempre", como: "Salva los 3 pueblos en Chispa", ok: function () { return leer("chispa-corona") > 0; } },
    { id: "chispa7", icono: "☀️", nombre: "Una cita diaria", como: "Completa 7 retos de hoy en Chispa", meta: 7, valor: function () { return leer("chispa-retos"); } },
    { id: "karts1", icono: "🏁", nombre: "Bandera a cuadros", como: "Gana una copa en Chispa Karts", ok: function () { return leer("karts-copas") > 0; } },
    { id: "karts2", icono: "🏎️", nombre: "Pie a fondo", como: "Gana 10 carreras en Chispa Karts", meta: 10, valor: function () { return leer("karts-victorias"); } },
    { id: "pausa1", icono: "⏸️", nombre: "Pulso firme", como: "Llega al nivel 10 en Pausa la bola", meta: 10, valor: function () { return leer("pausa-nivel"); } },
    { id: "pausa2", icono: "🩺", nombre: "Pulso de cirujano", como: "Llega al nivel 20 en Pausa la bola", meta: 20, valor: function () { return leer("pausa-nivel"); } },
    { id: "reto1", icono: "🎯", nombre: "Retador", como: "Cumple 3 retos del día seguidos", meta: 3, valor: function () { return leer("reto-mejor-racha"); } },
    { id: "reto7", icono: "🔥", nombre: "Imparable", como: "Cumple 7 retos del día seguidos", meta: 7, valor: function () { return leer("reto-mejor-racha"); } },
  ];

  function meta(l) { return typeof l.meta === "function" ? l.meta() : l.meta; }

  function conseguido(l) {
    if (l.id === "todos" && leerJSON("logros-vistos", []).indexOf("todos") >= 0) return true; // si ya lo tenías, no se pierde al añadir juegos
    try { return l.ok ? !!l.ok() : l.valor() >= meta(l); } catch (e) { return false; }
  }

  function progreso(l) {
    if (l.ok) return null;
    return [Math.min(l.valor(), meta(l)), meta(l)];
  }

  /* ---------- Contar visitas y días ---------- */

  const enJuego = location.pathname.match(/\/juegos\/([^/]+)\//);
  if (enJuego) {
    const visitas = leerJSON("visitas-juegos", {});
    visitas[enJuego[1]] = (visitas[enJuego[1]] || 0) + 1;
    localStorage.setItem("visitas-juegos", JSON.stringify(visitas));
    const d = new Date();
    const hoy = d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate();
    const dias = leerJSON("dias-jugados", []);
    if (dias.indexOf(hoy) < 0) {
      dias.push(hoy);
      localStorage.setItem("dias-jugados", JSON.stringify(dias.slice(-400)));
    }
  }

  /* ---------- Avisar de los logros nuevos ---------- */

  let vistos = leerJSON("logros-vistos", null);
  if (!vistos) {
    // La primera vez no se avisa de los que ya tenías de antes
    vistos = LISTA.filter(conseguido).map(function (l) { return l.id; });
    localStorage.setItem("logros-vistos", JSON.stringify(vistos));
  }

  let cola = [];
  let mostrando = false;

  function comprobar() {
    LISTA.forEach(function (l) {
      if (vistos.indexOf(l.id) < 0 && conseguido(l)) {
        vistos.push(l.id);
        cola.push(l);
      }
    });
    localStorage.setItem("logros-vistos", JSON.stringify(vistos));
    if (!mostrando) siguienteAviso();
  }

  function siguienteAviso() {
    const l = cola.shift();
    if (!l) { mostrando = false; return; }
    mostrando = true;
    const aviso = document.createElement("a");
    aviso.className = "aviso-logro";
    aviso.href = (enJuego ? "../../" : "") + "logros/index.html";
    aviso.innerHTML = '<span class="aviso-icono">' + l.icono + '</span><span class="aviso-texto"><small>' +
      Idioma.t("¡Logro conseguido!") + "</small><b>" + Idioma.t(l.nombre) + "</b></span>";
    document.body.appendChild(aviso);
    if (typeof Efectos !== "undefined") Efectos.sonido("estrella");
    setTimeout(function () { aviso.classList.add("fuera"); }, 3200);
    setTimeout(function () { aviso.remove(); siguienteAviso(); }, 3700);
  }

  // Cada vez que un juego guarda algo (un récord, una victoria…), se mira si hay logro nuevo
  let pendiente = null;
  const guardarOriginal = Storage.prototype.setItem;
  Storage.prototype.setItem = function (k, v) {
    guardarOriginal.call(this, k, v);
    if (k === "logros-vistos") return;
    clearTimeout(pendiente);
    pendiente = setTimeout(comprobar, 1200);
  };

  setTimeout(comprobar, 1500);

  return {
    LISTA: LISTA,
    conseguido: conseguido,
    progreso: progreso,
    juegosProbados: juegosProbados,
    diasJugados: diasJugados,
    total: function () { return LISTA.filter(conseguido).length; },
  };
})();

Idioma.agregar({
  "¡Logro conseguido!": "Achievement unlocked!",
  "Primer paso": "First step", "Abre tu primer juego": "Open your first game",
  "Curioso": "Curious", "Prueba 5 juegos distintos": "Try 5 different games",
  "Explorador": "Explorer", "Prueba 12 juegos distintos": "Try 12 different games",
  "Lo he probado todo": "Tried them all", "Prueba todos los juegos": "Try every game",
  "Constante": "Regular", "Juega 3 días distintos": "Play on 3 different days",
  "Fiel": "Loyal", "Juega 7 días distintos": "Play on 7 different days",
  "Serpiente larga": "Long snake", "Haz 100 puntos en Snake": "Score 100 in Snake",
  "Amigos para siempre": "Friends forever", "Salva los 3 pueblos en Chispa": "Save all 3 towns in Spark",
  "Bandera a cuadros": "Chequered flag", "Gana una copa en Chispa Karts": "Win a cup in Chispa Karts", "Pie a fondo": "Pedal to the metal", "Gana 10 carreras en Chispa Karts": "Win 10 races in Chispa Karts",
  "Pulso firme": "Steady hand", "Llega al nivel 10 en Pausa la bola": "Reach level 10 in Pause the Ball", "Pulso de cirujano": "Surgeon's hand", "Llega al nivel 20 en Pausa la bola": "Reach level 20 in Pause the Ball",
  "Una cita diaria": "A daily date", "Completa 7 retos de hoy en Chispa": "Complete 7 of today's challenges in Spark",
  "Piloto": "Pilot", "Haz 500 puntos en Esquiva": "Score 500 in Dodge",
  "Rayo": "Lightning", "Media de menos de 300 ms en Reflejos (Normal)": "Average under 300 ms in Reflexes (Normal)",
  "Derribador": "Wrecker", "Llega al nivel 3 en Rompebloques": "Reach level 3 in Brick Breaker",
  "Todo encaja": "It all fits", "Haz 2.000 puntos en Encaja": "Score 2,000 in Encaja",
  "Duro de pelar": "Tough nut", "Empata 3 seguidas en Tres en raya (Imposible)": "Draw 3 in a row in Tic-Tac-Toe (Impossible)",
  "Jaque mate": "Checkmate", "Gana a la máquina al ajedrez": "Beat the computer at chess",
  "Cerebrito": "Brainiac", "Resuelve un sudoku": "Solve a sudoku",
  "Artificiero": "Bomb squad", "Limpia un campo de Buscaminas": "Clear a Minesweeper field",
  "Paciencia": "Patience", "Gana un Solitario": "Win a Solitaire game",
  "Almirante": "Admiral", "Hunde la flota de la máquina": "Sink the computer's fleet",
  "Goleador": "Goal scorer", "Gana un partido de Mini fútbol": "Win a Mini Football match",
  "A casa": "Home run", "Gana una partida de Parchís": "Win a game of Parchís",
  "Gana una partida de ¡Última!": "Win a game of ¡Última!",
  "¡Dominó!": "Domino!", "Gana una partida de Dominó": "Win a game of Dominoes",
  "Diccionario": "Dictionary", "Acierta la palabra del día 3 días seguidos": "Solve the word of the day 3 days in a row",
  "Adivino": "Fortune teller", "Racha de 10 en Mayor o menor": "Streak of 10 in Higher or Lower",
  "Salvador": "Lifesaver", "Acierta 5 palabras seguidas en Ahorcado": "Guess 5 words in a row in Hangman",
  "Veintiuno": "Twenty-one", "Saca un Blackjack de salida": "Get a natural Blackjack",
  "Rompe la banca": "Break the bank", "Llega a 2.000 fichas en Blackjack": "Reach 2,000 chips in Blackjack",
  "Retador": "Challenger", "Cumple 3 retos del día seguidos": "Complete 3 daily challenges in a row",
  "Imparable": "Unstoppable", "Cumple 7 retos del día seguidos": "Complete 7 daily challenges in a row",
  "Muñeca de oro": "Golden wrist", "Gana a la máquina en Paletas neón (Difícil)": "Beat the computer in Neon Paddles (Hard)",
  "Magnate": "Tycoon", "Fabrica un millón de chispas": "Make a million sparks",
  "Hoyo en uno": "Hole in one", "Mete la bola de un solo golpe en Minigolf": "Sink the ball in one shot in Mini Golf",
  "Bajo par": "Under par", "Termina el campo Clásico de Minigolf en 28 golpes o menos": "Finish the Classic Mini Golf course in 28 strokes or fewer",
});

Idioma.agregar({
 "¡Jackpot!": "Jackpot!",
 "Saca 7 7 7 en la Tragaperras": "Get 7 7 7 on the Slot Machine",
 "Pleno": "Straight up",
 "Acierta el número exacto en la Ruleta": "Hit the exact number in Roulette",
 "Escalera": "Straight",
 "Consigue una escalera o mejor en Póker": "Get a straight or better in Poker"
});
