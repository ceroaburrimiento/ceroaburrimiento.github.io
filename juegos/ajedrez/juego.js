/* =========================================================
   AJEDREZ (la pantalla). Las reglas y la máquina están en motor.js
   - Toca una pieza: se ven sus jugadas. Toca la casilla: se mueve.
   - Contra la máquina (Fácil, Normal, Difícil) o 2 jugadores.
   - Con jaque, el rey brilla en rojo y la pantalla se tensa.
   - Récord: victorias contra la máquina.
   ========================================================= */

const NIVELES = {
  facil: { profundidad: 1, tiempo: 300, ruido: 120, quietud: false },
  normal: { profundidad: 2, tiempo: 800, ruido: 25, quietud: true },
  dificil: { profundidad: 4, tiempo: 1500, ruido: 0, quietud: true },
};
const NOMBRE_NIVEL = { facil: "Fácil", normal: "Normal", dificil: "Difícil" };
// Símbolos de las piezas (︎ evita que el móvil las pinte como emoji)
const SIMBOLO = { K: "♚", Q: "♛", R: "♜", B: "♝", N: "♞", P: "♟" };
const NOMBRE_PIEZA = { Q: "Dama", R: "Torre", B: "Alfil", N: "Caballo" };

// Elementos de la página
const tableroEl = document.getElementById("tablero");
const letrasEl = document.getElementById("letras");
const numerosEl = document.getElementById("numeros");
const turnoEl = document.getElementById("turno");
const ventajaEl = document.getElementById("ventaja");
const recordEl = document.getElementById("record");
const mensajeEl = document.getElementById("mensaje");
const jugadasEl = document.getElementById("jugadas");
const comidasArribaEl = document.getElementById("comidas-arriba");
const comidasAbajoEl = document.getElementById("comidas-abajo");
const modoEl = document.getElementById("modo");
const colorEl = document.getElementById("color");
const coronarEl = document.getElementById("coronar");
const opcionesCoronarEl = document.getElementById("opciones-coronar");
const botonDeshacer = document.getElementById("deshacer");

// Estado
let e;                 // la posición actual
let historial = [];    // posiciones anteriores (para deshacer)
let nombres = [];      // jugadas hechas (Cf3, exd5…)
let ultima = null;     // última jugada
let elegida = -1;      // casilla elegida
let jugadasElegida = [];
let humano = "w";      // color del jugador (contra la máquina)
let girado = false;
let terminado = false;
let esperaMaquina = null;

function simbolo(p) {
  return SIMBOLO[Ajedrez.tipo(p)] + "︎";
}

function contraMaquina() { return modoEl.value !== "amigos"; }
function nombreColor(c) { return c === "w" ? "Blancas" : "Negras"; }

/* ---------- Crear el tablero (una vez) ---------- */

const casillasEl = [];
for (let k = 0; k < 64; k++) {
  const b = document.createElement("button");
  b.className = "casilla";
  b.addEventListener("click", function () { tocar(Number(b.dataset.i)); });
  tableroEl.appendChild(b);
  casillasEl.push(b);
}

// Casilla real que se ve en la posición "k" de la pantalla
function casillaEn(k) { return girado ? 63 - k : k; }

function pintarCoordenadas() {
  letrasEl.innerHTML = "";
  numerosEl.innerHTML = "";
  for (let k = 0; k < 8; k++) {
    letrasEl.insertAdjacentHTML("beforeend", "<span>" + "abcdefgh"[girado ? 7 - k : k] + "</span>");
    numerosEl.insertAdjacentHTML("beforeend", "<span>" + (girado ? k + 1 : 8 - k) + "</span>");
  }
}

/* ---------- Partida ---------- */

