/* =========================================================
   Dibujos de «Chispa contra el Aburrimiento»
     Chispa.pintar(ctx, x, y, r, {cara, t, giro, sx, sy, color, mira, brazos, pies})
     Nube.pintar(ctx, x, y, r, {cara, t})        el Aburrimiento
     Mundo.crear(dia) → .pintar(ctx, t, color, cx, cy)   gris que se llena de color
     Banderas.pintar(ctx, n, x, y, an, al)
     Letra(ctx, texto, x, y, tam, color, maximo)
   ========================================================= */

const TINTA = "#22103f", TAU = Math.PI * 2;

function Letra(c, texto, x, y, tam, color, maximo, borde) {
  c.save();
  c.font = "900 " + tam + "px 'Exo 2', sans-serif";
  c.textAlign = "center"; c.textBaseline = "middle"; c.lineJoin = "round";
  c.translate(x, y);
  const an = c.measureText(texto).width;
  if (maximo && an > maximo) c.scale(maximo / an, maximo / an);
  c.lineWidth = Math.max(5, tam * 0.2); c.strokeStyle = borde || TINTA; c.strokeText(texto, 0, 0);
  c.fillStyle = color || "#fff"; c.fillText(texto, 0, 0);
  c.restore();
}

function bola(c, x, y, r, relleno, borde, w) {
  c.beginPath(); c.arc(x, y, Math.max(0, r), 0, TAU);
  if (relleno) { c.fillStyle = relleno; c.fill(); }
  if (borde) { c.strokeStyle = borde; c.lineWidth = w || 3; c.stroke(); }
}

function Corona(c, x, y, r, giro) {
  c.save(); c.translate(x, y); c.rotate(giro || 0); c.beginPath(); c.moveTo(-r, r * 0.55); c.lineTo(-r * 1.1, -r * 0.45); c.lineTo(-r * 0.5, 0); c.lineTo(0, -r * 0.8); c.lineTo(r * 0.5, 0); c.lineTo(r * 1.1, -r * 0.45); c.lineTo(r, r * 0.55); c.closePath();
  const g = c.createLinearGradient(0, -r, 0, r * 0.6); g.addColorStop(0, "#fff3a8"); g.addColorStop(1, "#ffb01f"); c.lineJoin = "round"; c.lineWidth = r * 0.34; c.strokeStyle = TINTA; c.stroke(); c.fillStyle = g; c.fill();
  [[-1.1, -0.45, "#4de8ff"], [0, -0.8, "#ff4f8d"], [1.1, -0.45, "#7dff9a"]].forEach(function (q) { bola(c, q[0] * r, q[1] * r, r * 0.19, q[2], TINTA, r * 0.1); }); bola(c, 0, r * 0.22, r * 0.17, "#ff4f8d", TINTA, r * 0.09); c.restore();
}

