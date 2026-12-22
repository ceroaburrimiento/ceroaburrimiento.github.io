/* =========================================================
   PIEDRA, PAPEL O TIJERA
   - La máquina elige ANTES que tú (es justo), pero aprende:
     apunta qué sueles jugar después de cada jugada (y después
     de cada par de jugadas) y juega lo que te ganaría.
   - Partida sin fin: cuenta tu racha de victorias seguidas.
     Los empates no rompen la racha; perder, sí.
   - Récord: tu mejor racha.
   - Medallas por récord de racha: 3, 5, 8 y 12.
   - "Te adivina": cuántas veces acierta lo que vas a jugar.
   ========================================================= */

const JUGADAS = ["piedra", "papel", "tijera"];
const LE_GANA_A = { piedra: "tijera", papel: "piedra", tijera: "papel" };
const QUIEN_LE_GANA = { piedra: "papel", papel: "tijera", tijera: "piedra" };
const CLAVE_RECORD = "ppt-record";
const ALEATORIO = 0.1; // a veces la máquina juega al azar para no ser previsible

const MEDALLAS = [[3, "🥉", "Bronce"], [5, "🥈", "Plata"], [8, "🥇", "Oro"], [12, "💎", "Diamante"]];
const GOLPE = 200; // ms entre «Piedra… Papel… ¡Tijera!»

const NOMBRE = { piedra: "piedra", papel: "papel", tijera: "tijera" };

const PIQUES = {
  pierdes: ["Te lo veía venir 😏", "Eres un libro abierto 📖", "Me sé tus trucos 🤖", "Demasiado fácil…", "Sabía que harías eso"],
  repites: ["¿Otra vez {j}? Qué predecible…", "{j}, {j}, {j}… 🥱"],
  ganas: ["Suerte de principiante…", "Esa no la vi venir 😳", "Vale… esta vez sí", "Hmm, estás aprendiendo", "¡Bah! Casualidad"],
  rachaTuya: ["¿Cómo lo haces? 😰", "Me estás leyendo la mente…", "¡Esto no estaba en mis cálculos!"],
  empate: ["Pensamos igual 🤝", "Empate… te sigo estudiando", "Mentes gemelas"],
};

// Elementos de la página
const victoriasEl = document.getElementById("victorias");
const empatesEl = document.getElementById("empates");
const derrotasEl = document.getElementById("derrotas");
const rachaEl = document.getElementById("racha");
const recordEl = document.getElementById("record");
const adivinaEl = document.getElementById("adivina");
const cuentaEl = document.getElementById("cuenta");
const piqueEl = document.getElementById("pique");
const robotEl = document.getElementById("robot");
const barraEl = document.getElementById("barra");
const metaEl = document.getElementById("meta");
const historialEl = document.getElementById("historial");
const botones = document.querySelectorAll(".opcion");

// Estado
let victorias = 0, empates = 0, derrotas = 0, racha = 0;
let rondas = 0, adivinadas = 0;
let historial = [];                 // lo que has jugado tú, en orden
const memoria1 = {};                // tras X, ¿qué juegas?
const memoria2 = {};                // tras X e Y, ¿qué juegas?
let eleccionMaquina, prediccion, ocupado = false;
let record = Number(localStorage.getItem(CLAVE_RECORD)) || 0;
recordEl.textContent = record;

botones.forEach(function (b) {
  b.querySelector(".dibujo").style.backgroundImage = Manos.icono("tu", b.dataset.jugada);
});

/* ---------- El "cerebro" de la máquina ---------- */

function contar(memoria, clave, jugada) {
  if (!memoria[clave]) memoria[clave] = { piedra: 0, papel: 0, tijera: 0 };
  memoria[clave][jugada]++;
}

// La jugada más repetida en un grupo de recuentos (si hay datos suficientes)
function masProbable(recuentos) {
  if (!recuentos) return null;
  const total = recuentos.piedra + recuentos.papel + recuentos.tijera;
  if (total < 2) return null;
  let mejor = null;
  let max = -1;
  JUGADAS.slice().sort(function () { return Math.random() - 0.5; }).forEach(function (j) {
    if (recuentos[j] > max) { max = recuentos[j]; mejor = j; }
  });
  return mejor;
}

// Adivina lo que vas a jugar mirando tu historial
function predecir() {
  const n = historial.length;
  if (n >= 2) {
    const p = masProbable(memoria2[historial[n - 2] + ">" + historial[n - 1]]);
    if (p) return p;
  }
  if (n >= 1) {
    const p = masProbable(memoria1[historial[n - 1]]);
    if (p) return p;
  }
  if (n >= 3) {
    const total = { piedra: 0, papel: 0, tijera: 0 };
    historial.forEach(function (j) { total[j]++; });
    return masProbable(total);
  }
  return null; // aún no sabe nada de ti
}

