/* =========================================================
   DIBUJOS DEL PUZLE DESLIZANTE
   - Madera de la caja y marcos de las fichas (normal y dorado).
   - Seis cuadros pintados con canvas: Cuadros.pintar(id, lado)
     devuelve url(…) y los guarda para no pintarlos dos veces.
   ========================================================= */

const Cuadros = (function () {
  const TAU = Math.PI * 2;
  const L = 420; // todos se pintan en un lienzo de 420×420

  function cielo(c, colores) {
    const g = c.createLinearGradient(0, 0, 0, L);
    colores.forEach(function (q) { g.addColorStop(q[0], q[1]); });
    c.fillStyle = g; c.fillRect(0, 0, L, L);
  }
  function estrellas(c, r, cuantas, hasta) {
    for (let i = 0; i < cuantas; i++) { const t = r(0.5, 1.8); c.fillStyle = "rgba(255,255,255," + r(0.35, 1) + ")"; c.beginPath(); c.arc(r(0, L), r(0, hasta), t, 0, TAU); c.fill(); }
  }
  // Perfil de montañas o dunas: puntos al azar unidos
  function sierra(c, r, base, alto, paso, color, suave) {
    const p = [];
    for (let x = -paso; x <= L + paso; x += paso) p.push([x + r(-paso * 0.25, paso * 0.25), base - r(0.15, 1) * alto]);
    c.fillStyle = color; c.beginPath(); c.moveTo(-20, L); c.lineTo(p[0][0], p[0][1]);
    for (let i = 1; i < p.length; i++) {
      if (suave) c.quadraticCurveTo(p[i - 1][0], p[i - 1][1], (p[i - 1][0] + p[i][0]) / 2, (p[i - 1][1] + p[i][1]) / 2);
      else c.lineTo(p[i][0], p[i][1]);
    }
    c.lineTo(L + 20, L); c.fill();
    return p;
  }
  function pino(c, x, y, al, color, nieve) {
    c.fillStyle = "#1c1210"; c.fillRect(x - al * 0.035, y - al * 0.12, al * 0.07, al * 0.12);
    for (let k = 0; k < 4; k++) {
      const an = al * (0.3 - k * 0.055), yy = y - al * (0.1 + k * 0.2);
      c.fillStyle = color; c.beginPath(); c.moveTo(x - an, yy); c.lineTo(x, yy - al * 0.32); c.lineTo(x + an, yy); c.quadraticCurveTo(x, yy + al * 0.05, x - an, yy); c.fill();
      if (nieve) { c.fillStyle = "rgba(235,245,255,.85)"; c.beginPath(); c.moveTo(x - an * 0.55, yy - al * 0.14); c.lineTo(x, yy - al * 0.32); c.lineTo(x + an * 0.55, yy - al * 0.14); c.quadraticCurveTo(x, yy - al * 0.18, x - an * 0.55, yy - al * 0.14); c.fill(); }
    }
  }
  function bola(c, x, y, r, claro, medio, oscuro) {
    const g = c.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r);
    g.addColorStop(0, claro); g.addColorStop(0.55, medio); g.addColorStop(1, oscuro);
    c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
  }

  const PINTAR = {
    montana: function (c, r) {
      cielo(c, [[0, "#3b2a7a"], [0.3, "#b8478f"], [0.5, "#ff8a5c"], [0.64, "#ffd27a"]]);
      Vida.luz(c, 275, 205, 190, "255,220,130", 0.9);
      bola(c, 275, 205, 38, "#fffbe0", "#ffe58a", "#ffb84d");
      for (let i = 0; i < 7; i++) { c.fillStyle = "rgba(255,190,190," + r(0.2, 0.45) + ")"; c.beginPath(); c.ellipse(r(0, L), r(40, 150), r(35, 85), r(4, 9), 0, 0, TAU); c.fill(); }
      sierra(c, r, 262, 70, 60, "#a85a9a");
      const p = [[-20, 300], [70, 150], [112, 196], [165, 120], [262, 300]];
      c.fillStyle = "#5b3a86"; c.beginPath(); p.forEach(function (q) { c.lineTo(q[0], q[1]); }); c.fill();
      c.fillStyle = "#472c70"; c.beginPath(); c.moveTo(165, 120); c.lineTo(262, 300); c.lineTo(150, 300); c.lineTo(178, 210); c.lineTo(158, 170); c.fill();
      c.fillStyle = "#ffeef0"; c.beginPath(); c.moveTo(165, 120); c.lineTo(192, 170); c.lineTo(178, 163); c.lineTo(168, 178); c.lineTo(156, 160); c.lineTo(139, 158); c.fill();
      c.beginPath(); c.moveTo(70, 150); c.lineTo(92, 175); c.lineTo(76, 172); c.lineTo(64, 186); c.lineTo(48, 188); c.fill();
      sierra(c, r, 300, 46, 48, "#3a2560");
      const g = c.createLinearGradient(0, 290, 0, L); g.addColorStop(0, "#ffb877"); g.addColorStop(0.4, "#b8568f"); g.addColorStop(1, "#34246c");
      c.fillStyle = g; c.fillRect(0, 292, L, L);
      for (let i = 0; i < 70; i++) { const y = r(294, L), k = (y - 290) / 130; c.fillStyle = r() < 0.5 ? "rgba(255,235,180," + (0.55 - k * 0.3) + ")" : "rgba(60,20,90,.28)"; c.fillRect(275 + r(-1, 1) * (30 + k * 190), y, r(14, 60), 1 + k * 2); }
      [[20, 330, 130], [62, 352, 160], [390, 340, 150], [352, 366, 120], [408, 388, 150], [8, 392, 150]].forEach(function (q) { pino(c, q[0], q[1], q[2], "#1c1440"); });
      c.fillStyle = "#150f33"; c.beginPath(); c.moveTo(0, 372); c.quadraticCurveTo(110, 356, 170, L); c.lineTo(0, L); c.fill(); c.beginPath(); c.moveTo(L, 362); c.quadraticCurveTo(320, 372, 280, L); c.lineTo(L, L); c.fill();
    },
    faro: function (c, r) {
      cielo(c, [[0, "#070c2c"], [0.45, "#1a3570"], [0.62, "#3f79a8"]]);
      estrellas(c, r, 110, 210);
      Vida.luz(c, 90, 84, 110, "200,220,255", 0.6);
      bola(c, 90, 84, 32, "#ffffff", "#eaf0ff", "#a9b8e0");
      [[80, 76, 6], [101, 92, 8], [94, 68, 3.5]].forEach(function (q) { c.fillStyle = "rgba(140,155,200,.4)"; c.beginPath(); c.arc(q[0], q[1], q[2], 0, TAU); c.fill(); });
      c.save(); c.globalCompositeOperation = "lighter"; // haz de luz
      let g = c.createLinearGradient(300, 130, 0, 190); g.addColorStop(0, "rgba(255,240,170,.75)"); g.addColorStop(1, "rgba(255,240,170,0)");
      c.fillStyle = g; c.beginPath(); c.moveTo(300, 124); c.lineTo(-10, 130); c.lineTo(-10, 255); c.lineTo(300, 136); c.fill();
      g = c.createLinearGradient(300, 130, L, 110); g.addColorStop(0, "rgba(255,240,170,.7)"); g.addColorStop(1, "rgba(255,240,170,.05)");
      c.fillStyle = g; c.beginPath(); c.moveTo(300, 124); c.lineTo(L, 76); c.lineTo(L, 122); c.lineTo(300, 136); c.fill(); c.restore();
      g = c.createLinearGradient(0, 255, 0, L); g.addColorStop(0, "#2f6d9c"); g.addColorStop(1, "#071a3c");
      c.fillStyle = g; c.fillRect(0, 255, L, L);
      for (let i = 0; i < 80; i++) { const y = r(258, L), k = (y - 255) / 165; c.strokeStyle = "rgba(170,215,255," + r(0.08, 0.35) + ")"; c.lineWidth = 0.8 + k * 1.7; const x = r(-20, L), w = 12 + k * 55; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + w / 2, y - 3 - k * 5, x + w, y); c.stroke(); }
      for (let i = 0; i < 26; i++) { c.fillStyle = "rgba(235,242,255," + r(0.2, 0.6) + ")"; c.fillRect(90 + r(-1, 1) * (8 + i * 1.7), 260 + i * 6, r(8, 26), 1.8); }
      c.fillStyle = "#1b1f3c"; c.beginPath(); c.moveTo(190, L); c.lineTo(214, 330); c.lineTo(246, 300); c.lineTo(262, 272); c.lineTo(340, 266); c.lineTo(386, 284); c.lineTo(L, 280); c.lineTo(L, L); c.fill();
      c.fillStyle = "#2f3560"; c.beginPath(); c.moveTo(262, 272); c.lineTo(340, 266); c.lineTo(386, 284); c.lineTo(L, 280); c.lineTo(L, 296); c.lineTo(330, 292); c.lineTo(258, 296); c.fill();
      c.fillStyle = "#4f8f5a"; c.beginPath(); c.moveTo(262, 273); c.quadraticCurveTo(320, 256, 386, 284); c.quadraticCurveTo(330, 272, 262, 273); c.fill();
      for (let i = 0; i < 34; i++) { c.fillStyle = "rgba(240,250,255," + r(0.3, 0.8) + ")"; c.beginPath(); c.arc(r(176, 250), 392 + r(-22, 26), r(1.5, 5), 0, TAU); c.fill(); }
      const t = function (y) { return 15 + (y - 145) * 0.075; }; // torre
      for (let k = 0; k < 5; k++) { const a = 145 + k * 25, b = a + 25; const h = c.createLinearGradient(278, 0, 324, 0); const rojo = k % 2 === 0; h.addColorStop(0, rojo ? "#ff6a6a" : "#ffffff"); h.addColorStop(0.5, rojo ? "#d92b45" : "#dfe5f5"); h.addColorStop(1, rojo ? "#741029" : "#7f88ad"); c.fillStyle = h; c.beginPath(); c.moveTo(300 - t(a), a); c.lineTo(300 + t(a), a); c.lineTo(300 + t(b), b); c.lineTo(300 - t(b), b); c.fill(); }
      c.fillStyle = "#232849"; c.fillRect(278, 139, 44, 7); c.fillStyle = "#fff4b8"; c.fillRect(288, 116, 24, 23); c.fillStyle = "#232849"; c.fillRect(298, 116, 3, 23);
      c.fillStyle = "#c2243c"; c.beginPath(); c.moveTo(282, 117); c.lineTo(300, 97); c.lineTo(318, 117); c.fill();
      Vida.luz(c, 300, 128, 70, "255,240,170", 0.95);
      c.fillStyle = "#ffe08a"; c.fillRect(296, 182, 8, 12); c.fillRect(296, 226, 8, 12); c.fillStyle = "#3a2030"; Vida.redondo(c, 292, 250, 16, 22, 8); c.fill();
    },
    ciudad: function (c, r) {
      cielo(c, [[0, "#0b0630"], [0.4, "#3d1470"], [0.66, "#e0407f"]]);
      estrellas(c, r, 50, 130);
      Vida.luz(c, 210, 250, 220, "255,110,170", 0.7);
      let g = c.createLinearGradient(0, 130, 0, 262); g.addColorStop(0, "#ffe38a"); g.addColorStop(1, "#ff3d8b");
      c.fillStyle = g; c.beginPath(); c.arc(210, 205, 72, 0, TAU); c.fill();
      for (let i = 0; i < 6; i++) { c.fillStyle = "#8a2478"; c.fillRect(130, 202 + i * 12, 160, 1.5 + i * 1.2); }
      const fila = function (base, min, max, color, luces) {
        let x = -10;
        while (x < L) {
          const an = r(30, 56), al = r(min, max), y = base - al;
          c.fillStyle = color; c.fillRect(x, y, an, al + 10);
          if (r() < 0.4) c.fillRect(x + an / 2 - 1, y - 20, 2, 20);
          c.fillStyle = "rgba(255,255,255,.08)"; c.fillRect(x, y, 3, al);
          for (let yy = y + 8; yy < base - 8; yy += 10) for (let xx = x + 6; xx < x + an - 7; xx += 9) if (r() < 0.55) { c.fillStyle = luces[Math.floor(r(0, luces.length))]; c.globalAlpha = r(0.5, 1); c.fillRect(xx, yy, 4.5, 5.5); c.globalAlpha = 1; }
          x += an + r(-2, 7);
        }
      };
      fila(290, 60, 135, "#4a1c70", ["#ff9ac8", "#ffcf8a"]);
      fila(304, 70, 170, "#1f1048", ["#ffe08a", "#33f0ff", "#ff7ab8"]);
      [[56, 200, "#33f0ff", 12, 62], [318, 178, "#ff3d8b", 13, 74], [150, 238, "#2dfc9b", 44, 11], [232, 226, "#ffb020", 40, 12]].forEach(function (q) { Vida.luz(c, q[0] + q[3] / 2, q[1] + q[4] / 2, 56, rgb(q[2]), 0.8); c.fillStyle = q[2]; Vida.redondo(c, q[0], q[1], q[3], q[4], 4); c.fill(); c.fillStyle = "rgba(255,255,255,.85)"; for (let k = 0; k < 4; k++) q[3] < q[4] ? c.fillRect(q[0] + 3, q[1] + 7 + k * q[4] / 4.4, q[3] - 6, 6) : c.fillRect(q[0] + 5 + k * q[3] / 4.6, q[1] + 3, 5.5, q[4] - 6); });
      c.save(); c.translate(0, 608); c.scale(1, -1); c.globalAlpha = 0.5; c.drawImage(c.canvas, 0, 184 * c.canvas.height / L, c.canvas.width, 120 * c.canvas.height / L, 0, 184, L, 120); c.restore(); // reflejo en el agua
      g = c.createLinearGradient(0, 304, 0, L); g.addColorStop(0, "rgba(20,8,60,.25)"); g.addColorStop(1, "rgba(8,3,34,.92)"); c.fillStyle = g; c.fillRect(0, 304, L, L);
      for (let i = 0; i < 60; i++) { c.fillStyle = r() < 0.5 ? "rgba(255,120,190,.3)" : "rgba(80,230,255,.28)"; const y = r(308, L); c.fillRect(r(0, L), y, r(12, 60), 1 + (y - 304) / 60); }
      c.fillStyle = "#0c0628"; c.fillRect(0, 301, L, 5);
    },
    desierto: function (c, r) {
      cielo(c, [[0, "#12305e"], [0.35, "#2f8f9c"], [0.58, "#ffd59a"]]);
      estrellas(c, r, 45, 90);
      Vida.luz(c, 300, 110, 150, "255,190,150", 0.55);
      bola(c, 300, 110, 62, "#ffd9b8", "#f08a62", "#8c3352");
      c.save(); c.beginPath(); c.arc(300, 110, 62, 0, TAU); c.clip(); for (let i = 0; i < 7; i++) { c.fillStyle = i % 2 ? "rgba(255,230,200,.22)" : "rgba(120,30,60,.2)"; c.beginPath(); c.ellipse(300, 62 + i * 16, 74, 6, -0.18, 0, TAU); c.fill(); } c.restore();
      c.save(); c.translate(300, 110); c.rotate(-0.28); c.lineWidth = 8; c.strokeStyle = "rgba(255,226,180,.85)"; c.beginPath(); c.ellipse(0, 0, 100, 18, 0, 0.12, Math.PI - 0.12); c.stroke(); c.lineWidth = 2; c.strokeStyle = "rgba(255,255,255,.7)"; c.beginPath(); c.ellipse(0, 0, 111, 22, 0, 0.12, Math.PI - 0.12); c.stroke(); c.restore();
      bola(c, 92, 66, 19, "#ffffff", "#cfe8f0", "#6d9db0");
      sierra(c, r, 262, 46, 70, "#c96f5c"); sierra(c, r, 276, 30, 46, "#a8505a");
      const duna = function (y, amp, fase, claro, oscuro) { const g = c.createLinearGradient(0, y - amp, 0, y + 110); g.addColorStop(0, claro); g.addColorStop(1, oscuro); c.fillStyle = g; c.beginPath(); c.moveTo(0, L); for (let x = 0; x <= L; x += 6) c.lineTo(x, y - Math.sin(x / 74 + fase) * amp - Math.sin(x / 31 + fase) * amp * 0.16); c.lineTo(L, L); c.fill(); for (let k = 1; k < 9; k++) { c.strokeStyle = "rgba(120,50,30,.13)"; c.lineWidth = 1.4; c.beginPath(); for (let x = 0; x <= L; x += 8) c.lineTo(x, y + k * 11 - Math.sin(x / 74 + fase) * amp * (1 - k * 0.06) + Math.sin(x / 16 + k) * 1.7); c.stroke(); } };
      duna(292, 18, 0.6, "#ffc487", "#d97e55"); duna(334, 22, 2.7, "#ffb06b", "#b85a48"); duna(384, 18, 4.9, "#f08f58", "#7c3040");
      const cactus = function (x, y, e) { c.save(); c.translate(x, y); c.scale(e, e); [["#174a3a", 0], ["#2f8a5c", -2.5], ["#5fc083", -5.5]].forEach(function (q, k) { c.strokeStyle = q[0]; c.lineCap = "round"; c.lineJoin = "round"; c.lineWidth = [21, 14, 3][k]; c.beginPath(); c.moveTo(q[1] * 0.6, 0); c.lineTo(q[1] * 0.6, -92); c.stroke(); c.lineWidth = [15, 9.5, 2.2][k]; c.beginPath(); c.moveTo(0, -36); c.lineTo(-27 + q[1] * 0.4, -36); c.lineTo(-27 + q[1] * 0.4, -64); c.moveTo(0, -50); c.lineTo(27 + q[1] * 0.4, -50); c.lineTo(27 + q[1] * 0.4, -80); c.stroke(); }); c.fillStyle = "#ff5c9c"; c.beginPath(); c.arc(-1, -103, 6, 0, TAU); c.fill(); c.restore(); };
      c.fillStyle = "rgba(90,30,40,.35)"; c.beginPath(); c.ellipse(116, 372, 62, 7, 0.06, 0, TAU); c.fill(); cactus(84, 372, 1.2); cactus(358, 334, 0.62); cactus(216, 306, 0.36);
    },
    bosque: function (c, r) {
      cielo(c, [[0, "#04191e"], [0.5, "#0e5a54"], [1, "#062a2c"]]);
      Vida.luz(c, 220, 170, 260, "120,255,200", 0.55);
      [["#1d6e66", 20, 13], ["#124c4c", 15, 21], ["#0a2f34", 9, 34]].forEach(function (q, k) {
        for (let i = 0; i < q[1]; i++) { const x = r(-10, L + 10), w = q[2] * r(0.6, 1.2); c.fillStyle = q[0]; c.beginPath(); c.moveTo(x - w / 2, -5); c.lineTo(x + w / 2, -5); c.quadraticCurveTo(x + w * 0.4, 260, x + w, 330 + k * 26); c.lineTo(x - w, 330 + k * 26); c.quadraticCurveTo(x - w * 0.4, 260, x - w / 2, -5); c.fill(); if (r() < 0.7) { c.lineWidth = w * 0.24; c.strokeStyle = q[0]; c.beginPath(); const y = r(40, 190), s = r() < 0.5 ? -1 : 1; c.moveTo(x, y); c.quadraticCurveTo(x + s * 26, y - 10, x + s * 44, y - 40); c.stroke(); } }
        c.fillStyle = "rgba(130,255,215,.09)"; c.fillRect(0, 210 + k * 40, L, 60);
      });
      for (let i = 0; i < 60; i++) { c.fillStyle = "rgba(6," + Math.round(r(40, 78)) + ",56,.85)"; c.beginPath(); c.ellipse(r(0, L), r(-14, 44), r(20, 46), r(12, 26), 0, 0, TAU); c.fill(); }
      let g = c.createLinearGradient(0, 330, 0, L); g.addColorStop(0, "#134a3c"); g.addColorStop(1, "#04161a"); c.fillStyle = g; c.beginPath(); c.moveTo(0, 350); c.quadraticCurveTo(130, 316, 250, 346); c.quadraticCurveTo(340, 366, L, 336); c.lineTo(L, L); c.lineTo(0, L); c.fill();
      g = c.createLinearGradient(0, 330, 0, L); g.addColorStop(0, "#a5ffe0"); g.addColorStop(1, "#2a8f86"); c.fillStyle = g; c.beginPath(); c.moveTo(206, 340); c.bezierCurveTo(250, 360, 170, 374, 228, L); c.lineTo(330, L); c.bezierCurveTo(230, 378, 290, 356, 222, 341); c.fill(); // arroyo
      const seta = function (x, y, e, col) { Vida.luz(c, x, y - 26 * e, 66 * e, rgb(col), 0.8); c.fillStyle = "#e9f7ee"; c.beginPath(); c.moveTo(x - 6 * e, y); c.quadraticCurveTo(x - 3 * e, y - 16 * e, x - 4 * e, y - 26 * e); c.lineTo(x + 4 * e, y - 26 * e); c.quadraticCurveTo(x + 3 * e, y - 16 * e, x + 7 * e, y); c.fill(); const h = c.createLinearGradient(0, y - 52 * e, 0, y - 20 * e); h.addColorStop(0, "#ffffff"); h.addColorStop(0.35, col); h.addColorStop(1, "#1d2a5c"); c.fillStyle = h; c.beginPath(); c.moveTo(x - 27 * e, y - 22 * e); c.quadraticCurveTo(x - 22 * e, y - 52 * e, x, y - 52 * e); c.quadraticCurveTo(x + 22 * e, y - 52 * e, x + 27 * e, y - 22 * e); c.quadraticCurveTo(x, y - 15 * e, x - 27 * e, y - 22 * e); c.fill(); [[-10, -36, 3.4], [5, -42, 2.7], [14, -30, 3]].forEach(function (q) { c.fillStyle = "rgba(255,255,255,.85)"; c.beginPath(); c.arc(x + q[0] * e, y + q[1] * e, q[2] * e, 0, TAU); c.fill(); }); };
      seta(92, 384, 1.55, "#ff5cb0"); seta(142, 394, 0.85, "#ff9a5c"); seta(42, 398, 0.75, "#a35cff"); seta(360, 380, 1.2, "#33d0ff"); seta(398, 398, 0.7, "#ff5cb0");
      for (let i = 0; i < 44; i++) { const x = r(0, L), y = r(60, 390), t = r(4, 12); Vida.luz(c, x, y, t, "255,245,140", 1); c.fillStyle = "#fffbd0"; c.beginPath(); c.arc(x, y, t * 0.16, 0, TAU); c.fill(); }
    },
    aurora: function (c, r) {
      cielo(c, [[0, "#050a26"], [0.55, "#14305e"], [0.72, "#2b5a86"]]);
      estrellas(c, r, 130, 250);
      c.save(); c.globalCompositeOperation = "lighter";
      [["45,252,155", 120, 0], ["51,240,255", 84, 1.7], ["180,90,255", 58, 3.1]].forEach(function (q) {
        for (let x = -10; x < L + 10; x += 2.5) { const y = q[1] + Math.sin(x / 62 + q[2]) * 32 + Math.sin(x / 23 + q[2]) * 9, al = 78 + Math.sin(x / 15 + q[2] * 2) * 26; const g = c.createLinearGradient(0, y - al, 0, y + 24); g.addColorStop(0, "rgba(" + q[0] + ",0)"); g.addColorStop(0.75, "rgba(" + q[0] + ",.4)"); g.addColorStop(1, "rgba(" + q[0] + ",0)"); c.fillStyle = g; c.fillRect(x, y - al, 2.6, al + 24); }
      }); c.restore();
      const p = sierra(c, r, 276, 88, 66, "#3b628f"); p.forEach(function (q) { c.fillStyle = "rgba(240,248,255,.9)"; c.beginPath(); c.moveTo(q[0], q[1]); c.lineTo(q[0] + 13, q[1] + 20); c.lineTo(q[0] + 3, q[1] + 15); c.lineTo(q[0] - 13, q[1] + 21); c.fill(); });
      let g = c.createLinearGradient(0, 270, 0, L); g.addColorStop(0, "#d9f3f5"); g.addColorStop(0.5, "#86b4d8"); g.addColorStop(1, "#365a96");
      c.fillStyle = g; c.beginPath(); c.moveTo(0, 292); c.quadraticCurveTo(110, 262, 230, 288); c.quadraticCurveTo(330, 306, L, 274); c.lineTo(L, L); c.lineTo(0, L); c.fill();
      [[26, 300, 96], [70, 306, 124], [392, 296, 118], [350, 300, 84], [122, 298, 70]].forEach(function (q) { pino(c, q[0], q[1], q[2], "#12405a", true); });
      // cabaña
      c.fillStyle = "rgba(20,40,90,.35)"; c.beginPath(); c.ellipse(236, 356, 92, 9, 0, 0, TAU); c.fill();
      for (let k = 0; k < 6; k++) { const h = c.createLinearGradient(0, 296 + k * 10, 0, 306 + k * 10); h.addColorStop(0, "#b9743f"); h.addColorStop(1, "#5b3018"); c.fillStyle = h; Vida.redondo(c, 176, 295 + k * 10, 118, 10, 5); c.fill(); }
      c.fillStyle = "#6b3a1e"; c.fillRect(262, 236, 16, 34); c.fillStyle = "#f4faff"; c.beginPath(); c.moveTo(160, 300); c.lineTo(235, 242); c.lineTo(310, 300); c.lineTo(302, 306); c.lineTo(235, 256); c.lineTo(168, 306); c.fill(); c.fillStyle = "#8a4f29"; c.beginPath(); c.moveTo(180, 297); c.lineTo(235, 255); c.lineTo(290, 297); c.fill(); c.fillStyle = "#f4faff"; c.fillRect(259, 232, 22, 7);
      c.fillStyle = "#3d1f10"; Vida.redondo(c, 246, 316, 24, 39, 4); c.fill(); Vida.luz(c, 206, 326, 60, "255,200,90", 0.9); c.fillStyle = "#ffd978"; Vida.redondo(c, 192, 312, 28, 26, 3); c.fill(); c.fillStyle = "#5b3018"; c.fillRect(204.5, 312, 3, 26); c.fillRect(192, 323.5, 28, 3);
      for (let i = 0; i < 5; i++) { c.fillStyle = "rgba(225,235,255," + (0.42 - i * 0.07) + ")"; c.beginPath(); c.arc(272 + i * 9 + r(-3, 3), 220 - i * 17, 7 + i * 3.5, 0, TAU); c.fill(); }
      g = c.createLinearGradient(0, 345, 0, L); g.addColorStop(0, "rgba(255,210,120,.42)"); g.addColorStop(1, "rgba(255,210,120,0)"); c.fillStyle = g; c.beginPath(); c.moveTo(192, 352); c.lineTo(222, 352); c.lineTo(256, L); c.lineTo(140, L); c.fill();
      for (let i = 0; i < 90; i++) { c.fillStyle = "rgba(255,255,255," + r(0.4, 0.95) + ")"; c.beginPath(); c.arc(r(0, L), r(0, L), r(0.8, 2.6), 0, TAU); c.fill(); }
    },
  };
  function rgb(h) { return [1, 3, 5].map(function (i) { return parseInt(h.substr(i, 2), 16); }).join(","); }

  const lista = [
    { id: "montana", nombre: "Atardecer en la montaña" },
    { id: "faro", nombre: "El faro" },
    { id: "ciudad", nombre: "Ciudad de neón" },
    { id: "desierto", nombre: "Desierto de otro planeta" },
    { id: "bosque", nombre: "Bosque de luciérnagas" },
    { id: "aurora", nombre: "Aurora boreal" },
  ];
  const guardados = {};
  function pintar(id, lado) {
    const k = id + lado;
    if (!guardados[k]) {
      const e = Math.max(0.35, (lado / L) * 1.6);
      guardados[k] = "url(" + Vida.dibujo(L, L, function (c) { PINTAR[id](c, Vida.azar(id.charCodeAt(0) * 91 + id.length)); }, e).c.toDataURL("image/jpeg", 0.88) + ")";
    }
    return guardados[k];
  }

  /* ---------- Madera ---------- */
  function vetas(c, an, al, tonos, semilla) {
    const g = c.createLinearGradient(0, 0, an, al); g.addColorStop(0, tonos[0]); g.addColorStop(1, tonos[1]);
    c.fillStyle = g; c.fillRect(0, 0, an, al);
    const r = Vida.azar(semilla);
    for (let y = -4; y < al + 6; y += r(1.4, 4)) { c.strokeStyle = r() < 0.6 ? "rgba(30,12,4," + r(0.1, 0.3) + ")" : "rgba(255,215,160," + r(0.05, 0.16) + ")"; c.lineWidth = r(0.5, 1.6); const f = r(0, 6); c.beginPath(); for (let x = 0; x <= an; x += 8) c.lineTo(x, y + Math.sin(x / 48 + f) * 2.6); c.stroke(); }
  }
  const raiz = document.documentElement.style;
  raiz.setProperty("--caja", Vida.textura(220, 220, function (c) { vetas(c, 220, 220, ["#7a4524", "#4a2612"], 7); }));
  raiz.setProperty("--fondo-caja", Vida.textura(220, 220, function (c) { vetas(c, 220, 220, ["#2c180d", "#1a0d07"], 19); }));
  // Marco de la ficha con el centro transparente (ahí va su trozo de cuadro)
  function marco(tonos, claro, oscuro, semilla) {
    return Vida.textura(120, 120, function (c) {
      Vida.redondo(c, 0, 0, 120, 120, 13); c.save(); c.clip(); vetas(c, 120, 120, tonos, semilla);
      c.lineWidth = 5; c.strokeStyle = claro; c.beginPath(); c.moveTo(1, 116); c.lineTo(1, 1); c.lineTo(116, 1); c.stroke();
      c.lineWidth = 8; c.strokeStyle = oscuro; c.beginPath(); c.moveTo(4, 119); c.lineTo(119, 119); c.lineTo(119, 4); c.stroke();
      c.restore();
      c.save(); c.globalCompositeOperation = "destination-out"; Vida.redondo(c, 11, 11, 98, 98, 7); c.fill(); c.restore();
      c.strokeStyle = "rgba(0,0,0,.55)"; c.lineWidth = 2; Vida.redondo(c, 11, 11, 98, 98, 7); c.stroke();
      c.save(); Vida.redondo(c, 11, 11, 98, 98, 7); c.clip(); c.strokeStyle = "rgba(0,0,0,.4)"; c.lineWidth = 6; c.beginPath(); c.moveTo(11, 111); c.lineTo(11, 11); c.lineTo(111, 11); c.stroke(); c.restore();
    });
  }
  raiz.setProperty("--marco", marco(["#d39a5e", "#9a5e2e"], "rgba(255,232,190,.75)", "rgba(50,20,5,.5)", 3));
  raiz.setProperty("--marco-oro", marco(["#ffe48a", "#d08a1c"], "rgba(255,252,225,.95)", "rgba(110,55,0,.55)", 3));

  return { lista: lista, pintar: pintar };
})();
