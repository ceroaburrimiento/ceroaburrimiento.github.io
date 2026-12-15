/* =========================================================
   PARCHÍS (reglas de España)
   - 68 casillas. Cada color sale de su casilla de salida y da
     la vuelta hasta su pasillo (7 casillas) y la meta.
   - Sales de casa con un 5 (obligatorio si puedes).
   - El 6 repite. Si no te quedan fichas en casa, el 6 cuenta 7.
     Tres seises seguidos: la última ficha movida vuelve a casa.
   - Comer: cuentas 20 con cualquier ficha. Llegar a la meta: 10.
   - Barrera: 2 fichas del mismo color juntas; nadie pasa.
     Con un 6, si tienes barrera, tienes que abrirla.
   - En los seguros (círculos) no se come.
   - Para llegar a la meta hace falta el número exacto.

   "avance" de una ficha: -1 en casa, 0 en su salida, 63 en la
   entrada de su pasillo, 64..70 en el pasillo y 71 en la meta.
   ========================================================= */

const META = 71;
const ULTIMA_DEL_CIRCUITO = 63;
const SEGUROS = [5, 12, 17, 22, 29, 34, 39, 46, 51, 56, 63, 68];

const COLORES = {
  amarillo: { nombre: "Amarillo", hex: "#ffd23f", salida: 5, casa: [14.5, 14.5], giro: [0, 1] },
  azul: { nombre: "Azul", hex: "#3da9ff", salida: 22, casa: [14.5, 4.5], giro: [1, 0] },
  rojo: { nombre: "Rojo", hex: "#ff3b4e", salida: 39, casa: [4.5, 4.5], giro: [0, -1] },
  verde: { nombre: "Verde", hex: "#2dfc9b", salida: 56, casa: [4.5, 14.5], giro: [-1, 0] },
};
const ORDEN = ["amarillo", "azul", "rojo", "verde"]; // el turno va en este orden

/* ---------- El tablero: dónde está cada casilla (columna, fila) ---------- */

// Las 68 casillas en orden, empezando por la 1
const CIRCUITO = (function () {
  const lista = [];
  const tramo = function (desde, hasta, fijo, vertical) {
    const paso = hasta >= desde ? 1 : -1;
    for (let v = desde; v !== hasta + paso; v += paso) lista.push(vertical ? [fijo, v] : [v, fijo]);
  };
  tramo(18, 11, 10, true);  // brazo de abajo, columna derecha, hacia arriba (1-8)
  tramo(11, 18, 10, false); // brazo derecho, fila de abajo, hacia la derecha (9-16)
  lista.push([18, 9]);      // 17
  tramo(18, 11, 8, false);  // brazo derecho, fila de arriba (18-25)
  tramo(7, 0, 10, true);    // brazo de arriba, columna derecha, hacia arriba (26-33)
  lista.push([9, 0]);       // 34
  tramo(0, 7, 8, true);     // brazo de arriba, columna izquierda, hacia abajo (35-42)
  tramo(7, 0, 8, false);    // brazo izquierdo, fila de arriba (43-50)
  lista.push([0, 9]);       // 51
  tramo(0, 7, 10, false);   // brazo izquierdo, fila de abajo (52-59)
  tramo(11, 18, 8, true);   // brazo de abajo, columna izquierda, hacia abajo (60-67)
  lista.push([9, 18]);      // 68
  return lista;
})();

// Pasillo de cada color (7 casillas, de fuera hacia el centro)
function casillaPasillo(color, n) { // n de 1 a 7
  if (color === "amarillo") return [9, 18 - n];
  if (color === "azul") return [18 - n, 9];
  if (color === "rojo") return [9, n];
  return [n, 9];
}

function numeroCasilla(color, avance) {
  return ((COLORES[color].salida - 1 + avance) % 68) + 1;
}

function esSeguro(n) { return SEGUROS.indexOf(n) >= 0; }

/* ---------- Estado ---------- */

let jugadores = [];      // [{ color, maquina }]
let fichas = {};         // fichas[color] = [avance, avance, avance, avance]
let turno = 0;           // índice en jugadores
let partidaId = 0;       // cambia al empezar otra partida (para cortar la anterior)
let terminada = false;

/* ---------- Reglas ---------- */

// Fichas que hay en una casilla del circuito
function ocupantes(n) {
  const lista = [];
  jugadores.forEach(function (j) {
    fichas[j.color].forEach(function (a, i) {
      if (a >= 0 && a <= ULTIMA_DEL_CIRCUITO && numeroCasilla(j.color, a) === n) lista.push({ color: j.color, i: i });
    });
  });
  return lista;
}