function prepararRonda() {
  prediccion = predecir();
  if (!prediccion || Math.random() < ALEATORIO) {
    eleccionMaquina = JUGADAS[Math.floor(Math.random() * 3)];
  } else {
    eleccionMaquina = QUIEN_LE_GANA[prediccion];
  }
  botones.forEach(function (b) {
    b.disabled = false;
    b.classList.remove("elegida");
  });
  ocupado = false;
}

/* ---------- Una ronda ---------- */

function jugar(tuya, boton) {
  if (ocupado) return;
  ocupado = true;
  botones.forEach(function (b) { b.disabled = true; });
  boton.classList.add("elegida");
  Efectos.sonido("clic");

  // Cuenta con tambor: Piedra… Papel… ¡Tijera!
  duelo.cuenta();
  cara("piensa");
  ["Piedra…", "Papel…", "¡Tijera!"].forEach(function (p, i) {
    setTimeout(function () {
      cuentaEl.className = "cuenta golpe";
      cuentaEl.textContent = p;
      Efectos.sonido("tambor");
      if (i === 2) Efectos.vibrar(20);
    }, i * GOLPE);
  });
  setTimeout(function () { mostrar(tuya); }, 3 * GOLPE + 30);
}

function cara(c) { robotEl.style.backgroundImage = Manos.robot(c); }

function mostrar(tuya) {
  const quien = tuya === eleccionMaquina ? "nadie" : LE_GANA_A[tuya] === eleccionMaquina ? "tu" : "robot";
  duelo.chocar(tuya, eleccionMaquina, quien);
  cara(quien === "tu" ? "apuro" : quien === "robot" ? "feliz" : "normal");

  // ¿Acertó la máquina lo que ibas a jugar?
  if (prediccion) {
    rondas++;
    if (prediccion === tuya) adivinadas++;
  }

  // La máquina aprende de esta jugada
  const n = historial.length;
  if (n >= 1) contar(memoria1, historial[n - 1], tuya);
  if (n >= 2) contar(memoria2, historial[n - 2] + ">" + historial[n - 1], tuya);
  const repites = n >= 2 && historial[n - 1] === tuya && historial[n - 2] === tuya;
  historial.push(tuya);

  if (tuya === eleccionMaquina) {
    empates++;
    cuentaEl.className = "cuenta empata";
    cuentaEl.textContent = "Empate";
    Efectos.sonido("empate");
    decir(PIQUES.empate);
  } else if (LE_GANA_A[tuya] === eleccionMaquina) {
    victorias++;
    racha++;
    cuentaEl.className = "cuenta gana";
    cuentaEl.textContent = "¡Ganas!";
    const medalla = MEDALLAS.find(function (m) { return m[0] === racha && record < racha; });
    if (racha > record) {
      record = racha;
      localStorage.setItem(CLAVE_RECORD, record);
      recordEl.textContent = record;
      Efectos.sonido("record");
      Efectos.confeti(60 + racha * 10);
      cuentaEl.textContent = medalla ? medalla[1] + " ¡Medalla de " + medalla[2] + "!" : "¡Ganas! Récord: " + racha + " 🏆";
    } else {
      Efectos.sonido("ganar");
    }
    decir(racha >= 3 ? PIQUES.rachaTuya : PIQUES.ganas);
  } else {
    derrotas++;
    const perdida = racha;
    racha = 0;
    cuentaEl.className = "cuenta pierde";
    cuentaEl.textContent = perdida >= 2 ? "Pierdes (adiós racha de " + perdida + ")" : "Pierdes";
    Efectos.sonido("perder");
    if (repites) decir(PIQUES.repites, tuya);
    else decir(PIQUES.pierdes);
  }

  pintarMarcador();
  actualizarAmbiente();
  apuntar(tuya, quien);
  setTimeout(prepararRonda, 420); // enseguida se puede volver a jugar; el resultado sigue a la vista
}

// Las últimas jugadas, para que veas (como ella) si repites
function apuntar(tuya, quien) {
  const e = document.createElement("i");
  e.className = quien;
  e.style.backgroundImage = Manos.icono("tu", tuya);
  historialEl.appendChild(e);
  while (historialEl.children.length > 8) historialEl.firstChild.remove();
}

