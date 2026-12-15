/* =========================================================
   DOMINÓ (doble 6)
   - 2 jugadores con pozo (7 fichas cada uno, se roba si no puedes)
   - 4 jugadores por parejas (7 fichas cada uno, sin pozo: si no puedes, pasas)
   - Empieza quien tiene el doble más alto.
   - Gana quien se queda sin fichas. Si nadie puede poner (cierre),
     gana quien suma menos puntos (a 4, la pareja que suma menos).
   ========================================================= */

const PAUSA_RIVAL = 500; // antes de que el rival empiece a pensar
const CLAVE_VICTORIAS = "domino-victorias";
const CLAVE_RACHA = "domino-racha";
const CLAVE_RECORD = "domino-record-racha";
// Dónde va cada punto dentro de media ficha (rejilla de 3x3)
const PUNTOS = { 0: [], 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };

const mensajeEl = document.getElementById("mensaje");
const victoriasEl = document.getElementById("victorias");
const rachaEl = document.getElementById("racha");
const recordEl = document.getElementById("record");
const modoSel = document.getElementById("modo");
const nivelSel = document.getElementById("nivel");
const jugadoresEl = document.getElementById("jugadores");
const cadenaEl = document.getElementById("cadena");
const manoEl = document.getElementById("mano");
const botonIzq = document.getElementById("lado-izq");
const botonDer = document.getElementById("lado-der");
const botonRobar = document.getElementById("robar");
const botonPasar = document.getElementById("pasar");
const cartelEl = document.getElementById("cartel");
const cartelTextoEl = document.getElementById("cartel-texto");

let jugadores, manos, pozo, cadena, turno, estado, salida, pasesSeguidos, elegida, ultimaPuesta, faltan;
let partida = 0;
let temporizadores = [];
let chips = [];
let victorias = Number(localStorage.getItem(CLAVE_VICTORIAS)) || 0;
let racha = Number(localStorage.getItem(CLAVE_RACHA)) || 0;
let record = Number(localStorage.getItem(CLAVE_RECORD)) || 0;

function personas() {
  return jugadores === 2
    ? [{ nombre: "Tú", avatar: "😎" }, { nombre: "Robi", avatar: "🤖" }]
    : [{ nombre: "Tú", avatar: "😎" }, { nombre: "Robi", avatar: "🤖" }, { nombre: "Nova", avatar: "🦊" }, { nombre: "Chispa", avatar: "👾" }];
}

function nombreDe(j) {
  const p = personas()[j];
  return p.avatar + " " + p.nombre;
}

function equipo(j) {
  return jugadores === 4 ? j % 2 : j;
}

function texto(f) {
  return "[" + f.a + "|" + f.b + "]";
}

function esperar(ms, accion) {
  const esta = partida;
  temporizadores.push(setTimeout(function () { if (esta === partida) accion(); }, ms));
}

function decir(t) {
  mensajeEl.textContent = t;
}

function mezclar(lista) {
  for (let i = lista.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const t = lista[i];
    lista[i] = lista[j];
    lista[j] = t;
  }
  return lista;
}

/* ---------- Reglas ---------- */

function puntas() {
  return { izq: cadena[0].a, der: cadena[cadena.length - 1].b };
}

function ladosPosibles(f) {
  if (!cadena.length) return ["der"];
  const p = puntas();
  const lados = [];
  if (f.a === p.izq || f.b === p.izq) lados.push("izq");
  if (f.a === p.der || f.b === p.der) lados.push("der");
  return lados;
}

function puedePoner(f) {
  if (salida) return f.id === salida.id;
  return ladosPosibles(f).length > 0;
}

// Pone la ficha girada para que case con la punta
function colocar(f, lado) {
  const nueva = { a: f.a, b: f.b, id: f.id };
  if (!cadena.length) {
    cadena.push(nueva);
  } else if (lado === "der") {
    const d = puntas().der;
    if (nueva.a !== d) { nueva.a = f.b; nueva.b = f.a; }
    cadena.push(nueva);
  } else {
    const iz = puntas().izq;
    if (nueva.b !== iz) { nueva.a = f.b; nueva.b = f.a; }
    cadena.unshift(nueva);
  }
}

function suma(mano) {
  return mano.reduce(function (s, f) { return s + f.a + f.b; }, 0);
}

/* ---------- Partida ---------- */