const Chispa = (function () {
  // Mezcla un color con su gris: 1 = todo el color, 0 = apagada
  function m(rgb, f) { const g = rgb[0] * 0.3 + rgb[1] * 0.59 + rgb[2] * 0.11; return "rgb(" + rgb.map(function (v) { return Math.round(g + (v - g) * f); }).join(",") + ")"; }

  function estrella(r, t) {
    const p = [];
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5, punta = i % 2 === 0;
      let q = punta ? 1.42 : 0.86;
      if (i === 0) q = 1.75 + Math.sin(t * 9) * 0.08; // el flequillo de llama
      p.push([Math.cos(a) * r * q + (i === 0 ? Math.sin(t * 6) * r * 0.12 : 0), Math.sin(a) * r * q]);
    }
    const d = new Path2D();
    for (let i = 0; i < 10; i++) {
      const a = p[i], b = p[(i + 1) % 10], z = p[(i + 9) % 10];
      if (!i) d.moveTo((z[0] + a[0]) / 2, (z[1] + a[1]) / 2);
      d.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
    }
    d.closePath();
    return d;
  }

  function linea(c, pts, w, color) { c.lineCap = c.lineJoin = "round"; c.lineWidth = w; c.strokeStyle = color; c.beginPath(); c.moveTo(pts[0], pts[1]); c.quadraticCurveTo(pts[2], pts[3], pts[4], pts[5]); c.stroke(); }

  function cara(c, r, tipo, t, mira) {
    const mx = (mira ? mira[0] : 0) * r * 0.1, my = (mira ? mira[1] : 0) * r * 0.1, parpadeo = (t * 0.31) % 1 > 0.965;
    c.lineCap = "round"; c.strokeStyle = TINTA;
    [-1, 1].forEach(function (s) {
      const x = s * r * 0.33, y = -r * 0.1;
      if (tipo === "celebra") { c.lineWidth = r * 0.11; c.beginPath(); c.arc(x, y + r * 0.06, r * 0.16, Math.PI * 1.08, Math.PI * 1.92); c.stroke(); return; }
      if (tipo === "duerme" || (parpadeo && tipo !== "susto")) { c.lineWidth = r * 0.09; c.beginPath(); c.arc(x, y - r * 0.04, r * 0.16, Math.PI * 0.1, Math.PI * 0.9); c.stroke(); return; }
      if (tipo === "ko") { c.lineWidth = r * 0.1; c.beginPath(); const k = r * 0.13; c.moveTo(x - k, y - k); c.lineTo(x + k, y + k); c.moveTo(x + k, y - k); c.lineTo(x - k, y + k); c.stroke(); return; }
      const g = tipo === "susto" ? 1.25 : 1;
      c.fillStyle = "#fff"; c.lineWidth = r * 0.06; c.beginPath(); c.ellipse(x, y, r * 0.2 * g, r * 0.27 * g, 0, 0, TAU); c.fill(); c.stroke();
      const pr = tipo === "susto" ? 0.08 : 0.135;
      bola(c, x + mx, y + my + r * 0.03, r * pr, TINTA); if (tipo !== "susto") bola(c, x + mx - r * 0.05, y + my - r * 0.03, r * 0.045, "#fff");
      if (tipo === "esfuerzo" || tipo === "triste") { c.lineWidth = r * 0.08; c.beginPath(); const e = tipo === "triste" ? -1 : 1; c.moveTo(x - s * r * 0.2, y - r * (0.36 + 0.1 * e * -0.5)); c.lineTo(x + s * r * -0.02 + s * r * 0.2, y - r * (0.36 + 0.13 * e)); c.stroke(); }
    });
    if (tipo !== "ko") [-1, 1].forEach(function (s) { c.fillStyle = "rgba(255,70,110,.45)"; c.beginPath(); c.ellipse(s * r * 0.58, r * 0.2, r * 0.13, r * 0.08, 0, 0, TAU); c.fill(); });
    const by = r * 0.3; c.lineWidth = r * 0.08; c.strokeStyle = TINTA; c.beginPath();
    if (tipo === "celebra") { c.arc(0, by - r * 0.06, r * 0.25, 0, Math.PI); c.closePath(); c.fillStyle = "#8c1236"; c.fill(); c.stroke(); c.fillStyle = "#ff7d9c"; c.beginPath(); c.ellipse(0, by + r * 0.09, r * 0.13, r * 0.07, 0, 0, TAU); c.fill(); }
    else if (tipo === "susto") { c.ellipse(0, by + r * 0.03, r * 0.13, r * 0.17, 0, 0, TAU); c.fillStyle = "#8c1236"; c.fill(); c.stroke(); }
    else if (tipo === "triste" || tipo === "ko") { c.arc(0, by + r * 0.18, r * 0.17, Math.PI * 1.15, Math.PI * 1.85); c.stroke(); }
    else if (tipo === "esfuerzo") { c.moveTo(-r * 0.17, by); c.lineTo(-r * 0.05, by - r * 0.06); c.lineTo(r * 0.06, by + r * 0.04); c.lineTo(r * 0.17, by - r * 0.03); c.stroke(); }
    else if (tipo === "duerme") { c.ellipse(0, by, r * 0.07, r * 0.09, 0, 0, TAU); c.fillStyle = "#8c1236"; c.fill(); c.stroke(); }
    else { c.arc(0, by - r * 0.1, r * 0.19, Math.PI * 0.12, Math.PI * 0.88); c.stroke(); }
  }

  // Ropa del armario: se gana completando el reto de hoy
  const ROPA = {
    capa: function (c, r, t, f) { const w = Math.sin(t * 5) * r * 0.14; c.fillStyle = m([226, 38, 86], f); c.strokeStyle = TINTA; c.lineWidth = r * 0.12; c.lineJoin = "round"; c.beginPath(); c.moveTo(-r * 0.6, -r * 0.35); c.quadraticCurveTo(-r * 1.5, r * 0.5, -r * 1.3 + w, r * 1.4); c.quadraticCurveTo(-r * 0.75, r * 1.15 + w, -r * 0.3, r * 1.42); c.quadraticCurveTo(r * 0.2, r * 1.15 - w, r * 0.62, r * 1.42); c.quadraticCurveTo(r * 0.95, r * 1.2, r * 1.3 + w, r * 1.4); c.quadraticCurveTo(r * 1.5, r * 0.5, r * 0.6, -r * 0.35); c.closePath(); c.fill(); c.stroke(); },
    bufanda: function (c, r, t, f) { const w = Math.sin(t * 6) * r * 0.12, rojo = m([64, 160, 255], f), claro = m([255, 255, 255], 1); c.strokeStyle = TINTA; c.lineWidth = r * 0.07; c.lineJoin = "round"; c.fillStyle = rojo; c.save(); c.translate(r * 0.5, r * 0.72); c.rotate(-0.3 + w / r); caja(c, -r * 0.17, 0, r * 0.36, r * 0.78, r * 0.1, rojo, r * 0.08); c.fillStyle = claro; c.fillRect(-r * 0.13, r * 0.38, r * 0.28, r * 0.13); c.restore(); c.beginPath(); c.moveTo(-r * 0.86, r * 0.42); c.quadraticCurveTo(0, r * 1.02, r * 0.86, r * 0.42); c.lineTo(r * 0.78, r * 0.76); c.quadraticCurveTo(0, r * 1.36, -r * 0.78, r * 0.76); c.closePath(); c.fillStyle = rojo; c.fill(); c.stroke(); },
    gafas: function (c, r) { c.strokeStyle = TINTA; c.lineCap = "round"; c.lineWidth = r * 0.1; c.beginPath(); c.moveTo(-r * 0.86, -r * 0.2); c.lineTo(r * 0.86, -r * 0.2); c.stroke(); [-1, 1].forEach(function (s) { const x = s * r * 0.35; caja(c, x - r * 0.3, -r * 0.33, r * 0.6, r * 0.46, r * 0.17, "#1b1140", r * 0.07); c.strokeStyle = "rgba(125,240,255,.9)"; c.lineWidth = r * 0.07; c.beginPath(); c.moveTo(x - r * 0.14, r * 0.0); c.lineTo(x + r * 0.04, -r * 0.21); c.stroke(); }); },
    chistera: function (c, r, t, f) { c.save(); c.translate(r * 0.06, -r * 0.92); c.rotate(0.1); caja(c, -r * 0.44, -r * 0.92, r * 0.88, r * 0.95, r * 0.1, m([92, 52, 190], f), r * 0.09); c.fillStyle = m([255, 208, 60], f); c.fillRect(-r * 0.4, -r * 0.3, r * 0.8, r * 0.18); caja(c, -r * 0.8, -r * 0.12, r * 1.6, r * 0.24, r * 0.12, m([92, 52, 190], f), r * 0.09); c.restore(); },
  };

  return {
    ropa: "", // lo que lleva puesto
    pintar: function (c, x, y, r, o) {
      o = o || {}; const ropa = o.ropa === undefined ? (r >= 20 ? this.ropa : "") : o.ropa;
      const t = Vida.reducido ? 0.5 : o.t || 0, f = o.color === undefined ? 1 : o.color, tipo = o.cara || "normal";
      if (f > 0.15) Vida.luz(c, x, y, r * 2.5, "255,190,70", 0.6 * f);
      c.save(); c.translate(x, y); if (o.giro) c.rotate(o.giro); c.scale(o.sx || 1, o.sy || 1);
      const piel = m([255, 196, 46], f), manga = m([255, 122, 40], f);
      if (ropa === "capa") ROPA.capa(c, r, t, f);
      if (o.pies !== false) {
        const paso = o.corre ? Math.sin(t * 22) * r * 0.42 : 0;
        [-1, 1].forEach(function (s) { const px = s * r * 0.42 + paso * s, py = r * 1.55 - (o.corre ? Math.max(0, Math.cos(t * 22) * s) * r * 0.25 : 0); linea(c, [s * r * 0.36, r * 0.8, s * r * 0.45, r * 1.2, px, py], r * 0.24, TINTA); linea(c, [s * r * 0.36, r * 0.8, s * r * 0.45, r * 1.2, px, py], r * 0.12, manga); c.fillStyle = m([255, 60, 120], f); c.strokeStyle = TINTA; c.lineWidth = r * 0.08; c.beginPath(); c.ellipse(px + r * 0.1, py + r * 0.04, r * 0.27, r * 0.17, 0, 0, TAU); c.fill(); c.stroke(); });
      }
      if (o.brazos !== false) [-1, 1].forEach(function (s) {
        const arriba = o.brazos === "arriba" || tipo === "celebra", w = Math.sin(t * 8 + s) * r * 0.1;
        const hx = s * r * (arriba ? 1.35 : 1.42), hy = arriba ? -r * 0.95 + w : r * 0.55 + w;
        const q = [s * r * 0.85, r * 0.05, s * r * 1.35, arriba ? -r * 0.1 : r * 0.1, hx, hy];
        linea(c, q, r * 0.24, TINTA); linea(c, q, r * 0.12, manga); bola(c, hx, hy, r * 0.2, "#fff", TINTA, r * 0.08);
      });
      const d = estrella(r, t), g = c.createRadialGradient(-r * 0.3, -r * 0.4, r * 0.1, 0, 0, r * 1.5);
      g.addColorStop(0, m([255, 250, 200], f)); g.addColorStop(0.4, piel); g.addColorStop(1, m([255, 92, 70], f));
      c.lineJoin = "round"; c.lineWidth = r * 0.17; c.strokeStyle = TINTA; c.stroke(d); c.fillStyle = g; c.fill(d);
      c.fillStyle = "rgba(255,255,255,.6)"; c.beginPath(); c.ellipse(-r * 0.42, -r * 0.55, r * 0.2, r * 0.09, -0.7, 0, TAU); c.fill();
      cara(c, r, tipo, t, o.mira);
      if (ropa && ropa !== "capa") ROPA[ropa](c, r, t, f);
      if (o.corona && ropa !== "chistera") Corona(c, r * 0.05, -r * 1.12, r * 0.5, 0.08);
      if (o.sudor) { c.fillStyle = "#7fe3ff"; c.strokeStyle = TINTA; c.lineWidth = r * 0.05; const sy = ((t * 1.6) % 1) * r * 0.5; c.beginPath(); c.moveTo(r * 0.85, -r * 0.95 + sy); c.quadraticCurveTo(r * 1.08, -r * 0.6 + sy, r * 0.85, -r * 0.55 + sy); c.quadraticCurveTo(r * 0.62, -r * 0.6 + sy, r * 0.85, -r * 0.95 + sy); c.fill(); c.stroke(); }
      c.restore();
    },
  };
})();

