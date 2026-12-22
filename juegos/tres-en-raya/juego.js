/* =========================================================
   TRES EN RAYA contra la máquina
   Tú eres X, la máquina es O.

   Niveles:
   - Fácil:     la máquina juega al azar la mitad de las veces.
   - Medio:     gana si puede y te bloquea, pero no ve trampas.
   - Difícil:   juega casi perfecto (a veces se despista).
   - Imposible: empieza ella, juega perfecto, te pone trampas
                y se ríe de ti. No se le puede ganar: el reto
                es aguantar empates seguidos (con récord y medallas).
   En los demás niveles cuentan las victorias seguidas: 1, 3 y 5
   dan una, dos y tres estrellas. El empate no rompe la racha.
   La madera, las fichas y el robot están en dibujos.js.
   ========================================================= */

const TU = "X";
const MAQUINA = "O";

// Las 8 formas de hacer tres en raya (posiciones de las casillas 0-8)
//  0 | 1 | 2
//  3 | 4 | 5
//  6 | 7 | 8
const LINEAS = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8], // filas
  [0, 3, 6], [1, 4, 7], [2, 5, 8], // columnas
  [0, 4, 8], [2, 4, 6],            // diagonales
];

// Medallas del modo Imposible: empates seguidos necesarios
const MEDALLAS = [
  { empates: 3, nombre: "🥉 Bronce" },
  { empates: 5, nombre: "🥈 Plata" },
  { empates: 10, nombre: "🥇 Oro" },
  { empates: 20, nombre: "💎 Leyenda" },
];

// Frases de la máquina en modo Imposible
const PIQUES = {
  tuJugada: [
    "Mmm… interesante. Error, pero interesante.",
    "¿Seguro? Yo me lo pensaría.",
    "Ya he visto cómo acaba esto.",
    "Calculando 255.168 partidas… sigues perdiendo.",
    "Bonita casilla. Lástima.",
    "No está mal… para un humano.",
  ],
  ganaMaquina: [
    "Demasiado fácil. ¿Otra? 😏",
    "Has caído en la trampa. Como todos.",
    "Ni lo he tenido que pensar.",
    "¿Eso era todo? Vuelve a intentarlo.",
  ],
  empate: [
    "Empate… has tenido suerte.",
    "Vale, esta vez aguantaste. No te acostumbres.",
    "Hmpf. Empate. A la próxima no te libras.",
    "¿Otra vez empate? Me estás empezando a caer mal.",
  ],
};

const CLAVE_RECORD = "tres-en-raya-record-imposible";

// Luz y tensión de cada nivel (de 0 = calma a 1 = máxima)
const AMBIENTES = {
  facil: { color: "var(--verde)", tension: 0.05 },
  medio: { color: "var(--ambar)", tension: 0.25 },
  dificil: { color: "var(--rojo)", tension: 0.45 },
  imposible: { color: "var(--morado)", tension: 0.7 },
};

const ESTRELLAS = [1, 3, 5]; // victorias seguidas para cada estrella (Fácil, Medio y Difícil)

// Elementos de la página
const tableroEl = document.getElementById("tablero");
const mensajeEl = document.getElementById("mensaje");
const piqueEl = document.getElementById("pique");
const rachaEl = document.getElementById("racha");
const rayaEl = document.getElementById("raya");
const resultadoEl = document.getElementById("resultado");
const nivelEl = document.getElementById("nivel");
const botonReiniciar = document.getElementById("reiniciar");
const puntosEl = {
  tu: document.getElementById("puntos-tu"),
  empate: document.getElementById("puntos-empate"),
  maquina: document.getElementById("puntos-maquina"),
};

// Estado del juego
let tablero = Array(9).fill(null); // null = casilla vacía
let terminado = false;
let turnoMaquina = false;
let partidaId = 0; // cambia en cada partida nueva
const puntos = { tu: 0, empate: 0, maquina: 0 };

// Modo Imposible: empates seguidos y récord (el récord se guarda
// en el navegador con localStorage, así no se pierde al cerrar)
let racha = 0;
let record = Number(localStorage.getItem(CLAVE_RECORD)) || 0;

// Los otros niveles: victorias seguidas y la mejor racha de cada uno (guardada)
const victorias = { facil: 0, medio: 0, dificil: 0 };
function claveVictorias(nivel) { return "tres-en-raya-victorias-" + nivel; }
function mejorRacha(nivel) { return Number(localStorage.getItem(claveVictorias(nivel))) || 0; }
function estrellasDe(n) { return ESTRELLAS.filter(function (v) { return n >= v; }).length; }
let acabadoEn = 0;