function nuevaPartida() {
  clearTimeout(esperaMaquina);
  esperaMaquina = null; // sin esto, el tablero se quedaba bloqueado
  tableroEl.classList.remove("pensando");
  e = Ajedrez.inicial();
  historial = [];
  nombres = [];
  ultima = null;
  elegida = -1;
  jugadasElegida = [];
  terminado = false;
  coronarEl.classList.add("oculto");
  document.getElementById("eleccion-color").classList.toggle("oculto", !contraMaquina());
  humano = colorEl.value === "azar" ? (Math.random() < 0.5 ? "w" : "b") : colorEl.value;
  if (!contraMaquina()) humano = "w";
  girado = contraMaquina() && humano === "b";
  pintarCoordenadas();
  pintar();
  pintarRecord();
  Efectos.alarma(false);
  Efectos.ambiente("var(--ambar)", 0.05);
  if (contraMaquina() && humano === "b") {
    mensajeEl.textContent = "Juegas con negras. Empieza la máquina…";
    pedirJugadaMaquina();
  } else {
    mensajeEl.textContent = contraMaquina() ? "Te toca: mueve una pieza blanca" : "Empiezan las blancas";
  }
}

function pintarRecord() {
  recordEl.textContent = Number(localStorage.getItem("ajedrez-victorias")) || 0;
}

/* ---------- Dibujar ---------- */

function pintar(animar) {
  const jaque = Ajedrez.enJaque(e) ? Ajedrez.casillaRey(e.t, e.turno) : -1;
  const destinos = {};
  jugadasElegida.forEach(function (m) { destinos[m.a] = m; });

  for (let k = 0; k < 64; k++) {
    const i = casillaEn(k);
    const el = casillasEl[k];
    el.dataset.i = i;
    const fila = i >> 3, col = i & 7;
    let clase = "casilla" + ((fila + col) % 2 === 0 ? " clara" : "");
    if (ultima && (i === ultima.de || i === ultima.a)) clase += " ultima";
    if (i === elegida) clase += " elegida";
    if (destinos[i]) clase += " destino" + (destinos[i].captura ? " come" : "");
    if (i === jaque) clase += " jaque";
    el.className = clase;
    const p = e.t[i];
    el.innerHTML = p ? '<span class="pieza ' + (Ajedrez.colorDe(p) === "w" ? "blanca" : "negra") + '">' + simbolo(p) + "</span>" : "";
    el.setAttribute("aria-label", Ajedrez.casilla(i) + (p ? ": " + (Ajedrez.colorDe(p) === "w" ? "blanca " : "negra ") + Ajedrez.tipo(p) : ""));
  }

  // La pieza que se acaba de mover llega deslizándose
  if (animar && ultima) {
    const desde = casillasEl[girado ? 63 - ultima.de : ultima.de].getBoundingClientRect();
    const hasta = casillasEl[girado ? 63 - ultima.a : ultima.a];
    const pieza = hasta.querySelector(".pieza");
    if (pieza) {
      const h = hasta.getBoundingClientRect();
      pieza.style.transition = "none";
      pieza.style.transform = "translate(" + (desde.left - h.left) + "px," + (desde.top - h.top) + "px)";
      void pieza.offsetWidth;
      pieza.style.transition = "";
      pieza.style.transform = "";
    }
  }

  turnoEl.textContent = nombreColor(e.turno);
  pintarMaterial();
  jugadasEl.textContent = nombres.length ? nombresConNumero().slice(-4).join("  ") : "";
  botonDeshacer.disabled = !historial.length || (contraMaquina() && esperaMaquina !== null);
}

function nombresConNumero() {
  return nombres.map(function (n, k) { return k % 2 === 0 ? (k / 2 + 1) + ". " + n : n; });
}

// Piezas comidas y quién va ganando en material
function pintarMaterial() {
  const inicio = { P: 8, N: 2, B: 2, R: 2, Q: 1 };
  let blancas = 0, negras = 0;
  const quedan = { w: { P: 0, N: 0, B: 0, R: 0, Q: 0 }, b: { P: 0, N: 0, B: 0, R: 0, Q: 0 } };
  e.t.forEach(function (p) {
    if (!p || Ajedrez.tipo(p) === "K") return;
    const c = Ajedrez.colorDe(p);
    quedan[c][Ajedrez.tipo(p)]++;
    if (c === "w") blancas += Ajedrez.VALOR[Ajedrez.tipo(p)];
    else negras += Ajedrez.VALOR[Ajedrez.tipo(p)];
  });
  function comidas(color) {
    let html = "";
    ["Q", "R", "B", "N", "P"].forEach(function (t) {
      const n = Math.max(0, inicio[t] - quedan[color][t]);
      for (let k = 0; k < n; k++) html += '<span class="' + (color === "w" ? "blanca" : "negra") + '">' + SIMBOLO[t] + "︎</span>";
    });
    return html;
  }
  // Arriba se ven las piezas que ha comido el de arriba (las del de abajo)
  const abajo = girado ? "b" : "w";
  const arriba = abajo === "w" ? "b" : "w";
  comidasArribaEl.innerHTML = comidas(abajo);
  comidasAbajoEl.innerHTML = comidas(arriba);
  const dif = Math.round((blancas - negras) / 100);
  ventajaEl.textContent = dif === 0 ? "=" : (dif > 0 ? "Blancas +" : "Negras +") + Math.abs(dif);
}

