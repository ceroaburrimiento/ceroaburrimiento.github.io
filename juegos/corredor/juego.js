/* =========================================================
   CORREDOR
   - Un cubo de neón corre solo por una ciudad de noche.
   - Saltar: tocar / espacio / ↑ (mantener = salto más alto).
   - Agacharse: deslizar hacia abajo / ↓ (en el aire, cae rápido).
   - Obstáculos: pinchos (saltar), muros (saltar alto) y drones
     (agacharse para pasar por debajo).
   - La velocidad sube poco a poco. Una sola vida.
   - Saltar en el último momento: "¡Justo!" +5 m.
   ========================================================= */

const ANCHO = 480;
const ALTO = 300;
const SUELO = 250;
const CUBO_X = 70;
const LADO = 28;                 // tamaño del cubo de pie
const AGACHADO = { ancho: 36, alto: 16 };
const GRAVEDAD = 0.85;
const IMPULSO = -11.6;
const VEL_INICIAL = 6;
const VEL_MAXIMA = 14;
const CLAVE_RECORD = "corredor-record";

// Elementos de la página
const lienzo = document.getElementById("lienzo");
const ctx = Lienzo.preparar(lienzo, ANCHO, ALTO);
const metrosEl = document.getElementById("metros");
const velocidadEl = document.getElementById("velocidad");
const recordEl = document.getElementById("record");
const cartelEl = document.getElementById("cartel");
const cartelTextoEl = document.getElementById("cartel-texto");

// Estado
let estado = "inicio"; // "inicio", "jugando", "pausa", "fin"
let cubo, velocidad, metros, obstaculos, hastaProximo, textos, polvo, avance;
let saltoPulsado = false;
let agacharTeclado = false;
let agacharHasta = 0;            // para el deslizamiento (dura un momento)
let record = Number(localStorage.getItem(CLAVE_RECORD)) || 0;
recordEl.textContent = record;

// Edificios del fondo: dos capas que se mueven a distinta velocidad
const capas = [crearEdificios(0.15, 60, 150, 0.35), crearEdificios(0.4, 40, 100, 0.7)];

function crearEdificios(factor, minAlto, maxAlto, brillo) {
  const lista = [];
  let x = 0;
  while (x < ANCHO * 2) {
    const ancho = 30 + Math.random() * 50;
    lista.push({ x: x, ancho: ancho, alto: minAlto + Math.random() * (maxAlto - minAlto), ventanas: Math.random() });
    x += ancho + 4 + Math.random() * 10;
  }
  return { factor: factor, edificios: lista, largo: x, desplazamiento: 0, brillo: brillo };
}

function prepararPartida() {
  cubo = { y: SUELO, vy: 0, enSuelo: true, giro: 0, tiempoSalto: 0 };
  velocidad = VEL_INICIAL;
  metros = 0;
  avance = 0;
  obstaculos = [];
  textos = [];
  polvo = [];
  hastaProximo = 320;
  pintarMarcador();
}

let finEn = -9999;
function empezar() {
  if (estado === "fin" && performance.now() - finEn < 800) return; // si tocabas rápido al perder, que se vea el resultado
  if (estado === "inicio" || estado === "fin") prepararPartida();
  estado = "jugando";
  cartelEl.classList.add("oculto");
}

function pausar() {
  if (estado !== "jugando") return;
  estado = "pausa";
  mostrarCartel("Pausa\nToca para seguir");
}

function mostrarCartel(texto) {
  cartelTextoEl.textContent = texto;
  cartelEl.classList.remove("oculto");
}

function pintarMarcador() {
  metrosEl.textContent = Math.floor(metros);
  velocidadEl.textContent = (velocidad / VEL_INICIAL).toFixed(1) + "x";
}

function estaAgachado() {
  return agacharTeclado || performance.now() < agacharHasta;
}

// Caja de choque del cubo (más pequeña si está agachado)
function cajaCubo() {
  if (estaAgachado() && cubo.enSuelo) {
    return { x: CUBO_X - AGACHADO.ancho / 2, y: cubo.y - AGACHADO.alto, ancho: AGACHADO.ancho, alto: AGACHADO.alto };
  }
  return { x: CUBO_X - LADO / 2, y: cubo.y - LADO, ancho: LADO, alto: LADO };
}

/* ---------- Obstáculos ---------- */