// Crear las 9 casillas (botones) una sola vez
const casillas = [];
for (let i = 0; i < 9; i++) {
  const casilla = document.createElement("button");
  casilla.className = "casilla";
  casilla.setAttribute("aria-label", "Casilla " + (i + 1));
  casilla.addEventListener("click", function () {
    jugadaHumana(i);
  });
  tableroEl.appendChild(casilla);
  casillas.push(casilla);
}

function esImposible() {
  return nivelEl.value === "imposible";
}

function alAzar(lista) {
  return lista[Math.floor(Math.random() * lista.length)];
}

/* ---------- Lógica del juego ---------- */

function jugadaHumana(i) {
  if (terminado || turnoMaquina || tablero[i]) return;

  poner(i, TU);
  if (comprobarFinal()) return;

  actualizarAmbiente();
  if (esImposible()) piqueEl.textContent = alAzar(PIQUES.tuJugada);
  Robot.cara("piensa");
  turnoMaquina = true;
  mensajeEl.textContent = "La máquina está pensando…";
  // Pequeña pausa para que parezca que la máquina "piensa"
  const id = partidaId;
  setTimeout(function () {
    if (id === partidaId) jugadaMaquina(); // por si empezaste otra partida
  }, 620);
}

function jugadaMaquina() {
  poner(elegirJugadaMaquina(), MAQUINA);
  turnoMaquina = false;
  if (!comprobarFinal()) {
    mensajeEl.textContent = "Te toca: pon tu " + TU;
    const teAmenaza = actualizarAmbiente();
    // Se ríe si está a punto de ganar y se asusta si lo estás tú
    const tuPuedes = buscarAmenazas(tablero).some(function (a) { return a.de === TU; });
    Robot.cara(tuPuedes ? "susto" : teAmenaza ? "rie" : "normal");
    const nivel = nivelEl.value;
    if (teAmenaza && (nivel === "dificil" || nivel === "imposible")) {
      Efectos.sonido("latido");
      Efectos.vibrar(40);
    }
  }
}

/* ---------- Ambiente: luz y tensión según nivel y amenazas ---------- */

// Casillas vacías que completarían una línea (alguien está a 1 de ganar)
function buscarAmenazas(t) {
  const amenazas = [];
  for (const [a, b, c] of LINEAS) {
    const v = [t[a], t[b], t[c]];
    const fichas = v.filter(Boolean);
    if (fichas.length === 2 && fichas[0] === fichas[1]) {
      amenazas.push({ casilla: [a, b, c][v.indexOf(null)], de: fichas[0] });
    }
  }
  return amenazas;
}

// Devuelve true si la máquina está a una jugada de ganar
function actualizarAmbiente() {
  const nivel = nivelEl.value;
  const base = AMBIENTES[nivel];
  const conAyudas = nivel === "facil" || nivel === "medio";
  casillas.forEach(function (c) { c.classList.remove("peligro", "oportunidad"); });

  let teAmenaza = false;
  let extra = 0;
  if (!terminado) {
    buscarAmenazas(tablero).forEach(function (a) {
      if (a.de === MAQUINA) teAmenaza = true;
      if (conAyudas) casillas[a.casilla].classList.add(a.de === MAQUINA ? "peligro" : "oportunidad");
    });
    if (teAmenaza) extra = 0.3;
  }
  Efectos.ambiente(base.color, base.tension + extra);
  return teAmenaza;
}

function poner(i, ficha) {
  tablero[i] = ficha;
  casillas[i].innerHTML = '<span class="ficha"></span>';
  casillas[i].classList.add(ficha === TU ? "x" : "o");
  casillas[i].setAttribute("aria-label", "Casilla " + (i + 1) + ": " + ficha);
  Efectos.sonido(ficha === TU ? "tuyo" : "maquina");
  Efectos.sonido("pieza");
  if (ficha === TU) Efectos.vibrar(12);
  casillas[i].disabled = true;
}

// Devuelve { ganador, linea } si alguien ha ganado, o null
function buscarGanador(t) {
  for (const linea of LINEAS) {
    const [a, b, c] = linea;
    if (t[a] && t[a] === t[b] && t[a] === t[c]) {
      return { ganador: t[a], linea: linea };
    }
  }
  return null;
}