function nuevaPartida() {
  partida++;
  temporizadores.forEach(clearTimeout);
  temporizadores = [];
  jugadores = Number(modoSel.value);
  const fichas = [];
  let id = 0;
  for (let a = 0; a <= 6; a++) for (let b = a; b <= 6; b++) fichas.push({ a: a, b: b, id: id++ });
  mezclar(fichas);
  manos = [];
  for (let j = 0; j < jugadores; j++) manos.push(fichas.splice(0, 7));
  pozo = fichas;
  cadena = [];
  pasesSeguidos = 0;
  elegida = null;
  ultimaPuesta = null;
  faltan = manos.map(function () { return new Set(); });

  // Sale quien tiene el doble más alto (o, si no hay dobles, la ficha más alta)
  let mejor = null;
  manos.forEach(function (m, j) {
    m.forEach(function (f) {
      const valor = (f.a === f.b ? 100 : 0) + f.a + f.b;
      if (!mejor || valor > mejor.valor) mejor = { valor: valor, j: j, f: f };
    });
  });
  salida = mejor.f;
  turno = mejor.j;
  estado = "jugando";
  cartelEl.classList.add("oculto");
  crearChips();
  pintar();
  if (turno === 0) decir("Sales tú: pon el " + texto(salida));
  else decir(nombreDe(turno) + " sale con el " + texto(salida));
  empezarTurno();
}

function crearChips() {
  jugadoresEl.innerHTML = "";
  chips = [];
  // A 4: izquierda Chispa, enfrente Nova (tu pareja), derecha Robi
  const orden = jugadores === 2 ? [1] : [3, 2, 1];
  orden.forEach(function (j) {
    const p = personas()[j];
    const el = document.createElement("div");
    el.className = "jugador" + (jugadores === 4 && j === 2 ? " pareja" : "");
    el.innerHTML = '<span class="avatar">' + p.avatar + '</span><span class="nombre">' + p.nombre +
      (jugadores === 4 && j === 2 ? " <small>pareja</small>" : "") + '</span><span class="cuantas"><b>7</b> <i>fichas</i></span>';
    jugadoresEl.appendChild(el);
    chips[j] = el;
  });
}

function empezarTurno() {
  if (estado === "fin") return;
  estado = "jugando";
  elegida = null;
  pintar();
  if (turno !== 0) {
    esperar(PAUSA_RIVAL, jugarRival);
    if (!mensajeEl.dataset.fijo) decir("Turno de " + nombreDe(turno));
    delete mensajeEl.dataset.fijo;
    return;
  }
  if (manos[0].some(puedePoner)) {
    if (!salida && !mensajeEl.dataset.fijo) decir("Te toca: pon una ficha que brille");
  } else if (pozo.length) {
    decir("No puedes poner: roba del pozo");
  } else {
    decir("No puedes poner ninguna ficha: pasas");
  }
  delete mensajeEl.dataset.fijo;
}

function decirFijo(t) {
  decir(t);
  mensajeEl.dataset.fijo = "1";
}

function tocarFicha(i) {
  if (estado !== "jugando" || turno !== 0) return;
  const f = manos[0][i];
  if (!puedePoner(f)) {
    Efectos.sonido("fallo");
    return;
  }
  const lados = ladosPosibles(f);
  const p = cadena.length ? puntas() : null;
  if (lados.length === 2 && p.izq !== p.der && !(f.a === f.b)) {
    // Cabe por los dos lados: elige dónde
    elegida = f;
    pintar();
    decir("¿Dónde la pones?");
    return;
  }
  ponerFicha(0, f, lados[0]);
}

function elegirLado(lado) {
  if (!elegida) return;
  const f = elegida;
  elegida = null;
  ponerFicha(0, f, lado);
}

function ponerFicha(j, f, lado) {
  manos[j].splice(manos[j].indexOf(f), 1);
  colocar(f, lado);
  salida = null;
  ultimaPuesta = f.id;
  pasesSeguidos = 0;
  Efectos.sonido("pieza");
  if (f.a === f.b) Efectos.vibrar(20);
  decirFijo(j === 0 ? "Pones el " + texto(f) : nombreDe(j) + " pone el " + texto(f));
  if (!manos[j].length) {
    pintar();
    terminar(equipo(j), "domino", j);
    return;
  }
  turno = (turno + 1) % jugadores;
  estado = "espera"; // para ver la jugada antes del siguiente turno
  esperar(j === 0 ? 300 : 1300, empezarTurno);
  pintar();
}

