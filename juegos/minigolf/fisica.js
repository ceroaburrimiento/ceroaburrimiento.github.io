/* =========================================================
   MINIGOLF: hoyos y física
   El campo mide 360 x 560. La física va a pasos fijos: igual en
   pantallas de 60, 90 o 144 Hz (el ranking es justo para todos).
   Es la misma que la de promocion/crazygames/neon-mini-golf.
   ========================================================= */
"use strict";
const Golf = (function () {
  const W = 360, H = 560, EDGE = 16, R = 6, CUP = 10, STEP = 0.5; // STEP: medio fotograma de 1/60 s
  const FRICTION = 0.984, SAND = 0.93, BOUNCE = 0.78, VMAX = 13, MAX_STROKES = 8;

  // walls/water/sand: [x, y, ancho, alto] · slopes: [x, y, ancho, alto, empujeX, empujeY]
  // mills: {x, y, len, vel} · movers: {y, w, h, from, to, vel, at} · bumpers: [x, y, radio] · portals: [xA, yA, xB, yB]
  const CAMPOS = [
    { nombre: "Clásico", color: "#2dfc9b", cesped: "#0b2418", raya: "rgba(45,252,155,.045)", muro: "#33f0ff", muroDentro: "#12304a", hoyos: [
      { par: 2, start: [180, 480], cup: [180, 110], walls: [[70, 280, 50, 14], [240, 280, 50, 14]] },
      { par: 3, start: [90, 480], cup: [90, 110], walls: [[EDGE, 290, 240, 16]] },
      { par: 3, start: [300, 490], cup: [60, 80], walls: [[EDGE, 200, 240, 16], [104, 360, 240, 16]] },
      { par: 3, start: [180, 490], cup: [180, 95], walls: [[EDGE, 280, 114, 30], [230, 280, 114, 30]], mills: [{ x: 180, y: 295, len: 62, vel: 0.025 }] },
      { par: 3, start: [80, 490], cup: [80, 100], water: [[EDGE, 220, 236, 120]], walls: [[252, 220, 10, 40], [252, 300, 10, 40]] },
      { par: 3, start: [180, 495], cup: [270, 110], sand: [[210, 60, 120, 40], [210, 140, 120, 30]], slopes: [[EDGE, 240, 328, 90, 0.09, 0]], walls: [[EDGE, 180, 150, 14]] },
      { par: 3, start: [180, 495], cup: [180, 90], walls: [[EDGE, 270, 120, 20], [224, 270, 120, 20]], movers: [{ y: 220, w: 88, h: 16, from: 70, to: 202, vel: 1.3, at: 66 }] },
      { par: 4, start: [50, 500], cup: [310, 70], walls: [[90, 380, 254, 14], [EDGE, 270, 254, 14], [90, 160, 254, 14]], sand: [[250, 410, 94, 40]], slopes: [[EDGE, 290, 70, 80, 0, 0.06]] },
      { par: 4, start: [180, 505], cup: [180, 70], water: [[EDGE, 330, 110, 70], [234, 330, 110, 70]], mills: [{ x: 180, y: 200, len: 70, vel: -0.03 }], walls: [[EDGE, 190, 100, 20], [244, 190, 100, 20]], slopes: [[126, 400, 108, 70, 0, -0.05]] },
    ] },
    { nombre: "Cósmico", color: "#ff3d8b", cesped: "#1d1036", raya: "rgba(255,61,139,.05)", muro: "#b98cff", muroDentro: "#33205e", hoyos: [
      { par: 3, start: [180, 490], cup: [180, 95], bumpers: [[180, 310, 20], [105, 225, 18], [255, 225, 18]] },
      { par: 3, start: [180, 490], cup: [180, 95], walls: [[110, 330, 140, 16]], sand: [[110, 130, 140, 60]] },
      { par: 3, start: [180, 490], cup: [80, 90], walls: [[EDGE, 275, 328, 18]], portals: [[290, 340, 290, 190]] },
      { par: 3, start: [60, 490], cup: [300, 90], water: [[EDGE, 250, 130, 80], [214, 250, 130, 80]], walls: [[90, 160, 180, 14]] },
      { par: 3, start: [80, 490], cup: [290, 85], water: [[EDGE, 240, 328, 70]], portals: [[290, 430, 70, 170]], walls: [[180, 380, 14, 100]] },
      { par: 3, start: [180, 495], cup: [180, 75], walls: [[EDGE, 370, 90, 16], [254, 370, 90, 16], [EDGE, 190, 90, 16], [254, 190, 90, 16]], movers: [{ y: 330, w: 80, h: 14, from: 60, to: 220, vel: 1.2 }, { y: 150, w: 80, h: 14, from: 60, to: 220, vel: 1.6 }] },
      { par: 3, start: [180, 495], cup: [180, 80], walls: [[EDGE, 270, 40, 18], [304, 270, 40, 18]], mills: [{ x: 112, y: 279, len: 50, vel: 0.03 }, { x: 248, y: 279, len: 50, vel: -0.03 }], sand: [[60, 130, 240, 30]] },
      { par: 4, start: [300, 495], cup: [300, 80], water: [[EDGE, 130, 60, 260]], slopes: [[76, 200, 268, 120, -0.05, 0]], walls: [[110, 390, 234, 14], [180, 150, 164, 14]], bumpers: [[250, 260, 16]] },
      { par: 4, start: [60, 500], cup: [180, 75], walls: [[EDGE, 350, 250, 16], [EDGE, 210, 100, 16], [244, 210, 100, 16]], portals: [[60, 390, 300, 280]], mills: [{ x: 180, y: 218, len: 52, vel: 0.035 }], movers: [{ y: 125, w: 70, h: 14, from: 90, to: 200, vel: 1.5 }], bumpers: [[70, 285, 16]] },
    ] },
  ];

  const inside = (b, r) => b.x >= r[0] && b.x <= r[0] + r[2] && b.y >= r[1] && b.y <= r[1] + r[3];
  const none = [];

  // Los obstáculos dependen solo del tiempo t (en fotogramas), así todo es repetible
  function mover(m, t) {
    const len = m.to - m.from, p = (t * m.vel + (m.at || 0)) % (2 * len);
    return p < len ? { x: m.from + p, v: m.vel } : { x: m.to - (p - len), v: -m.vel };
  }
  function blades(m, t) {
    const a = t * m.vel, out = [];
    for (let k = 0; k < 2; k++) { const c = Math.cos(a + k * Math.PI / 2) * m.len, s = Math.sin(a + k * Math.PI / 2) * m.len; out.push([m.x - c, m.y - s, m.x + c, m.y + s]); }
    return out;
  }
  function reflect(b, nx, ny, vx, vy, bounce, hit) {
    const vn = (b.vx - vx) * nx + (b.vy - vy) * ny;
    if (vn >= 0) return;
    b.vx -= (1 + bounce) * vn * nx; b.vy -= (1 + bounce) * vn * ny;
    if (vn < -0.8) hit("wall", -vn);
  }
  function hitRect(b, r, vx, hit) {
    const cx = Math.max(r[0], Math.min(b.x, r[0] + r[2])), cy = Math.max(r[1], Math.min(b.y, r[1] + r[3]));
    let dx = b.x - cx, dy = b.y - cy; const d = Math.hypot(dx, dy);
    if (d >= R) return;
    if (d === 0) { // el centro está dentro: sale por el lado más cercano
      const l = b.x - r[0], ri = r[0] + r[2] - b.x, u = b.y - r[1], lo = r[1] + r[3] - b.y, m = Math.min(l, ri, u, lo);
      dx = m === l ? -1 : m === ri ? 1 : 0; dy = dx ? 0 : m === u ? -1 : 1;
      b.x += dx * (m + R); b.y += dy * (m + R);
    } else { dx /= d; dy /= d; b.x += dx * (R - d); b.y += dy * (R - d); }
    reflect(b, dx, dy, vx, 0, BOUNCE, hit);
  }
  function hitBlade(b, m, s, hit) {
    const sx = s[2] - s[0], sy = s[3] - s[1], q = Math.max(0, Math.min(1, ((b.x - s[0]) * sx + (b.y - s[1]) * sy) / (sx * sx + sy * sy)));
    const px = s[0] + sx * q, py = s[1] + sy * q; let dx = b.x - px, dy = b.y - py; const d = Math.hypot(dx, dy) || 0.001;
    if (d >= R + 4) return;
    dx /= d; dy /= d; b.x = px + dx * (R + 4); b.y = py + dy * (R + 4);
    reflect(b, dx, dy, -m.vel * (py - m.y), m.vel * (px - m.x), BOUNCE, hit); // el aspa empuja con su velocidad
  }

  // Avanza un paso. Devuelve "cup", "water", "stop" o null
  function step(b, h, t, hit) {
    const n = Math.max(1, Math.ceil(Math.hypot(b.vx, b.vy) * STEP / 3));
    for (let s = 0; s < n; s++) {
      b.x += b.vx * STEP / n; b.y += b.vy * STEP / n;
      (h.movers || none).forEach((m) => { const p = mover(m, t); hitRect(b, [p.x, m.y, m.w, m.h], p.v, hit); });
      (h.mills || none).forEach((m) => blades(m, t).forEach((k) => hitBlade(b, m, k, hit)));
      (h.bumpers || none).forEach((q) => {
        const dx = b.x - q[0], dy = b.y - q[1], d = Math.hypot(dx, dy) || 0.001;
        if (d >= R + q[2]) return;
        b.x = q[0] + dx / d * (R + q[2]); b.y = q[1] + dy / d * (R + q[2]);
        reflect(b, dx / d, dy / d, 0, 0, BOUNCE, () => {});
        const vn = (b.vx * dx + b.vy * dy) / d; b.bumps = (b.bumps || 0) + 1;
        if (vn < 6 && b.bumps < 9) { b.vx += (6 - vn) * dx / d; b.vy += (6 - vn) * dy / d; }
        hit("bumper", q);
      });
      (h.walls || none).forEach((r) => hitRect(b, r, 0, hit));
      hitRect(b, [-100, -100, W + 200, 100 + EDGE], 0, hit); hitRect(b, [-100, H - EDGE, W + 200, 100 + EDGE], 0, hit);
      hitRect(b, [-100, -100, 100 + EDGE, H + 200], 0, hit); hitRect(b, [W - EDGE, -100, 100 + EDGE, H + 200], 0, hit);
      let near = false;
      (h.portals || none).forEach((p) => {
        const da = Math.hypot(b.x - p[0], b.y - p[1]), db = Math.hypot(b.x - p[2], b.y - p[3]);
        if (da < 20 || db < 20) near = true;
        if (b.warped || (da > 12 && db > 12)) return;
        const to = da < db ? 2 : 0; b.x = p[to]; b.y = p[to + 1]; b.warped = true; near = true; hit("portal", [p[to], p[to + 1]]);
      });
      if (!near) b.warped = false;
    }
    b.time = (b.time || 0) + STEP; // tiros eternos (un bloque que empuja sin parar): a los 12 s se frena sola
    let f = FRICTION, slope = false;
    (h.slopes || none).forEach((r) => { if (inside(b, r)) { b.vx += r[4] * STEP; b.vy += r[5] * STEP; slope = true; } });
    if ((h.sand || none).some((r) => inside(b, r))) f = SAND;
    if (b.time > 720) f = 0.9;
    f = Math.pow(f, STEP); b.vx *= f; b.vy *= f;
    if ((h.water || none).some((r) => inside(b, r))) return "water";
    const v = Math.hypot(b.vx, b.vy), d = Math.hypot(b.x - h.cup[0], b.y - h.cup[1]);
    if (d < CUP - 2 && v < 7) return "cup";
    if (d < CUP + 4 && v < 3) { b.vx += (h.cup[0] - b.x) / d * 0.12 * STEP; b.vy += (h.cup[1] - b.y) / d * 0.12 * STEP; }
    // Parada: va muy lenta, o lleva un rato sin moverse del sitio (rampa contra pared)
    if (!b.rest || Math.hypot(b.x - b.rest.x, b.y - b.rest.y) > 4) b.rest = { x: b.x, y: b.y, t: 0 };
    b.rest.t += STEP;
    if (v < (slope ? 0.03 : 0.07) || b.rest.t > 70 || b.time > 840) { b.rest = null; b.vx = b.vy = 0; b.bumps = b.time = 0; return "stop"; }
    return null;
  }
  return { W, H, EDGE, R, CUP, STEP, VMAX, MAX_STROKES, CAMPOS, mover, blades, step };
})();
