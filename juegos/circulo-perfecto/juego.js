/* =========================================================
   CÍRCULO PERFECTO
   - Dibujas un círculo alrededor del punto central.
   - Al soltar: cuánto se parece a un círculo perfecto (%).
   - Después: el círculo ideal, tu error aumentado x4 y un consejo.
   - Medallas por récord: 80, 88, 94 y 97 %.
   ========================================================= */
const L = typeof Idioma !== "undefined" ? Idioma.codigo : "es";
const T = {
  es: { empieza: "Dibuja un círculo con el dedo o el ratón", corto: "¡Cierra el círculo! Da la vuelta entera", pequeno: "Demasiado pequeño", centro: "Dibuja alrededor del punto", record: "¡Nuevo récord! 🏆", copiado: "¡Copiado! Pégalo donde quieras", compartir: "He dibujado un círculo $1% perfecto ⭕\n¿Lo superas?", frases: ["¿Eso es un círculo? 😅", "Puedes hacerlo mejor", "¡No está mal!", "¡Muy bien!", "¡Increíble! 🔥", "¡Perfección absoluta! 🤯"] },
  en: { empieza: "Draw a circle with your finger or mouse", corto: "Close the circle! Go all the way round", pequeno: "Too small", centro: "Draw around the dot", record: "New record! 🏆", copiado: "Copied! Paste it anywhere", compartir: "I drew a $1% perfect circle ⭕\nCan you beat it?", frases: ["Is that a circle? 😅", "You can do better", "Not bad!", "Very good!", "Incredible! 🔥", "Absolute perfection! 🤯"] },
  pt: { empieza: "Desenhe um círculo com o dedo ou o mouse", corto: "Feche o círculo! Dê a volta inteira", pequeno: "Pequeno demais", centro: "Desenhe ao redor do ponto", record: "Novo recorde! 🏆", copiado: "Copiado! Cole onde quiser", compartir: "Desenhei um círculo $1% perfeito ⭕\nVocê supera?", frases: ["Isso é um círculo? 😅", "Dá pra fazer melhor", "Nada mal!", "Muito bem!", "Incrível! 🔥", "Perfeição absoluta! 🤯"] },
  fr: { empieza: "Dessine un cercle avec le doigt ou la souris", corto: "Ferme le cercle ! Fais le tour complet", pequeno: "Trop petit", centro: "Dessine autour du point", record: "Nouveau record ! 🏆", copiado: "Copié ! Colle-le où tu veux", compartir: "J'ai dessiné un cercle parfait à $1% ⭕\nTu fais mieux ?", frases: ["C'est un cercle, ça ? 😅", "Tu peux mieux faire", "Pas mal !", "Très bien !", "Incroyable ! 🔥", "Perfection absolue ! 🤯"] },
}[L] || null;
const tx = T || { empieza: "", frases: [] };
const CLAVE = "circulo-record";
const NOTAS = "circulo-notas"; // las últimas 10 notas
const MEDALLAS = [[80, "🥉", "Bronce"], [88, "🥈", "Plata"], [94, "🥇", "Oro"], [97, "💎", "Diamante"]];
const lienzo = document.getElementById("lienzo"), ctx = Vida.lienzo(lienzo, 600, 600);
const notaEl = document.getElementById("nota"), mensajeEl = document.getElementById("mensaje");
const recordEl = document.getElementById("record"), compartirEl = document.getElementById("compartir");
const ultimoEl = document.getElementById("ultimo"), mediaEl = document.getElementById("media");
const estrellasEl = document.getElementById("estrellas"), consejoEl = document.getElementById("consejo"), otraEl = document.getElementById("otra");
const barraEl = document.getElementById("barra"), metaEl = document.getElementById("meta"), historialEl = document.getElementById("historial");
const fmt = (n) => n.toLocaleString(L === "en" ? "en-GB" : L, { minimumFractionDigits: 1, maximumFractionDigits: 1 });
let record = Number(localStorage.getItem(CLAVE)) || 0;
let puntos = [], dibujando = false, ultima = 0, reloj = null, notas = [];
try { notas = JSON.parse(localStorage.getItem(NOTAS)) || []; } catch (e) {}
const C = 300; // centro del lienzo
if (record) recordEl.textContent = fmt(record) + "%";