/* ---------- Jugar ---------- */

function esMiTurno() {
  if (terminado) return false;
  if (!contraMaquina()) return true;
  return e.turno === humano && esperaMaquina === null;
}

function tocar(i) {
  if (!esMiTurno() || !coronarEl.classList.contains("oculto")) return;
  const opciones = jugadasElegida.filter(function (m) { return m.a === i; });
  if (opciones.length) {
    if (opciones.length > 1) return pedirCoronacion(opciones); // varias = coronación
    return hacerJugada(opciones[0]);
  }
  const p = e.t[i];
  if (p && Ajedrez.colorDe(p) === e.turno && i !== elegida) {
    elegida = i;
    jugadasElegida = Ajedrez.legales(e).filter(function (m) { return m.de === i; });
    Efectos.sonido("clic");
    if (!jugadasElegida.length) mensajeEl.textContent = "Esa pieza no se puede mover ahora";
  } else {
    elegida = -1;
    jugadasElegida = [];
  }
  pintar();
}

function pedirCoronacion(opciones) {
  opcionesCoronarEl.innerHTML = "";
  ["Q", "R", "B", "N"].forEach(function (t) {
    const m = opciones.find(function (o) { return Ajedrez.tipo(o.promo) === t; });
    const b = document.createElement("button");
    b.innerHTML = '<span class="pieza ' + (e.turno === "w" ? "blanca" : "negra") + '">' + SIMBOLO[t] + "︎</span>";
    b.setAttribute("aria-label", NOMBRE_PIEZA[t]);
    b.addEventListener("click", function () {
      coronarEl.classList.add("oculto");
      hacerJugada(m);
    });
    opcionesCoronarEl.appendChild(b);
  });
  coronarEl.classList.remove("oculto");
}

function hacerJugada(m) {
  const nombre = Ajedrez.nombreJugada(e, m);
  historial.push({ e: e, nombres: nombres.slice(), ultima: ultima });
  e = Ajedrez.aplicar(e, m);
  nombres.push(nombre);
  ultima = m;
  elegida = -1;
  jugadasElegida = [];

  const jaque = Ajedrez.enJaque(e);
  pintar(true);
  if (jaque) {
    Efectos.sonido("jaque");
    Efectos.vibrar([40, 40, 40]);
  } else if (m.captura) {
    Efectos.sonido("captura");
    Efectos.vibrar(25);
  } else {
    Efectos.sonido("pieza");
  }
  if (m.captura) {
    const el = casillasEl[girado ? 63 - m.a : m.a].getBoundingClientRect();
    Efectos.chispas(el.left + el.width / 2, el.top + el.height / 2, Ajedrez.colorDe(m.captura) === "w" ? "#33f0ff" : "#ff4fd8");
  }

  const fin = Ajedrez.estadoFinal(e);
  if (fin) return terminar(fin);

  // Tensión: el jaque se nota
  if (jaque) {
    Efectos.ambiente("var(--rojo)", 0.6);
    Efectos.sacudir();
  } else {
    Efectos.ambiente("var(--ambar)", 0.05);
  }

  const quien = nombreColor(m.pieza === m.pieza.toUpperCase() ? "w" : "b");
  if (contraMaquina()) {
    if (e.turno !== humano) {
      mensajeEl.textContent = (jaque ? "¡Jaque! " : "") + "La máquina piensa…";
      pedirJugadaMaquina();
    } else {
      mensajeEl.textContent = jaque ? "⚠️ ¡Jaque! La máquina jugó " + nombre + ". Protege a tu rey" : "La máquina jugó " + nombre + ". Te toca";
    }
  } else {
    mensajeEl.textContent = (jaque ? "⚠️ ¡Jaque a las " + nombreColor(e.turno).toLowerCase() + "! " : quien + " jugaron " + nombre + ". ") + "Turno de las " + nombreColor(e.turno).toLowerCase();
  }
}

