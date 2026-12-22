/* =========================================================
   Dibujos de Edad mental
     Cerebro.pintar(ctx, x, y, r, {zonas:[0…5 encendidas], cara, t, edad})
     Bombilla.pintar(ctx, x, y, r, {on, t})
   ========================================================= */
const TINTA = "#2a1140", TAU = Math.PI * 2;
const ZONAS = ["#ffd23f", "#4de8ff", "#ff5a9d", "#8dff7a", "#b18aff"]; // reflejos, memoria, colores, cálculo, vista

const Cerebro = (function () {
  const B = [[-0.72, 0.1, 0.42], [-0.6, -0.36, 0.44], [-0.18, -0.6, 0.46], [0.32, -0.56, 0.46], [0.7, -0.22, 0.44], [0.74, 0.2, 0.38], [0.36, 0.38, 0.4], [-0.3, 0.4, 0.42], [0, -0.1, 0.72]];
  const DONDE = [[-0.62, -0.42], [0.02, -0.72], [0.66, -0.38], [0.72, 0.18], [-0.72, 0.16]];
  function bola(c, x, y, r, f, s, w) { c.beginPath(); c.arc(x, y, r, 0, TAU); if (f) { c.fillStyle = f; c.fill(); } if (s) { c.strokeStyle = s; c.lineWidth = w; c.stroke(); } }
  function pintar(c, x, y, r, o) {
    o = o || {}; const t = Vida.reducido ? 0.4 : o.t || 0, z = o.zonas || [], cara = o.cara || "normal";
    c.save(); c.translate(x, y + Math.sin(t * 2.2) * r * 0.03); c.scale(1 + Math.sin(t * 2.2) * 0.012, 1 - Math.sin(t * 2.2) * 0.012);
    z.forEach(function (on, i) { if (on) Vida.luz(c, DONDE[i][0] * r, DONDE[i][1] * r, r * 0.9, Vida.css([1, 3, 5].map(function (k) { return parseInt(ZONAS[i].slice(k, k + 2), 16); })).slice(4, -1), 0.7); });
    // piernas y brazos
    c.lineCap = c.lineJoin = "round"; [-1, 1].forEach(function (s) { const arriba = cara === "feliz"; [[0.17, TINTA], [0.08, "#ff9ac0"]].forEach(function (w) { c.strokeStyle = w[1]; c.lineWidth = r * w[0]; c.beginPath(); c.moveTo(s * r * 0.3, r * 0.7); c.lineTo(s * r * 0.32, r * 1.14); c.stroke(); c.beginPath(); c.moveTo(s * r, r * 0.1); c.quadraticCurveTo(s * r * 1.32, r * (arriba ? 0 : 0.2), s * r * 1.36, r * (arriba ? -0.5 + Math.sin(t * 9 + s) * 0.08 : 0.5)); c.stroke(); }); c.fillStyle = "#5a3bd6"; c.strokeStyle = TINTA; c.lineWidth = r * 0.06; c.beginPath(); c.ellipse(s * r * 0.38, r * 1.18, r * 0.2, r * 0.11, 0, 0, TAU); c.fill(); c.stroke(); bola(c, s * r * 1.36, r * (arriba ? -0.52 : 0.52), r * 0.13, "#fff", TINTA, r * 0.06); });
    B.forEach(function (b) { bola(c, b[0] * r, b[1] * r, (b[2] + 0.07) * r, TINTA); });
    const g = c.createLinearGradient(0, -r, 0, r); g.addColorStop(0, "#ffc6dc"); g.addColorStop(0.55, "#ff8fb8"); g.addColorStop(1, "#d9518d"); B.forEach(function (b) { bola(c, b[0] * r, b[1] * r, b[2] * r, g); });
    // zonas encendidas
    c.save(); c.beginPath(); B.forEach(function (b) { c.moveTo((b[0] + b[2]) * r, b[1] * r); c.arc(b[0] * r, b[1] * r, b[2] * r, 0, TAU); }); c.clip(); z.forEach(function (on, i) { if (!on) return; const x2 = DONDE[i][0] * r, y2 = DONDE[i][1] * r, q = c.createRadialGradient(x2, y2, r * 0.1, x2, y2, r * 0.52); q.addColorStop(0, ZONAS[i]); q.addColorStop(0.6, ZONAS[i]); q.addColorStop(1, ZONAS[i] + "00"); c.fillStyle = q; c.fillRect(x2 - r, y2 - r, r * 2, r * 2); }); c.restore();
    // pliegues
    c.strokeStyle = "rgba(120,20,80,.55)"; c.lineWidth = r * 0.055; [[-0.02, -1, 0.06, -0.8, -0.03, -0.56], [-0.8, -0.18, -0.6, -0.1, -0.5, -0.3], [-0.5, -0.62, -0.32, -0.6, -0.34, -0.42], [0.3, -0.8, 0.36, -0.6, 0.55, -0.62], [0.95, -0.1, 0.78, -0.02, 0.66, -0.16], [-0.95, 0.3, -0.78, 0.36, -0.7, 0.24], [0.9, 0.36, 0.76, 0.42, 0.64, 0.34]].forEach(function (p) { c.beginPath(); c.moveTo(p[0] * r, p[1] * r); c.quadraticCurveTo(p[2] * r, p[3] * r, p[4] * r, p[5] * r); c.stroke(); });
    c.fillStyle = "rgba(255,255,255,.5)"; c.beginPath(); c.ellipse(-r * 0.42, -r * 0.8, r * 0.17, r * 0.07, -0.4, 0, TAU); c.fill();
    // cara
    const parp = (t * 0.3) % 1 > 0.96; c.strokeStyle = TINTA; [-1, 1].forEach(function (s) { const ex = s * r * 0.27, ey = r * 0.02; if (cara === "feliz" || parp) { c.lineWidth = r * 0.09; c.beginPath(); c.arc(ex, ey + r * 0.06, r * 0.13, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); } else { c.fillStyle = "#fff"; c.lineWidth = r * 0.05; c.beginPath(); c.ellipse(ex, ey, r * 0.17, r * 0.21, 0, 0, TAU); c.fill(); c.stroke(); const mx = cara === "piensa" ? Math.sin(t * 1.7) * r * 0.06 : 0; bola(c, ex + mx, ey + (cara === "piensa" ? -r * 0.06 : r * 0.02), r * 0.1, TINTA); bola(c, ex + mx - r * 0.035, ey - r * 0.03, r * 0.035, "#fff"); } c.fillStyle = "rgba(255,50,110,.4)"; c.beginPath(); c.ellipse(s * r * 0.5, r * 0.25, r * 0.11, r * 0.06, 0, 0, TAU); c.fill(); });
    c.lineWidth = r * 0.07; if (cara === "feliz") { c.fillStyle = "#8c1236"; c.beginPath(); c.arc(0, r * 0.26, r * 0.18, 0, Math.PI); c.closePath(); c.fill(); c.stroke(); } else if (cara === "piensa") { bola(c, r * 0.04, r * 0.34, r * 0.06, "#8c1236", TINTA, r * 0.05); } else { c.beginPath(); c.arc(0, r * 0.22, r * 0.14, 0.4, 2.74); c.stroke(); }
    if (o.edad !== undefined) adorno(c, r, o.edad, t);
    c.restore();
  }
  // Según la edad mental: chupete y gorra de hélice, gafas de sol, nada, gafas, o barba y bastón
  function adorno(c, r, e, t) {
    c.lineJoin = c.lineCap = "round"; c.strokeStyle = TINTA; c.lineWidth = r * 0.06;
    if (e < 14) { c.fillStyle = "#4de8ff"; c.beginPath(); c.arc(0, -r * 0.82, r * 0.42, Math.PI, 0); c.closePath(); c.fill(); c.stroke(); c.fillStyle = "#ffd23f"; c.beginPath(); c.moveTo(0, -r * 0.82); c.arc(0, -r * 0.82, r * 0.42, -2, -1.14); c.closePath(); c.fill(); c.stroke(); c.lineWidth = r * 0.05; c.beginPath(); c.moveTo(0, -r * 1.24); c.lineTo(0, -r * 1.38); c.stroke(); c.save(); c.translate(0, -r * 1.4); c.scale(Math.cos(t * 9) || 0.1, 1); c.fillStyle = "#ff5a9d"; [-1, 1].forEach(function (s) { c.beginPath(); c.ellipse(s * r * 0.22, 0, r * 0.2, r * 0.07, 0, 0, TAU); c.fill(); c.stroke(); }); c.restore(); }
    else if (e < 25) { c.fillStyle = "#1c1238"; [-1, 1].forEach(function (s) { Vida.redondo(c, s * r * 0.28 - r * 0.22, -r * 0.16, r * 0.44, r * 0.31, r * 0.1); c.fill(); c.stroke(); }); c.lineWidth = r * 0.08; c.beginPath(); c.moveTo(-r * 0.08, -r * 0.06); c.lineTo(r * 0.08, -r * 0.06); c.stroke(); c.strokeStyle = "rgba(255,255,255,.7)"; c.lineWidth = r * 0.04; [-1, 1].forEach(function (s) { c.beginPath(); c.moveTo(s * r * 0.28 - r * 0.12, -r * 0.02); c.lineTo(s * r * 0.28 - r * 0.02, -r * 0.1); c.stroke(); }); }
    else if (e < 40) { c.fillStyle = "#ff4f6d"; c.beginPath(); c.moveTo(-r * 0.86, -r * 0.42); c.quadraticCurveTo(0, -r * 0.16, r * 0.92, -r * 0.4); c.lineTo(r * 0.98, -r * 0.24); c.quadraticCurveTo(0, r * 0.0, -r * 0.94, -r * 0.24); c.closePath(); c.save(); c.translate(0, -r * 0.14); c.fill(); c.stroke(); c.restore(); }
    else { c.lineWidth = r * 0.055; [-1, 1].forEach(function (s) { c.beginPath(); c.arc(s * r * 0.27, r * 0.02, r * 0.23, 0, TAU); c.stroke(); }); c.beginPath(); c.moveTo(-r * 0.05, 0); c.lineTo(r * 0.05, 0); c.stroke(); if (e >= 60) { c.fillStyle = "#f3f1ff"; c.beginPath(); c.moveTo(-r * 0.32, r * 0.28); c.quadraticCurveTo(0, r * 0.18, r * 0.32, r * 0.28); c.quadraticCurveTo(r * 0.36, r * 0.75, 0, r * 0.98); c.quadraticCurveTo(-r * 0.36, r * 0.75, -r * 0.32, r * 0.28); c.fill(); c.stroke(); c.beginPath(); c.arc(0, r * 0.38, r * 0.1, 0.3, 2.84); c.stroke(); } }
  }
  return { pintar: pintar };
})();

