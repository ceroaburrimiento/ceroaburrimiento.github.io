/* =========================================================
   REFLEJOS
   - La zona se pone roja: "Espera…". Tras un tiempo al azar,
     se pone verde: "¡YA!". Toca lo más rápido posible.
   - Si tocas antes de tiempo: "¡Demasiado pronto!" y se repite.
   - 5 intentos por ronda → tu media y una etiqueta (🐢 … ⚡).
   - Difícil: durante la espera hay colores falsos (amarillo, azul)
     para engañarte. Solo vale el VERDE.
   - Corres contra tu mejor toque: el coche azul sale en ese tiempo.
   La pista, el semáforo y los coches están en dibujos.js.
   ========================================================= */

const INTENTOS_POR_RONDA = 5;
const ESPERA_MIN = 1500;  // ms
const ESPERA_MAX = 5000;

// Etiquetas según tu media (en milisegundos)
const ETIQUETAS = [
  { hasta: 200, emoji: "⚡", nombre: "Rayo" },
  { hasta: 250, emoji: "🐆", nombre: "Guepardo" },
  { hasta: 300, emoji: "🦊", nombre: "Zorro" },
  { hasta: 360, emoji: "🐇", nombre: "Conejo" },
  { hasta: 450, emoji: "🐢", nombre: "Tortuga" },
  { hasta: Infinity, emoji: "🦥", nombre: "Perezoso" },
];

// Elementos de la página
const zonaEl = document.getElementById("zona");
const tituloEl = document.getElementById("titulo");
const detalleEl = document.getElementById("detalle");
const intentoEl = document.getElementById("intento");
const recordMediaEl = document.getElementById("record-media");
const recordMejorEl = document.getElementById("record-mejor");
const intentosEl = document.getElementById("intentos");
const nivelEl = document.getElementById("nivel");
const rivalEl = document.getElementById("rival");

const MINIMO = 80; // por debajo de esto no es reflejo, es adivinar: no cuenta
const RIVAL_PRIMERO = 400; // ms del rival mientras no tengas un toque guardado
function msRival() { return Number(localStorage.getItem("reflejos-mejor")) || RIVAL_PRIMERO; }

// Estado
// "inicio", "espera", "ya", "pronto", "resultado", "final"
let estado = "inicio";
let tiempos = [];        // ms de cada intento de la ronda
let momentoVerde = 0;    // cuándo se puso verde
let temporizadores = []; // esperas y trampas programadas
let latido = null;
let inicioEspera = 0;
let bloqueadoHasta = 0;  // tras un resultado, ignora un doble toque sin querer

function claveMedia() {
  return "reflejos-record-" + nivelEl.value;
}

function pintarRecords() {
  const media = localStorage.getItem(claveMedia());
  const mejor = localStorage.getItem("reflejos-mejor");
  recordMediaEl.textContent = media ? media + " ms" : "—";
  recordMejorEl.textContent = mejor ? mejor + " ms" : "—";
  rivalEl.textContent = mejor ? "Tu récord · " + mejor + " ms" : "Rival · " + RIVAL_PRIMERO + " ms";
}

function pintarIntentos() {
  intentosEl.innerHTML = "";
  const mejor = tiempos.length ? Math.min.apply(null, tiempos) : null;
  for (let i = 0; i < INTENTOS_POR_RONDA; i++) {
    const li = document.createElement("li");
    if (i < tiempos.length) {
      // Barra: cuanto más corta, más rápido
      const barra = document.createElement("i");
      barra.style.setProperty("--alto", Math.max(8, Math.min(100, (tiempos[i] - 100) / 4)) + "%");
      barra.className = tiempos[i] < 250 ? "rapido" : tiempos[i] < 360 ? "medio" : "lento";
      const numero = document.createElement("span");
      numero.textContent = tiempos[i];
      li.append(barra, numero);
      li.className = "hecho" + (tiempos[i] === mejor && tiempos.length > 1 ? " mejor" : "");
    } else if (i === tiempos.length && (estado === "espera" || estado === "ya")) {
      li.className = "actual";
      li.innerHTML = "<span>…</span>";
    }
    intentosEl.appendChild(li);
  }
  intentoEl.textContent = Math.min(tiempos.length + 1, INTENTOS_POR_RONDA) + "/" + INTENTOS_POR_RONDA;
}