function esBarrera(n) {
  const o = ocupantes(n);
  return o.length === 2 && o[0].color === o[1].color;
}

function enCasa(color) {
  return fichas[color].filter(function (a) { return a < 0; }).length;
}

// Todas las jugadas posibles de un color con "n" pasos
// (esDado = true si viene del dado; false si es un premio de 20 o 10)
function jugadasPosibles(color, n, esDado) {
  const lista = [];
  fichas[color].forEach(function (a, i) {
    if (a === META) return;
    if (a < 0) {
      if (!esDado || n !== 5) return;
      const s = COLORES[color].salida;
      const o = ocupantes(s);
      let come = null;
      if (o.length >= 2) {
        const rivales = o.filter(function (x) { return x.color !== color; });
        if (!rivales.length) return; // dos fichas tuyas: no cabes
        come = rivales[rivales.length - 1]; // al salir, te comes al de tu salida
      }
      lista.push({ color: color, i: i, desde: a, hasta: 0, come: come, sale: true });
      return;
    }
    const b = a + n;
    if (b > META) return; // hace falta el número exacto
    // Las barreras no se pueden pasar
    for (let paso = a + 1; paso <= Math.min(b, ULTIMA_DEL_CIRCUITO); paso++) {
      if (esBarrera(numeroCasilla(color, paso))) return;
    }
    let come = null;
    if (b <= ULTIMA_DEL_CIRCUITO) {
      const s = numeroCasilla(color, b);
      const o = ocupantes(s);
      if (o.length >= 2) return;
      if (o.length === 1 && o[0].color !== color && !esSeguro(s)) come = o[0];
    }
    lista.push({ color: color, i: i, desde: a, hasta: b, come: come });
  });

  if (esDado && n === 5) {
    // Con un 5 es obligatorio sacar ficha si se puede
    const salidas = lista.filter(function (m) { return m.sale; });
    if (salidas.length) return salidas.slice(0, 1);
  }
  if (esDado && n >= 6) {
    // Con un 6 es obligatorio abrir tus barreras si se puede
    const abre = lista.filter(function (m) {
      return m.desde >= 0 && m.desde <= ULTIMA_DEL_CIRCUITO && esBarrera(numeroCasilla(color, m.desde));
    });
    if (abre.length) return abre;
  }
  return lista;
}

/* ---------- La máquina elige jugada ---------- */

// ¿Hay alguna ficha rival que pueda alcanzar la casilla n con un dado?
function peligro(color, n) {
  if (esSeguro(n)) return 0;
  let riesgo = 0;
  jugadores.forEach(function (j) {
    if (j.color === color) return;
    fichas[j.color].forEach(function (a) {
      if (a < 0 || a > ULTIMA_DEL_CIRCUITO) return;
      for (let d = 1; d <= 7; d++) {
        if (a + d <= ULTIMA_DEL_CIRCUITO && numeroCasilla(j.color, a + d) === n) riesgo++;
      }
    });
  });
  return riesgo;
}

function puntuar(m) {
  let v = 0;
  if (m.come) v += 120;
  if (m.hasta === META) v += 90;
  if (m.sale) v += 40;
  if (m.desde <= ULTIMA_DEL_CIRCUITO && m.hasta > ULTIMA_DEL_CIRCUITO) v += 50; // a salvo en el pasillo
  if (m.hasta <= ULTIMA_DEL_CIRCUITO) {
    const destino = numeroCasilla(m.color, m.hasta);
    if (esSeguro(destino)) v += 22;
    v -= peligro(m.color, destino) * 18;
    if (ocupantes(destino).some(function (o) { return o.color === m.color; })) v += 10; // barrera
  }
  if (m.desde >= 0 && m.desde <= ULTIMA_DEL_CIRCUITO) {
    v += peligro(m.color, numeroCasilla(m.color, m.desde)) * 14; // escapar
  }
  v += (m.hasta - Math.max(0, m.desde)) * 0.4 + m.hasta * 0.1;
  return v + Math.random() * 6;
}

function eligeMaquina(lista) {
  let mejor = lista[0], mejorV = -Infinity;
  lista.forEach(function (m) {
    const v = puntuar(m);
    if (v > mejorV) { mejorV = v; mejor = m; }
  });
  return mejor;
}