function pedirJugadaMaquina() {
  tableroEl.classList.add("pensando");
  botonDeshacer.disabled = true;
  // Una pequeña pausa para que se vea la jugada antes de pensar
  esperaMaquina = setTimeout(function () {
    const m = Ajedrez.mejorJugada(e, NIVELES[modoEl.value]);
    esperaMaquina = null;
    tableroEl.classList.remove("pensando");
    if (m && !terminado) hacerJugada(m);
  }, 900);
}

function deshacer() {
  if (!historial.length || !coronarEl.classList.contains("oculto")) return;
  clearTimeout(esperaMaquina);
  esperaMaquina = null;
  tableroEl.classList.remove("pensando");
  // Contra la máquina se deshace hasta que vuelva a ser tu turno
  do {
    const h = historial.pop();
    e = h.e; nombres = h.nombres; ultima = h.ultima;
  } while (contraMaquina() && e.turno !== humano && historial.length);
  terminado = false;
  elegida = -1;
  jugadasElegida = [];
  Efectos.sonido("clic");
  Efectos.alarma(false);
  Efectos.ambiente("var(--ambar)", 0.05);
  mensajeEl.textContent = "Jugada deshecha. Turno de las " + nombreColor(e.turno).toLowerCase();
  pintar();
  if (contraMaquina() && e.turno !== humano) pedirJugadaMaquina();
}

/* ---------- Final ---------- */

function terminar(fin) {
  terminado = true;
  pintar();
  if (fin.tipo === "mate") {
    const ganador = nombreColor(fin.ganador);
    if (contraMaquina()) {
      if (fin.ganador === humano) {
        const v = (Number(localStorage.getItem("ajedrez-victorias")) || 0) + 1;
        localStorage.setItem("ajedrez-victorias", v);
        const claveNivel = "ajedrez-victorias-" + modoEl.value;
        localStorage.setItem(claveNivel, (Number(localStorage.getItem(claveNivel)) || 0) + 1);
        pintarRecord();
        mensajeEl.textContent = "🏆 ¡Jaque mate! Ganaste a la máquina en " + NOMBRE_NIVEL[modoEl.value];
        Efectos.sonido("record");
        Efectos.confeti(200);
        Efectos.ambiente("var(--verde)", 0.15);
      } else {
        mensajeEl.textContent = "💀 Jaque mate. La máquina gana esta vez";
        Efectos.sonido("perder");
        Efectos.sacudir();
        Efectos.ambiente("var(--rojo)", 0.3);
      }
    } else {
      mensajeEl.textContent = "🏆 ¡Jaque mate! Ganan las " + ganador.toLowerCase();
      Efectos.sonido("ganar");
      Efectos.confeti(160);
      Efectos.ambiente("var(--verde)", 0.15);
    }
  } else {
    const motivo = {
      ahogado: "rey ahogado: no puede moverse sin estar en jaque",
      cincuenta: "50 jugadas seguidas sin comer ni mover un peón",
      repeticion: "la misma posición se ha repetido tres veces",
      material: "no quedan piezas para dar jaque mate",
    }[fin.tipo];
    mensajeEl.textContent = "🤝 Tablas: " + motivo;
    Efectos.sonido("empate");
    Efectos.ambiente("var(--azul)", 0.1);
  }
  botonDeshacer.disabled = !historial.length;
}

/* ---------- Controles ---------- */

botonDeshacer.addEventListener("click", deshacer);
document.getElementById("girar").addEventListener("click", function () {
  girado = !girado;
  Efectos.sonido("clic");
  pintarCoordenadas();
  pintar();
});
document.getElementById("nueva").addEventListener("click", function () {
  Efectos.sonido("clic");
  nuevaPartida();
});
modoEl.addEventListener("change", nuevaPartida);
colorEl.addEventListener("change", nuevaPartida);

nuevaPartida();
