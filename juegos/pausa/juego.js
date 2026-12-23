/* =========================================================
   PAUSA LA BOLA
   - La bola no para: toca cuando pase por encima del hoyo.
   - Cada nivel va más rápido y se mueve distinto. 3 vidas.
   - Cuanto más en el centro, más puntos. 3 clavadas seguidas = +1 vida.
   - Los niveles son iguales para todo el mundo (ranking justo).
   ========================================================= */
const { W, H, MUNDOS } = PausaDibujos;
const TAU = Math.PI * 2, R = 12, VIDAS = 3;
const lienzo = document.getElementById("lienzo"), ctx = Vida.lienzo(lienzo, W, H);
const cartel = document.getElementById("cartel"), cartelTexto = document.getElementById("cartel-texto"), cartelNota = document.getElementById("cartel-nota");
const leer = function (k) { return Number(localStorage.getItem(k)) || 0; };
const chispas = Vida.particulas(), textos = Vida.textos(), temblor = Vida.temblor();

let estado = "inicio"; // inicio, juega, dentro, fuera, fin
let nivel = 1, puntos = 0, vidas = VIDAS, racha = 0, clavadas = 0;
let N = null, u = 0, t = 0, reloj = 0, pasadas = 0, acercando = false, dAntes = 999;
let bola = { x: 0, y: 0 }, cup = { x: 0, y: 0 }, falso = null, estela = [], caida = null;
let record = leer("pausa-record");
document.getElementById("record").textContent = record;

/* ---------- Caminos: P(u) → [x, y] respecto al hoyo; siempre pasan por 0,0 ---------- */
const LIM = { x0: 32, x1: W - 32, y0: 84, y1: H - 62 }; // por aquí puede moverse la bola
function hastaPared(h, a) { // cuánto cabe desde el hoyo en esa dirección
  const c = Math.cos(a), s = Math.sin(a);
  return Math.min(c > 0.001 ? (LIM.x1 - h.x) / c : c < -0.001 ? (LIM.x0 - h.x) / c : 1e9, s > 0.001 ? (LIM.y1 - h.y) / s : s < -0.001 ? (LIM.y0 - h.y) / s : 1e9);
}
function recta(h, a) {
  const l1 = Math.min(230, hastaPared(h, a)), l0 = Math.min(230, hastaPared(h, a + Math.PI)), largo = l0 + l1, c = Math.cos(a), s = Math.sin(a);
  return { largo: largo * 2, P: function (q) { q = ((q % (largo * 2)) + largo * 2) % (largo * 2); const k = (q < largo ? q : largo * 2 - q) - l0; return [k * c, k * s]; } };
}
function curva(h, a) {
  const b = recta(h, a), c = Math.cos(a), s = Math.sin(a);
  return { largo: b.largo, P: function (q) { const p = b.P(q), k = p[0] * c + p[1] * s, l = Math.sin(k / 26) * 44; return [p[0] - s * l, p[1] + c * l]; } };
}
function circulo(h, a) {
  const r = 88; let cx = 0, cy = 0;
  for (let i = 0; i < 24; i++) { cx = Math.cos(a) * r; cy = Math.sin(a) * r; if (h.x + cx - r > LIM.x0 && h.x + cx + r < LIM.x1 && h.y + cy - r > LIM.y0 && h.y + cy + r < LIM.y1) break; a += TAU / 24; }
  return { largo: TAU * r, P: function (q) { const z = q / r + a; return [cx + Math.cos(z) * r, cy + Math.sin(z) * r]; } };
}
function ocho() { return { largo: 560, P: function (q) { const z = q / 560 * TAU; return [128 * Math.sin(z), 78 * Math.sin(2 * z)]; } }; }

const TIPOS = {
  recta: { nombre: "En línea recta" }, vertical: { nombre: "Arriba y abajo" }, diagonal: { nombre: "En diagonal" },
  tirones: { nombre: "A tirones" }, curva: { nombre: "Con curvas" }, nubes: { nombre: "Entre nubes" }, circulo: { nombre: "En círculo" },
  movil: { nombre: "¡El hoyo se mueve!" }, fantasma: { nombre: "Bola fantasma" }, ocho: { nombre: "Haciendo ochos" }, falsa: { nombre: "Ojo con la roja" },
};
const PRIMEROS = ["recta", "vertical", "diagonal", "tirones", "curva", "nubes", "circulo", "movil", "fantasma", "ocho", "falsa"];