const Nube = (function () {
  const BULTOS = [[-0.95, 0.15, 0.55], [-0.5, -0.38, 0.62], [0.12, -0.55, 0.7], [0.68, -0.25, 0.6], [1.05, 0.2, 0.5], [0.5, 0.42, 0.55], [-0.1, 0.5, 0.6], [-0.62, 0.45, 0.5], [0, 0, 0.85]];
  return {
    pintar: function (c, x, y, r, o) {
      o = o || {};
      const t = Vida.reducido ? 0.4 : o.t || 0, tipo = o.cara || "normal";
      c.save(); c.translate(x, y); c.scale((o.sx || 1) * (1 + Math.sin(t * 2) * 0.015), (o.sy || 1) * (1 + Math.cos(t * 2) * 0.02));
      const b = BULTOS.map(function (q, i) { return [q[0] * r + Math.sin(t * 1.4 + i) * r * 0.03, q[1] * r + Math.cos(t * 1.2 + i * 2) * r * 0.03, q[2] * r]; });
      b.forEach(function (q) { bola(c, q[0], q[1], q[2] + r * 0.06, "#1d1a30"); });
      const g = c.createLinearGradient(0, -r, 0, r); const dolor = tipo === "dolor", feliz = tipo === "feliz";
      g.addColorStop(0, feliz ? "#ffffff" : dolor ? "#ffd2dc" : "#d3d4e4"); g.addColorStop(0.5, feliz ? "#ffd6f0" : dolor ? "#d58ca2" : "#9193ad"); g.addColorStop(1, feliz ? "#8fc8ff" : dolor ? "#7c4058" : "#50516e");
      b.forEach(function (q) { bola(c, q[0], q[1], q[2], g); });
      c.fillStyle = "rgba(255,255,255,.28)"; c.beginPath(); c.ellipse(-r * 0.35, -r * 0.72, r * 0.3, r * 0.1, -0.35, 0, TAU); c.fill();
      // ojos medio cerrados, con ojeras
      const N = "#1d1a30"; c.lineCap = "round";
      [-1, 1].forEach(function (s) {
        const ex = s * r * 0.36, ey = -r * 0.12;
        if (feliz) { c.strokeStyle = N; c.lineWidth = r * 0.09; c.beginPath(); c.arc(ex, ey + r * 0.08, r * 0.18, Math.PI * 1.08, Math.PI * 1.92); c.stroke(); c.fillStyle = "rgba(255,80,130,.45)"; c.beginPath(); c.ellipse(ex + s * r * 0.24, ey + r * 0.26, r * 0.14, r * 0.08, 0, 0, TAU); c.fill(); return; }
        c.strokeStyle = "rgba(60,40,90,.55)"; c.lineWidth = r * 0.06; c.beginPath(); c.arc(ex, ey + r * 0.05, r * 0.25, 0.5, 2.6); c.stroke();
        if (tipo === "bosteza" || tipo === "duerme") { c.strokeStyle = N; c.lineWidth = r * 0.08; c.beginPath(); c.arc(ex, ey - r * 0.02, r * 0.18, 0.25, 2.9); c.stroke(); return; }
        if (dolor) { c.strokeStyle = N; c.lineWidth = r * 0.08; c.beginPath(); c.moveTo(ex - s * r * 0.15, ey - r * 0.14); c.lineTo(ex + s * r * 0.02 + s * r * -0.17 * -1, ey); c.lineTo(ex - s * r * 0.15, ey + r * 0.14); c.stroke(); return; }
        bola(c, ex, ey, r * 0.21, "#fff", N, r * 0.05);
        bola(c, ex + (o.mira ? o.mira * r * 0.07 : 0), ey + r * 0.06, r * 0.085, N);
        const cierra = tipo === "enfado" ? 0.02 : tipo === "burla" ? 0.05 : -0.02;
        c.save(); c.beginPath(); c.rect(ex - r * 0.26, ey - r * 0.3, r * 0.52, r * (0.3 - cierra)); c.clip(); bola(c, ex, ey, r * 0.22, dolor ? "#d58ca2" : "#75779a", N, r * 0.05); c.restore();
        c.strokeStyle = N; c.lineWidth = r * 0.08; c.beginPath(); const inc = tipo === "enfado" ? 0.16 : tipo === "burla" ? 0.06 : -0.05; c.moveTo(ex - s * r * 0.24, ey + r * (inc * 1 - 0.1)); c.lineTo(ex + s * r * 0.24, ey - r * (inc + 0.1)); c.stroke();
      });
      const by = r * 0.36; c.strokeStyle = N; c.lineWidth = r * 0.07;
      if (tipo === "bosteza") { const a = 0.24 + Math.sin(t * 4) * 0.03; c.fillStyle = "#2c1030"; c.beginPath(); c.ellipse(0, by + r * 0.06, r * 0.27, r * a * 1.3, 0, 0, TAU); c.fill(); c.stroke(); c.fillStyle = "#b4587f"; c.beginPath(); c.ellipse(0, by + r * 0.24, r * 0.15, r * 0.08, 0, 0, TAU); c.fill(); }
      else if (feliz) { c.fillStyle = "#8c1236"; c.beginPath(); c.arc(0, by - r * 0.1, r * 0.25, 0, Math.PI); c.closePath(); c.fill(); c.stroke(); c.fillStyle = "#ff7d9c"; c.beginPath(); c.ellipse(0, by + r * 0.05, r * 0.13, r * 0.07, 0, 0, TAU); c.fill(); }
      else if (tipo === "burla") { c.fillStyle = "#2c1030"; c.beginPath(); c.moveTo(-r * 0.32, by - r * 0.04); c.quadraticCurveTo(0, by + r * 0.42, r * 0.36, by - r * 0.1); c.quadraticCurveTo(0, by + r * 0.06, -r * 0.32, by - r * 0.04); c.fill(); c.stroke(); }
      else if (dolor) { c.fillStyle = "#2c1030"; c.beginPath(); c.ellipse(0, by + r * 0.04, r * 0.2, r * 0.13, 0, 0, TAU); c.fill(); c.stroke(); }
      else { c.beginPath(); c.arc(0, by + r * 0.22, r * 0.24, Math.PI * 1.2, Math.PI * 1.8); c.stroke(); }
      c.restore();
    },
  };
})();

