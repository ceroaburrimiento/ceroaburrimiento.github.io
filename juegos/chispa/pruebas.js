/* =========================================================
   Las 12 pruebas de 5 segundos y el jefe
   Cada prueba:
     orden, pista            lo que se lee antes de empezar
     crear(d, v) → s         d = nivel (0, 1, 2…), v = velocidad (1 a 2)
                             s.dura = segundos; s.aguantar = se gana si llegas al final
     mover(s, dt)            dt en segundos
     pintar(s, c, t)
     abajo/mueve/arriba(s, e)  e = {x, y, dx, dy, raton}
     tecla(s, k)             "izq", "der", "arr", "aba", "ok" o "1"…"4"
   Se acaba poniendo s.ok = true o false (y s.porque = por qué has fallado).
   ========================================================= */

const W = 400, H = 600;
const fx = { p: Vida.particulas(240), t: Vida.textos(), temblor: Vida.temblor() };
const T = function (s) { return typeof Idioma !== "undefined" ? Idioma.t(s) : s; };
// Los dados: normales o, en el reto de hoy, iguales para todo el mundo (salen de la fecha)
let azar = function () { return Math.random(); };
const Dado = function (n) { n = Math.imul(n ^ 0x5bd1e995, 2654435761) | 0; return function () { n = (n + 0x6d2b79f5) | 0; let q = Math.imul(n ^ (n >>> 15), 1 | n); q = (q + Math.imul(q ^ (q >>> 7), 61 | q)) ^ q; return ((q ^ (q >>> 14)) >>> 0) / 4294967296; }; };
const conDado = function (dado, f) { if (!dado) return f(); const antes = azar; azar = dado; try { return f(); } finally { azar = antes; } };
const al = function (a, b) { return a + azar() * (b - a); };
const uno = function (q) { return q[Math.floor(azar() * q.length)]; };
const mezclar = function (q) { q = q.slice(); for (let i = q.length - 1; i > 0; i--) { const j = Math.floor(azar() * (i + 1)); const z = q[i]; q[i] = q[j]; q[j] = z; } return q; };
const tope = function (x, a, b) { return Math.max(a, Math.min(b, x)); };
const lerp = function (a, b, k) { return a + (b - a) * k; };
const suave = function (k) { k = tope(k, 0, 1); return k * k * (3 - 2 * k); };

/* ---------- Fondos (se pintan una vez) ---------- */
const fondos = {};
function fondo(c, id, fn) { const d = fondos[id] || (fondos[id] = Vida.dibujo(W, H, fn, 1.25)); c.drawImage(d.c, 0, 0, W, H); }
function rayos(a, b, x, y) {
  return function (c) {
    const g = c.createRadialGradient(x, y, 20, x, y, 520); g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.fillRect(0, 0, W, H);
    c.fillStyle = "rgba(255,255,255,.1)";
    for (let i = 0; i < 14; i++) { const q = i * TAU / 14; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(q) * 900, y + Math.sin(q) * 900); c.lineTo(x + Math.cos(q + 0.22) * 900, y + Math.sin(q + 0.22) * 900); c.fill(); }
    c.fillStyle = "rgba(20,5,45,.1)"; for (let y2 = 0; y2 < 12; y2++) for (let x2 = 0; x2 < 24; x2++) { const r = 5 * (1 - y2 / 12); bola(c, x2 * 17 + (y2 % 2) * 8, H - y2 * 17, r, c.fillStyle); }
  };
}
const spr = {};
function mini(c, x, y, r, giro) { const d = spr.mini || (spr.mini = Vida.dibujo(120, 110, function (q) { Nube.pintar(q, 60, 57, 34, { cara: "normal", t: 0.4 }); }, 2)); Vida.poner(c, d, x, y, giro || 0, r / 34); }
function sombra(c, x, y, an, f) { c.fillStyle = "rgba(20,6,45," + (f || 0.3) + ")"; c.beginPath(); c.ellipse(x, y, an, an * 0.27, 0, 0, TAU); c.fill(); }
function caja(c, x, y, an, a, r, color, w) { c.fillStyle = color; c.strokeStyle = TINTA; c.lineWidth = w || 5; c.lineJoin = "round"; Vida.redondo(c, x, y, an, a, r); c.fill(); c.stroke(); }
function brillo(c, x, y, an, a, r) { c.fillStyle = "rgba(255,255,255,.35)"; Vida.redondo(c, x + 7, y + 6, an - 14, a * 0.22, r || 6); c.fill(); }
function seguir(s, e, min, max) { s.meta = tope(e.raton ? e.x : s.meta + e.dx * 1.3, min, max); }

/* ---------- Iconos para las cartas ---------- */
const ICONOS = {
  estrella: function (c, r) { c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * 0.48 : r; c.lineTo(Math.cos(a) * q, Math.sin(a) * q); } c.closePath(); c.fillStyle = "#ffd12e"; },
  corazon: function (c, r) { c.beginPath(); c.moveTo(0, r * 0.9); c.bezierCurveTo(-r * 1.5, -r * 0.1, -r * 0.7, -r * 1.2, 0, -r * 0.4); c.bezierCurveTo(r * 0.7, -r * 1.2, r * 1.5, -r * 0.1, 0, r * 0.9); c.closePath(); c.fillStyle = "#ff3f6e"; },
  gota: function (c, r) { c.beginPath(); c.moveTo(0, -r); c.bezierCurveTo(r * 1.2, r * 0.2, r * 0.7, r, 0, r); c.bezierCurveTo(-r * 0.7, r, -r * 1.2, r * 0.2, 0, -r); c.closePath(); c.fillStyle = "#35b8ff"; },
  hoja: function (c, r) { c.beginPath(); c.moveTo(-r * 0.8, r * 0.8); c.quadraticCurveTo(-r, -r * 0.8, r * 0.9, -r * 0.9); c.quadraticCurveTo(r * 0.9, r * 0.9, -r * 0.8, r * 0.8); c.closePath(); c.fillStyle = "#34c96a"; },
};
function icono(c, n, x, y, r) { c.save(); c.translate(x, y); ICONOS[n](c, r); c.strokeStyle = TINTA; c.lineWidth = r * 0.16; c.lineJoin = "round"; c.stroke(); c.fill(); c.restore(); }

function balon(c, x, y, r, giro) {
  c.save(); c.translate(x, y); c.rotate(giro || 0);
  const g = c.createRadialGradient(-r * 0.3, -r * 0.4, r * 0.1, 0, 0, r); g.addColorStop(0, "#fff"); g.addColorStop(1, "#b9bfe0"); bola(c, 0, 0, r, g, TINTA, Math.max(2, r * 0.13));
  c.fillStyle = TINTA; c.beginPath(); for (let i = 0; i < 5; i++) c.lineTo(Math.cos(i * TAU / 5) * r * 0.36, Math.sin(i * TAU / 5) * r * 0.36); c.fill();
  c.strokeStyle = TINTA; c.lineWidth = r * 0.1; for (let i = 0; i < 5; i++) { const a = i * TAU / 5; c.beginPath(); c.moveTo(Math.cos(a) * r * 0.36, Math.sin(a) * r * 0.36); c.lineTo(Math.cos(a) * r * 0.9, Math.sin(a) * r * 0.9); c.stroke(); }
  c.restore();
}