function crearObstaculo() {
  const opciones = ["pinchos"];
  if (metros > 120) opciones.push("muro");
  if (metros > 250) opciones.push("drone", "pinchos");
  if (metros > 450) opciones.push("muroAlto", "drone");
  const tipo = opciones[Math.floor(Math.random() * opciones.length)];

  const o = { tipo: tipo, x: ANCHO + 20 };
  if (tipo === "pinchos") {
    const cuantos = metros > 150 ? 1 + Math.floor(Math.random() * 3) : 1 + Math.floor(Math.random() * 2);
    o.ancho = 20 * cuantos;
    o.alto = 22;
    o.y = SUELO - o.alto;
    o.cuantos = cuantos;
  } else if (tipo === "muro") {
    o.ancho = 22; o.alto = 44; o.y = SUELO - o.alto;
  } else if (tipo === "muroAlto") {
    o.ancho = 22; o.alto = 62; o.y = SUELO - o.alto;
  } else if (tipo === "drone") {
    // Vuela justo a la altura de tu cabeza: hay que agacharse (o saltarlo con un buen salto)
    o.ancho = 42; o.alto = 16; o.y = SUELO - 22 - o.alto;
  }
  obstaculos.push(o);
  // Hueco hasta el siguiente: más grande cuanto más rápido, para que siempre se pueda
  hastaProximo = velocidad * 32 + 140 + Math.random() * 260;
}

/* ---------- Actualizar ---------- */

function saltar() {
  if (estado !== "jugando") {
    if (estado !== "fin") empezar();
    return;
  }
  if (!cubo.enSuelo) return;
  cubo.vy = IMPULSO;
  cubo.enSuelo = false;
  cubo.tiempoSalto = 0;
  agacharHasta = 0;
  Efectos.sonido("salto");

  // ¿Saltas en el último momento? → ¡Justo!
  const delante = obstaculos.find(function (o) { return o.x + o.ancho > CUBO_X - LADO / 2 && o.tipo !== "drone"; });
  if (delante) {
    const distancia = delante.x - (CUBO_X + LADO / 2);
    if (distancia > 0 && distancia < velocidad * 6) {
      metros += 5;
      Efectos.sonido("rozar");
      textos.push({ x: CUBO_X + 10, y: cubo.y - 50, texto: "¡Justo! +5 m", vida: 1.1 });
    }
  }
}

function agacharDeslizando() {
  if (estado !== "jugando") return;
  agacharHasta = performance.now() + 550;
  // Si acababa de saltar con este mismo dedo, cancelamos el salto
  if (!cubo.enSuelo && cubo.tiempoSalto < 10) cubo.vy = 10;
  Efectos.sonido("agachar");
}

function actualizar(dt) {
  velocidad = Math.min(VEL_MAXIMA, velocidad + 0.0022 * dt);
  const paso = velocidad * dt;
  avance += paso;
  metros += paso / 25;

  // Física del salto
  if (!cubo.enSuelo) {
    let g = GRAVEDAD;
    if (saltoPulsado && cubo.vy < 0 && cubo.tiempoSalto < 14) g *= 0.45; // mantener = más alto
    if (estaAgachado()) g *= 2.6;                                         // agachado en el aire = cae rápido
    cubo.vy += g * dt;
    cubo.y += cubo.vy * dt;
    cubo.tiempoSalto += dt;
    cubo.giro += 0.11 * dt;
    if (cubo.y >= SUELO) {
      cubo.y = SUELO;
      cubo.vy = 0;
      cubo.enSuelo = true;
      cubo.giro = Math.round(cubo.giro / (Math.PI / 2)) * (Math.PI / 2); // cae plano
      for (let i = 0; i < 6; i++) polvo.push({ x: CUBO_X - 10 + Math.random() * 20, y: SUELO, vx: -1 - Math.random() * 2, vy: -Math.random() * 1.5, vida: 1 });
    }
  }

  // Obstáculos
  hastaProximo -= paso;
  if (hastaProximo <= 0) crearObstaculo();

  const c = cajaCubo();
  let cerca = false;
  for (const o of obstaculos) {
    o.x -= paso;
    const margen = 3; // un poquito de perdón en los bordes
    if (c.x + margen < o.x + o.ancho && c.x + c.ancho - margen > o.x && c.y + margen < o.y + o.alto && c.y + c.alto - margen > o.y) {
      finPartida();
      return;
    }
    if (o.x > CUBO_X && o.x - CUBO_X < 120) cerca = true;
  }
  obstaculos = obstaculos.filter(function (o) { return o.x + o.ancho > -20; });

  for (const p of polvo) { p.x += p.vx * dt; p.y += p.vy * dt; p.vida -= 0.04 * dt; }
  polvo = polvo.filter(function (p) { return p.vida > 0; });
  for (const t of textos) { t.y -= 0.6 * dt; t.vida -= 0.02 * dt; }
  textos = textos.filter(function (t) { return t.vida > 0; });

  const calor = (velocidad - VEL_INICIAL) / (VEL_MAXIMA - VEL_INICIAL);
  Efectos.ambiente("rgb(" + Lienzo.calor(calor).join(",") + ")", 0.08 + calor * 0.5 + (cerca ? 0.08 : 0));
  pintarMarcador();
}