function pintarMeta() {
  const k = MEDALLAS.findIndex(function (m) { return record < m[0]; });
  if (k < 0) { barraEl.style.setProperty("--lleno", 1); metaEl.textContent = "¡Todas las medallas! Ahora, a por el récord"; return; }
  barraEl.style.setProperty("--lleno", racha / MEDALLAS[k][0]);
  const faltan = MEDALLAS[k][0] - racha;
  metaEl.textContent = (k ? MEDALLAS[k - 1][1] + " " : "") + (faltan === 1 ? "¡Una más y ganas la medalla de " + MEDALLAS[k][2] + "!" : "Gana " + faltan + " seguidas para " + MEDALLAS[k][2]);
}

function decir(lista, jugada) {
  const frase = lista[Math.floor(Math.random() * lista.length)];
  piqueEl.textContent = frase.replace(/\{j\}/g, NOMBRE[jugada] || "");
}

function pintarMarcador() {
  victoriasEl.textContent = victorias;
  empatesEl.textContent = empates;
  derrotasEl.textContent = derrotas;
  rachaEl.textContent = racha;
  pintarMeta();
  if (rondas >= 3) {
    const porcentaje = Math.round((adivinadas / rondas) * 100);
    adivinaEl.textContent = porcentaje + "%";
    adivinaEl.classList.toggle("alta", porcentaje > 45);
  }
}

// Tensión: sube con tu racha (tienes algo que perder)
function actualizarAmbiente() {
  const color = racha >= 5 ? "var(--rojo)" : racha >= 2 ? "var(--ambar)" : "var(--cian)";
  Efectos.ambiente(color, Math.min(0.7, 0.05 + racha * 0.09));
}

/* ---------- El duelo (canvas) ---------- */

