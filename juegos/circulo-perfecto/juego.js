/* =========================================================
   CÍRCULO PERFECTO
   - Dibujas un círculo alrededor del punto central.
   - Al soltar: cuánto se parece a un círculo perfecto (%).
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
const lienzo = document.getElementById("lienzo"), ctx = lienzo.getContext("2d");
const notaEl = document.getElementById("nota"), mensajeEl = document.getElementById("mensaje");
const recordEl = document.getElementById("record"), compartirEl = document.getElementById("compartir");
const fmt = (n) => n.toLocaleString(L === "en" ? "en-GB" : L, { minimumFractionDigits: 1, maximumFractionDigits: 1 });
let record = Number(localStorage.getItem(CLAVE)) || 0;
let puntos = [], dibujando = false, ultima = 0, reloj = null;
const C = 300; // centro del lienzo
if (record) recordEl.textContent = fmt(record) + "%";

function posicion(e) {
  const r = lienzo.getBoundingClientRect();
  return [((e.clientX - r.left) / r.width) * 600, ((e.clientY - r.top) / r.height) * 600];
}
function radioMedio() {
  return puntos.reduce((s, p) => s + Math.hypot(p[0] - C, p[1] - C), 0) / puntos.length;
}
// Color de cada tramo: verde si está a la distancia media, rojo si se aleja
function colorTramo(d, r) {
  const e = Math.min(1, Math.abs(d - r) / (r * 0.12));
  return "hsl(" + Math.round(130 * (1 - e)) + ", 95%, 58%)";
}
function pintar(final) {
  ctx.clearRect(0, 0, 600, 600);
  // Diana suave de fondo
  ctx.shadowBlur = 0; ctx.lineWidth = 1.5;
  for (let r = 70; r < 300; r += 55) {
    ctx.strokeStyle = "rgba(94,234,255," + (0.17 - r / 2600) + ")";
    ctx.beginPath(); ctx.arc(C, C, r, 0, 7); ctx.stroke();
  }
  ctx.beginPath(); ctx.moveTo(C, 30); ctx.lineTo(C, 570); ctx.moveTo(30, C); ctx.lineTo(570, C); ctx.stroke();
  // punto central
  ctx.fillStyle = "#fff"; ctx.shadowColor = "#5ef"; ctx.shadowBlur = 14;
  ctx.beginPath(); ctx.arc(C, C, 6, 0, 7); ctx.fill();
  if (puntos.length < 2) return;
  const r = radioMedio();
  if (final) {
    ctx.setLineDash([6, 10]); ctx.lineWidth = 2; ctx.strokeStyle = "rgba(255,255,255,.25)"; ctx.shadowBlur = 0;
    ctx.beginPath(); ctx.arc(C, C, r, 0, 7); ctx.stroke(); ctx.setLineDash([]);
  }
  ctx.lineWidth = 9; ctx.lineCap = "round";
  for (let i = 1; i < puntos.length; i++) {
    const p = puntos[i], q = puntos[i - 1];
    const col = colorTramo(Math.hypot(p[0] - C, p[1] - C), r);
    ctx.strokeStyle = col; ctx.shadowColor = col; ctx.shadowBlur = 16;
    ctx.beginPath(); ctx.moveTo(q[0], q[1]); ctx.lineTo(p[0], p[1]); ctx.stroke();
  }
}
// Mientras no has dibujado nada, un dedo de luz enseña cómo se hace
function muestra(t) {
  if (puntos.length) return;
  requestAnimationFrame(muestra);
  if (document.hidden) return;
  pintar();
  const fin = -Math.PI / 2 + ((t / 2600) % 1.25) * Math.PI * 2;
  const tope = Math.min(fin, Math.PI * 1.5), R = 190, x = C + Math.cos(tope) * R, y = C + Math.sin(tope) * R;
  ctx.globalAlpha = Math.max(0, 1 - Math.max(0, fin - Math.PI * 1.5) / 1.5);
  ctx.lineCap = "round"; ctx.lineWidth = 9; ctx.strokeStyle = "rgba(94,234,255,.55)"; ctx.shadowColor = "#5ef"; ctx.shadowBlur = 18;
  ctx.beginPath(); ctx.arc(C, C, R, -Math.PI / 2, tope); ctx.stroke();
  ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(x, y, 15, 0, 7); ctx.fill();
  ctx.globalAlpha = 1; ctx.shadowBlur = 0;
}
function empezar(e) {
  e.preventDefault();
  lienzo.setPointerCapture(e.pointerId);
  clearInterval(reloj); // si aún subía la nota del círculo anterior, se para
  dibujando = true; puntos = [posicion(e)];
  notaEl.textContent = ""; notaEl.className = "nota-circulo";
  mensajeEl.textContent = tx.empieza; compartirEl.hidden = true;
  pintar();
}
function mover(e) {
  if (!dibujando) return;
  const p = posicion(e), u = puntos[puntos.length - 1];
  if (Math.hypot(p[0] - u[0], p[1] - u[1]) < 3) return;
  puntos.push(p); pintar();
  const ahora = performance.now();
  if (ahora - ultima > 90) { ultima = ahora; Efectos.sonido("tic"); }
}
function soltar() {
  if (!dibujando) return;
  dibujando = false;
  if (puntos.length < 10) return pintar();
  const r = radioMedio();
  // ¿Cuánto ha girado alrededor del centro?
  let giro = 0;
  for (let i = 1; i < puntos.length; i++) {
    const a1 = Math.atan2(puntos[i - 1][1] - C, puntos[i - 1][0] - C), a2 = Math.atan2(puntos[i][1] - C, puntos[i][0] - C);
    let d = a2 - a1; if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI;
    giro += d;
  }
  const centroX = puntos.reduce((s, p) => s + p[0], 0) / puntos.length, centroY = puntos.reduce((s, p) => s + p[1], 0) / puntos.length;
  pintar(true);
  if (r < 50) return aviso(tx.pequeno);
  if (Math.hypot(centroX - C, centroY - C) > r * 0.5) return aviso(tx.centro);
  if (Math.abs(giro) < 2 * Math.PI * 0.9) return aviso(tx.corto);
  // Nota: cuánto se aleja de media cada punto del radio medio, y cuánto le falta o le sobra a la vuelta
  const desvio = puntos.reduce((s, p) => s + Math.abs(Math.hypot(p[0] - C, p[1] - C) - r), 0) / puntos.length / r;
  const hueco = Math.hypot(puntos[0][0] - puntos[puntos.length - 1][0], puntos[0][1] - puntos[puntos.length - 1][1]) / (2 * Math.PI * r);
  const nota = Math.max(0, Math.min(99.9, Math.round((100 - desvio * 280 - hueco * 40) * 10) / 10));
  mostrar(nota);
}
function aviso(texto) {
  notaEl.textContent = "✖"; notaEl.className = "nota-circulo mal";
  mensajeEl.textContent = texto; Efectos.sonido("fallo");
}
function mostrar(nota) {
  const t0 = performance.now();
  clearInterval(reloj);
  reloj = setInterval(() => {
    const q = Math.min(1, (performance.now() - t0) / 900);
    notaEl.textContent = fmt(nota * (1 - Math.pow(1 - q, 3))) + "%";
    if (q < 1) return;
    clearInterval(reloj);
    notaEl.className = "nota-circulo " + (nota >= 90 ? "n1" : nota >= 75 ? "n2" : "n3");
    const nuevo = nota > record;
    mensajeEl.textContent = tx.frases[nota >= 97 ? 5 : nota >= 92 ? 4 : nota >= 85 ? 3 : nota >= 75 ? 2 : nota >= 55 ? 1 : 0] + (nuevo ? " " + tx.record : "");
    if (nuevo) { record = nota; localStorage.setItem(CLAVE, nota); recordEl.textContent = fmt(nota) + "%"; }
    Efectos.sonido(nuevo ? "record" : nota >= 75 ? "ganar" : "tic");
    if (nota >= 90) Efectos.confeti(nuevo ? 140 : 70);
    if (typeof Ranking !== "undefined") Ranking.mostrar("circulo-perfecto", Math.round(nota * 10));
    compartirEl.hidden = false; compartirEl.textContent = document.documentElement.lang === "es" || L === "es" ? "Compartir resultado" : compartirEl.textContent;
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
mensajeEl.textContent = tx.empieza;
pintar();
if (window.matchMedia("(prefers-reduced-motion: reduce)").matches === false && !document.documentElement.classList.contains("comodo")) requestAnimationFrame(muestra);