function ponerZona(clase, titulo, detalle) {
  if (zonaEl.classList.contains("vida-final")) Vida.quitarFinal(zonaEl);
  zonaEl.className = "zona" + (clase ? " " + clase : "");
  tituloEl.innerHTML = titulo;
  detalleEl.innerHTML = detalle || "";
}

function limpiarTemporizadores() {
  temporizadores.forEach(clearTimeout);
  temporizadores = [];
  clearInterval(latido);
  latido = null;
}

/* ---------- Un intento ---------- */

function empezarEspera() {
  limpiarTemporizadores();
  estado = "espera";
  Pista.espera();
  ponerZona("esperando", "Espera…", "Toca cuando se ponga <b>verde</b>");
  pintarIntentos();

  const espera = ESPERA_MIN + Math.random() * (ESPERA_MAX - ESPERA_MIN);
  inicioEspera = performance.now();

  // Latido y tensión que sube mientras esperas
  Efectos.sonido("latido");
  latido = setInterval(function () {
    Efectos.sonido("latido");
    const fraccion = Math.min(1, (performance.now() - inicioEspera) / ESPERA_MAX);
    Efectos.ambiente("var(--rojo)", 0.25 + fraccion * 0.45);
  }, 1000);
  Efectos.ambiente("var(--rojo)", 0.25);

  // Difícil: 0, 1 o 2 colores falsos antes del verde
  if (nivelEl.value === "dificil") {
    const trampas = Math.floor(Math.random() * 3);
    for (let i = 0; i < trampas; i++) {
      const cuando = 500 + Math.random() * (espera - 900);
      temporizadores.push(setTimeout(trampa, cuando));
    }
  }

  temporizadores.push(setTimeout(ponerVerde, espera));
}

function trampa() {
  if (estado !== "espera") return;
  const clase = Math.random() < 0.5 ? "trampa-amarilla" : "trampa-azul";
  ponerZona(clase, "¿YA?", "");
  Pista.luces(clase === "trampa-azul" ? "azul" : "amarilla");
  Efectos.sonido("peligro");
  temporizadores.push(setTimeout(function () {
    if (estado !== "espera") return;
    ponerZona("esperando", "Espera…", "Solo vale el <b>verde</b>");
    Pista.luces(null);
  }, 380));
}

function ponerVerde() {
  if (estado !== "espera") return;
  clearInterval(latido);
  estado = "ya";
  ponerZona("ya", "¡YA!", "");
  Pista.ya(msRival());
  Efectos.sonido("ya");
  Efectos.ambiente("var(--verde)", 0.15);
  // Medimos desde el momento en que el verde llega a la pantalla
  momentoVerde = 0;
  requestAnimationFrame(function (t) {
    momentoVerde = t;
  });
}

function tocar(momento) {
  if (estado !== "ya" && estado !== "espera" && performance.now() < bloqueadoHasta) return;
  if (estado === "inicio" || estado === "resultado" || estado === "pronto") {
    empezarEspera();
  } else if (estado === "final") {
    tiempos = [];
    empezarEspera();
  } else if (estado === "espera") {
    demasiadoPronto();
  } else if (estado === "ya") {
    // Si tocas tan rápido que el verde aún no se ha pintado, cuenta desde ya
    const ms = Math.max(1, Math.round(momento - (momentoVerde || momento)));
    if (ms < MINIMO) demasiadoPronto(true);
    else registrar(ms);
  }
}

function demasiadoPronto(adivinado) {
  limpiarTemporizadores();
  bloqueadoHasta = performance.now() + 400;
  estado = "pronto";
  Pista.pronto();
  ponerZona("pronto", "¡Demasiado pronto!", (adivinado ? "¡Eso ha sido adivinar!" : "Este intento no cuenta.") + "<br>Toca para repetirlo.");
  Efectos.sonido("fallo");
  Efectos.sacudir();
  Efectos.vibrar(60);
  Efectos.ambiente("var(--ambar)", 0.2);
  pintarIntentos();
}