function casillasLibres(t) {
  const libres = [];
  t.forEach(function (valor, i) {
    if (!valor) libres.push(i);
  });
  return libres;
}

// Mira si la partida ha acabado; si es así, muestra el resultado
function comprobarFinal() {
  const resultado = buscarGanador(tablero);
  let final = null;

  if (resultado) {
    resultado.linea.forEach(function (i, orden) {
      casillas[i].classList.add("ganadora");
      casillas[i].style.setProperty("--orden", orden);
    });
    dibujarRaya(resultado);
    final = resultado.ganador === TU ? "tu" : "maquina";
  } else if (casillasLibres(tablero).length === 0) {
    final = "empate";
  } else {
    return false; // la partida sigue
  }

  sumarPunto(final);
  if (final === "tu") mensajeEl.textContent = "¡Has ganado! 🎉";
  if (final === "maquina") mensajeEl.textContent = "Gana la máquina 🤖";
  if (final === "empate") mensajeEl.textContent = "¡Empate! 🤝";
  if (final === "tu") {
    Efectos.sonido("ganar");
    Efectos.confeti();
  } else if (final === "maquina") {
    Efectos.sonido("perder");
    Efectos.sacudir();
    Efectos.vibrar([80, 50, 140]);
  } else {
    Efectos.sonido("empate");
  }
  Robot.cara(final === "tu" ? "triste" : final === "maquina" ? "rie" : "susto");
  const nota = esImposible() ? finalImposible(final) : finalNormal(final);
  const id = partidaId;
  setTimeout(function () { if (id === partidaId) mostrarResultado(nota); }, Vida.reducido ? 200 : 900);
  acabadoEn = performance.now();

  terminado = true;
  casillas.forEach(function (c) { c.disabled = true; });
  actualizarAmbiente();
  return true;
}

// La raya de luz que une las tres fichas
function dibujarRaya(resultado) {
  function centro(i) { return { x: 50 + (i % 3) * 100, y: 50 + Math.floor(i / 3) * 100 }; }
  const a = centro(resultado.linea[0]);
  const b = centro(resultado.linea[2]);
  const largo = Math.hypot(b.x - a.x, b.y - a.y);
  const ex = ((b.x - a.x) / largo) * 34;
  const ey = ((b.y - a.y) / largo) * 34;
  rayaEl.innerHTML = '<path pathLength="1" d="M' + (a.x - ex) + " " + (a.y - ey) + "L" + (b.x + ex) + " " + (b.y + ey) + '"/>';
  rayaEl.setAttribute("class", "raya " + (resultado.ganador === TU ? "x" : "o"));
}

// Debajo del tablero: cómo vas y el botón para seguir
function mostrarResultado(nota) {
  const nivel = nivelEl.value;
  const imposible = esImposible();
  rachaEl.hidden = true;
  Vida.final(resultadoEl, {
    datos: [["Ganadas", puntos.tu], [imposible ? "Empates seguidos" : "Racha", imposible ? racha : victorias[nivel]], ["Mejor racha", imposible ? record : mejorRacha(nivel)]],
    nota: nota, alPulsar: nuevaPartida,
  });
  resultadoEl.hidden = false;
}

// Fácil, Medio y Difícil: victorias seguidas y estrellas
function finalNormal(final) {
  const nivel = nivelEl.value;
  const perdida = victorias[nivel];
  if (final === "maquina") {
    victorias[nivel] = 0;
    return perdida > 1 ? "Adiós a tu racha de " + perdida : "";
  }
  if (final === "tu") {
    victorias[nivel]++;
    const antes = mejorRacha(nivel);
    if (victorias[nivel] > antes) {
      localStorage.setItem(claveVictorias(nivel), victorias[nivel]);
      if (estrellasDe(victorias[nivel]) > estrellasDe(antes)) {
        Efectos.sonido("estrella");
        return estrellasDe(victorias[nivel]) === 3 ? "¡Tres estrellas! Este nivel es tuyo ⭐⭐⭐" : "¡Has ganado una estrella! ⭐";
      }
    }
  }
  const meta = ESTRELLAS.find(function (v) { return v > victorias[nivel] && v > mejorRacha(nivel); });
  if (!meta) return nivel === "dificil" ? "Ahora prueba el Imposible" : "¿Te atreves con un nivel más?";
  const faltan = meta - victorias[nivel];
  return faltan === 1 ? "Gana 1 más para otra estrella" : "Gana " + faltan + " seguidas para otra estrella";
}