function robarTu() {
  if (estado !== "jugando" || turno !== 0 || !pozo.length || manos[0].some(puedePoner)) return;
  const f = pozo.pop();
  manos[0].push(f);
  Efectos.sonido("carta");
  if (puedePoner(f)) decir("Has robado el " + texto(f) + ": ¡ya puedes ponerla!");
  else if (pozo.length) decir("Has robado el " + texto(f) + ". Sigue robando");
  else decir("Has robado el " + texto(f) + ". El pozo está vacío: pasas");
  pintar();
}

function pasar(j) {
  if (j === 0 && (estado !== "jugando" || turno !== 0)) return;
  const p = puntas();
  faltan[j].add(p.izq);
  faltan[j].add(p.der);
  pasesSeguidos++;
  bocadillo(j, "Paso");
  Efectos.sonido("tic");
  decirFijo(j === 0 ? "Pasas" : nombreDe(j) + " pasa");
  if (pasesSeguidos >= jugadores) {
    cierre();
    return;
  }
  turno = (turno + 1) % jugadores;
  estado = "espera"; // para ver la jugada antes del siguiente turno
  esperar(1300, empezarTurno);
  pintar();
}

function bocadillo(j, t) {
  const sitio = j === 0 ? botonPasar.parentElement : chips[j];
  if (!sitio) return;
  const b = document.createElement("span");
  b.className = "bocadillo";
  b.textContent = t;
  if (j === 0) b.style.top = "-26px";
  sitio.style.position = "relative";
  sitio.appendChild(b);
  setTimeout(function () { b.remove(); }, 1500);
}

/* ---------- La máquina ---------- */

function jugarRival() {
  if (estado !== "jugando" || turno === 0) return;
  const j = turno;
  // 1) Piensa: como una persona, tarda más cuantas más opciones tiene
  if (chips[j]) chips[j].classList.add("pensando");
  decir(nombreDe(j) + " está pensando…");
  const opciones = manos[j].filter(puedePoner).length;
  const piensa = opciones === 0 ? 900 + Math.random() * 600
    : opciones === 1 ? 1000 + Math.random() * 700
    : 1500 + Math.random() * 1500 + opciones * 150;
  esperar(piensa, function () { robarRival(j, 0); });
}

// 2) Si no puede poner, roba del pozo de una en una
function robarRival(j, robadas) {
  if (!manos[j].some(puedePoner) && pozo.length) {
    manos[j].push(pozo.pop());
    robadas++;
    Efectos.sonido("carta");
    decir(nombreDe(j) + " roba del pozo (" + robadas + ")");
    pintar();
    if (chips[j]) chips[j].classList.add("pensando");
    esperar(750, function () { robarRival(j, robadas); });
    return;
  }
  if (chips[j]) chips[j].classList.remove("pensando");
  const jugadas = [];
  manos[j].forEach(function (f) {
    if (!puedePoner(f)) return;
    ladosPosibles(f).forEach(function (lado) { jugadas.push({ f: f, lado: lado }); });
  });
  if (!jugadas.length) {
    pasar(j);
    return;
  }
  // 3) Pone la ficha
  const elegidaIA = elegirJugada(j, jugadas);
  esperar(robadas ? 500 : 0, function () { ponerFicha(j, elegidaIA.f, elegidaIA.lado); });
}

function elegirJugada(j, jugadas) {
  const nivel = nivelSel.value;
  if (nivel === "facil") return jugadas[Math.floor(Math.random() * jugadas.length)];
  const siguiente = (j + 1) % jugadores;
  const pareja = jugadores === 4 ? (j + 2) % 4 : -1;
  let mejor = jugadas[0];
  let mejorPuntos = -Infinity;
  jugadas.forEach(function (x) {
    const f = x.f;
    let p = f.a + f.b + (f.a === f.b ? 3 : 0);
    if (nivel === "dificil" && cadena.length) {
      // El número que queda en la punta después de ponerla
      const punta = x.lado === "der" ? puntas().der : puntas().izq;
      const queda = f.a === punta ? f.b : f.a;
      const resto = manos[j].filter(function (g) { return g !== f && (g.a === queda || g.b === queda); }).length;
      p += resto * 2;                                   // que yo pueda seguir
      if (faltan[siguiente].has(queda)) p += 6;         // el siguiente no tiene ese número
      if (pareja >= 0 && faltan[pareja].has(queda)) p -= 4; // y que mi pareja sí pueda
    }
    p += Math.random() * (nivel === "normal" ? 3 : 0.5);
    if (p > mejorPuntos) {
      mejorPuntos = p;
      mejor = x;
    }
  });
  return mejor;
}