function finPartida() {
  estado = "fin";
  finEn = performance.now();
  Efectos.sonido("choque");
  Efectos.sacudir();
  Efectos.vibrar([90, 50, 160]);
  const caja = lienzo.getBoundingClientRect();
  Efectos.chispas(caja.left + (CUBO_X / ANCHO) * caja.width, caja.top + ((cubo.y - 14) / ALTO) * caja.height, "#ff8a3d");

  const final = Math.floor(metros);
  let texto = "¡Plaf! " + final + " m";
  if (final > record) {
    record = final;
    localStorage.setItem(CLAVE_RECORD, record);
    recordEl.textContent = record;
    texto = "¡Nuevo récord! " + final + " m 🏆";
    Efectos.sonido("record");
    Efectos.confeti(150);
  }
  Efectos.ambiente(null, 0.2);
  if (typeof Ranking !== "undefined") Ranking.mostrar("corredor", final);
  mostrarCartel(texto + "\nToca para correr otra vez");
}

/* ---------- Dibujar ---------- */

function dibujar(ahora) {
  const calor = (velocidad - VEL_INICIAL) / (VEL_MAXIMA - VEL_INICIAL);
  const color = Lienzo.calor(calor);
  const moviendo = estado === "jugando";

  // Cielo con degradado que se tiñe con el calor
  const cielo = ctx.createLinearGradient(0, 0, 0, SUELO);
  cielo.addColorStop(0, "#07071a");
  cielo.addColorStop(1, Lienzo.rgba(color, 0.18 + calor * 0.12));
  ctx.fillStyle = cielo;
  ctx.fillRect(0, 0, ANCHO, ALTO);

  // Luna de neón
  ctx.save();
  ctx.shadowColor = "#ff3d8b";
  ctx.shadowBlur = 30;
  ctx.fillStyle = "rgba(255,61,139,0.25)";
  ctx.beginPath();
  ctx.arc(ANCHO * 0.78, 70, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Ciudad: dos capas de edificios
  capas.forEach(function (capa) {
    if (moviendo) capa.desplazamiento = (capa.desplazamiento + velocidad * capa.factor) % capa.largo;
    ctx.strokeStyle = Lienzo.rgba(color, capa.brillo);
    ctx.fillStyle = "rgba(10,10,30," + (0.6 + capa.factor) + ")";
    ctx.lineWidth = 1.5;
    capa.edificios.forEach(function (b) {
      let x = b.x - capa.desplazamiento;
      if (x + b.ancho < 0) x += capa.largo;
      if (x > ANCHO) return;
      const y = SUELO - b.alto;
      ctx.fillRect(x, y, b.ancho, b.alto);
      ctx.strokeRect(x + 0.5, y + 0.5, b.ancho, b.alto);
      // Ventanas encendidas
      ctx.fillStyle = Lienzo.rgba([255, 225, 77], 0.25 * capa.brillo + 0.1);
      for (let vy = y + 8; vy < SUELO - 10; vy += 14) {
        for (let vx = x + 6; vx < x + b.ancho - 6; vx += 10) {
          if ((vx * 7 + vy * 3 + b.ventanas * 100) % 5 < 2) ctx.fillRect(vx, vy, 4, 6);
        }
      }
      ctx.fillStyle = "rgba(10,10,30," + (0.6 + capa.factor) + ")";
    });
  });

  // Suelo: línea de neón y rejilla que pasa por debajo
  ctx.fillStyle = "#0b0b1d";
  ctx.fillRect(0, SUELO, ANCHO, ALTO - SUELO);
  ctx.save();
  ctx.shadowColor = Lienzo.rgba(color, 1);
  ctx.shadowBlur = 12;
  ctx.strokeStyle = Lienzo.rgba(color, 0.95);
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, SUELO);
  ctx.lineTo(ANCHO, SUELO);
  ctx.stroke();
  ctx.restore();
  ctx.strokeStyle = Lienzo.rgba(color, 0.22);
  ctx.lineWidth = 1;
  const desfase = avance % 40;
  for (let x = -desfase; x < ANCHO + 40; x += 40) {
    ctx.beginPath();
    ctx.moveTo(x, SUELO);
    ctx.lineTo(x - 60, ALTO);
    ctx.stroke();
  }

  // Líneas de velocidad
  if (moviendo && calor > 0.25) {
    ctx.strokeStyle = "rgba(255,255,255," + 0.15 * calor + ")";
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 7; i++) {
      const y = 30 + ((i * 53) % (SUELO - 40));
      const x = ANCHO - ((avance * 1.5 + i * 97) % (ANCHO + 80));
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + 30 + calor * 50, y);
      ctx.stroke();
    }
  }

  obstaculos.forEach(dibujarObstaculo);
  dibujarPolvo();
  dibujarCubo();

  ctx.textAlign = "center";
  ctx.font = "900 16px 'Exo 2', sans-serif";
  for (const t of textos) {
    ctx.globalAlpha = Math.min(1, t.vida);
    ctx.fillStyle = "#ffb020";
    ctx.shadowColor = "#ffb020";
    ctx.shadowBlur = 10;
    ctx.fillText(t.texto, t.x, t.y);
  }
  ctx.globalAlpha = 1;
  ctx.shadowBlur = 0;
}