const Mundo = (function () {
  const DIAS = [
    { cielo: ["#38b6ff", "#a8ecff", "#fff3c4"], sol: "255,214,70", lejos: "#7bd3a0", cerca: ["#6ee06a", "#1f9a58"], astro: [320, 170] },
    { cielo: ["#5b3bd6", "#ff6fa8", "#ffc46b"], sol: "255,120,60", lejos: "#b0579e", cerca: ["#f0a24e", "#b04a63"], astro: [90, 210] },
    { cielo: ["#0b1257", "#3a2ba8", "#a04fd0"], sol: "240,244,255", lejos: "#3b3f9c", cerca: ["#2fb5a0", "#14506f"], astro: [310, 165] },
  ];
  const GENTE = [[52, 452, "#ff5a9d"], [112, 500, "#4de8ff"], [292, 498, "#ffb02e"], [350, 456, "#7dff9a"], [72, 555, "#b18aff"], [336, 556, "#ff7a5c"]];

  function casa(c, x, y, an, al, pared, tejado, puerta) {
    c.lineJoin = "round"; c.lineWidth = 4; c.strokeStyle = TINTA;
    const g = c.createLinearGradient(x, 0, x + an, 0); g.addColorStop(0, pared); g.addColorStop(1, Vida.css(Vida.tono([parseInt(pared.slice(1, 3), 16), parseInt(pared.slice(3, 5), 16), parseInt(pared.slice(5, 7), 16)], -0.3)));
    c.fillStyle = g; c.fillRect(x, y - al, an, al); c.strokeRect(x, y - al, an, al);
    c.fillStyle = tejado; c.beginPath(); c.moveTo(x - 9, y - al); c.lineTo(x + an / 2, y - al - an * 0.55); c.lineTo(x + an + 9, y - al); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = puerta; Vida.redondo(c, x + an * 0.38, y - al * 0.42, an * 0.26, al * 0.42, 5); c.fill(); c.stroke();
    c.fillStyle = "#fff2a8"; [[0.12, 0.8], [0.62, 0.8]].forEach(function (v) { c.fillRect(x + an * v[0], y - al * v[1], an * 0.24, al * 0.22); c.strokeRect(x + an * v[0], y - al * v[1], an * 0.24, al * 0.22); });
  }
  function arbol(c, x, y, r, color, luz) { c.fillStyle = "#7a4526"; c.strokeStyle = TINTA; c.lineWidth = 4; c.fillRect(x - 5, y - r, 10, r); c.strokeRect(x - 5, y - r, 10, r); [[0, -1.7, 1], [-0.65, -1.15, 0.75], [0.65, -1.15, 0.75]].forEach(function (q) { bola(c, x + q[0] * r, y + q[1] * r, r * q[2] + 3, TINTA); }); [[0, -1.7, 1], [-0.65, -1.15, 0.75], [0.65, -1.15, 0.75]].forEach(function (q) { bola(c, x + q[0] * r, y + q[1] * r, r * q[2], color); }); bola(c, x - r * 0.3, y - r * 2, r * 0.35, luz); }

  function pintarFondo(c, d) {
    let g = c.createLinearGradient(0, 0, 0, 400); d.cielo.forEach(function (q, i) { g.addColorStop(i / 2, q); }); c.fillStyle = g; c.fillRect(0, 0, 400, 600);
    if (d.astro[1] < 180 && d.sol[0] === "2" && d.sol.indexOf("244") > 0) { const r = Vida.azar(5); for (let i = 0; i < 60; i++) bola(c, r(0, 400), r(0, 300), r(0.6, 2), "#fff"); }
    const h = c.createRadialGradient(d.astro[0], d.astro[1], 10, d.astro[0], d.astro[1], 150); h.addColorStop(0, "rgba(" + d.sol + ",.8)"); h.addColorStop(1, "rgba(" + d.sol + ",0)"); c.fillStyle = h; c.fillRect(0, 0, 400, 420);
    bola(c, d.astro[0], d.astro[1], 33, "rgb(" + d.sol + ")");
    c.fillStyle = "rgba(255,255,255,.7)"; [[70, 120, 1], [250, 90, 0.8], [180, 215, 0.6]].forEach(function (q) { [[0, 0, 18], [20, -7, 22], [42, 0, 17], [20, 5, 18]].forEach(function (b) { bola(c, q[0] + b[0] * q[2], q[1] + b[1] * q[2], b[2] * q[2], c.fillStyle); }); });
    c.fillStyle = d.lejos; c.beginPath(); c.moveTo(0, 360); c.quadraticCurveTo(80, 270, 170, 340); c.quadraticCurveTo(270, 250, 400, 345); c.lineTo(400, 460); c.lineTo(0, 460); c.fill();
    g = c.createLinearGradient(0, 370, 0, 600); g.addColorStop(0, d.cerca[0]); g.addColorStop(1, d.cerca[1]); c.fillStyle = g; c.beginPath(); c.moveTo(0, 398); c.quadraticCurveTo(110, 360, 210, 390); c.quadraticCurveTo(310, 410, 400, 372); c.lineTo(400, 600); c.lineTo(0, 600); c.fill();
    casa(c, 20, 405, 62, 62, "#ff8f6b", "#c8324f", "#7a2f8a"); casa(c, 94, 392, 50, 84, "#ffd45c", "#ff7a3c", "#2f7ad0"); casa(c, 318, 396, 64, 70, "#6fd9ff", "#3a55d6", "#d8386a");
    arbol(c, 162, 402, 19, "#2fc46b", "#9af7a4"); arbol(c, 386, 420, 22, "#2fc46b", "#9af7a4"); arbol(c, 6, 440, 22, "#1fb39a", "#8ff5de");
    c.fillStyle = "#ffe3a6"; c.strokeStyle = "rgba(34,16,63,.5)"; c.lineWidth = 3; c.beginPath(); c.moveTo(190, 392); c.quadraticCurveTo(150, 450, 110, 600); c.lineTo(292, 600); c.quadraticCurveTo(250, 460, 212, 392); c.closePath(); c.fill(); c.stroke();
    const r = Vida.azar(11); for (let i = 0; i < 46; i++) { const x = r(0, 400), y = r(430, 596); if (x > 125 && x < 275) continue; bola(c, x, y, r(2.2, 4), ["#ff5a9d", "#fff", "#ffd23f", "#8f6bff"][i % 4]); }
  }

  function noria(c, x, y, r, t, color) {
    c.save(); c.translate(x, y); c.strokeStyle = TINTA; c.lineWidth = 9; c.lineCap = "round"; c.beginPath(); c.moveTo(0, 0); c.lineTo(-r * 0.55, r * 1.35); c.moveTo(0, 0); c.lineTo(r * 0.55, r * 1.35); c.stroke(); c.strokeStyle = color ? "#fff" : "#b9b9c4"; c.lineWidth = 4; c.stroke();
    c.lineWidth = 7; c.strokeStyle = TINTA; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.stroke(); c.lineWidth = 3; c.strokeStyle = color ? "#ff5a9d" : "#a4a4b2"; c.stroke();
    for (let i = 0; i < 8; i++) { const a = i * TAU / 8 + (color ? t * 0.7 : 0.2); c.lineWidth = 2; c.strokeStyle = color ? "#ffe38a" : "#8b8b9b"; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a) * r, Math.sin(a) * r); c.stroke(); const px = Math.cos(a) * r, py = Math.sin(a) * r; c.fillStyle = color ? ["#ffd23f", "#4de8ff", "#7dff9a", "#ff7a5c"][i % 4] : "#9a9aa8"; c.strokeStyle = TINTA; c.lineWidth = 2.5; Vida.redondo(c, px - 8, py - 3, 16, 13, 4); c.fill(); c.stroke(); }
    bola(c, 0, 0, 7, color ? "#ffd23f" : "#9a9aa8", TINTA, 2.5); c.restore();
  }
  function vecino(c, x, y, color, vivo, t, i) {
    const salta = vivo && !Vida.reducido ? Math.abs(Math.sin(t * 5 + i)) * 11 : 0, k = vivo ? color : "#8d8d9c";
    c.fillStyle = "rgba(20,8,40,.25)"; c.beginPath(); c.ellipse(x, y + 1, 13, 4, 0, 0, TAU); c.fill();
    c.save(); c.translate(x, y - salta); c.lineCap = "round"; c.strokeStyle = TINTA; c.lineWidth = 5;
    c.beginPath(); if (vivo) { c.moveTo(-9, -20); c.lineTo(-17, -32 - Math.sin(t * 9 + i) * 4); c.moveTo(9, -20); c.lineTo(17, -32 + Math.sin(t * 9 + i) * 4); } else { c.moveTo(-9, -18); c.lineTo(-13, -7); c.moveTo(9, -18); c.lineTo(13, -7); } c.stroke();
    c.fillStyle = k; c.lineWidth = 3; Vida.redondo(c, -10, -27, 20, 27, 9); c.fill(); c.stroke();
    bola(c, 0, -36, 11, vivo ? ["#ffd9b8", "#c98a5a", "#8a5a3c"][i % 3] : "#b8b8c2", TINTA, 3);
    c.lineWidth = 2; c.beginPath(); if (vivo) { c.arc(0, -35, 5, 0.2, 2.9); c.stroke(); bola(c, -4, -39, 1.6, TINTA); bola(c, 4, -39, 1.6, TINTA); } else { c.moveTo(-6, -37); c.lineTo(-2, -37); c.moveTo(2, -37); c.lineTo(6, -37); c.moveTo(-3, -31); c.lineTo(3, -31); c.stroke(); }
    c.restore();
    if (!vivo && !Vida.reducido) { const f = (t * 0.5 + i * 0.3) % 1; c.globalAlpha = 1 - f; Letra(c, "z", x + 12 + f * 8, y - 48 - f * 18, 13 + f * 5, "#fff"); c.globalAlpha = 1; }
  }

  const hechos = {};
  return {
    crear: function (dia) {
      const n = dia % 3; if (hechos[n]) return hechos[n];
      const d = DIAS[n], vivo = Vida.dibujo(400, 600, function (c) { pintarFondo(c, d); });
      const gris = Vida.dibujo(400, 600, function (c) { c.drawImage(vivo.c, 0, 0, 400, 600); c.globalCompositeOperation = "saturation"; c.fillStyle = "#808080"; c.fillRect(0, 0, 400, 600); c.globalCompositeOperation = "multiply"; c.fillStyle = "#8f90a8"; c.fillRect(0, 0, 400, 600); });
      return (hechos[n] = {
        // color: 0 (todo gris) a 1 (todo encendido); la mancha de color crece desde cx, cy
        pintar: function (c, t, color, cx, cy) {
          const radio = color <= 0 ? 0 : 60 + color * 520;
          c.drawImage(gris.c, 0, 0, 400, 600);
          if (radio) { c.save(); c.beginPath(); c.arc(cx, cy, radio, 0, TAU); c.clip(); c.drawImage(vivo.c, 0, 0, 400, 600); c.restore(); if (color < 0.98) { c.lineWidth = 9; c.strokeStyle = "rgba(255,240,170,.35)"; c.beginPath(); c.arc(cx, cy, radio, 0, TAU); c.stroke(); c.lineWidth = 3; c.strokeStyle = "rgba(255,255,255,.9)"; c.stroke(); } }
          const dentro = function (x, y) { return Math.hypot(x - cx, y - cy) < radio; };
          noria(c, 262, 318, 48, t, dentro(262, 318));
          GENTE.forEach(function (q, i) { vecino(c, q[0], q[1], q[2], dentro(q[0], q[1] - 20), t, i); });
        },
      });
    },
  };
})();