/* ---------- Final ---------- */

function cierre() {
  const sumas = manos.map(suma);
  let ganador;
  if (jugadores === 4) {
    const a = sumas[0] + sumas[2];
    const b = sumas[1] + sumas[3];
    ganador = a === b ? null : a < b ? 0 : 1;
    decir("¡Cierre! Vosotros sumáis " + a + " y ellos " + b);
  } else {
    ganador = sumas[0] === sumas[1] ? null : sumas[0] < sumas[1] ? 0 : 1;
    decir("¡Cierre! Tú sumas " + sumas[0] + " y Robi " + sumas[1]);
  }
  terminar(ganador, "cierre");
}

function terminar(ganador, como, quien) {
  estado = "fin";
  temporizadores.forEach(clearTimeout);
  temporizadores = [];
  pintar();
  let t;
  if (ganador === equipo(0)) {
    victorias++;
    racha++;
    const nuevo = racha > record;
    if (nuevo) record = racha;
    Efectos.sonido(nuevo && racha > 1 ? "record" : "ganar");
    Efectos.confeti(nuevo && racha > 1 ? 200 : 140);
    if (como === "domino") t = quien === 0 ? "¡Dominó! 🏆\nHas ganado" : "¡Dominó de Nova! 🏆\nGanáis la pareja";
    else t = jugadores === 4 ? "¡Ganáis por cierre! 🏆" : "¡Ganas por cierre! 🏆";
    if (racha > 1) t += "\nRacha de " + racha;
  } else if (ganador === null) {
    Efectos.sonido("empate");
    t = "Empate por cierre";
  } else {
    racha = 0;
    Efectos.sonido("perder");
    if (como === "domino") t = nombreDe(quien) + " gana\n¡Dominó!";
    else t = jugadores === 4 ? "Ganan Robi y Chispa\npor cierre" : "Gana Robi por cierre";
  }
  localStorage.setItem(CLAVE_VICTORIAS, victorias);
  localStorage.setItem(CLAVE_RACHA, racha);
  localStorage.setItem(CLAVE_RECORD, record);
  pintarMarcador();
  cartelTextoEl.textContent = t;
  esperar(900, function () { cartelEl.classList.remove("oculto"); });
}

/* ---------- Pintar ---------- */

function crearFicha(a, b, vertical) {
  const el = document.createElement("div");
  el.className = "ficha" + (vertical ? " vertical" : "");
  [a, b].forEach(function (n) {
    const mitad = document.createElement("div");
    mitad.className = "mitad n" + n;
    PUNTOS[n].forEach(function (k) {
      const p = document.createElement("span");
      p.className = "punto";
      p.style.left = [25, 50, 75][k % 3] + "%";
      p.style.top = [25, 50, 75][Math.floor(k / 3)] + "%";
      mitad.appendChild(p);
    });
    el.appendChild(mitad);
  });
  el.setAttribute("aria-label", "Ficha " + a + " y " + b);
  return el;
}

function pintarMarcador() {
  victoriasEl.textContent = victorias;
  rachaEl.textContent = racha;
  recordEl.textContent = record;
}