function crearNivel(n) {
  const r = Vida.azar(n * 7919 + 13); for (let i = 0; i < 5; i++) r();
  const tipo = n <= PRIMEROS.length ? PRIMEROS[n - 1] : PRIMEROS[Math.floor(r(2, PRIMEROS.length - 0.001))];
  const mezcla = n > PRIMEROS.length && tipo !== "nubes" && tipo !== "fantasma" && tipo !== "falsa" ? ["", "nubes", "fantasma", "falsa"][Math.floor(r(0, 3.99))] : tipo;
  const h = tipo === "ocho" ? { x: W / 2 + r(-20, 20), y: r(210, 390) } : { x: r(135, W - 135), y: r(190, 420) };
  if (n === 1) { h.x = W / 2; h.y = 290; }
  const izq = r() < 0.5 ? 1 : -1;
  let camino;
  if (tipo === "vertical") camino = recta(h, Math.PI / 2);
  else if (tipo === "recta" || tipo === "movil") camino = recta(h, 0);
  else if (tipo === "curva") camino = curva(h, r() < 0.5 ? 0 : Math.PI / 2);
  else if (tipo === "circulo") camino = circulo(h, r(0, TAU));
  else if (tipo === "ocho") camino = ocho();
  else camino = recta(h, izq * r(0.45, 1.15));
  const nubes = [];
  if (mezcla === "nubes") for (let q = 0; q < camino.largo; q += 6) { // tapan el camino, pero nunca el hoyo
    const p = camino.P(q), d = Math.hypot(p[0], p[1]);
    if (d > 74 && d < 128 && nubes.every(function (m) { return Math.hypot(m[0] - p[0], m[1] - p[1]) > 40; })) nubes.push(p);
  }
  return { n: n, tipo: tipo, nombre: TIPOS[tipo].nombre, mezcla: mezcla, h: h, camino: camino, nubes: nubes,
    v: Math.min(9, 2.9 + (n - 1) * 0.27), cup: Math.max(15, 20 - Math.max(0, n - 18) * 0.35),
    mundo: Math.floor((n - 1) / 5) % MUNDOS.length, falso: mezcla === "falsa" ? recta(h, -izq * r(0.3, 1.2)) : null };
}

function ponerNivel(n) {
  nivel = n; N = crearNivel(n); estado = "juega"; reloj = 0; pasadas = 0; estela = []; dAntes = 999; caida = null;
  // empieza en el punto más lejano del hoyo
  let mejor = 0; u = 0;
  for (let q = 0; q < N.camino.largo; q += 4) { const p = N.camino.P(q), d = Math.hypot(p[0], p[1]); if (d > mejor) { mejor = d; u = q; } }
  colocar(0);
  const m = MUNDOS[N.mundo];
  Efectos.ambiente(m.ambiente, Math.min(1, n / 25));
  if (n > 1 && (n - 1) % 5 === 0) { Efectos.sonido("estrella"); Efectos.confeti(40); }
}

const v = function () { return N.v * Math.min(1.5, 1 + pasadas * 0.04) * (N.tipo === "tirones" ? 1 + 0.65 * Math.sin(t * 0.075) : 1); };

function colocar(dt) {
  // velocidad constante a lo largo del camino, sea recto o curvo
  const a = N.camino.P(u), b = N.camino.P(u + 0.5), k = Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.5;
  u += v() * dt / Math.max(0.35, k);
  const p = N.camino.P(u), x = N.h.x + p[0], y = N.h.y + p[1];
  PausaDibujos.rodar(x - bola.x, y - bola.y, R);
  bola.x = x; bola.y = y;
  cup.x = N.h.x + (N.tipo === "movil" ? Math.sin(t * 0.03) * 62 : 0); cup.y = N.h.y;
  if (N.falso) { const f = N.falso.P(t * N.v * 0.8); falso = { x: N.h.x + f[0], y: N.h.y + f[1] }; } else falso = null;
}
const distancia = function () { return Math.hypot(bola.x - cup.x, bola.y - cup.y); };