function dibujarObstaculo(o) {
  ctx.save();
  ctx.lineWidth = 2.5;
  ctx.lineJoin = "round";
  if (o.tipo === "pinchos") {
    ctx.shadowColor = "#ff3b4e";
    ctx.shadowBlur = 12;
    ctx.strokeStyle = "#ff3b4e";
    ctx.fillStyle = "rgba(255,59,78,0.25)";
    ctx.beginPath();
    for (let i = 0; i < o.cuantos; i++) {
      const x = o.x + i * 20;
      ctx.moveTo(x, SUELO);
      ctx.lineTo(x + 10, o.y);
      ctx.lineTo(x + 20, SUELO);
    }
    ctx.fill();
    ctx.stroke();
  } else if (o.tipo === "muro" || o.tipo === "muroAlto") {
    ctx.shadowColor = "#a35cff";
    ctx.shadowBlur = 12;
    ctx.strokeStyle = "#c79bff";
    ctx.fillStyle = "rgba(163,92,255,0.25)";
    ctx.fillRect(o.x, o.y, o.ancho, o.alto);
    ctx.strokeRect(o.x, o.y, o.ancho, o.alto);
    ctx.beginPath();
    for (let y = o.y + 11; y < SUELO; y += 11) {
      ctx.moveTo(o.x, y);
      ctx.lineTo(o.x + o.ancho, y);
    }
    ctx.globalAlpha = 0.4;
    ctx.stroke();
  } else if (o.tipo === "drone") {
    const flota = Math.sin(performance.now() / 120) * 1.5;
    ctx.shadowColor = "#33f0ff";
    ctx.shadowBlur = 14;
    ctx.strokeStyle = "#33f0ff";
    ctx.fillStyle = "rgba(51,240,255,0.2)";
    ctx.fillRect(o.x + 6, o.y + 4 + flota, o.ancho - 12, o.alto - 6);
    ctx.strokeRect(o.x + 6, o.y + 4 + flota, o.ancho - 12, o.alto - 6);
    // Hélices
    ctx.beginPath();
    ctx.moveTo(o.x, o.y + flota);
    ctx.lineTo(o.x + 14, o.y + flota);
    ctx.moveTo(o.x + o.ancho - 14, o.y + flota);
    ctx.lineTo(o.x + o.ancho, o.y + flota);
    ctx.stroke();
    // Ojo rojo
    ctx.fillStyle = "#ff3b4e";
    ctx.shadowColor = "#ff3b4e";
    ctx.beginPath();
    ctx.arc(o.x + 12, o.y + 11 + flota, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function dibujarCubo() {
  const agachado = estaAgachado() && cubo.enSuelo && estado === "jugando";
  const ancho = agachado ? AGACHADO.ancho : LADO;
  const alto = agachado ? AGACHADO.alto : LADO;
  ctx.save();
  ctx.translate(CUBO_X, cubo.y - alto / 2);
  if (!cubo.enSuelo) ctx.rotate(cubo.giro);
  // Estela
  if (estado === "jugando") {
    ctx.fillStyle = "rgba(255,138,61,0.18)";
    ctx.fillRect(-ancho / 2 - 18, -alto / 2 + 4, 14, alto - 8);
  }
  ctx.shadowColor = "#ff8a3d";
  ctx.shadowBlur = 18;
  ctx.strokeStyle = "#ffd0a8";
  ctx.fillStyle = "rgba(255,138,61,0.35)";
  ctx.lineWidth = 3;
  ctx.fillRect(-ancho / 2, -alto / 2, ancho, alto);
  ctx.strokeRect(-ancho / 2, -alto / 2, ancho, alto);
  // Ojo
  ctx.shadowBlur = 0;
  ctx.fillStyle = "#0b0b1d";
  ctx.fillRect(ancho / 2 - 10, -alto / 2 + 5, 5, agachado ? 4 : 7);
  ctx.restore();
}

function dibujarPolvo() {
  for (const p of polvo) {
    ctx.fillStyle = "rgba(255,208,168," + p.vida * 0.6 + ")";
    ctx.fillRect(p.x, p.y - 2, 3, 3);
  }
}

/* ---------- Bucle principal ---------- */

prepararPartida();
Efectos.ambiente("rgb(61,169,255)", 0.08);

Lienzo.bucle(function (dt, ahora) {
  if (estado === "jugando") actualizar(dt);
  dibujar(ahora);
});

/* ---------- Controles ---------- */

// Tocar el tablero = saltar (mantener = más alto); deslizar abajo = agacharse
let toque = null;

lienzo.addEventListener("pointerdown", function (e) {
  toque = { y: e.clientY, agachado: false };
  saltoPulsado = true;
  saltar();
});
lienzo.addEventListener("pointermove", function (e) {
  if (toque && !toque.agachado && e.clientY - toque.y > 28) {
    toque.agachado = true;
    saltoPulsado = false;
    agacharDeslizando();
  }
});
["pointerup", "pointercancel", "pointerleave"].forEach(function (evento) {
  lienzo.addEventListener(evento, function () {
    toque = null;
    saltoPulsado = false;
  });
});

cartelEl.addEventListener("pointerdown", function (e) {
  e.preventDefault();
  if (estado !== "jugando") empezar();
});

// Botones táctiles
const botonSaltar = document.getElementById("boton-saltar");
const botonAgachar = document.getElementById("boton-agachar");

botonSaltar.addEventListener("pointerdown", function (e) {
  e.preventDefault();
  saltoPulsado = true;
  saltar();
});
botonAgachar.addEventListener("pointerdown", function (e) {
  e.preventDefault();
  if (estado !== "jugando") return;
  agacharTeclado = true;
  Efectos.sonido("agachar");
});
["pointerup", "pointercancel", "pointerleave"].forEach(function (evento) {
  botonSaltar.addEventListener(evento, function () { saltoPulsado = false; });
  botonAgachar.addEventListener(evento, function () { agacharTeclado = false; });
});

// Teclado
document.addEventListener("keydown", function (e) {
  if (e.key === " " || e.key === "ArrowUp" || e.key === "w" || e.key === "W") {
    e.preventDefault();
    if (e.repeat) return;
    saltoPulsado = true;
    saltar();
  } else if (e.key === "ArrowDown" || e.key === "s" || e.key === "S") {
    e.preventDefault();
    if (!agacharTeclado && estado === "jugando") Efectos.sonido("agachar");
    agacharTeclado = true;
  } else if (e.key === "p" || e.key === "P" || e.key === "Escape") {
    pausar();
  }
});
document.addEventListener("keyup", function (e) {
  if (e.key === " " || e.key === "ArrowUp" || e.key === "w" || e.key === "W") saltoPulsado = false;
  if (e.key === "ArrowDown" || e.key === "s" || e.key === "S") agacharTeclado = false;
});

document.addEventListener("visibilitychange", function () {
  if (document.hidden) pausar();
});