function sumarPunto(quien) {
  puntos[quien]++;
  puntosEl[quien].textContent = puntos[quien];
}

/* ---------- Modo Imposible: racha, récord y medallas ---------- */

function finalImposible(final) {
  if (final === "maquina") {
    const perdida = racha;
    racha = 0;
    piqueEl.textContent = alAzar(PIQUES.ganaMaquina);
    if (perdida > 0) {
      piqueEl.textContent += " Adiós a tu racha de " + perdida + ".";
    }
  } else {
    // En Imposible solo puedes empatar: cada empate suma a la racha
    racha++;
    piqueEl.textContent = alAzar(PIQUES.empate);

    const medalla = MEDALLAS.find(function (m) { return m.empates === racha; });
    if (medalla) {
      mensajeEl.textContent = "¡Medalla " + medalla.nombre + "! 🏆";
      Efectos.sonido("record");
      Efectos.confeti(160);
    }
    if (racha > record) {
      record = racha;
      localStorage.setItem(CLAVE_RECORD, record);
      if (!medalla) mensajeEl.textContent = "¡Nuevo récord! 🔥";
    }
  }
  pintarRacha();
  const siguiente = MEDALLAS.find(function (m) { return m.empates > racha; });
  return siguiente ? "Aguanta " + (siguiente.empates - racha) + " más para " + siguiente.nombre : "Eres una leyenda. Nadie llega tan lejos.";
}

function pintarRacha() {
  rachaEl.hidden = false;
  if (!esImposible()) {
    const nivel = nivelEl.value;
    const n = estrellasDe(mejorRacha(nivel));
    rachaEl.innerHTML = '<span class="estrellas" aria-label="' + n + '/3">' + [0, 1, 2].map(function (i) { return '<i class="' + (i < n ? "si" : "") + '">★</i>'; }).join("") + "</span>" +
      "<small>Gana 1, 3 y 5 seguidas</small>";
    return;
  }
  const siguiente = MEDALLAS.find(function (m) { return m.empates > racha; });
  const ganadas = MEDALLAS.filter(function (m) { return m.empates <= record; })
    .map(function (m) { return m.nombre.split(" ")[0]; }).join(" ");

  rachaEl.innerHTML =
    "Empates seguidos: <strong>" + racha + "</strong>" +
    " · Récord: <strong>" + record + "</strong>" +
    (ganadas ? " · " + ganadas : "") +
    (siguiente
      ? "<br><small>Aguanta " + (siguiente.empates - racha) +
        " más para " + siguiente.nombre + "</small>"
      : "<br><small>Eres una leyenda. Nadie llega tan lejos.</small>");
}

/* ---------- Cerebro de la máquina ---------- */

function elegirJugadaMaquina() {
  const libres = casillasLibres(tablero);
  const nivel = nivelEl.value;

  if (nivel === "facil") {
    if (Math.random() < 0.5) return alAzar(libres);
    return mejorJugada(false);
  }

  if (nivel === "medio") {
    // 1) Si puede ganar ya, gana. 2) Si tú vas a ganar, te bloquea.
    // 3) Si no, juega al azar (por eso se le pueden hacer trampas).
    const ganar = jugadaQueCompleta(MAQUINA);
    if (ganar !== null) return ganar;
    const bloquear = jugadaQueCompleta(TU);
    if (bloquear !== null) return bloquear;
    return alAzar(libres);
  }

  if (nivel === "dificil") {
    // Casi perfecta: 1 de cada 8 jugadas se despista
    if (Math.random() < 0.125) return alAzar(libres);
    return mejorJugada(false);
  }

  // Imposible: perfecta y, entre las mejores, la más tramposa
  return mejorJugada(true);
}

// Busca una casilla que complete tres en raya para "ficha"
function jugadaQueCompleta(ficha) {
  for (const i of casillasLibres(tablero)) {
    tablero[i] = ficha;
    const gana = buscarGanador(tablero);
    tablero[i] = null;
    if (gana) return i;
  }
  return null;
}