/* ---------- Piedra, papel y tijera ---------- */
function objeto(c, n, x, y, r) {
  c.save(); c.translate(x, y); c.strokeStyle = TINTA; c.lineWidth = r * 0.13; c.lineJoin = c.lineCap = "round";
  if (n === 0) { const g = c.createLinearGradient(0, -r, 0, r); g.addColorStop(0, "#c9d2ea"); g.addColorStop(1, "#6d7699"); c.fillStyle = g; c.beginPath(); [[-0.8, 0.5], [-0.9, -0.1], [-0.45, -0.7], [0.3, -0.75], [0.85, -0.25], [0.8, 0.45], [0.2, 0.75], [-0.4, 0.75]].forEach(function (q) { c.lineTo(q[0] * r, q[1] * r); }); c.closePath(); c.fill(); c.stroke(); c.lineWidth = r * 0.07; c.beginPath(); c.moveTo(-r * 0.4, -r * 0.25); c.lineTo(-r * 0.05, -r * 0.1); c.lineTo(r * 0.1, r * 0.25); c.stroke(); }
  if (n === 1) { c.rotate(-0.08); c.fillStyle = "#fff"; c.beginPath(); c.moveTo(-r * 0.62, -r * 0.8); c.lineTo(r * 0.3, -r * 0.8); c.lineTo(r * 0.65, -r * 0.45); c.lineTo(r * 0.65, r * 0.8); c.lineTo(-r * 0.62, r * 0.8); c.closePath(); c.fill(); c.stroke(); c.lineWidth = r * 0.08; c.strokeStyle = "#5d8bff"; [-0.3, 0, 0.3, 0.55].forEach(function (y2) { c.beginPath(); c.moveTo(-r * 0.4, y2 * r); c.lineTo(r * 0.42, y2 * r); c.stroke(); }); }
  if (n === 2) { [-1, 1].forEach(function (s) { c.save(); c.rotate(s * 0.34); c.fillStyle = "#e6ecff"; c.lineWidth = r * 0.1; c.beginPath(); c.moveTo(-r * 0.12, r * 0.2); c.lineTo(-r * 0.12, -r * 0.8); c.quadraticCurveTo(0, -r * 1.05, r * 0.12, -r * 0.8); c.lineTo(r * 0.12, r * 0.2); c.closePath(); c.fill(); c.stroke(); c.lineWidth = r * 0.34; c.beginPath(); c.arc(0, r * 0.52, r * 0.24, 0, TAU); c.stroke(); c.lineWidth = r * 0.16; c.strokeStyle = "#ff4f7d"; c.stroke(); c.restore(); }); bola(c, 0, r * 0.02, r * 0.1, "#ffd12e", TINTA, r * 0.06); }
  c.restore();
}