/* ---------- El toque ---------- */
function tocar() {
  if (estado !== "juega" || reloj < 14) return; // no vale el toque que se escapa al cambiar de nivel
  const d = distancia(), tope = N.cup - 2;
  if (d <= tope) dentro(d, tope); else fuera(d);
}
function dentro(d, tope) {
  const clavada = d <= Math.max(5, N.v * 0.6), gana = 50 + Math.round(50 * (1 - d / tope)) + (clavada ? 50 : 0) + nivel * 5;
  puntos += gana; estado = "dentro"; reloj = 0; caida = { x: bola.x, y: bola.y };
  const rgb = MUNDOS[N.mundo].rgb;
  chispas.explotar(cup.x, cup.y, clavada ? 46 : 22, rgb, clavada ? 6.5 : 4);
  if (clavada) {
    clavadas++; racha++; temblor.dar(5); Efectos.vibrar([18, 30, 18]);
    let texto = "¡CLAVADA! +" + gana;
    if (racha % 3 === 0 && vidas < VIDAS) { vidas++; texto = "¡+1 VIDA!"; Efectos.sonido("poder"); } else Efectos.sonido("gol");
    textos.decir(cup.x, cup.y - 40, texto, "#ffe23f", 23);
  } else { racha = 0; Efectos.sonido("ganar"); Efectos.vibrar(18); textos.decir(cup.x, cup.y - 40, "+" + gana, "#fff", 21); }
}
function fuera(d) {
  vidas--; racha = 0; estado = "fuera"; reloj = 0; temblor.dar(9); Efectos.sonido("fallo"); Efectos.vibrar(70);
  chispas.explotar(bola.x, bola.y, 14, "255,60,90", 4);
  textos.decir(bola.x, bola.y - 30, d < N.cup + 14 ? "¡Casi!" : acercando ? "¡Pronto!" : "¡Tarde!", "#ff6b86", 22);
}

/* ---------- Partida ---------- */
function empezar() {
  puntos = 0; vidas = VIDAS; racha = 0; clavadas = 0; chispas.vaciar(); textos.vaciar();
  Vida.quitarFinal(cartel); cartel.classList.add("oculto"); cartel.classList.remove("portada");
  Efectos.sonido("ya"); ponerNivel(1);
}
function acabar() {
  estado = "fin"; reloj = 0;
  const nuevo = puntos > record, antes = record;
  if (nuevo) { record = puntos; localStorage.setItem("pausa-record", puntos); document.getElementById("record").textContent = puntos; }
  if (nivel > leer("pausa-nivel")) localStorage.setItem("pausa-nivel", nivel);
  Efectos.sonido(nuevo ? "record" : "perder"); if (nuevo) Efectos.confeti(120);
  if (typeof Ranking !== "undefined") Ranking.mostrar("pausa", puntos);
  setTimeout(function () {
    cartelTexto.textContent = nuevo ? "¡Nuevo récord!" : "Fin de la partida"; cartelNota.textContent = "";
    cartel.classList.remove("oculto");
    Vida.final(cartel, { datos: [["Puntos", puntos], ["Nivel", nivel], ["Clavadas", clavadas]], nota: nuevo || !antes ? "" : "Tu récord: " + antes, alPulsar: empezar });
    listo = performance.now() + 450; // para que un toque de más no empiece otra partida
  }, 500);
}
let listo = 0;

/* ---------- Dibujo ---------- */
function pintarCamino() { // puntitos por donde pasa la bola
  if (N.n > 14) return; // de ahí en adelante, sin ayuda
  ctx.fillStyle = "rgba(255,255,255,.3)";
  const paso = N.camino.largo / Math.round(N.camino.largo / 17), tope = N.tipo === "ocho" || N.tipo === "circulo" ? N.camino.largo : N.camino.largo / 2;
  for (let q = 0; q <= tope; q += paso) { const p = N.camino.P(q); if (Math.hypot(p[0], p[1]) < 32 && N.tipo !== "movil") continue; ctx.beginPath(); ctx.arc(N.h.x + p[0], N.h.y + p[1], 1.7, 0, TAU); ctx.fill(); }
}
function texto(s, x, y, tam, color, donde) { ctx.font = "900 " + tam + "px 'Exo 2', sans-serif"; ctx.textAlign = donde || "center"; ctx.textBaseline = "middle"; ctx.lineJoin = "round"; ctx.lineWidth = 5; ctx.strokeStyle = "rgba(6,5,20,.8)"; ctx.strokeText(s, x, y); ctx.fillStyle = color; ctx.fillText(s, x, y); }