function registrar(ms) {
  limpiarTemporizadores();
  tiempos.push(ms);
  bloqueadoHasta = performance.now() + (tiempos.length === INTENTOS_POR_RONDA ? 900 : 350);
  Efectos.vibrar(15);
  Pista.salir();

  // ¿Mejor toque de siempre?
  const mejorAntes = Number(localStorage.getItem("reflejos-mejor")) || Infinity;
  let nota = "";
  if (ms < mejorAntes) {
    localStorage.setItem("reflejos-mejor", ms);
    nota = "<br>🔥 ¡Tu toque más rápido!";
    Efectos.sonido("estrella");
  } else if (ms > mejorAntes) {
    nota = "<br>Tu récord te gana por " + (ms - mejorAntes) + " ms";
    Efectos.sonido("pareja");
  } else {
    Efectos.sonido("pareja");
  }
  pintarRecords();

  if (tiempos.length < INTENTOS_POR_RONDA) {
    estado = "resultado";
    ponerZona("resultado", ms + " ms", "Toca para el siguiente intento" + nota);
    Efectos.ambiente("var(--cian)", 0.1);
    pintarIntentos();
  } else {
    finalDeRonda();
  }
}

function finalDeRonda() {
  estado = "final";
  const media = Math.round(tiempos.reduce(function (a, b) { return a + b; }, 0) / tiempos.length);
  const etiqueta = ETIQUETAS.find(function (e) { return media < e.hasta; });

  const recordAntes = Number(localStorage.getItem(claveMedia())) || Infinity;
  let extra = "";
  if (media < recordAntes) {
    localStorage.setItem(claveMedia(), media);
    extra = "<br>🏆 ¡Nueva mejor media!";
    Efectos.sonido("record");
    Efectos.confeti(140);
  } else {
    Efectos.sonido("ganar");
  }

  // Lo que falta para el siguiente animal
  const puesto = ETIQUETAS.indexOf(etiqueta);
  const mejor = ETIQUETAS[puesto - 1];
  ponerZona("final", '<span class="etiqueta">' + etiqueta.emoji + "</span><br>" + etiqueta.nombre, "Tu media: <b>" + media + " ms</b>" + extra);
  Vida.final(zonaEl, {
    datos: [["Más rápido", Math.min.apply(null, tiempos) + " ms"], ["Más lento", Math.max.apply(null, tiempos) + " ms"], ["Mejor media", localStorage.getItem(claveMedia()) + " ms"]],
    nota: mejor ? "A " + (media - mejor.hasta + 1) + " ms de: " + mejor.nombre + " " + mejor.emoji : "¡No hay nadie más rápido que tú!",
  });
  Efectos.ambiente("var(--morado)", 0.1);
  pintarRecords();
  pintarIntentos();
  // Al ranking solo va el nivel Normal, para que sea justo
  if (nivelEl.value === "normal" && typeof Ranking !== "undefined") Ranking.mostrar("reflejos", 1000 - media);
}

/* ---------- Controles ---------- */

// pointerdown responde antes que click (importante para medir bien)
zonaEl.addEventListener("pointerdown", function (e) {
  e.preventDefault();
  tocar(e.timeStamp);
});

document.addEventListener("keydown", function (e) {
  if ((e.key === " " || e.key === "Enter") && !e.repeat && document.activeElement !== nivelEl) {
    e.preventDefault();
    tocar(e.timeStamp);
  }
});

// Al cambiar de nivel, ronda nueva
nivelEl.addEventListener("change", function () {
  limpiarTemporizadores();
  tiempos = [];
  estado = "inicio";
  Pista.quieta();
  ponerZona("", "Toca para empezar", nivelEl.value === "dificil"
    ? "Cuidado: habrá colores falsos.<br>Solo vale el <b>verde</b>."
    : "Cuando la pantalla se ponga <b>verde</b>, toca lo más rápido que puedas.");
  Efectos.ambiente("var(--cian)", 0.05);
  pintarRecords();
  pintarIntentos();
});

// Si cambias de pestaña a mitad de espera, el intento se anula
document.addEventListener("visibilitychange", function () {
  if (document.hidden && (estado === "espera" || estado === "ya")) {
    limpiarTemporizadores();
    estado = "pronto";
    Pista.quieta();
    ponerZona("pronto", "En pausa", "Toca para repetir el intento");
  }
});

Efectos.ambiente("var(--cian)", 0.05);
pintarRecords();
pintarIntentos();