const Bombilla = {
  pintar: function (c, x, y, r, o) {
    const t = Vida.reducido ? 0.3 : o.t || 0; c.save(); c.translate(x, y); c.lineJoin = c.lineCap = "round";
    if (o.on) { Vida.luz(c, 0, 0, r * 3.4, "120,255,170", 0.9); c.strokeStyle = "#eafff2"; c.lineWidth = r * 0.1; for (let i = 0; i < 12; i++) { const a = i * TAU / 12 + t * 0.6, q = i % 2 ? 1.75 : 1.95; c.beginPath(); c.moveTo(Math.cos(a) * r * 1.38, Math.sin(a) * r * 1.38); c.lineTo(Math.cos(a) * r * q, Math.sin(a) * r * q); c.stroke(); } }
    c.beginPath(); c.arc(0, 0, r, Math.PI * 0.72, Math.PI * 0.28); c.quadraticCurveTo(r * 0.42, r * 1.0, r * 0.4, r * 1.2); c.lineTo(-r * 0.4, r * 1.2); c.quadraticCurveTo(-r * 0.42, r * 1.0, Math.cos(Math.PI * 0.72) * r, Math.sin(Math.PI * 0.72) * r); c.closePath();
    const g = c.createRadialGradient(-r * 0.3, -r * 0.4, r * 0.1, 0, 0, r * 1.2); if (o.on) { g.addColorStop(0, "#fff"); g.addColorStop(0.4, "#c8ffd9"); g.addColorStop(1, "#2be47c"); } else { g.addColorStop(0, o.mal ? "#ffb0bd" : "#8f86c4"); g.addColorStop(1, o.mal ? "#a1203f" : "#39305f"); } c.lineWidth = r * 0.16; c.strokeStyle = TINTA; c.stroke(); c.fillStyle = g; c.fill();
    c.strokeStyle = o.on ? "#ffb52e" : "rgba(20,8,45,.6)"; c.lineWidth = r * 0.07; c.beginPath(); c.moveTo(-r * 0.2, r * 1.1); c.lineTo(-r * 0.3, r * 0.1); c.lineTo(-r * 0.1, r * 0.3); c.lineTo(0, r * 0.02); c.lineTo(r * 0.1, r * 0.3); c.lineTo(r * 0.3, r * 0.1); c.lineTo(r * 0.2, r * 1.1); c.stroke();
    c.fillStyle = "rgba(255,255,255,.6)"; c.beginPath(); c.ellipse(-r * 0.45, -r * 0.45, r * 0.12, r * 0.25, 0.7, 0, TAU); c.fill();
    [0, 1, 2].forEach(function (i) { c.fillStyle = i % 2 ? "#8a90b8" : "#c5cbe8"; c.strokeStyle = TINTA; c.lineWidth = r * 0.08; Vida.redondo(c, -r * (0.42 - i * 0.05), r * (1.2 + i * 0.2), r * (0.84 - i * 0.1), r * 0.2, r * 0.08); c.fill(); c.stroke(); });
    c.restore();
  },
};
