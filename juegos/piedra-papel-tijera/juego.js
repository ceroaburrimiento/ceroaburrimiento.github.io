/* =========================================================
   PIEDRA, PAPEL O TIJERA
   - La máquina elige ANTES que tú (es justo), pero aprende:
     apunta qué sueles jugar después de cada jugada (y después
     de cada par de jugadas) y juega lo que te ganaría.
   - Partida sin fin: cuenta tu racha de victorias seguidas.
     Los empates no rompen la racha; perder, sí.
   - Récord: tu mejor racha.
   - "Te adivina": cuántas veces acierta lo que vas a jugar.
   ========================================================= */

const JUGADAS = ["piedra", "papel", "tijera"];
const LE_GANA_A = { piedra: "tijera", papel: "piedra", tijera: "papel" };
const QUIEN_LE_GANA = { piedra: "papel", papel: "tijera", tijera: "piedra" };
const CLAVE_RECORD = "ppt-record";
const ALEATORIO = 0.1; // a veces la máquina juega al azar para no ser previsible

// Dibujos de las manos (líneas de neón)
const DIBUJOS = {
  piedra:
    '<svg viewBox="0 0 64 64"><path d="M15 31c0-6 4-10 9-10h17c6 0 10 4 10 10v9c0 8-6 14-14 14H27c-7 0-12-5-12-12z"/>' +
    '<path d="M24 21v11M32.5 21v11M41 21v11"/><path d="M15 36c5-3 10-2 13 2"/></svg>',
  papel:
    '<svg viewBox="0 0 64 64"><path d="M20 34V16a3 3 0 0 1 6 0v14"/><path d="M26 29V11a3 3 0 0 1 6 0v18"/>' +
    '<path d="M32 29V12a3 3 0 0 1 6 0v18"/><path d="M38 30V17a3 3 0 0 1 6 0v20c0 10-6 17-15 17h-1c-6 0-9-3-12-8l-6-9a3 3 0 0 1 5-3l5 5"/></svg>',
  tijera:
    '<svg viewBox="0 0 64 64"><path d="M25 33L17 11a3 3 0 0 1 6-2l8 22"/><path d="M33 31l6-21a3 3 0 0 1 6 2l-5 22"/>' +
    '<path d="M20 34h22c5 0 8 3 8 8v1c0 7-5 12-12 12h-8c-7 0-12-5-12-12v-4c0-3 1-5 2-5z"/><path d="M26 41h16" opacity=".6"/></svg>',
};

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
const manoMaquinaEl = document.getElementById("mano-maquina");
const manoTuyaEl = document.getElementById("mano-tuya");
const cuentaEl = document.getElementById("cuenta");
const piqueEl = document.getElementById("pique");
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
  b.querySelector(".dibujo").innerHTML = DIBUJOS[b.dataset.jugada];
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
  manoMaquinaEl.innerHTML = DIBUJOS.piedra;
  manoTuyaEl.innerHTML = DIBUJOS.piedra;
  manoMaquinaEl.className = "mano maquina";
  manoTuyaEl.className = "mano tuya";
  cuentaEl.className = "cuenta";
  cuentaEl.textContent = "🔒 La máquina ya ha elegido";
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
  manoMaquinaEl.classList.add("agitando");
  manoTuyaEl.classList.add("agitando");
  const palabras = ["Piedra…", "Papel…", "¡Tijera!"];
  palabras.forEach(function (p, i) {
    setTimeout(function () {
      cuentaEl.className = "cuenta golpe";
      cuentaEl.textContent = p;
      Efectos.sonido("tambor");
      if (i === 2) Efectos.vibrar(20);
    }, i * 330);
  });
  setTimeout(function () { mostrar(tuya); }, palabras.length * 330 + 60);
}

function mostrar(tuya) {
  manoMaquinaEl.classList.remove("agitando");
  manoTuyaEl.classList.remove("agitando");
  manoMaquinaEl.innerHTML = DIBUJOS[eleccionMaquina];
  manoTuyaEl.innerHTML = DIBUJOS[tuya];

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
    manoTuyaEl.classList.add("gana");
    manoMaquinaEl.classList.add("pierde");
    cuentaEl.className = "cuenta gana";
    cuentaEl.textContent = "¡Ganas!";
    if (racha > record) {
      record = racha;
      localStorage.setItem(CLAVE_RECORD, record);
      recordEl.textContent = record;
      Efectos.sonido("record");
      Efectos.confeti(60 + racha * 10);
      cuentaEl.textContent = "¡Ganas! Récord: " + racha + " 🏆";
    } else {
      Efectos.sonido("ganar");
    }
    decir(racha >= 3 ? PIQUES.rachaTuya : PIQUES.ganas);
  } else {
    derrotas++;
    const perdida = racha;
    racha = 0;
    manoMaquinaEl.classList.add("gana");
    manoTuyaEl.classList.add("pierde");
    cuentaEl.className = "cuenta pierde";
    cuentaEl.textContent = perdida >= 2 ? "Pierdes (adiós racha de " + perdida + ")" : "Pierdes";
    Efectos.sonido("perder");
    Efectos.sacudir();
    if (repites) decir(PIQUES.repites, tuya);
    else decir(PIQUES.pierdes);
  }

  pintarMarcador();
  actualizarAmbiente();
  setTimeout(prepararRondaSinBorrar, 1100);
}

// Deja ver el resultado y desbloquea los botones para la siguiente
function prepararRondaSinBorrar() {
  const texto = cuentaEl.textContent;
  const clase = cuentaEl.className;
  const manoM = manoMaquinaEl.innerHTML;
  const manoT = manoTuyaEl.innerHTML;
  const clasesM = manoMaquinaEl.className;
  const clasesT = manoTuyaEl.className;
  prepararRonda();
  // Seguimos mostrando la última jugada hasta que elijas otra
  cuentaEl.textContent = texto;
  cuentaEl.className = clase;
  manoMaquinaEl.innerHTML = manoM;
  manoTuyaEl.innerHTML = manoT;
  manoMaquinaEl.className = clasesM;
  manoTuyaEl.className = clasesT;
}

function decir(lista, jugada) {
  const frase = lista[Math.floor(Math.random() * lista.length)];
  piqueEl.textContent = "🤖 " + frase.replace(/\{j\}/g, NOMBRE[jugada] || "");
}

function pintarMarcador() {
  victoriasEl.textContent = victorias;
  empatesEl.textContent = empates;
  derrotasEl.textContent = derrotas;
  rachaEl.textContent = racha;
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

/* ---------- Controles ---------- */

botones.forEach(function (b) {
  b.addEventListener("click", function () {
    // Antes de empezar la cuenta, prepara la ronda si quedó la anterior a la vista
    if (!ocupado) {
      manoMaquinaEl.className = "mano maquina";
      manoTuyaEl.className = "mano tuya";
      manoMaquinaEl.innerHTML = DIBUJOS.piedra;
      manoTuyaEl.innerHTML = DIBUJOS.piedra;
    }
    jugar(b.dataset.jugada, b);
  });
});

document.addEventListener("keydown", function (e) {
  const i = ["1", "2", "3"].indexOf(e.key);
  if (i >= 0) botones[i].click();
});

Efectos.ambiente("var(--cian)", 0.05);
prepararRonda();