function posicion(e) {
  const r = lienzo.getBoundingClientRect();
  return [((e.clientX - r.left) / r.width) * 600, ((e.clientY - r.top) / r.height) * 600];
}
function radioMedio() {
  return puntos.reduce((s, p) => s + Math.hypot(p[0] - C, p[1] - C), 0) / puntos.length;
}

/* ---------- Dibujo ---------- */

const parts = Vida.particulas(120);
let repaso = null, t0Repaso = 0, girado = 0;

// El tablero: cristal oscuro con anillos, marcas de compás y polvo de estrellas
const fondo = Vida.dibujo(600, 600, function (c) {
  let g = c.createRadialGradient(C, C, 20, C, C, 430);
  g.addColorStop(0, "#2b3f9e"); g.addColorStop(0.45, "#1c1e66"); g.addColorStop(1, "#0a0824");
  c.fillStyle = g; c.fillRect(0, 0, 600, 600);
  Vida.grano(c, 600, 600, 500, "rgba(190,220,255,.2)", "rgba(0,0,0,.2)", 2);
  for (let r = 60, i = 0; r < 280; r += 55, i++) {
    if (i % 2) { c.fillStyle = "rgba(120,190,255,.05)"; c.beginPath(); c.arc(C, C, r, 0, 7); c.arc(C, C, r - 55, 7, 0, true); c.fill(); }
    c.lineWidth = 5; c.strokeStyle = "rgba(4,3,24,.35)"; c.beginPath(); c.arc(C, C + 2, r, 0, 7); c.stroke();
    c.lineWidth = 2; c.strokeStyle = "rgba(140,210,255,.24)"; c.beginPath(); c.arc(C, C, r, 0, 7); c.stroke();
  }
  c.strokeStyle = "rgba(140,210,255,.16)"; c.lineWidth = 2;
  c.beginPath(); c.moveTo(C, 24); c.lineTo(C, 576); c.moveTo(24, C); c.lineTo(576, C); c.stroke();
  for (let i = 0; i < 72; i++) {
    const a = (i * Math.PI) / 36, largo = i % 6 ? 9 : 19;
    c.strokeStyle = i % 6 ? "rgba(160,215,255,.4)" : "#8fe6ff"; c.lineWidth = i % 6 ? 2 : 4;
    c.beginPath(); c.moveTo(C + Math.cos(a) * 288, C + Math.sin(a) * 288); c.lineTo(C + Math.cos(a) * (288 - largo), C + Math.sin(a) * (288 - largo)); c.stroke();
  }
  g = c.createLinearGradient(0, 0, 420, 420); g.addColorStop(0, "rgba(255,255,255,.13)"); g.addColorStop(0.42, "rgba(255,255,255,.03)"); g.addColorStop(0.43, "rgba(255,255,255,0)");
  c.fillStyle = g; c.fillRect(0, 0, 600, 600);
});
const bola = Vida.dibujo(44, 44, function (c) {
  const g = c.createRadialGradient(17, 15, 1, 22, 22, 18); g.addColorStop(0, "#fff"); g.addColorStop(0.5, "#aef4ff"); g.addColorStop(1, "#1c9fd0");
  c.fillStyle = "#05122e"; c.beginPath(); c.arc(22, 22, 20, 0, 7); c.fill(); c.fillStyle = g; c.beginPath(); c.arc(22, 22, 17, 0, 7); c.fill();
});

// Color de cada tramo: verde si está a la distancia media, rojo si se aleja (en 9 pasos)
const paso = (d, r) => Math.round(8 * Math.min(1, Math.abs(d - r) / (r * 0.12)));
const colorPaso = (k, a) => "hsla(" + Math.round(140 - k * 17.5) + ", 95%, 60%, " + a + ")";