const PRUEBAS = {
  /* ---------- 1. Parar el penalti ---------- */
  para: {
    orden: "¡PARA!", pista: "Mueve a Chispa y para el balón", nombre: "El penalti", icono: "⚽",
    crear: function (d, v) {
      let m = al(70, 330); if (Math.abs(m - 200) < 55) m += m < 200 ? -55 : 55;
      const s = { sale: 0.75 / v, vuelo: 1.35 / v, x: 200, meta: 200, m: tope(m, 65, 335), curva: d ? al(-70, 70) : 0, t: 0 };
      s.dura = s.sale + s.vuelo + 0.02; s.sinBarra = true; return s;
    },
    mover: function (s, dt) {
      s.t += dt; s.x += (s.meta - s.x) * Math.min(1, dt * 22);
      if (s.ok === undefined && !s.tiro && s.t > s.sale) { s.tiro = true; Efectos.sonido("golpe", 1); }
      if (s.ok === undefined && s.t >= s.sale + s.vuelo) {
        s.ok = Math.abs(s.x - s.m) < 66;
        if (s.ok) { Efectos.sonido("golpe", 0.6); fx.p.explotar(s.m, 420, 16, "255,240,160", 7); fx.temblor.dar(7); s.rebote = [s.m, 415, (s.m - s.x) * 3 + al(-60, 60), -330]; } else s.porque = "¡Gol!";
      }
      if (s.rebote) { s.rebote[0] += s.rebote[2] * dt; s.rebote[1] += s.rebote[3] * dt; s.rebote[3] += 900 * dt; }
    },
    pintar: function (s, c, t) {
      fondo(c, "campo", function (c) {
        let g = c.createLinearGradient(0, 0, 0, 230); g.addColorStop(0, "#1a1f7a"); g.addColorStop(1, "#4aa3ff"); c.fillStyle = g; c.fillRect(0, 0, W, 240);
        const r = Vida.azar(9); c.fillStyle = "#31286e"; c.fillRect(0, 120, W, 100); for (let y = 130; y < 215; y += 14) for (let x = 6; x < W; x += 13) bola(c, x + r(-2, 2), y + r(-2, 2), 5, ["#ff7a9d", "#ffd23f", "#7de8ff", "#fff", "#a37bff"][Math.floor(r(0, 5))]);
        c.fillStyle = "#ffd23f"; c.fillRect(0, 214, W, 14); c.fillStyle = TINTA; c.fillRect(0, 226, W, 4);
        for (let i = 0; i < 7; i++) { c.fillStyle = i % 2 ? "#27b558" : "#35d26b"; const a = 230 + i * i * 7.7, b = 230 + (i + 1) * (i + 1) * 7.7; c.fillRect(0, a, W, b - a + 1); }
        c.strokeStyle = "rgba(255,255,255,.85)"; c.lineWidth = 5; c.beginPath(); c.moveTo(-20, 560); c.lineTo(90, 330); c.lineTo(310, 330); c.lineTo(420, 560); c.stroke(); bola(c, 200, 268, 4, "#fff");
      });
      const k = tope((s.t - s.sale) / s.vuelo, 0, 1), bx = lerp(200, s.m, k) + s.curva * Math.sin(Math.PI * k), by = lerp(256, 420, k) - Math.sin(Math.PI * k) * 60, br = lerp(8, 31, k * k * 0.6 + k * 0.4);
      const cor = s.t < s.sale ? -34 * (1 - s.t / s.sale) : 0; mini(c, 200 + cor, 228, 27, s.tiro ? 0.25 : 0);
      if (k > 0 && !s.rebote) sombra(c, bx, lerp(268, 520, k), br * 0.9);
      c.strokeStyle = "rgba(255,255,255,.35)"; c.lineWidth = 2; c.beginPath(); for (let x = 24; x < W; x += 32) { c.moveTo(x, 96); c.lineTo(x, 540); } for (let y = 118; y < 540; y += 32) { c.moveTo(20, y); c.lineTo(380, y); } c.globalAlpha = 0.5; c.stroke(); c.globalAlpha = 1;
      const b = function () { if (s.rebote) balon(c, s.rebote[0], s.rebote[1], 31, t * 14); else balon(c, bx, by, s.ok === false ? 34 : br, t * 12 * (k > 0 ? 1 : 0)); };
      if (k > 0.1 && s.ok === undefined) { c.strokeStyle = "rgba(255,240,120," + (0.35 + k * 0.6) + ")"; c.lineWidth = 5; c.beginPath(); c.ellipse(s.m, 527, 40, 11, 0, 0, TAU); c.stroke(); }
      if (s.ok === false) b();
      sombra(c, s.x, 530, 46); Chispa.pintar(c, s.x, 450, 36, { t: t, cara: s.ok ? "celebra" : s.ok === false ? "triste" : "esfuerzo", brazos: "arriba", giro: tope((s.meta - s.x) * 0.02, -0.5, 0.5), mira: [tope((bx - s.x) / 90, -1, 1), -0.6] });
      if (s.ok !== false) b();
      c.lineJoin = "round"; c.beginPath(); c.moveTo(16, 560); c.lineTo(16, 92); c.lineTo(384, 92); c.lineTo(384, 560); c.lineWidth = 19; c.strokeStyle = TINTA; c.stroke(); c.lineWidth = 11; c.strokeStyle = "#fff"; c.stroke();
    },
    abajo: function (s, e) { if (e.raton) seguir(s, e, 50, 350); }, mueve: function (s, e) { seguir(s, e, 50, 350); },
    pulsa: function (s, dt, q) { s.meta = tope(s.meta + q.x * dt * 620, 50, 350); },
  },

  /* ---------- 2. Saltar ---------- */
  salta: {
    orden: "¡SALTA!", pista: "Toca para saltar", nombre: "El corredor", icono: "🏃",
    crear: function (d, v) {
      const n = d >= 2 ? 3 : 2, q = []; let a = 1.15 / v; for (let i = 0; i < n; i++) { q.push(a); a += al(1.05, 1.45) / v; }
      return { obs: q, vel: 290 * v, aire: 0.66 / Math.sqrt(v), t: 0, salto: -1, h: 0, aguantar: true, dura: q[n - 1] + 0.5 / v, v: v };
    },
    mover: function (s, dt) {
      s.t += dt; if (s.quiere > 0) s.quiere -= dt;
      if (s.salto >= 0) { s.salto += dt / s.aire; if (s.salto >= 1) { s.salto = -1; s.h = 0; s.aplasta = 0.12; fx.p.explotar(105, 455, 5, "255,255,255", 2, "humo", { tam: 5 }); } else s.h = 4 * 128 * s.salto * (1 - s.salto); }
      if (s.aplasta > 0) s.aplasta -= dt;
      if (s.salto < 0 && s.quiere > 0 && s.ok !== false) { s.quiere = 0; s.salto = 0; Efectos.sonido("salto"); }
      if (s.ok === undefined) s.obs.forEach(function (a) { const x = 105 + (a - s.t) * s.vel; if (Math.abs(x - 105) < 32 && s.h < 34) { s.ok = false; s.porque = "¡Tropiezo!"; s.golpe = s.t; Efectos.sonido("choque"); fx.temblor.dar(9); } });
    },
    pintar: function (s, c, t) {
      fondo(c, "corre", function (c) { const g = c.createLinearGradient(0, 0, 0, 450); g.addColorStop(0, "#ff7ac0"); g.addColorStop(1, "#ffd98a"); c.fillStyle = g; c.fillRect(0, 0, W, H); bola(c, 300, 170, 60, "#fff6c9"); });
      const p = (s.golpe || s.t) * s.vel;
      for (let k = 0; k < 2; k++) { c.fillStyle = k ? "#c94f9b" : "#f08bb4"; for (let i = -1; i < 6; i++) { const an = k ? 86 : 110, x = i * an - (p * (k ? 0.35 : 0.15)) % an, a = 90 + ((i + Math.floor(p * (k ? 0.35 : 0.15) / an)) * 37 % 5 + 5) % 5 * 22 - (k ? 20 : -60); c.fillRect(x, 456 - a, an - 8, a); } }
      c.fillStyle = "#6a2f8f"; c.fillRect(0, 456, W, 150); c.fillStyle = "#7dff9a"; c.fillRect(0, 452, W, 14); c.fillStyle = TINTA; c.fillRect(0, 449, W, 4); c.fillStyle = "rgba(255,255,255,.14)"; for (let i = -1; i < 6; i++) { const x = i * 90 - p % 90; c.beginPath(); c.moveTo(x, 480); c.lineTo(x + 50, 480); c.lineTo(x + 20, 600); c.lineTo(x - 40, 600); c.fill(); }
      s.obs.forEach(function (a) { const x = 105 + (a - (s.golpe || s.t)) * s.vel; if (x > -50 && x < 460) { sombra(c, x, 455, 28); mini(c, x, 430, 24, 0); } });
      sombra(c, 105, 456, 28 * (1 - s.h / 260)); const e = s.aplasta > 0 ? 0.82 : 1;
      Chispa.pintar(c, 105, 456 - 41 - s.h, 25, { t: t, corre: s.h === 0 && !s.golpe, cara: s.golpe ? "ko" : s.h ? "celebra" : "normal", sy: s.h ? 1.1 : e, sx: s.h ? 0.94 : 2 - e, giro: s.golpe ? -0.5 : 0, mira: [1, 0] });
    },
    abajo: function (s) { s.quiere = 0.14; }, tecla: function (s, k) { if (k === "ok" || k === "arr") s.quiere = 0.14; },
  },

  /* ---------- 3. Cambiar de carril ---------- */
  cambia: {
    orden: "¡CAMBIA!", pista: "Toca el carril que esté libre", nombre: "Los carriles", icono: "🚗",
    crear: function (d, v) {
      v = Math.pow(v, 0.62); const n = d >= 2 ? 4 : 3, filas = []; let libre = 1;
      for (let i = 0; i < n; i++) { let l; do { l = Math.floor(al(0, 3)); } while (l === libre || (v > 1.3 && Math.abs(l - libre) > 1)); libre = l; filas.push({ a: (1.15 + i * 0.92) / v, libre: l, dos: i > 0 || d > 0 }); if (!filas[i].dos) filas[i].uno = 1; }
      return { filas: filas, carril: 1, x: 200, vel: 330 * v, t: 0, aguantar: true, dura: (1.15 + (n - 1) * 0.92 + 0.45) / v };
    },
    X: [90, 200, 310],
    mover: function (s, dt) {
      const X = this.X; s.t += dt; if (s.golpe) return; const antes = s.x; s.x += (X[s.carril] - s.x) * Math.min(1, dt * 20); s.ladeo = tope((s.x - antes) * 0.04, -0.35, 0.35);
      if (s.ok === undefined) s.filas.forEach(function (f) { const y = 460 - (f.a - s.t) * s.vel; if (y > 418 && y < 474) X.forEach(function (x, i) { if ((f.dos ? i !== f.libre : i === f.uno) && Math.abs(x - s.x) < 50) { s.ok = false; s.porque = "¡Choque!"; s.golpe = s.t; } }); });
      if (s.golpe) { Efectos.sonido("choque"); fx.temblor.dar(11); fx.p.explotar(s.x, 420, 18, "255,170,60", 7); }
    },
    pintar: function (s, c, t) {
      const p = (s.golpe || s.t) * s.vel, X = this.X;
      fondo(c, "via", function (c) { c.fillStyle = "#2fc46b"; c.fillRect(0, 0, W, H); const g = c.createLinearGradient(35, 0, 365, 0); g.addColorStop(0, "#3a3670"); g.addColorStop(0.5, "#565199"); g.addColorStop(1, "#3a3670"); c.fillStyle = g; c.fillRect(35, 0, 330, H); });
      for (let i = -1; i < 9; i++) { const y = i * 80 + p % 80; c.fillStyle = "#fff"; c.fillRect(141, y, 8, 44); c.fillRect(251, y, 8, 44); c.fillStyle = "#ff4f7d"; c.fillRect(27, y, 14, 40); c.fillRect(359, y, 14, 40); c.fillStyle = "#fff"; c.fillRect(27, y + 40, 14, 40); c.fillRect(359, y + 40, 14, 40); }
      s.filas.forEach(function (f) { const y = 460 - (f.a - (s.golpe || s.t)) * s.vel; if (y < -70 || y > 680) return; X.forEach(function (x, i) { if (f.dos ? i !== f.libre : i === f.uno) { sombra(c, x, y + 30, 42); mini(c, x, y, 38, 0); } else if (f.dos) { c.globalAlpha = 0.75; c.strokeStyle = "#7dff9a"; c.lineWidth = 9; c.lineCap = c.lineJoin = "round"; c.beginPath(); c.moveTo(x - 20, y + 12); c.lineTo(x, y - 8); c.lineTo(x + 20, y + 12); c.stroke(); c.globalAlpha = 1; } }); });
      c.save(); c.translate(s.x, 478); c.rotate((s.ladeo || 0) + (s.golpe ? 0.3 : 0)); sombra(c, 0, 34, 46); [[-34, -20], [34, -20], [-36, 24], [36, 24]].forEach(function (q) { caja(c, q[0] - 8, q[1] - 14, 16, 28, 6, "#2b2148", 3); }); caja(c, -30, -46, 60, 90, 22, "#ff3f78"); brillo(c, -30, -46, 60, 90); caja(c, -19, 12, 38, 22, 8, "#8b1745", 4); Chispa.pintar(c, 0, -8, 21, { t: t, pies: false, brazos: false, cara: s.golpe ? "ko" : s.ok ? "celebra" : "normal", mira: [0, -1] }); c.restore();
    },
    abajo: function (s, e) { s.carril = e.x < 145 ? 0 : e.x < 255 ? 1 : 2; Efectos.sonido("carril"); },
    tecla: function (s, k) { if (k === "izq" || k === "der") { s.carril = tope(s.carril + (k === "izq" ? -1 : 1), 0, 2); Efectos.sonido("carril"); } if (k >= "1" && k <= "3") s.carril = +k - 1; },
  },

  /* ---------- 4. Esquivar ---------- */
  esquiva: {
    orden: "¡ESQUIVA!", pista: "Arrastra a Chispa y que no te toquen", nombre: "La lluvia gris", icono: "☄️",
    crear: function (d, v) { return { x: 200, meta: 200, t: 0, prox: 0.1, cada: Math.max(0.34, 0.54 - d * 0.03) / Math.sqrt(v), vel: 250 * Math.pow(v, 0.7), caen: [], aguantar: true, dura: 4.4 / Math.pow(v, 0.55) }; },
    mover: function (s, dt) {
      s.t += dt; if (s.golpe) return; s.x += (s.meta - s.x) * Math.min(1, dt * 20); s.prox -= dt;
      if (s.prox < 0 && s.ok === undefined) { s.prox = s.cada; s.n = (s.n || 0) + 1; s.caen.push(conDado(s.dado, function () { return { x: s.n % 4 === 0 ? tope(s.x + al(-25, 25), 35, 365) : al(35, 365), y: -40, r: al(19, 28), g: al(-0.4, 0.4), v: s.vel * al(0.85, 1.15) }; })); }
      s.caen.forEach(function (q) { q.y += q.v * dt; if (s.ok === undefined && Math.hypot(q.x - s.x, q.y - 490) < q.r + 13) { s.ok = false; s.porque = "¡Te ha dado!"; s.golpe = s.t; Efectos.sonido("choque"); fx.temblor.dar(9); } });
      s.caen = s.caen.filter(function (q) { return q.y < 660; });
    },
    pintar: function (s, c, t) {
      fondo(c, "lluvia", function (c) { rayos("#7a5cff", "#1d1266", 200, 540)(c); c.fillStyle = "#ffb52e"; c.fillRect(0, 530, W, 80); c.fillStyle = TINTA; c.fillRect(0, 527, W, 4); c.fillStyle = "rgba(255,255,255,.35)"; c.fillRect(0, 534, W, 6); });
      s.caen.forEach(function (q) { if (q.y < 500) sombra(c, q.x, 536, q.r * (0.4 + 0.6 * tope(q.y / 500, 0, 1)), 0.35); c.strokeStyle = "rgba(255,255,255,.25)"; c.lineWidth = 5; c.lineCap = "round"; [-0.6, 0.6].forEach(function (k) { c.beginPath(); c.moveTo(q.x + k * q.r, q.y - q.r * 1.2); c.lineTo(q.x + k * q.r, q.y - q.r * 2.4); c.stroke(); }); mini(c, q.x, q.y, q.r, q.g); });
      sombra(c, s.x, 536, 26); Chispa.pintar(c, s.x, 492, 25, { t: t, corre: Math.abs(s.meta - s.x) > 3, cara: s.golpe ? "ko" : s.ok ? "celebra" : s.t > s.dura * 0.5 ? "susto" : "normal", giro: tope((s.meta - s.x) * 0.012, -0.35, 0.35), mira: [0, -1] });
    },
    abajo: function (s, e) { if (e.raton) seguir(s, e, 28, 372); }, mueve: function (s, e) { seguir(s, e, 28, 372); },
    pulsa: function (s, dt, q) { s.meta = tope(s.meta + q.x * dt * 460, 28, 372); },
  },

  /* ---------- 5. Buscar la bandera ---------- */
  busca: {
    orden: "¡BUSCA!", pista: "Toca la bandera de este país", nombre: "La bandera", icono: "🏳️",
    crear: function (d, v) { const q = mezclar(Banderas.lista.map(function (x, i) { return i; })).slice(0, 4); return { q: q, bien: Math.floor(al(0, 4)), dura: 4.6 / v, t: 0 }; },
    sitio: function (i) { return [28 + (i % 2) * 180, 238 + Math.floor(i / 2) * 158]; },
    mover: function (s, dt) { s.t += dt; },
    elegir: function (s, i) { if (s.ok !== undefined) return; s.eleg = i; s.ok = i === s.bien; if (!s.ok) s.porque = "¡Era esta!"; else { const p = this.sitio(i); fx.p.explotar(p[0] + 82, p[1] + 52, 18, "255,230,120", 6); } },
    pintar: function (s, c, t) {
      fondo(c, "banderas", rayos("#2fd6c8", "#0a4c9c", 200, 150)); const este = this;
      caja(c, 24, 104, 352, 78, 22, "#fff", 6); Letra(c, T(Banderas.lista[s.q[s.bien]]), 200, 145, 42, "#ff3f78", 320, "#fff");
      s.q.forEach(function (n, i) { const p = este.sitio(i), fin = s.ok !== undefined, buena = i === s.bien; c.save(); c.translate(p[0] + 82, p[1] + 55); c.rotate(Math.sin(t * 2.4 + i * 1.7) * 0.03); if (fin && buena) c.scale(1.1, 1.1); if (fin && !buena) c.globalAlpha = i === s.eleg ? 0.75 : 0.35; c.fillStyle = "rgba(10,10,50,.35)"; Vida.redondo(c, -78, -44, 164, 106, 10); c.fill(); Banderas.pintar(c, n, -82, -55, 164, 106); if (fin && buena) { c.strokeStyle = "#7dff9a"; c.lineWidth = 8; Vida.redondo(c, -87, -60, 174, 116, 13); c.stroke(); } if (fin && i === s.eleg && !buena) Letra(c, "✕", 0, 0, 80, "#ff3f5f"); c.restore(); });
    },
    abajo: function (s, e) { const este = this; s.q.forEach(function (n, i) { const p = este.sitio(i); if (e.x > p[0] - 8 && e.x < p[0] + 172 && e.y > p[1] - 14 && e.y < p[1] + 124) este.elegir(s, i); }); },
    tecla: function (s, k) { if (k >= "1" && k <= "4") this.elegir(s, +k - 1); },
  },

  /* ---------- 6. Rodear ---------- */
  rodea: {
    orden: "¡RODEA!", pista: "Dibuja un círculo a su alrededor", nombre: "El lazo", icono: "⭕",
    crear: function (d, v) { return { t: 0, cx: 200, cy: 330, amp: d ? Math.min(60, 25 + d * 12) : 0, dura: 4.6 / v, pts: [], suma: 0, mas: 0 }; },
    mover: function (s, dt) { s.t += dt; if (s.ok === undefined) s.cx = 200 + Math.sin(s.t * 1.8) * s.amp; if (s.ok) s.cierra = Math.min(1, (s.cierra || 0) + dt * 3.5); },
    pintar: function (s, c, t) {
      fondo(c, "lazo", rayos("#ffe27a", "#ff7a2e", 200, 330));
      if (s.ok === undefined) { c.setLineDash([14, 13]); c.lineDashOffset = -t * 40; c.lineWidth = 6; c.strokeStyle = "rgba(255,255,255,.9)"; c.beginPath(); c.arc(s.cx, s.cy, 118, 0, TAU); c.stroke(); c.setLineDash([]); if (s.pts.length < 3) { const a = t * 3.2; bola(c, s.cx + Math.cos(a) * 118, s.cy + Math.sin(a) * 118, 13, "#fff", TINTA, 4); } }
      const k = s.cierra || 0; sombra(c, s.cx, s.cy + 52, 56); Nube.pintar(c, s.cx, s.cy, 50 * (1 - k * 0.45), { t: t, cara: s.ok ? "dolor" : "duerme", sx: 1 - k * 0.15 });
      if (s.pts.length > 1) { c.lineCap = c.lineJoin = "round"; [[17, TINTA], [10, "#ff3f78"], [3, "#ffc0d6"]].forEach(function (w) { c.lineWidth = w[0]; c.strokeStyle = w[1]; c.beginPath(); s.pts.forEach(function (p) { c.lineTo(s.cx + p[0] * (1 - k * 0.62), s.cy + p[1] * (1 - k * 0.62)); }); if (s.ok) c.closePath(); c.stroke(); }); }
      Chispa.pintar(c, 66, 505, 27, { t: t, cara: s.ok ? "celebra" : "normal", mira: [0.8, -0.8] });
    },
    abajo: function (s, e) { s.pts = [[e.x - s.cx, e.y - s.cy]]; s.suma = 0; s.traza = true; },
    mueve: function (s, e) {
      if (!s.traza || !e.pulsado || s.ok !== undefined) return; const p = [e.x - s.cx, e.y - s.cy], u = s.pts[s.pts.length - 1]; if (Math.hypot(p[0] - u[0], p[1] - u[1]) < 4) return;
      if (Math.hypot(p[0], p[1]) > 26) { let a = Math.atan2(p[1], p[0]) - Math.atan2(u[1], u[0]); if (a > Math.PI) a -= TAU; if (a < -Math.PI) a += TAU; s.suma += a; }
      s.pts.push(p); if (s.pts.length % 5 === 0) Efectos.sonido("nota");
      if (Math.abs(s.suma) > 5.75) { s.ok = true; s.dado = true; fx.p.explotar(s.cx, s.cy, 24, "255,255,255", 8); }
    },
    arriba: function (s) { s.traza = false; if (s.ok === undefined && Math.abs(s.suma) < 5) { s.pts = []; s.suma = 0; } },
    pulsa: function (s, dt, q) { if (!q.x && !q.y) return; s.ang = (s.ang || 0) + dt * 5.5; const p = [Math.cos(s.ang) * 110, Math.sin(s.ang) * 110]; s.pts.push(p); s.suma = s.ang; if (s.ang > 6.1 && s.ok === undefined) s.ok = true; },
  },

  /* ---------- 7. Recordar ---------- */
  recuerda: {
    orden: "¡RECUERDA!", pista: "Mira bien las cartas antes de que se tapen", nombre: "Las cartas", icono: "🃏",
    crear: function (d, v) { const n = d ? 4 : 3, q = mezclar(Object.keys(ICONOS)).slice(0, n); const ver = 1.5 / Math.sqrt(v); return { q: q, bien: Math.floor(al(0, n)), ver: ver, t: 0, dura: ver + 2.7 / v, giro: q.map(function () { return 0; }) }; },
    sitio: function (s, i) { return s.q.length === 3 ? [75 + i * 125, 390] : [118 + (i % 2) * 164, 318 + Math.floor(i / 2) * 158]; },
    mover: function (s, dt) { s.t += dt; const tapa = s.t > s.ver; if (tapa && !s.son) { s.son = true; Efectos.sonido("carta"); } s.giro = s.giro.map(function (g, i) { const m = tapa && !(s.ok !== undefined && (i === s.eleg || i === s.bien)) ? 1 : 0; return g + tope(m - g, -dt * 7, dt * 7); }); },
    elegir: function (s, i) { if (s.ok !== undefined || s.t < s.ver || i >= s.q.length) return; s.eleg = i; s.ok = i === s.bien; Efectos.sonido("carta"); if (!s.ok) s.porque = "¡Ahí no!"; else { const p = this.sitio(s, i); fx.p.explotar(p[0], p[1], 18, "255,230,120", 6); } },
    pintar: function (s, c, t) {
      fondo(c, "memoria", rayos("#b46bff", "#3d1391", 200, 130)); const tapa = s.t > s.ver, este = this;
      caja(c, 60, 96, 280, 98, 26, "#fff", 6);
      if (tapa) { icono(c, s.q[s.bien], 118, 146, 30); Letra(c, T("¿Dónde está?"), 240, 146, 27, "#ff3f78", 175, "#fff"); } else Letra(c, T("¡Fíjate!"), 200, 146, 40, "#8a3fff", 240, "#fff");
      s.q.forEach(function (n, i) { const p = este.sitio(s, i), g = s.giro[i], an = Math.abs(Math.cos(g * Math.PI)), cara = g < 0.5; c.save(); c.translate(p[0], p[1] + Math.sin(t * 3 + i) * 3); c.fillStyle = "rgba(15,0,50,.35)"; Vida.redondo(c, -50 * an + 4, -64, 100 * an, 140, 14); c.fill(); c.scale(Math.max(0.03, an), 1); caja(c, -52, -70, 104, 140, 15, cara ? "#fffdf2" : "#ff4f8d"); if (cara) icono(c, n, 0, 0, 34); else { c.strokeStyle = "rgba(255,255,255,.7)"; c.lineWidth = 4; Vida.redondo(c, -41, -59, 82, 118, 9); c.stroke(); Letra(c, "?", 0, 3, 58, "#ffe27a"); } if (s.ok !== undefined && i === s.bien) { c.strokeStyle = "#7dff9a"; c.lineWidth = 8; Vida.redondo(c, -57, -75, 114, 150, 18); c.stroke(); } c.restore(); });
    },
    abajo: function (s, e) { const este = this; s.q.forEach(function (n, i) { const p = este.sitio(s, i); if (Math.abs(e.x - p[0]) < 62 && Math.abs(e.y - p[1]) < 79) este.elegir(s, i); }); },
    tecla: function (s, k) { if (k >= "1" && k <= "4") this.elegir(s, +k - 1); },
  },

  /* ---------- 8. Reflejos ---------- */
  ahora: {
    orden: "¡AHORA!", pista: "Espera al verde y toca", nombre: "El semáforo", icono: "🚦",
    crear: function (d, v) { const g = al(1.1, 2.3) / Math.sqrt(v); return { t: 0, verde: g, dura: g + Math.max(0.6, 1.05 / v), sinBarra: true, trampa: d && azar() < 0.7 ? g * al(0.4, 0.65) : 0, x: 95 }; },
    mover: function (s, dt) { s.t += dt; if (s.t > s.verde && !s.son) { s.son = true; Efectos.sonido("ya"); } if (s.ok) s.x += dt * 900; if (s.ok === undefined && s.t >= s.dura) { s.ok = false; s.porque = "¡Tarde!"; } },
    pintar: function (s, c, t) {
      const v = s.t > s.verde, amb = s.trampa && s.t > s.trampa && s.t < s.trampa + 0.28;
      fondo(c, v ? "verde" : "rojo", v ? rayos("#a6ff9a", "#0c9a58", 200, 230) : rayos("#ff8a7a", "#8a1240", 200, 230));
      c.fillStyle = "#33295c"; c.fillRect(0, 490, W, 120); c.fillStyle = TINTA; c.fillRect(0, 487, W, 4); for (let i = 0; i < 10; i++) for (let j = 0; j < 2; j++) { c.fillStyle = (i + j) % 2 ? "#fff" : "#17102b"; c.fillRect(140 + j * 13, 491 + i * 11, 13, 11); }
      caja(c, 193, 330, 14, 160, 3, "#51477f"); caja(c, 130, 88, 140, 262, 34, "#2a2150", 7); brillo(c, 130, 88, 140, 262, 14);
      [["#ff3b4e", "255,59,78", !v && !amb, 142], ["#ffb52e", "255,181,46", amb, 219], ["#3dff7c", "61,255,124", v, 296]].forEach(function (q) { bola(c, 200, q[3], 33, q[2] ? q[0] : "#453a72", TINTA, 5); if (q[2]) { Vida.luz(c, 200, q[3], 110, q[1], 0.8); c.fillStyle = "rgba(255,255,255,.65)"; c.beginPath(); c.ellipse(188, q[3] - 13, 10, 6, -0.6, 0, TAU); c.fill(); } });
      if (s.ok === undefined) Letra(c, T(v ? "¡YA!" : "Espera…"), 285, 420, v ? 62 : 32, v ? "#fff" : "#ffd6d6", 180);
      sombra(c, s.x, 524, 34); if (s.ok) { c.strokeStyle = "rgba(255,255,255,.7)"; c.lineWidth = 6; [0, 1, 2].forEach(function (i) { c.beginPath(); c.moveTo(s.x - 50, 455 + i * 24); c.lineTo(s.x - 150, 455 + i * 24); c.stroke(); }); }
      Chispa.pintar(c, s.x, 474, 33, { t: t, corre: !!s.ok, cara: s.ok ? "celebra" : s.ok === false ? "triste" : "esfuerzo", giro: s.ok ? 0.25 : 0.12, brazos: false, mira: [0.6, -0.9] });
    },
    abajo: function (s) { if (s.ok !== undefined) return; if (s.t > s.verde) { s.ok = true; const ms = Math.round((s.t - s.verde) * 1000); s.nota = ms + " ms"; } else { s.ok = false; s.porque = "¡Demasiado pronto!"; } },
    tecla: function (s, k) { if (k === "ok") this.abajo(s); },
  },

  /* ---------- 9. Piedra, papel o tijera ---------- */
  ganale: {
    orden: "¡GÁNALE!", pista: "Elige lo que gana a su jugada", nombre: "El duelo", icono: "✊",
    crear: function (d, v) { const pierde = d >= 2 && azar() < 0.45, el = Math.floor(al(0, 3)); return { el: el, pierde: pierde, orden: pierde ? "¡PIERDE!" : "", pista: pierde ? "Esta vez, elige lo que pierde" : "", bien: (el + (pierde ? 2 : 1)) % 3, orden3: d ? mezclar([0, 1, 2]) : [0, 1, 2], dura: 4 / v, t: 0 }; },
    mover: function (s, dt) { s.t += dt; if (s.ok !== undefined) s.va = Math.min(1, (s.va || 0) + dt * 5); },
    elegir: function (s, i) { if (s.ok !== undefined) return; s.eleg = i; s.ok = s.orden3[i] === s.bien; if (!s.ok) s.porque = s.orden3[i] === s.el ? "¡Empate!" : s.pierde ? "¡Has ganado!" : "¡Has perdido!"; Efectos.sonido("tambor"); fx.temblor.dar(6); if (s.ok) fx.p.explotar(200, 320, 20, "255,240,150", 7); },
    pintar: function (s, c, t) {
      fondo(c, s.pierde ? "duelo2" : "duelo", s.pierde ? rayos("#ff8ad0", "#7a1272", 200, 220) : rayos("#6fd2ff", "#1d3fbe", 200, 220));
      Nube.pintar(c, 110, 185, 62, { t: t, cara: s.ok ? "dolor" : s.ok === false ? "burla" : "normal", mira: 1 });
      const k = suave(s.va || 0); caja(c, 208, 118, 150, 142, 28, "#fff", 6); c.fillStyle = "#fff"; c.beginPath(); c.moveTo(212, 170); c.lineTo(184, 190); c.lineTo(212, 206); c.fill(); if (!k) objeto(c, s.el, 283, 189, 50 + Math.sin(t * 8) * 2);
      if (s.pierde) Letra(c, T("¡PIERDE!"), 200, 325, 38, "#ffe27a", 300); else if (!k) Letra(c, T("¿Qué le gana?"), 200, 325, 31, "#fff", 300);
      s.orden3.forEach(function (n, i) { const x = 74 + i * 126, y = 466, fin = s.ok !== undefined; c.globalAlpha = fin && i !== s.eleg && n !== s.bien ? 0.35 : 1; caja(c, x - 56, y - 56, 112, 118, 26, "#a8143f", 5); caja(c, x - 56, y - 62, 112, 112, 26, fin && n === s.bien ? "#7dff9a" : "#ffd23f", 5); brillo(c, x - 56, y - 62, 112, 112, 8); if (!(fin && i === s.eleg)) objeto(c, n, x, y - 5, 38); c.globalAlpha = 1; });
      if (k) { objeto(c, s.el, lerp(283, s.ok ? 262 : 235, k), lerp(189, 325, k), 46); objeto(c, s.orden3[s.eleg], lerp(74 + s.eleg * 126, 155, k), lerp(461, 325, k), s.ok ? 56 : 42); }
    },
    abajo: function (s, e) { if (e.y > 385 && e.y < 550) this.elegir(s, tope(Math.floor((e.x - 11) / 126), 0, 2)); },
    tecla: function (s, k) { if (k >= "1" && k <= "3") this.elegir(s, +k - 1); },
  },

  /* ---------- 10. Embocar ---------- */
  mete: {
    orden: "¡METE!", pista: "Lanza la bola con el dedo hacia el hoyo", nombre: "El hoyo", icono: "⛳",
    crear: function (d, v) { return { t: 0, hx0: al(120, 280), hy: al(160, 230), amp: d ? Math.min(85, 40 + d * 15) : 0, vh: 1.5 + d * 0.15, nube: d >= 2, b: [200, 490], vel: null, dura: 5.2 / v }; },
    hoyo: function (s) { return s.amp ? 200 + Math.sin(s.t * s.vh + s.hx0) * s.amp : s.hx0; },
    mover: function (s, dt) {
      if (s.ok === undefined || !s.dentro) s.t += dt; if (s.dentro) { s.cae = Math.min(1, (s.cae || 0) + dt * 4); return; } if (!s.vel) return;
      for (let i = 0; i < 4 && s.vel; i++) {
        const q = dt / 4; s.b[0] += s.vel[0] * q; s.b[1] += s.vel[1] * q;
        if (s.b[0] < 48 || s.b[0] > 352) { s.vel[0] *= -1; s.b[0] = tope(s.b[0], 48, 352); Efectos.sonido("rebote"); }
        if (s.nube) { const nx = 200 + Math.cos(s.t * 2.1) * 90; if (Math.hypot(s.b[0] - nx, s.b[1] - 345) < 38 && s.vel[1] < 0) { s.vel[1] *= -1; Efectos.sonido("rebote"); } }
        if (s.ok === undefined && Math.hypot(s.b[0] - this.hoyo(s), s.b[1] - s.hy) < 31) { s.ok = true; s.dentro = [s.b[0], s.b[1]]; s.vel = null; Efectos.sonido("pareja"); fx.p.explotar(this.hoyo(s), s.hy, 22, "255,240,150", 6); return; }
        if (s.b[1] < 88 || s.b[1] > 600) { s.b = [200, 490]; s.vel = null; s.fallos = (s.fallos || 0) + 1; }
      }
    },
    pintar: function (s, c, t) {
      fondo(c, "golf", function (c) { c.fillStyle = "#7a4526"; c.fillRect(0, 0, W, H); const g = c.createRadialGradient(200, 260, 40, 200, 300, 380); g.addColorStop(0, "#5ff08a"); g.addColorStop(1, "#13964e"); caja(c, 24, 72, 352, 490, 30, "#c98246", 6); c.fillStyle = g; Vida.redondo(c, 36, 84, 328, 466, 22); c.fill(); c.lineWidth = 4; c.strokeStyle = TINTA; c.stroke(); c.save(); c.clip(); c.fillStyle = "rgba(255,255,255,.08)"; for (let i = 0; i < 6; i++) if (i % 2) c.fillRect(36, 84 + i * 78, 328, 78); c.restore(); });
      const hx = this.hoyo(s); bola(c, hx, s.hy + 3, 26, "rgba(255,255,255,.35)"); bola(c, hx, s.hy, 23, "#0f2b20", TINTA, 4);
      const palo = function () { c.lineCap = "round"; c.lineWidth = 8; c.strokeStyle = TINTA; c.beginPath(); c.moveTo(hx + 4, s.hy); c.lineTo(hx + 4, s.hy - 78); c.stroke(); c.lineWidth = 3.5; c.strokeStyle = "#fff"; c.stroke(); c.fillStyle = "#ff3f78"; c.strokeStyle = TINTA; c.lineWidth = 4; c.lineJoin = "round"; const o = Math.sin(t * 7) * 4; c.beginPath(); c.moveTo(hx + 6, s.hy - 80); c.quadraticCurveTo(hx + 30, s.hy - 76 + o, hx + 52, s.hy - 64 + o); c.lineTo(hx + 6, s.hy - 46); c.closePath(); c.fill(); c.stroke(); };
      if (s.nube) { const nx = 200 + Math.cos(s.t * 2.1) * 90; sombra(c, nx, 372, 32); mini(c, nx, 345, 29, 0); }
      if (s.apunta && !s.vel && s.ok === undefined) { const d = s.apunta; for (let i = 1; i < 9; i++) bola(c, 200 + d[0] * i * 30, 490 + d[1] * i * 30, 7 - i * 0.55, "#fff", TINTA, 2); }
      else if (!s.vel && s.ok === undefined && !s.fallos) { const y = 440 - ((t * 1.4) % 1) * 90; c.globalAlpha = 1 - ((t * 1.4) % 1); bola(c, 200, y, 15, "rgba(255,255,255,.85)", TINTA, 4); c.globalAlpha = 1; }
      const p = s.dentro ? [lerp(s.dentro[0], hx, s.cae || 0), lerp(s.dentro[1], s.hy, s.cae || 0)] : s.b, r = 17 * (1 - 0.45 * (s.cae || 0));
      if (!s.dentro) sombra(c, p[0], p[1] + 14, 17); if (s.dentro) palo();
      const g = c.createRadialGradient(p[0] - 5, p[1] - 6, 2, p[0], p[1], r); g.addColorStop(0, "#fff"); g.addColorStop(1, "#ffb8d2"); bola(c, p[0], p[1], r, g, TINTA, 4); if (!s.dentro) palo();
      Chispa.pintar(c, 322, 500, 24, { t: t, cara: s.ok ? "celebra" : "normal", mira: [tope((p[0] - 322) / 90, -1, 1), tope((p[1] - 500) / 90, -1, 1)] });
    },
    // Vale empujar hacia el hoyo o estirar hacia atrás, como un tirachinas
    dir: function (s, e) { let x = e.x - s.ini[0], y = e.y - s.ini[1]; if (y > 0) { x = -x; y = -y; } const l = Math.hypot(x, y); return l < 14 || y > -6 ? null : [x / l, y / l]; },
    abajo: function (s, e) { s.ini = [e.x, e.y]; }, mueve: function (s, e) { if (s.ini && e.pulsado) s.apunta = this.dir(s, e); },
    arriba: function (s, e) { const d = s.ini && this.dir(s, e); s.ini = s.apunta = null; if (d) this.tirar(s, d); },
    tirar: function (s, d) { if (s.vel || s.ok !== undefined) return; s.vel = [d[0] * 780, d[1] * 780]; Efectos.sonido("golpe", 0.8); },
    pulsa: function (s, dt, q) { if (q.x) { s.ang = tope((s.ang || 0) + q.x * dt * 1.6, -1.1, 1.1); s.apunta = [Math.sin(s.ang), -Math.cos(s.ang)]; } },
    tecla: function (s, k) { if (k === "ok" || k === "arr") { const a = s.ang || 0; this.tirar(s, [Math.sin(a), -Math.cos(a)]); } },
  },

  /* ---------- 11. Cargar el núcleo ---------- */
  rapido: {
    orden: "¡RÁPIDO!", pista: "Toca muchas veces, sin parar", nombre: "El núcleo", icono: "⚡",
    crear: function (d, v) { const dura = 4 / Math.pow(v, 0.7); return { t: 0, dura: dura, n: 0, total: Math.min(10 + d * 2, Math.floor(dura * 4.8)), lleno: 0, late: 0 }; },
    mover: function (s, dt) { s.t += dt; s.lleno += (s.n / s.total - s.lleno) * Math.min(1, dt * 14); s.late = Math.max(0, s.late - dt * 6); },
    pintar: function (s, c, t) {
      fondo(c, "nucleo", rayos("#3f5cff", "#140b4d", 200, 300)); const x = 200, y = 300, k = s.lleno, r = 78 + k * 22 + s.late * 12;
      Vida.luz(c, x, y, 150 + k * 170, "255,200,70", 0.35 + k * 0.6);
      c.lineCap = "round"; c.lineWidth = 34; c.strokeStyle = TINTA; c.beginPath(); c.arc(x, y, 138, 0, TAU); c.stroke(); c.lineWidth = 22; c.strokeStyle = "#3a3380"; c.stroke(); if (k > 0.01) { const g = c.createLinearGradient(60, 0, 340, 0); g.addColorStop(0, "#ffd23f"); g.addColorStop(1, "#ff4f8d"); c.strokeStyle = g; c.beginPath(); c.arc(x, y, 138, -Math.PI / 2, -Math.PI / 2 + TAU * Math.min(1, k)); c.stroke(); }
      c.save(); c.translate(x, y); c.rotate(t * (0.4 + k * 3)); for (let i = 0; i < 8; i++) { c.rotate(TAU / 8); caja(c, -9, -r - 13, 18, 22, 5, "#8d86d8", 4); } c.restore();
      const g = c.createRadialGradient(x - 20, y - 26, 8, x, y, r); g.addColorStop(0, "#fffbd0"); g.addColorStop(0.45, k > 0.5 ? "#ffcf3a" : "#6fd8ff"); g.addColorStop(1, k > 0.5 ? "#ff5a3c" : "#3a55e0"); bola(c, x, y, r, g, TINTA, 7);
      const q = Math.max(0, s.total - s.n); Letra(c, q ? String(q) : "⚡", x, y + 4, 82 + s.late * 14, "#fff");
      Chispa.pintar(c, 200, 508, 30, { t: t, cara: s.ok ? "celebra" : s.n ? "esfuerzo" : "normal", brazos: s.late > 0.3 ? "arriba" : true, mira: [0, -1], sudor: k > 0.4 && !s.ok });
    },
    abajo: function (s, e) { if (s.ok !== undefined) return; s.n++; s.late = 1; Efectos.sonido("ladrillo", s.n / s.total); fx.p.explotar(e ? e.x : 200, e ? e.y : 300, 6, "255,230,120", 5); if (s.n >= s.total) { s.ok = true; fx.p.explotar(200, 300, 30, "255,220,90", 11); fx.temblor.dar(8); } },
    tecla: function (s, k) { if (k === "ok") this.abajo(s); },
  },

  /* ---------- 12. Espantar la mosca ---------- */
  espanta: {
    orden: "¡ESPANTA!", pista: "Toca la mosca antes de que estornude", nombre: "La mosca", icono: "🪰",
    SITIOS: [[200, 372], [120, 250], [285, 262], [110, 430], [292, 440], [200, 205], [330, 350], [72, 340]],
    crear: function (d, v) { return { t: 0, dura: 4.6 / v, faltan: d >= 2 ? 4 : 3, m: [200, 372], de: [200, 372], a: 0, k: 1, sig: 9 }; },
    mover: function (s, dt) {
      s.t += dt; if (s.k < 1) s.k = Math.min(1, s.k + dt / (s.ok ? 0.5 : 0.2)); const h = s.ok ? [430, -60] : this.SITIOS[s.a];
      s.m = [lerp(s.de[0], h[0], suave(s.k)) + Math.sin(s.k * Math.PI * 3) * 14 * (1 - s.k), lerp(s.de[1], h[1], suave(s.k)) - Math.sin(s.k * Math.PI) * 30]; s.zas = Math.max(0, (s.zas || 0) - dt * 5);
      if (s.ok === undefined && s.t >= s.dura - 0.02) { s.ok = false; s.porque = "¡ACHÍS!"; Efectos.sonido("tocado"); fx.temblor.dar(15); for (let i = 0; i < 22; i++) fx.p.lanzar({ tipo: "humo", x: 200, y: 400, vx: al(-9, 9), vy: al(1, 9), color: "190,240,255", tam: al(6, 14), vida: 30, alfa: 0.7 }); }
    },
    pintar: function (s, c, t) {
      fondo(c, "mosca", rayos("#9dffb0", "#0b8a7a", 200, 340)); const k = s.ok === undefined ? s.t / s.dura : 0, ach = s.ok === false;
      Chispa.pintar(c, 200, 350, 108 + k * 8, { t: t, pies: false, brazos: false, cara: s.ok ? "celebra" : ach ? "susto" : k > 0.55 ? "susto" : "esfuerzo", mira: [tope((s.m[0] - 200) / 100, -1, 1), tope((s.m[1] - 340) / 100, -1, 1)], sx: 1 + (k > 0.55 ? Math.sin(t * 40) * 0.012 : 0), giro: ach ? 0.12 : 0 });
      if (k > 0.55) Letra(c, "a… a…", 312, 500, 32, "#fff");
      const x = s.m[0], y = s.m[1] + Math.sin(t * 30) * 1.5; c.save(); c.translate(x, y); c.rotate(Math.sin(t * 9) * 0.2); [-1, 1].forEach(function (q) { c.save(); c.rotate(q * (0.7 + Math.sin(t * 70) * 0.35)); c.fillStyle = "rgba(225,250,255,.85)"; c.strokeStyle = TINTA; c.lineWidth = 3; c.beginPath(); c.ellipse(0, -25, 11, 20, 0, 0, TAU); c.fill(); c.stroke(); c.restore(); }); c.strokeStyle = TINTA; c.lineWidth = 4; c.lineCap = "round"; [-1, 1].forEach(function (q) { [0, 9].forEach(function (z) { c.beginPath(); c.moveTo(q * 10, z); c.lineTo(q * 23, z + 9); c.stroke(); }); }); c.fillStyle = "#4a4470"; c.lineWidth = 4; c.beginPath(); c.ellipse(0, 4, 15, 19, 0, 0, TAU); c.fill(); c.stroke(); c.strokeStyle = "#8d86c4"; c.lineWidth = 3; [2, 10].forEach(function (z) { c.beginPath(); c.moveTo(-9, z); c.lineTo(9, z); c.stroke(); }); [-1, 1].forEach(function (q) { bola(c, q * 8, -13, 8.5, "#ff4f6d", TINTA, 3); bola(c, q * 8 - 2, -15, 2.4, "#fff"); }); c.restore();
      if (s.zas) { c.globalAlpha = s.zas; Letra(c, T("¡zas!"), s.de[0], s.de[1] - 34, 32, "#ffe27a"); c.globalAlpha = 1; }
      for (let i = 0; i < s.faltan; i++) bola(c, 200 + (i - (s.faltan - 1) / 2) * 26, 118, 9, "#ff4f6d", TINTA, 4);
    },
    abajo: function (s, e) { if (s.ok !== undefined || Math.hypot(e.x - s.m[0], e.y - s.m[1]) > 54) return; this.dar(s); },
    dar: function (s) { s.faltan--; s.zas = 1; s.de = s.m.slice(); s.k = 0; Efectos.sonido("duro"); fx.p.explotar(s.m[0], s.m[1], 9, "255,255,255", 5); if (!s.faltan) { s.ok = true; return; } let n; do { n = Math.floor(conDado(s.dado, function () { return al(0, 8); })); } while (n === s.a || Math.hypot(this.SITIOS[n][0] - s.m[0], this.SITIOS[n][1] - s.m[1]) < 90); s.a = n; },
    tecla: function (s, k) { if (k === "ok" && s.k >= 1 && s.ok === undefined) this.dar(s); },
  },
};