// La cadena va en filas en zigzag (como una serpiente) para que quepa
function pintarCadena() {
  cadenaEl.innerHTML = "";
  const ancho = cadenaEl.clientWidth;
  if (!cadena.length) {
    cadenaEl.style.height = "150px";
    cadenaEl.innerHTML = '<div class="vacia">La mesa está vacía</div>';
    return;
  }
  const alturaMax = innerWidth < 500 ? 300 : 340;
  let u = innerWidth < 500 ? 22 : 28;
  let filas;
  const hueco = 3;
  for (;;) {
    filas = [[]];
    let x = 0;
    cadena.forEach(function (f) {
      const w = f.a === f.b ? u : 2 * u;
      if (x + w > ancho && filas[filas.length - 1].length) {
        filas.push([]);
        x = 0;
      }
      filas[filas.length - 1].push(f);
      x += w + hueco;
    });
    if (filas.length * (2 * u + 8) <= alturaMax || u <= 14) break;
    u -= 1;
  }
  const alto = 2 * u + 8;
  cadenaEl.style.height = Math.max(150, filas.length * alto) + "px";
  const arriba = Math.max(0, (150 - filas.length * alto) / 2);
  filas.forEach(function (fila, r) {
    const anchoFila = fila.reduce(function (s, f) { return s + (f.a === f.b ? u : 2 * u) + hueco; }, -hueco);
    const izquierda = filas.length === 1 ? (ancho - anchoFila) / 2 : 0;
    const haciaIzq = r % 2 === 1;
    let x = haciaIzq ? ancho : izquierda;
    fila.forEach(function (f) {
      const doble = f.a === f.b;
      const w = doble ? u : 2 * u;
      const h = doble ? 2 * u : u;
      // En las filas que van hacia la izquierda, la ficha se ve al revés
      const el = haciaIzq ? crearFicha(f.b, f.a, doble) : crearFicha(f.a, f.b, doble);
      el.style.setProperty("--u", u + "px");
      if (haciaIzq) x -= w;
      el.style.left = x + "px";
      el.style.top = arriba + r * alto + (2 * u - h) / 2 + 4 + "px";
      if (!haciaIzq) x += w + hueco;
      else x -= hueco;
      if (f === cadena[0] || f === cadena[cadena.length - 1]) el.classList.add("punta");
      if (f.id === ultimaPuesta) el.classList.add("nueva");
      cadenaEl.appendChild(el);
    });
  });
}

function pintar() {
  for (let j = 1; j < jugadores; j++) {
    chips[j].classList.toggle("turno", turno === j && estado !== "fin");
    const n = manos[j].length;
    chips[j].querySelector(".cuantas").innerHTML = "<b>" + n + "</b> <i>" + (n === 1 ? "ficha" : "fichas") + "</i>";
  }

  pintarCadena();

  const tuTurno = estado === "jugando" && turno === 0;
  const hayJugada = manos[0].some(puedePoner);
  botonRobar.classList.toggle("oculto", !(tuTurno && !hayJugada && pozo.length > 0));
  botonRobar.textContent = "Robar del pozo (" + pozo.length + ")";
  botonPasar.classList.toggle("oculto", !(tuTurno && !hayJugada && pozo.length === 0));
  if (elegida && cadena.length) {
    const p = puntas();
    botonIzq.textContent = "◀ Junto al " + p.izq;
    botonDer.textContent = "Junto al " + p.der + " ▶";
  }
  botonIzq.classList.toggle("oculto", !elegida);
  botonDer.classList.toggle("oculto", !elegida);

  manos[0].sort(function (x, y) { return x.a + x.b - (y.a + y.b) || x.a - y.a; });
  manoEl.innerHTML = "";
  manoEl.classList.toggle("tu-turno", tuTurno);
  manos[0].forEach(function (f, i) {
    const el = crearFicha(f.a, f.b, true);
    if (tuTurno && puedePoner(f)) el.classList.add("jugable");
    if (f === elegida) el.classList.add("elegida");
    el.addEventListener("click", function () { tocarFicha(i); });
    manoEl.appendChild(el);
  });

  const menos = Math.min.apply(null, manos.map(function (m) { return m.length; }));
  Efectos.ambiente("var(--verde)", menos <= 1 ? 0.6 : menos <= 2 ? 0.4 : 0.12);
}

/* ---------- Controles ---------- */

botonIzq.addEventListener("click", function () { elegirLado("izq"); });
botonDer.addEventListener("click", function () { elegirLado("der"); });
botonRobar.addEventListener("click", robarTu);
botonPasar.addEventListener("click", function () { pasar(0); });
document.getElementById("nueva").addEventListener("click", function () { Efectos.sonido("clic"); nuevaPartida(); });
modoSel.addEventListener("change", nuevaPartida);
nivelSel.addEventListener("change", nuevaPartida);
cartelEl.addEventListener("click", nuevaPartida);
window.addEventListener("resize", function () { if (manos) pintar(); });

pintarMarcador();
nuevaPartida();