/* ---------- Dibujo del tablero (SVG) ---------- */

const svg = document.getElementById("tablero");
const NS = "http://www.w3.org/2000/svg";

function crear(tipo, atributos, padre) {
  const el = document.createElementNS(NS, tipo);
  Object.keys(atributos).forEach(function (k) { el.setAttribute(k, atributos[k]); });
  (padre || svg).appendChild(el);
  return el;
}

function dibujarTablero() {
  svg.innerHTML = "";
  // Casas en las esquinas
  ORDEN.forEach(function (color) {
    const c = COLORES[color];
    crear("rect", {
      x: c.casa[0] - 3.7, y: c.casa[1] - 3.7, width: 7.4, height: 7.4, rx: 0.8,
      class: "casa", fill: c.hex, "fill-opacity": 0.13, stroke: c.hex,
    });
    crear("circle", { cx: c.casa[0], cy: c.casa[1], r: 2.4, fill: "none", stroke: c.hex, "stroke-opacity": 0.5, "stroke-width": 0.06 });
  });
  // Circuito
  CIRCUITO.forEach(function (pos, k) {
    const n = k + 1;
    const salidaDe = ORDEN.find(function (col) { return COLORES[col].salida === n; });
    crear("rect", {
      x: pos[0] + 0.03, y: pos[1] + 0.03, width: 0.94, height: 0.94, rx: 0.12,
      class: "celda" + (esSeguro(n) ? " seguro" : ""),
      style: salidaDe ? "fill:" + COLORES[salidaDe].hex + ";fill-opacity:.35" : "",
    });
    if (esSeguro(n)) crear("circle", { cx: pos[0] + 0.5, cy: pos[1] + 0.5, r: 0.33, class: "marca-seguro" });
  });
  // Pasillos
  ORDEN.forEach(function (color) {
    for (let p = 1; p <= 7; p++) {
      const pos = casillaPasillo(color, p);
      crear("rect", {
        x: pos[0] + 0.03, y: pos[1] + 0.03, width: 0.94, height: 0.94, rx: 0.12,
        fill: COLORES[color].hex, "fill-opacity": 0.12 + p * 0.025, stroke: COLORES[color].hex, "stroke-opacity": 0.5, "stroke-width": 0.04,
      });
    }
  });
  // Meta: cuatro triángulos en el centro
  const centro = [9.5, 9.5];
  const esquinas = { amarillo: [[8, 11], [11, 11]], azul: [[11, 11], [11, 8]], rojo: [[11, 8], [8, 8]], verde: [[8, 8], [8, 11]] };
  ORDEN.forEach(function (color) {
    const e = esquinas[color];
    crear("polygon", {
      points: centro.join(",") + " " + e[0].join(",") + " " + e[1].join(","),
      fill: COLORES[color].hex, "fill-opacity": 0.3, stroke: COLORES[color].hex, "stroke-width": 0.05,
    });
  });
}

// Coordenadas (centro) de una ficha
function coordenadas(color, i) {
  const a = fichas[color][i];
  const c = COLORES[color];
  if (a < 0) {
    const off = [[-1.1, -1.1], [1.1, -1.1], [-1.1, 1.1], [1.1, 1.1]][i];
    return [c.casa[0] + off[0], c.casa[1] + off[1]];
  }
  if (a === META) {
    // Dentro de su triángulo, girado según el color
    const base = [[-0.62, 1.05], [0, 1.05], [0.62, 1.05], [0, 0.55]][i];
    const g = c.giro;
    let x, y;
    if (g[1] === 1) { x = base[0]; y = base[1]; }
    else if (g[0] === 1) { x = base[1]; y = -base[0]; }
    else if (g[1] === -1) { x = -base[0]; y = -base[1]; }
    else { x = -base[1]; y = base[0]; }
    return [9.5 + x, 9.5 + y];
  }
  let pos, horizontal;
  if (a > ULTIMA_DEL_CIRCUITO) {
    pos = casillaPasillo(color, a - ULTIMA_DEL_CIRCUITO);
  } else {
    pos = CIRCUITO[numeroCasilla(color, a) - 1];
  }
  horizontal = pos[1] >= 8 && pos[1] <= 10 && !(pos[0] >= 8 && pos[0] <= 10);
  // Si hay dos fichas en la casilla, se ponen una al lado de la otra
  const juntas = [];
  jugadores.forEach(function (j) {
    fichas[j.color].forEach(function (b, k) {
      if (b < 0 || b === META) return;
      const p2 = b > ULTIMA_DEL_CIRCUITO ? casillaPasillo(j.color, b - ULTIMA_DEL_CIRCUITO) : CIRCUITO[numeroCasilla(j.color, b) - 1];
      if (p2[0] === pos[0] && p2[1] === pos[1]) juntas.push(j.color + k);
    });
  });
  let dx = 0, dy = 0;
  if (juntas.length >= 2) {
    const lado = juntas.indexOf(color + i) === 0 ? -0.22 : 0.22;
    if (horizontal) dy = lado; else dx = lado;
  }
  return [pos[0] + 0.5 + dx, pos[1] + 0.5 + dy];
}