/* ---------- El jefe: despierta al Aburrimiento ---------- */
const JEFE = {
  orden: "¡DESPIÉRTALO!", pista: "Coge los rayos y esquiva los bostezos", nombre: "El Aburrimiento",
  crear: function (d, v) { const g = 3 + Math.min(3, Math.floor(d / 2)); return { t: 0, x: 200, meta: 200, y: 500, g: g, gt: g, zz: [], rayo: null, tiros: [], proxZ: 0.9, proxR: 0.6, vz: 165 * Math.pow(v, 0.4), cada: 0.88 / Math.pow(v, 0.7), dolor: 0, boca: 0, intocable: 0, d: d, sinBarra: true, dura: 999, nx: 200 }; },
  mover: function (s, dt) {
    s.t += dt; s.x += (s.meta - s.x) * Math.min(1, dt * 20); s.dolor = Math.max(0, s.dolor - dt); s.boca = Math.max(0, s.boca - dt); s.intocable = Math.max(0, s.intocable - dt);
    if (s.ok) { s.huye = (s.huye || 0) + dt; return; } s.nx = 200 + Math.sin(s.t * 0.9) * 70;
    if ((s.proxZ -= dt) < 0) { s.proxZ = s.cada; s.boca = 0.5; const a = Math.atan2(500 - 245, s.x - s.nx) + conDado(s.dado, function () { return al(-0.45, 0.45); }); s.zz.push({ x: s.nx, y: 245, vx: Math.cos(a) * s.vz, vy: Math.sin(a) * s.vz, r: conDado(s.dado, function () { return al(17, 23); }), f: conDado(s.dado, function () { return al(0, 6); }) }); if (s.n = (s.n || 0) + 1, s.n % 5 === 0) Efectos.sonido("agachar"); }
    if (!s.rayo && !s.tiros.length && (s.proxR -= dt) < 0) { let x; do { x = conDado(s.dadoRayo, function () { return al(45, 355); }); } while (Math.abs(x - s.x) < 90); s.rayo = { x: x, y: -20, t: 0 }; s.proxR = 0.5; }
    if (s.rayo) { const r = s.rayo; r.t += dt; if (r.y < 500) r.y = Math.min(500, r.y + dt * 420); if (Math.abs(r.x - s.x) < 40 && r.y > 455) { s.tiros.push({ x: r.x, y: 480, k: 0, dx: r.x }); s.rayo = null; Efectos.sonido("poder"); fx.p.explotar(r.x, 480, 14, "255,240,120", 6); } else if (r.t > 5) { s.rayo = null; s.proxR = 0.2; } }
    s.tiros.forEach(function (b) { b.k += dt * 2.6; b.x = lerp(b.dx, s.nx, b.k); b.y = lerp(480, 200, b.k); fx.p.lanzar({ tipo: "luz", x: b.x, y: b.y, color: "255,230,90", tam: 18, vida: 14 }); if (b.k >= 1) { b.fin = true; s.g--; s.dolor = 0.7; Efectos.sonido("tocado"); fx.temblor.dar(13); fx.p.explotar(s.nx, 200, 30, "255,240,130", 10); if (s.g <= 0) { s.ok = true; s.zz.forEach(function (z) { fx.p.explotar(z.x, z.y, 6, "200,180,255", 4); }); s.zz = []; } } });
    s.tiros = s.tiros.filter(function (b) { return !b.fin; });
    s.zz.forEach(function (z) { z.x += z.vx * dt + Math.sin(s.t * 4 + z.f) * 0.6; z.y += z.vy * dt; if (!s.intocable && Math.hypot(z.x - s.x, z.y - 500) < z.r + 14) { z.fin = true; s.intocable = 1.6; s.tocado = true; } });
    s.zz = s.zz.filter(function (z) { return !z.fin && z.y < 640 && z.x > -40 && z.x < 440; });
  },
  pintar: function (s, c, t) {
    fondo(c, "jefe", function (c) { rayos("#8a7fc4", "#17102f", 200, 170)(c); c.fillStyle = "#3d3566"; c.fillRect(0, 536, W, 70); c.fillStyle = TINTA; c.fillRect(0, 533, W, 4); });
    const h = s.huye || 0; c.globalAlpha = tope(1.4 - h, 0, 1); Nube.pintar(c, s.nx, 200 - h * 90, 88 * (0.78 + 0.22 * s.g / s.gt) * (1 - Math.min(0.6, h * 0.5)), { t: t, cara: s.dolor || s.ok ? "dolor" : s.boca ? "bosteza" : "enfado", mira: tope((s.x - s.nx) / 100, -1, 1), sx: s.dolor ? 1.12 : 1, sy: s.dolor ? 0.88 : 1 }); c.globalAlpha = 1;
    for (let i = 0; i < s.gt; i++) { const x = 200 + (i - (s.gt - 1) / 2) * 34; caja(c, x - 14, 62, 28, 15, 7, i < s.g ? "#b8a6ff" : "#ffd23f", 4); }
    s.zz.forEach(function (z) { Vida.luz(c, z.x, z.y, z.r * 2, "150,110,255", 0.5); bola(c, z.x, z.y, z.r, "#7a5cd6", TINTA, 4); Letra(c, "Z", z.x, z.y + 1, z.r * 1.15, "#fff"); });
    if (s.rayo) { const r = s.rayo, y = r.y - 6 + Math.sin(t * 7) * 5; if (r.t < 3.8 || Math.sin(t * 25) > 0) { Vida.luz(c, r.x, y, 70, "255,220,70", 0.9); this.rayo(c, r.x, y, 26); } }
    const este = this; s.tiros.forEach(function (b) { este.rayo(c, b.x, b.y, 24); });
    sombra(c, s.x, 541, 28); if (!s.intocable || Math.sin(t * 40) > -0.2) Chispa.pintar(c, s.x, 497, 27, { t: t, corre: Math.abs(s.meta - s.x) > 3, cara: s.ok ? "celebra" : s.intocable > 1 ? "ko" : s.intocable ? "susto" : "esfuerzo", giro: tope((s.meta - s.x) * 0.012, -0.35, 0.35), mira: [0, -1] });
  },
  rayo: function (c, x, y, r) { c.save(); c.translate(x, y); c.beginPath(); [[0.25, -1], [-0.6, 0.12], [-0.08, 0.12], [-0.3, 1], [0.62, -0.2], [0.1, -0.2]].forEach(function (q) { c.lineTo(q[0] * r, q[1] * r); }); c.closePath(); c.lineJoin = "round"; c.lineWidth = r * 0.36; c.strokeStyle = TINTA; c.stroke(); c.fillStyle = "#ffe23f"; c.fill(); c.lineWidth = r * 0.08; c.strokeStyle = "#fff"; c.stroke(); c.restore(); },
  abajo: function (s, e) { if (e.raton) seguir(s, e, 28, 372); }, mueve: function (s, e) { seguir(s, e, 28, 372); },
  pulsa: function (s, dt, q) { s.meta = tope(s.meta + q.x * dt * 460, 28, 372); },
};