function pintar(dt) {
  const m = MUNDOS[N.mundo];
  ctx.save(); temblor.aplicar(ctx, dt);
  PausaDibujos.suelo(ctx, N.mundo);
  pintarCamino();
  const entra = estado === "juega" ? Math.min(1, 0.4 + reloj / 14) : 1;
  PausaDibujos.hoyo(ctx, cup.x, cup.y, N.cup * entra, m.rgb, t, estado === "dentro" ? 1 : 0);
  if (estado === "dentro") { // cae girando hacia el centro
    const f = Math.min(1, reloj / 16), e = f * f, x = caida.x + (cup.x - caida.x) * Math.min(1, f * 1.6), y = caida.y + (cup.y - caida.y) * Math.min(1, f * 1.6);
    if (f < 1) { ctx.globalAlpha = 1 - e * 0.7; PausaDibujos.bola(ctx, x, y, R * (1 - e * 0.75), m.rgb); ctx.globalAlpha = 1; }
    ctx.strokeStyle = "rgba(" + m.rgb + "," + Math.max(0, 1 - reloj / 26) + ")"; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(cup.x, cup.y, N.cup + reloj * 4, 0, TAU); ctx.stroke();
  } else {
    let visible = 1;
    if (N.mezcla === "fantasma" && estado === "juega") visible = Math.max(0.05, Math.min(1, 0.55 + 1.1 * Math.sin(t * 0.13)));
    estela.forEach(function (p, i) { ctx.globalAlpha = i / estela.length * 0.3 * visible; ctx.fillStyle = "rgb(" + m.rgb + ")"; ctx.beginPath(); ctx.arc(p[0], p[1], R * (0.3 + 0.6 * i / estela.length), 0, TAU); ctx.fill(); });
    ctx.globalAlpha = 1;
    if (falso) PausaDibujos.bola(ctx, falso.x, falso.y, R, m.rgb, true);
    ctx.globalAlpha = visible; PausaDibujos.bola(ctx, bola.x, bola.y, R, m.rgb); ctx.globalAlpha = 1;
    if (estado === "fuera" || estado === "fin") { ctx.strokeStyle = "#ff3b5e"; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(bola.x, bola.y, R + 5, 0, TAU); ctx.stroke(); }
  }
  if (estado === "juega") N.nubes.forEach(function (p, i) { PausaDibujos.nube(ctx, N.h.x + p[0], N.h.y + p[1], t, i); });
  chispas.dibujar(ctx); textos.dibujar(ctx, W);
  ctx.restore();
  PausaDibujos.marco(ctx, m.rgb);
  if (estado === "inicio") return;
  // Marcador: vidas, puntos y nivel, siempre fuera del camino de la bola
  for (let i = 0; i < VIDAS; i++) { ctx.globalAlpha = i < vidas ? 1 : 0.25; PausaDibujos.esfera(ctx, 36 + i * 23, 42, 8.5, i < vidas ? "#fff" : "#99a", i < vidas ? "#aeb8d6" : "#334"); } ctx.globalAlpha = 1;
  texto(String(puntos), W / 2, 43, 30, "#fff"); texto("Nivel " + nivel, W - 26, 43, 17, "rgb(" + m.rgb + ")", "right");
  texto(N.nombre, W / 2, H - 35, 17, "#fff");
}

Lienzo.bucle(function (dt) {
  t += dt; reloj += dt; Vida.medir(dt);
  if (estado === "inicio") colocar(dt);
  if (estado === "juega") {
    colocar(dt);
    const d = distancia(); acercando = d < dAntes; dAntes = d;
    if (d < N.cup) N.encima = true; else if (N.encima) { N.encima = false; pasadas++; } // cada vez que la dejas pasar corre un poco más
    estela.push([bola.x, bola.y]); if (estela.length > 9) estela.shift();
  } else if (estado === "dentro" && reloj > 40) ponerNivel(nivel + 1);
  else if (estado === "fuera" && reloj > 42) { if (vidas <= 0) acabar(); else { estado = "juega"; reloj = 0; pasadas = 0; } }
  chispas.actualizar(dt); textos.actualizar(dt);
  pintar(dt);
});

/* ---------- Mandos ---------- */
lienzo.addEventListener("pointerdown", function (e) { e.preventDefault(); tocar(); });
cartel.addEventListener("pointerdown", function (e) { e.preventDefault(); });
cartel.addEventListener("click", function () { if (performance.now() > listo) empezar(); });
document.addEventListener("keydown", function (e) {
  if ((e.key !== " " && e.key !== "Enter") || e.repeat || /^(INPUT|SELECT|TEXTAREA|BUTTON|A)$/.test(document.activeElement.tagName)) return;
  e.preventDefault();
  if (cartel.classList.contains("oculto")) tocar(); else if (performance.now() > listo) empezar();
});

// Portada: el primer nivel de fondo, con la bola encima del hoyo
N = crearNivel(1); colocar(0);