const fichasEl = {};

function crearFichas() {
  jugadores.forEach(function (j) {
    fichasEl[j.color] = [0, 1, 2, 3].map(function (i) {
      const g = crear("g", { class: "ficha" });
      crear("circle", { r: 0.34, class: "cuerpo", fill: COLORES[j.color].hex }, g);
      crear("circle", { r: 0.17, class: "brillo" }, g);
      crear("circle", { r: 0.44, class: "aro" }, g);
      g.style.filter = "drop-shadow(0 0 0.15px " + COLORES[j.color].hex + ")";
      g.addEventListener("click", function () { elegirFicha(j.color, i); });
      return g;
    });
  });
}

function colocarFichas() {
  jugadores.forEach(function (j) {
    fichasEl[j.color].forEach(function (g, i) {
      const p = coordenadas(j.color, i);
      g.style.transform = "translate(" + p[0] + "px," + p[1] + "px)";
    });
  });
}

/* ---------- Dado ---------- */

const dadoEl = document.getElementById("dado");
const textoDadoEl = document.getElementById("texto-dado");
const PUNTOS = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
for (let k = 0; k < 9; k++) dadoEl.insertAdjacentHTML("beforeend", '<span class="punto"></span>');

function pintarDado(n) {
  dadoEl.querySelectorAll(".punto").forEach(function (p, k) { p.classList.toggle("ve", PUNTOS[n].indexOf(k) >= 0); });
  dadoEl.setAttribute("aria-label", "Dado: " + n);
}

/* ---------- Esperas (se cortan si empieza otra partida) ---------- */

const CORTADA = {};
function esperar(ms) {
  const id = partidaId;
  return new Promise(function (res, rej) {
    setTimeout(function () { id === partidaId ? res() : rej(CORTADA); }, ms);
  });
}

let resolverToque = null;  // para esperar a que el jugador toque el dado o una ficha

function esperarDado() {
  dadoEl.disabled = false;
  dadoEl.classList.add("listo");
  textoDadoEl.textContent = "Toca el dado";
  return new Promise(function (res) { resolverToque = { tipo: "dado", res: res }; });
}

dadoEl.addEventListener("click", function () {
  if (resolverToque && resolverToque.tipo === "dado") {
    const r = resolverToque;
    resolverToque = null;
    r.res();
  }
});

document.addEventListener("keydown", function (e) {
  if ((e.key === " " || e.key === "Enter") && resolverToque && resolverToque.tipo === "dado" && document.activeElement !== document.getElementById("modo")) {
    e.preventDefault();
    dadoEl.click();
  }
});

async function tirarDado(jugador) {
  dadoEl.style.setProperty("--color-dado", COLORES[jugador.color].hex);
  if (!jugador.maquina) await esperarDado();
  else await esperar(1000);
  dadoEl.disabled = true;
  dadoEl.classList.remove("listo");
  dadoEl.classList.add("rodando");
  Efectos.sonido("dado");
  for (let k = 0; k < 9; k++) {
    pintarDado(1 + Math.floor(Math.random() * 6));
    await esperar(80);
  }
  dadoEl.classList.remove("rodando");
  const n = 1 + Math.floor(Math.random() * 6);
  pintarDado(n);
  return n;
}

/* ---------- Elegir ficha ---------- */

let opcionesAhora = [];

function esperarFicha(lista) {
  opcionesAhora = lista;
  lista.forEach(function (m) { fichasEl[m.color][m.i].classList.add("movible"); });
  return new Promise(function (res) { resolverToque = { tipo: "ficha", res: res }; });
}

function elegirFicha(color, i) {
  if (!resolverToque || resolverToque.tipo !== "ficha") return;
  const m = opcionesAhora.find(function (o) { return o.color === color && o.i === i; });
  if (!m) return;
  jugadores.forEach(function (j) { fichasEl[j.color].forEach(function (g) { g.classList.remove("movible"); }); });
  const r = resolverToque;
  resolverToque = null;
  r.res(m);
}