// Elige la jugada con mejor puntuación según minimax.
// Si hay empate entre varias, "tramposa" elige la que deja
// más respuestas tuyas que pierden (más formas de equivocarte).
function mejorJugada(tramposa) {
  const libres = casillasLibres(tablero);
  let mejorPuntuacion = -Infinity;
  let candidatas = [];

  for (const i of libres) {
    tablero[i] = MAQUINA;
    const puntuacion = minimax(tablero, false, 0);
    tablero[i] = null;
    if (puntuacion > mejorPuntuacion) {
      mejorPuntuacion = puntuacion;
      candidatas = [i];
    } else if (puntuacion === mejorPuntuacion) {
      candidatas.push(i);
    }
  }

  if (!tramposa) return alAzar(candidatas);

  let masTrampas = -1;
  let elegidas = [];
  for (const i of candidatas) {
    tablero[i] = MAQUINA;
    const trampas = contarTrampas();
    tablero[i] = null;
    if (trampas > masTrampas) {
      masTrampas = trampas;
      elegidas = [i];
    } else if (trampas === masTrampas) {
      elegidas.push(i);
    }
  }
  return alAzar(elegidas);
}

// Cuenta cuántas de tus posibles respuestas te llevan a perder
function contarTrampas() {
  let trampas = 0;
  for (const j of casillasLibres(tablero)) {
    tablero[j] = TU;
    if (!buscarGanador(tablero) && minimax(tablero, true, 0) > 0) trampas++;
    tablero[j] = null;
  }
  return trampas;
}

// Minimax: la máquina imagina todas las partidas posibles
// y elige la que mejor le sale suponiendo que tú también juegas bien.
function minimax(t, turnoDeMaquina, profundidad) {
  const resultado = buscarGanador(t);
  if (resultado) {
    // Ganar pronto vale más que ganar tarde
    return resultado.ganador === MAQUINA ? 10 - profundidad : profundidad - 10;
  }
  const libres = casillasLibres(t);
  if (libres.length === 0) return 0; // empate

  let mejor = turnoDeMaquina ? -Infinity : Infinity;
  for (const i of libres) {
    t[i] = turnoDeMaquina ? MAQUINA : TU;
    const valor = minimax(t, !turnoDeMaquina, profundidad + 1);
    t[i] = null;
    mejor = turnoDeMaquina ? Math.max(mejor, valor) : Math.min(mejor, valor);
  }
  return mejor;
}

/* ---------- Nueva partida ---------- */

function nuevaPartida() {
  partidaId++;
  const id = partidaId;
  tablero = Array(9).fill(null);
  terminado = false;
  turnoMaquina = false;
  rayaEl.innerHTML = "";
  resultadoEl.hidden = true;
  Vida.quitarFinal(resultadoEl);
  Robot.cara("normal");
  casillas.forEach(function (c) {
    c.innerHTML = "";
    c.className = "casilla";
    c.setAttribute("aria-label", "Casilla " + (casillas.indexOf(c) + 1));
    c.disabled = false;
  });
  piqueEl.textContent = "";
  document.body.dataset.nivel = nivelEl.value;
  actualizarAmbiente();
  pintarRacha();

  if (esImposible()) {
    // En Imposible empieza la máquina, en una esquina (la apertura más traicionera)
    turnoMaquina = true;
    mensajeEl.textContent = "La máquina empieza…";
    piqueEl.textContent = "A ver cuánto aguantas.";
    Robot.cara("piensa");
    setTimeout(function () {
      if (id !== partidaId) return;
      poner(alAzar([0, 2, 6, 8]), MAQUINA);
      turnoMaquina = false;
      Robot.cara("normal");
      mensajeEl.textContent = "Te toca: pon tu " + TU;
    }, 800);
  } else {
    mensajeEl.textContent = "Te toca: pon tu " + TU;
  }
}

// Si abandonas una partida empezada, pierdes la racha (¡nada de trampas!)
function abandonarYEmpezar() {
  if (!terminado && tablero.includes(TU)) {
    if (document.body.dataset.nivel === "imposible") racha = 0;
    else victorias[document.body.dataset.nivel] = 0;
  }
  nuevaPartida();
}

botonReiniciar.addEventListener("click", abandonarYEmpezar);
// Teclado: 1 a 9 son las casillas, en el orden en que se leen. Intro, otra partida
document.addEventListener("keydown", function (e) {
  if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || document.activeElement === nivelEl) return;
  if (/^[1-9]$/.test(e.key)) jugadaHumana(Number(e.key) - 1);
  else if (e.key === "Enter" && terminado && performance.now() - acabadoEn > 500 && !(e.target.closest && e.target.closest("button:not(:disabled), a"))) nuevaPartida();
});
// Al cambiar de nivel empieza una partida nueva
nivelEl.addEventListener("change", abandonarYEmpezar);

nuevaPartida();