function trazo(r, grueso) {
  const caminos = [];
  for (let i = 1; i < puntos.length; i++) {
    const p = puntos[i], q = puntos[i - 1], k = paso(Math.hypot(p[0] - C, p[1] - C), r);
    const c = caminos[k] || (caminos[k] = new Path2D());
    c.moveTo(q[0], q[1]); c.lineTo(p[0], p[1]);
  }
  ctx.lineCap = "round";
  [[grueso * 3.4, 0.16], [grueso * 2, 0.3], [grueso, 1]].forEach((v) => caminos.forEach((c, k) => { ctx.lineWidth = v[0]; ctx.strokeStyle = colorPaso(k, v[1]); ctx.stroke(c); }));
  ctx.lineWidth = grueso * 0.32; ctx.strokeStyle = "rgba(255,255,255,.9)"; caminos.forEach((c) => ctx.stroke(c));
}

function pintar(ahora) {
  ctx.drawImage(fondo.c, 0, 0, 600, 600);
  if (!repaso) { Vida.luz(ctx, C, C, 46, "94,234,255", 0.7); Vida.poner(ctx, bola, C, C, 0, 0.62); }
  if (puntos.length > 1) {
    if (repaso) pintarRepaso(ahora);
    else {
      trazo(radioMedio(), 10);
      const p = puntos[puntos.length - 1];
      Vida.luz(ctx, p[0], p[1], 60, "255,255,255", 0.6); Vida.poner(ctx, bola, p[0], p[1]);
    }
  } else if (!dibujando) muestra(ahora);
  parts.dibujar(ctx);
}

// Al soltar: aparece el círculo ideal y, dando la vuelta, la franja de tu error (x4)
function pintarRepaso(ahora) {
  const r = repaso.r, f = Vida.reducido ? 1 : Math.min(1, (ahora - t0Repaso) / 900), n = puntos.length;
  const hasta = Math.max(2, Math.floor(n * f));
  const caminos = [];
  for (let i = 1; i < hasta; i++) {
    const de = (p) => { const x = p[0] - C, y = p[1] - C, d = Math.hypot(x, y), e = Math.max(r * 0.25, Math.min(295, r + (d - r) * 4)); return [C + x / d * r, C + y / d * r, C + x / d * e, C + y / d * e, d]; };
    const a = de(puntos[i - 1]), b = de(puntos[i]), k = paso(b[4], r), c = caminos[k] || (caminos[k] = new Path2D());
    c.moveTo(a[0], a[1]); c.lineTo(a[2], a[3]); c.lineTo(b[2], b[3]); c.lineTo(b[0], b[1]); c.closePath();
  }
  caminos.forEach((c, k) => { ctx.fillStyle = colorPaso(k, 0.42); ctx.fill(c); });
  ctx.setLineDash([12, 12]); ctx.lineWidth = 3; ctx.strokeStyle = "rgba(255,255,255," + 0.75 * f + ")";
  ctx.beginPath(); ctx.arc(C, C, r, 0, 7); ctx.stroke(); ctx.setLineDash([]);
  trazo(r, 7);
  if (f < 1) { const p = puntos[hasta - 1]; Vida.luz(ctx, p[0], p[1], 70, "255,255,255", 0.8); Vida.poner(ctx, bola, p[0], p[1]); return; }
  if (!repaso.peor) return;
  // El peor punto, con su porcentaje
  const p = puntos[repaso.peor], a = Math.atan2(p[1] - C, p[0] - C), e = Math.hypot(p[0] - C, p[1] - C) / r - 1;
  const lejos = r > 215 ? Math.max(60, r - 52) : r + 48, x = Math.max(52, Math.min(548, C + Math.cos(a) * lejos)), y = Math.max(34, Math.min(566, C + Math.sin(a) * lejos));
  ctx.lineWidth = 4; ctx.strokeStyle = "#fff"; ctx.beginPath(); ctx.arc(p[0], p[1], 15 + (Vida.reducido ? 0 : Math.sin(ahora / 160) * 3), 0, 7); ctx.stroke();
  ctx.fillStyle = "#1a0a2e"; Vida.redondo(ctx, x - 46, y - 21, 92, 42, 21); ctx.fill();
  ctx.fillStyle = Math.abs(e) > 0.06 ? "#ff7a8c" : "#ffd23f"; Vida.redondo(ctx, x - 42, y - 17, 84, 34, 17); ctx.fill();
  ctx.fillStyle = "#1a0a2e"; ctx.font = "900 24px 'Exo 2', sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillText((e > 0 ? "+" : "−") + fmt(Math.abs(e) * 100) + "%", x, y + 1);
}