/* ---------- Mover ---------- */

async function moverFicha(m) {
  const g = fichasEl[m.color][m.i];
  g.parentNode.appendChild(g); // la que se mueve, por encima
  if (m.sale) {
    if (m.come) fichas[m.come.color][m.come.i] = -1;
    fichas[m.color][m.i] = 0;
    colocarFichas();
    Efectos.sonido("pieza");
    await esperar(500);
  } else {
    // Casilla a casilla
    for (let a = m.desde + 1; a <= m.hasta; a++) {
      fichas[m.color][m.i] = a;
      const p = coordenadas(m.color, m.i);
      g.style.transform = "translate(" + p[0] + "px," + p[1] + "px)";
      Efectos.sonido("tic");
      await esperar(m.hasta - m.desde > 12 ? 140 : 230);
    }
    if (m.come) fichas[m.come.color][m.come.i] = -1;
    colocarFichas();
    await esperar(250);
  }
  if (m.come) {
    const r = svg.getBoundingClientRect();
    const p = coordenadas(m.color, m.i);
    Efectos.chispas(r.left + (p[0] / 19) * r.width, r.top + (p[1] / 19) * r.height, COLORES[m.come.color].hex);
    Efectos.sonido("captura");
    Efectos.vibrar(60);
  }
  if (m.hasta === META) {
    Efectos.sonido("combo", 2);
  }
}

/* ---------- Turnos ---------- */

function mensaje(texto) {
  document.getElementById("mensaje").textContent = texto;
}

function nombre(j) {
  return j.maquina ? COLORES[j.color].nombre + " (máquina)" : COLORES[j.color].nombre;
}

function pintarMarcador() {
  const j = jugadores[turno];
  const turnoEl = document.getElementById("turno");
  turnoEl.textContent = COLORES[j.color].nombre;
  turnoEl.style.color = COLORES[j.color].hex;
  const yo = jugadores.find(function (x) { return !x.maquina; }) || j;
  const color = jugadores.some(function (x) { return x.maquina; }) ? yo.color : j.color;
  document.getElementById("en-meta").textContent = fichas[color].filter(function (a) { return a === META; }).length + "/4";
  document.getElementById("record").textContent = Number(localStorage.getItem("parchis-victorias")) || 0;
  // Tensión: cuanto más cerca está alguien de ganar
  const mejor = Math.max.apply(null, jugadores.map(function (x) {
    return fichas[x.color].reduce(function (s, a) { return s + Math.max(0, a); }, 0);
  }));
  Efectos.ambiente(COLORES[j.color].hex, 0.05 + (mejor / (4 * META)) * 0.55);
}

async function jugarTurno() {
  const j = jugadores[turno];
  let seises = 0;
  let ultimaMovida = null;
  for (;;) {
    pintarMarcador();
    mensaje(j.maquina ? "Turno de " + nombre(j) + "…" : (jugadores.filter(function (x) { return !x.maquina; }).length > 1 ? "Turno de " + COLORES[j.color].nombre + ": tira el dado" : "Te toca: tira el dado"));
    const dado = await tirarDado(j);
    if (dado === 6) seises++;

    if (seises === 3) {
      textoDadoEl.textContent = "¡Tercer seis!";
      if (ultimaMovida && fichas[j.color][ultimaMovida] <= ULTIMA_DEL_CIRCUITO && fichas[j.color][ultimaMovida] >= 0) {
        fichas[j.color][ultimaMovida] = -1;
        colocarFichas();
        Efectos.sonido("fallo");
        Efectos.sacudir();
        mensaje("😱 ¡Tres seises! La última ficha de " + COLORES[j.color].nombre + " vuelve a casa");
      } else {
        mensaje("¡Tres seises! Se acaba el turno de " + COLORES[j.color].nombre);
      }
      await esperar(2000);
      return;
    }

    const valor = dado === 6 && enCasa(j.color) === 0 ? 7 : dado;
    textoDadoEl.textContent = valor === 7 ? "6 → cuenta 7" : "Sacó un " + dado;
    const lista = jugadasPosibles(j.color, valor, true);
    if (!lista.length) {
      mensaje(nombre(j) + " no puede mover con un " + valor);
      await esperar(1700);
    } else {
      const m = await elegir(j, lista, valor);
      await moverFicha(m);
      ultimaMovida = m.i;
      await premios(j, m);
      if (comprobarGanador(j)) return;
    }
    if (dado !== 6) {
      if (j.maquina) await esperar(600);
      return;
    }
    mensaje("¡Un 6! " + nombre(j) + " vuelve a tirar");
    await esperar(1300);
  }
}