const duelo = (function () {
  const AN = 400, AL = 236, CY = 122;
  const canvas = document.getElementById("duelo");
  const x = Vida.lienzo(canvas, AN, AL);
  const parts = Vida.particulas(160), temblor = Vida.temblor();
  const fondo = Vida.dibujo(AN, AL, function (c) {
    let g = c.createLinearGradient(0, 0, AN, 0); g.addColorStop(0, "#0b4f78"); g.addColorStop(0.5, "#241552"); g.addColorStop(1, "#8a1650");
    c.fillStyle = g; c.fillRect(0, 0, AN, AL);
    for (let i = 0; i < 22; i++) { const a = (i * Math.PI) / 11; c.fillStyle = "rgba(255,255,255,.05)"; c.beginPath(); c.moveTo(AN / 2, CY); c.lineTo(AN / 2 + Math.cos(a) * 400, CY + Math.sin(a) * 400); c.lineTo(AN / 2 + Math.cos(a + 0.14) * 400, CY + Math.sin(a + 0.14) * 400); c.fill(); }
    g = c.createLinearGradient(0, 178, 0, AL); g.addColorStop(0, "rgba(10,5,34,0)"); g.addColorStop(1, "rgba(10,5,34,.8)"); c.fillStyle = g; c.fillRect(0, 178, AN, 60);
    g = c.createRadialGradient(AN / 2, CY, 60, AN / 2, CY, 250); g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, "rgba(5,2,20,.55)"); c.fillStyle = g; c.fillRect(0, 0, AN, AL);
    Vida.grano(c, AN, AL, 500, "rgba(255,255,255,.05)", "rgba(0,0,0,.09)", 1.6);
  });
  let modo = "quieto", t0 = 0, tuya = "piedra", suya = "piedra", quien = "nadie", golpeado = true, antes = 0;

  function golpe(ahora) {
    golpeado = true;
    if (quien === "nadie") { parts.explotar(AN / 2, CY, 18, "255,210,63", 5); return; }
    const gana = quien === "tu" ? tuya : suya, lado = quien === "tu" ? -1 : 1;
    const px = AN / 2 + lado * 34, metal = quien === "tu" ? "190,220,255" : "255,120,180";
    temblor.dar(gana === "piedra" ? 11 : 6);
    if (gana === "piedra") { parts.explotar(px, CY, 16, metal, 6, "trozo", { gravedad: 0.22, tam: 7 }); parts.explotar(px, CY, 16, "255,230,140", 8); }
    else if (gana === "tijera") for (let i = 0; i < 18; i++) parts.lanzar({ tipo: "trozo", x: px + (Math.random() - 0.5) * 60, y: CY + (Math.random() - 0.5) * 90, vx: lado * Math.random() * 3, vy: -1 - Math.random() * 3, gravedad: 0.12, color: i % 2 ? "255,255,255" : metal, tam: 9, vida: 46 });
    else for (let i = 0; i < 14; i++) parts.lanzar({ tipo: "humo", x: px, y: CY, vx: Math.cos(i) * 3, vy: Math.sin(i) * 3, roce: 0.92, color: "235,235,255", tam: 9, vida: 30 });
    parts.lanzar({ tipo: "luz", x: px, y: CY, color: quien === "tu" ? "80,255,170" : "255,90,110", tam: 130, vida: 24 });
  }

  function brazo(q, jugada, dx, dy, giro, tam, apagada) {
    x.save();
    x.translate(q === "robot" ? 86 + dx : AN - 86 - dx, CY + dy);
    if (q === "tu") x.scale(-1, 1);
    x.rotate(giro);
    x.globalAlpha = 0.35; x.fillStyle = "#05020f"; x.beginPath(); x.ellipse(10, 84 - dy * 0.8, 84, 9, 0, 0, 7); x.fill(); x.globalAlpha = apagada ? 0.5 : 1;
    Vida.poner(x, Manos.pieza(q, jugada), 0, 0, 0, tam);
    x.restore();
  }

  function pintar(ahora) {
    const t = ahora - t0, dt = Math.min(3, (ahora - antes) / 16.7 || 1);
    antes = ahora;
    x.clearRect(0, 0, AN, AL);
    x.save();
    temblor.aplicar(x, dt);
    x.drawImage(fondo.c, -6, -4, AN + 12, AL + 8);
    let r = { dx: 0, dy: 0, g: 0, tam: 0.92, ap: false }, y = { dx: 0, dy: 0, g: 0, tam: 0.92, ap: false }, jr = suya, jy = tuya, delante = "tu";
    if (modo === "cuenta") {
      jr = jy = "piedra";
      const f = Math.min(t / GOLPE, 2.999) % 1, sube = Vida.reducido ? 0 : Math.sin(f * Math.PI);
      r.dy = y.dy = 14 - sube * 46; r.g = y.g = -sube * 0.32;
    } else if (modo === "choque") {
      const f = Vida.reducido ? 1 : Math.min(1, t / 170), e = f * f; // embisten
      const vuelta = Vida.reducido ? 1 : Math.min(1, Math.max(0, (t - 170) / 260)), sal = 1 - Math.pow(1 - vuelta, 3);
      if (f >= 1 && !golpeado) golpe(ahora);
      const pos = function (o, gana, pierde) {
        o.dx = e * 26;
        if (gana) { o.dx += sal * 14; o.tam = 0.92 + sal * 0.13; }
        if (pierde) { o.dx -= sal * 56; o.g = sal * 0.3; o.dy = sal * 20; o.tam = 0.92 - sal * 0.1; o.ap = vuelta > 0.3; }
        if (quien === "nadie") o.dx -= sal * 20;
      };
      pos(r, quien === "robot", quien === "tu"); pos(y, quien === "tu", quien === "robot");
      delante = quien;
    } else { const b = Vida.reducido ? 0 : Math.sin(ahora / 520) * 3; r.dy = b; y.dy = -b; jr = jy = "piedra"; }
    if (modo === "choque" && quien !== "nadie") Vida.luz(x, quien === "tu" ? AN - 120 : 120, CY, 150, quien === "tu" ? "80,255,170" : "255,90,110", 0.45);
    const A = function () { brazo("robot", jr, r.dx, r.dy, r.g, r.tam, r.ap); }, B = function () { brazo("tu", jy, y.dx, y.dy, y.g, y.tam, y.ap); };
    if (delante === "robot") { B(); A(); } else { A(); B(); }
    parts.actualizar(dt); parts.dibujar(x);
    x.restore();
    Vida.medir(dt);
  }
  // Solo se pinta seguido mientras pasa algo; en reposo, a medio ritmo
  let par = false;
  (function bucle(ahora) {
    requestAnimationFrame(bucle);
    par = !par;
    const vivo = (modo !== "quieto" && ahora - t0 < 1800) || parts.cuantas();
    if (document.hidden || (!vivo && (par || (Vida.reducido && antes) || modo === "choque"))) return;
    pintar(ahora || performance.now());
  })(performance.now());

  return {
    cuenta: function () { modo = "cuenta"; t0 = performance.now(); },
    chocar: function (a, b, q) { tuya = a; suya = b; quien = q; modo = "choque"; golpeado = false; t0 = performance.now(); },
  };
})();

/* ---------- Controles ---------- */

botones.forEach(function (b) {
  b.addEventListener("click", function () {
    jugar(b.dataset.jugada, b);
  });
});

document.addEventListener("keydown", function (e) {
  if (e.repeat || e.ctrlKey || e.metaKey) return;
  const i = ["1", "2", "3"].indexOf(e.key);
  if (i >= 0) botones[i].click();
});

Efectos.ambiente("var(--cian)", 0.05);
cara("normal");
pintarMeta();
prepararRonda();