// Mientras no has dibujado nada, una bola de luz enseña cómo se hace
function muestra(t) {
  const fin = Vida.reducido ? Math.PI * 1.1 : -Math.PI / 2 + ((t / 2600) % 1.25) * Math.PI * 2;
  const tope = Math.min(fin, Math.PI * 1.5), R = 190;
  ctx.globalAlpha = Math.max(0, 1 - Math.max(0, fin - Math.PI * 1.5) / 1.5);
  ctx.lineCap = "round";
  [[32, ".14"], [18, ".28"], [9, ".9"]].forEach((v) => { ctx.lineWidth = v[0]; ctx.strokeStyle = "rgba(94,234,255," + v[1] + ")"; ctx.beginPath(); ctx.arc(C, C, R, -Math.PI / 2, tope); ctx.stroke(); });
  Vida.poner(ctx, bola, C + Math.cos(tope) * R, C + Math.sin(tope) * R);
  ctx.globalAlpha = 1;
}

let sucio = true, antes = 0;
(function bucle(ahora) {
  requestAnimationFrame(bucle);
  if (document.hidden) return;
  const vivo = parts.cuantas() || (!Vida.reducido && (repaso || (!puntos.length && !dibujando)));
  if (!vivo && !sucio) return;
  const dt = Math.min(3, (ahora - antes) / 16.7 || 1); antes = ahora; sucio = false;
  parts.actualizar(dt); pintar(ahora || performance.now()); Vida.medir(dt);
})(performance.now());

/* ---------- Dibujar con el dedo ---------- */