async function elegir(j, lista, valor) {
  if (j.maquina) {
    await esperar(900);
    return eligeMaquina(lista);
  }
  if (lista.length === 1) {
    mensaje("Solo puedes mover esa ficha");
    fichasEl[lista[0].color][lista[0].i].classList.add("movible");
    await esperar(800);
    fichasEl[lista[0].color][lista[0].i].classList.remove("movible");
    return lista[0];
  }
  mensaje("Elige qué ficha mueves " + valor + (valor === 1 ? " casilla" : " casillas"));
  return esperarFicha(lista);
}

// Comer = cuentas 20. Llegar a la meta = cuentas 10.
async function premios(j, m) {
  const cola = [];
  if (m.come) cola.push(20);
  if (m.hasta === META) cola.push(10);
  while (cola.length) {
    const n = cola.shift();
    if (comprobarGanador(j)) return;
    mensaje((n === 20 ? "🍴 ¡" + COLORES[j.color].nombre + " come! " : "🏠 ¡Ficha en casa! ") + "Cuenta " + n);
    await esperar(1400);
    const lista = jugadasPosibles(j.color, n, false);
    if (!lista.length) {
      mensaje("No hay ninguna ficha que pueda contar " + n + ". Se pierde el premio");
      await esperar(1800);
      continue;
    }
    const otra = await elegir(j, lista, n);
    await moverFicha(otra);
    if (otra.come) cola.push(20);
    if (otra.hasta === META) cola.push(10);
  }
}

function comprobarGanador(j) {
  if (!fichas[j.color].every(function (a) { return a === META; })) return false;
  terminada = true;
  pintarMarcador();
  const humanos = jugadores.filter(function (x) { return !x.maquina; }).length;
  if (!j.maquina && humanos === 1) {
    const v = (Number(localStorage.getItem("parchis-victorias")) || 0) + 1;
    localStorage.setItem("parchis-victorias", v);
    document.getElementById("record").textContent = v;
    mensaje("🏆 ¡Has ganado! Tus cuatro fichas están en casa");
    Efectos.sonido("record");
    Efectos.confeti(220);
  } else if (j.maquina) {
    mensaje("💀 Gana " + nombre(j) + ". ¡La próxima es tuya!");
    Efectos.sonido("perder");
  } else {
    mensaje("🏆 ¡Gana " + COLORES[j.color].nombre + "!");
    Efectos.sonido("ganar");
    Efectos.confeti(180);
  }
  textoDadoEl.textContent = "Fin de la partida";
  return true;
}

/* ---------- Partida ---------- */

async function nuevaPartida() {
  partidaId++;
  resolverToque = null;
  terminada = false;
  const partes = document.getElementById("modo").value.split("-");
  const tipo = partes[0], cuantos = Number(partes[1]);
  // Colores según cuántos jueguen (con 2, uno enfrente del otro)
  let colores;
  if (tipo === "maquina") colores = cuantos === 1 ? ["amarillo", "rojo"] : cuantos === 2 ? ["amarillo", "azul", "rojo"] : ORDEN.slice();
  else colores = cuantos === 2 ? ["amarillo", "rojo"] : cuantos === 3 ? ["amarillo", "azul", "rojo"] : ORDEN.slice();
  jugadores = colores.map(function (c, k) { return { color: c, maquina: tipo === "maquina" && k > 0 }; });
  fichas = {};
  jugadores.forEach(function (j) { fichas[j.color] = [-1, -1, -1, -1]; });
  turno = 0;
  dibujarTablero();
  crearFichas();
  colocarFichas();
  pintarDado(5);
  Efectos.alarma(false);

  const id = partidaId;
  try {
    while (!terminada && id === partidaId) {
      await jugarTurno();
      if (terminada) break;
      turno = (turno + 1) % jugadores.length;
    }
  } catch (err) {
    if (err !== CORTADA) throw err;
  }
}

document.getElementById("nueva").addEventListener("click", function () {
  Efectos.sonido("clic");
  nuevaPartida();
});
document.getElementById("modo").addEventListener("change", nuevaPartida);

nuevaPartida();