const Banderas = (function () {
  const R = "#e0243c", B = "#fff", A = "#1d4fc4", V = "#0f9a53", Y = "#ffd12e", N = "#17151f";
  const v = function () { const q = arguments; return function (c, w, h) { for (let i = 0; i < q.length; i++) { c.fillStyle = q[i]; c.fillRect(w * i / q.length, 0, w / q.length + 1, h); } }; };
  const h3 = function () { const q = arguments; return function (c, w, h) { for (let i = 0; i < q.length; i++) { c.fillStyle = q[i]; c.fillRect(0, h * i / q.length, w, h / q.length + 1); } }; };
  const cruz = function (f, k, k2) { return function (c, w, h) { c.fillStyle = f; c.fillRect(0, 0, w, h); [[k, 0.24]].concat(k2 ? [[k2, 0.12]] : []).forEach(function (q) { c.fillStyle = q[0]; c.fillRect(w * 0.38 - h * q[1] / 2, 0, h * q[1], h); c.fillRect(0, h / 2 - h * q[1] / 2, w, h * q[1]); }); }; };
  const LISTA = [
    ["España", function (c, w, h) { c.fillStyle = R; c.fillRect(0, 0, w, h); c.fillStyle = Y; c.fillRect(0, h * 0.25, w, h * 0.5); }],
    ["Francia", v(A, B, R)], ["Italia", v(V, B, R)], ["Irlanda", v(V, B, "#ff8a2b")], ["Bélgica", v(N, Y, R)], ["Perú", v(R, B, R)],
    ["Alemania", h3(N, R, Y)], ["Países Bajos", h3(R, B, A)], ["Ucrania", h3("#2f7fe0", Y)], ["Polonia", h3(B, R)],
    ["Colombia", function (c, w, h) { c.fillStyle = Y; c.fillRect(0, 0, w, h); c.fillStyle = A; c.fillRect(0, h / 2, w, h / 4); c.fillStyle = R; c.fillRect(0, h * 0.75, w, h / 4 + 1); }],
    ["Japón", function (c, w, h) { c.fillStyle = B; c.fillRect(0, 0, w, h); bola(c, w / 2, h / 2, h * 0.3, R); }],
    ["Suecia", cruz("#1f66b8", Y)], ["Dinamarca", cruz(R, B)], ["Finlandia", cruz(B, A)], ["Noruega", cruz(R, B, A)],
    ["Suiza", function (c, w, h) { c.fillStyle = R; c.fillRect(0, 0, w, h); c.fillStyle = B; c.fillRect(w / 2 - h * 0.09, h * 0.2, h * 0.18, h * 0.6); c.fillRect(w / 2 - h * 0.3, h * 0.41, h * 0.6, h * 0.18); }],
    ["Brasil", function (c, w, h) { c.fillStyle = V; c.fillRect(0, 0, w, h); c.fillStyle = Y; c.beginPath(); c.moveTo(w / 2, h * 0.1); c.lineTo(w * 0.92, h / 2); c.lineTo(w / 2, h * 0.9); c.lineTo(w * 0.08, h / 2); c.fill(); bola(c, w / 2, h / 2, h * 0.22, A); }],
  ];
  return {
    lista: LISTA.map(function (q) { return q[0]; }),
    pintar: function (c, n, x, y, w, h) { c.save(); c.translate(x, y); c.save(); Vida.redondo(c, 0, 0, w, h, 9); c.clip(); LISTA[n][1](c, w, h); const g = c.createLinearGradient(0, 0, w, 0); [0, 0.25, 0.5, 0.75, 1].forEach(function (q, i) { g.addColorStop(q, i % 2 ? "rgba(0,0,0,.16)" : "rgba(255,255,255,.16)"); }); c.fillStyle = g; c.fillRect(0, 0, w, h); c.restore(); c.strokeStyle = TINTA; c.lineWidth = 5; Vida.redondo(c, 0, 0, w, h, 9); c.stroke(); c.restore(); },
  };
})();