function limpiar() {
  clearInterval(reloj); // si aún subía la nota del círculo anterior, se para
  dibujando = false; repaso = null; puntos = []; sucio = true;
  notaEl.textContent = ""; notaEl.className = "nota-circulo"; estrellasEl.innerHTML = "";
  mensajeEl.textContent = tx.empieza; compartirEl.hidden = otraEl.hidden = consejoEl.hidden = true;
}
function empezar(e) {
  e.preventDefault();
  lienzo.setPointerCapture(e.pointerId);
  limpiar();
  dibujando = true; girado = 0; puntos = [posicion(e)];
}
function mover(e) {
  if (!dibujando) return;
  const p = posicion(e), u = puntos[puntos.length - 1];
  if (Math.hypot(p[0] - u[0], p[1] - u[1]) < 3) return;
  puntos.push(p); sucio = true;
  if (!Vida.reducido) parts.lanzar({ tipo: "luz", x: p[0], y: p[1], vx: (Math.random() - 0.5) * 2, vy: (Math.random() - 0.5) * 2, color: "150,240,255", tam: 16, vida: 26 });
  // Un toque de vibración en cada cuarto de vuelta: notas cuánto llevas
  let d = Math.atan2(p[1] - C, p[0] - C) - Math.atan2(u[1] - C, u[0] - C); if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI;
  const cuarto = Math.floor(Math.abs(girado) / (Math.PI / 2)); girado += d;
  if (Math.floor(Math.abs(girado) / (Math.PI / 2)) > cuarto) Efectos.vibrar(12);
  const ahora = performance.now();
  if (ahora - ultima > 90) { ultima = ahora; Efectos.sonido("tic"); }
}
function soltar() {
  if (!dibujando) return;
  dibujando = false;
  if (puntos.length < 10) return limpiar();
  const r = radioMedio();
  // ¿Cuánto ha girado alrededor del centro?
  let giro = 0;
  for (let i = 1; i < puntos.length; i++) {
    const a1 = Math.atan2(puntos[i - 1][1] - C, puntos[i - 1][0] - C), a2 = Math.atan2(puntos[i][1] - C, puntos[i][0] - C);
    let d = a2 - a1; if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI;
    giro += d;
  }
  const centroX = puntos.reduce((s, p) => s + p[0], 0) / puntos.length, centroY = puntos.reduce((s, p) => s + p[1], 0) / puntos.length;
  repaso = { r: r, peor: 0 }; t0Repaso = performance.now(); sucio = true; otraEl.hidden = false;
  if (r < 50) return aviso(tx.pequeno);
  if (Math.hypot(centroX - C, centroY - C) > r * 0.5) return aviso(tx.centro);
  if (Math.abs(giro) < 2 * Math.PI * 0.9) return aviso(tx.corto);
  // Nota: cuánto se aleja de media cada punto del radio medio, y cuánto le falta o le sobra a la vuelta
  const desvio = puntos.reduce((s, p) => s + Math.abs(Math.hypot(p[0] - C, p[1] - C) - r), 0) / puntos.length / r;
  const hueco = Math.hypot(puntos[0][0] - puntos[puntos.length - 1][0], puntos[0][1] - puntos[puntos.length - 1][1]) / (2 * Math.PI * r);
  const nota = Math.max(0, Math.min(99.9, Math.round((100 - desvio * 280 - hueco * 40) * 10) / 10));
  // El punto que más se aleja, y por qué
  puntos.forEach((p, i) => { if (Math.abs(Math.hypot(p[0] - C, p[1] - C) - r) > Math.abs(Math.hypot(puntos[repaso.peor][0] - C, puntos[repaso.peor][1] - C) - r)) repaso.peor = i; });
  mostrar(nota, consejo(r, desvio, hueco, nota));
}
// Qué forma tiene tu error: descentrado, aplastado, sin cerrar o tembloroso
function consejo(r, desvio, hueco, nota) {
  if (nota >= 97) return "Pulso de cirujano. ¡Casi no hay nada que corregir!";
  if (hueco * 40 > desvio * 280 * 0.6) return "Termina justo donde empezaste: ahí perdiste puntos";
  const s = [0, 0, 0, 0], n = puntos.length; let total = 0;
  puntos.forEach((p) => {
    const a = Math.atan2(p[1] - C, p[0] - C), e = Math.hypot(p[0] - C, p[1] - C) / r - 1; total += e * e / n;
    s[0] += 2 * e * Math.cos(a) / n; s[1] += 2 * e * Math.sin(a) / n; s[2] += 2 * e * Math.cos(2 * a) / n; s[3] += 2 * e * Math.sin(2 * a) / n;
  });
  const uno = (s[0] * s[0] + s[1] * s[1]) / 2, dos = (s[2] * s[2] + s[3] * s[3]) / 2;
  if (total - uno - dos > Math.max(uno, dos)) return "Te tiembla el pulso: hazlo más rápido y sin parar";
  if (uno > dos) return Math.abs(s[0]) > Math.abs(s[1]) ? (s[0] > 0 ? "Se te va hacia la derecha" : "Se te va hacia la izquierda") : s[1] > 0 ? "Se te va hacia abajo" : "Se te va hacia arriba";
  if (Math.abs(s[3]) > Math.abs(s[2])) return "Te sale inclinado, como un huevo";
  return s[2] > 0 ? "Te sale más ancho que alto" : "Te sale más alto que ancho";
}
function pintarMeta() {
  const k = MEDALLAS.findIndex((m) => record < m[0]), antesDe = k > 0 ? MEDALLAS[k - 1][0] : 0;
  barraEl.style.setProperty("--lleno", k < 0 ? 1 : (record - antesDe) / (MEDALLAS[k][0] - antesDe));
  metaEl.textContent = k < 0 ? "¡Todas las medallas! Ahora, a por el récord" : (k ? MEDALLAS[k - 1][1] + " " : "") + "Llega al " + MEDALLAS[k][0] + "% para la medalla de " + MEDALLAS[k][2];
}
function pintarNotas() {
  if (!notas.length) return;
  ultimoEl.textContent = fmt(notas[notas.length - 1]) + "%";
  mediaEl.textContent = fmt(notas.reduce((a, b) => a + b, 0) / notas.length) + "%";
  historialEl.innerHTML = notas.map((n) => '<i class="' + (n >= 90 ? "n1" : n >= 75 ? "n2" : "n3") + '" style="--alto:' + Math.max(8, Math.round((n - 40) / 0.6)) + '%"><b>' + Math.round(n) + "</b></i>").join("");
}
function aviso(texto) {
  notaEl.textContent = "✖"; notaEl.className = "nota-circulo mal";
  mensajeEl.textContent = texto; Efectos.sonido("fallo");
}
function mostrar(nota, pista) {
  // Se apunta ya, aunque empieces otro antes de que termine de subir la nota
  const nuevo = nota > record, medalla = nuevo && MEDALLAS.slice().reverse().find((m) => nota >= m[0] && record < m[0]);
  if (nuevo) { record = nota; localStorage.setItem(CLAVE, nota); }
  notas.push(nota); notas = notas.slice(-10); localStorage.setItem(NOTAS, JSON.stringify(notas));
  const t0 = performance.now();
  clearInterval(reloj);
  reloj = setInterval(() => {
    const q = Math.min(1, (performance.now() - t0) / 900);
    notaEl.textContent = fmt(nota * (1 - Math.pow(1 - q, 3))) + "%";
    if (q < 1) return;
    clearInterval(reloj);
    notaEl.className = "nota-circulo " + (nota >= 90 ? "n1" : nota >= 75 ? "n2" : "n3");
    mensajeEl.textContent = tx.frases[nota >= 97 ? 5 : nota >= 92 ? 4 : nota >= 85 ? 3 : nota >= 75 ? 2 : nota >= 55 ? 1 : 0] + (nuevo ? " " + tx.record : "");
    if (medalla) mensajeEl.textContent = medalla[1] + " ¡Medalla de " + medalla[2] + "!";
    recordEl.textContent = fmt(record) + "%";
    Vida.estrellas(estrellasEl, nota >= 92 ? 3 : nota >= 85 ? 2 : nota >= 75 ? 1 : 0, 3);
    consejoEl.textContent = pista; consejoEl.hidden = false;
    pintarMeta(); pintarNotas();
    Efectos.sonido(nuevo ? "record" : nota >= 75 ? "ganar" : "tic");
    if (nota >= 90) Efectos.confeti(nuevo ? 140 : 70);
    const alto = scrollY;
    if (typeof Ranking !== "undefined") Ranking.mostrar("circulo-perfecto", Math.round(nota * 10));
    scrollTo({ top: alto, behavior: "instant" }); // que el tablero siga entero a la vista, listo para el siguiente
    compartirEl.hidden = false; compartirEl.textContent = "Compartir resultado";
    compartirEl.onclick = () => {
      const texto = tx.compartir.replace("$1", fmt(nota)) + "\n" + location.href.split("?")[0];
      if (navigator.share) navigator.share({ text: texto }).catch(function () {});
      else navigator.clipboard.writeText(texto).then(() => (compartirEl.textContent = tx.copiado));
    };
  }, 30);
}
lienzo.addEventListener("pointerdown", empezar);
lienzo.addEventListener("pointermove", mover);
lienzo.addEventListener("pointerup", soltar);
lienzo.addEventListener("pointercancel", soltar);
otraEl.addEventListener("click", function () { limpiar(); lienzo.scrollIntoView({ block: "nearest", behavior: Vida.reducido ? "auto" : "smooth" }); });
mensajeEl.textContent = tx.empieza;
pintarMeta();
pintarNotas();
