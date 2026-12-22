/* =========================================================
   ROMPEBLOQUES · DIBUJOS
   Ocho paisajes escondidos detrás del muro y tres materiales
   (ladrillo de cristal, metal y rubí). Se pintan una vez y se copian.
   ========================================================= */

const RompeDibujos = (function () {
  const T = Math.PI * 2;

  /* ---------- Paisajes: se descubren al romper el muro ---------- */
  // cielo: de arriba abajo · muro: color del ladrillo de cristal de ese nivel
  const PAISAJES = [
    { nombre: "Ciudad", cielo: ["#1b0b4a", "#7a1f86", "#ff6a7a"], muro: [38, 176, 226], astro: [285, 250, 58, "#ffe9a8", "#ff7a5c"], capas: [["edificios", 300, "#3a1a66"], ["edificios", 380, "#170b38"]], estrellas: 60 },
    { nombre: "Mar", cielo: ["#072a5c", "#1b86b8", "#ffd9a0"], muro: [255, 122, 92], astro: [110, 262, 44, "#fffbe0", "#ffb84a"], capas: [["monte", 296, "#1d5a86", 40]], agua: 310, estrellas: 12, extra: barco },
    { nombre: "Aurora", cielo: ["#020d2b", "#073a52", "#1f7a78"], muro: [150, 104, 255], astro: [310, 80, 24, "#ffffff", "#b9d4ff"], capas: [["pico", 300, "#3c6e92", 95], ["pinos", 380, "#04182c"]], estrellas: 150, extra: aurora },
    { nombre: "Pirámides", cielo: ["#3a1258", "#d0508a", "#ffc46b"], muro: [40, 190, 160], astro: [90, 120, 34, "#fff3c0", "#ffc04a"], capas: [["piramides", 350, "#c9803f"], ["monte", 372, "#6e3a28", 18]], estrellas: 34 },
    { nombre: "Volcán", cielo: ["#1a0614", "#5c1022", "#ff6a2a"], muro: [86, 128, 255], astro: null, capas: [["pico", 330, "#43121e", 60]], estrellas: 26, extra: volcan },
    { nombre: "Planetas", cielo: ["#050318", "#1b0f4a", "#46207e"], muro: [255, 104, 176], astro: [270, 170, 78, "#ffcf9a", "#a8437c"], capas: [["pico", 380, "#1a1440", 60]], estrellas: 220, extra: anillo },
    { nombre: "Tesoro", cielo: ["#1d0f06", "#5a3410", "#b8791c"], muro: [70, 200, 120], astro: null, capas: [], estrellas: 0, extra: tesoro },
    { nombre: "Castillo", cielo: ["#1c49a8", "#7fb4ff", "#ffe0f2"], muro: [255, 164, 50], astro: [80, 110, 38, "#ffffff", "#ffe58a"], capas: [["monte", 330, "#6f8fd8", 50], ["monte", 386, "#2b7a55", 34]], estrellas: 0, extra: castillo },
  ];

  function capa(c, tipo, y, color, alto, an, al, r) {
    c.fillStyle = color; c.beginPath(); c.moveTo(0, al); c.lineTo(0, y);
    if (tipo === "edificios") {
      let x = 0; const ventanas = [];
      while (x < an) { const w = r(22, 48), h = r(30, 150); c.lineTo(x, y - h); c.lineTo(x + w, y - h); ventanas.push([x, y - h, w, h]); x += w; }
      c.lineTo(an, al); c.fill();
      ventanas.forEach(function (v) { for (let i = 5; i < v[2] - 6; i += 7) for (let k = 8; k < v[3] + 40; k += 10) if (r() < 0.42) { c.fillStyle = ["rgba(255,220,130,.85)", "rgba(110,230,255,.8)", "rgba(255,120,190,.7)"][Math.floor(r(0, 2.99))]; c.fillRect(v[0] + i, v[1] + k, 3, 4.5); } });
      return;
    }
    if (tipo === "piramides") {
      [[60, 120], [200, 180], [330, 110]].forEach(function (p) {
        c.fillStyle = "#e6a55a"; c.beginPath(); c.moveTo(p[0], y - p[1]); c.lineTo(p[0] - p[1] * 0.85, y + 30); c.lineTo(p[0] + p[1] * 0.3, y + 30); c.fill();
        c.fillStyle = "#8a4a34"; c.beginPath(); c.moveTo(p[0], y - p[1]); c.lineTo(p[0] + p[1] * 0.3, y + 30); c.lineTo(p[0] + p[1] * 0.9, y + 30); c.fill();
        c.strokeStyle = "rgba(70,30,20,.25)"; c.lineWidth = 1; for (let k = 10; k < p[1]; k += 9) { c.beginPath(); c.moveTo(p[0] - k * 0.8, y - p[1] + k); c.lineTo(p[0] + k * 0.8, y - p[1] + k); c.stroke(); }
      });
      return;
    }
    for (let x = 0; x <= an; x += tipo === "pico" ? 22 : 10) {
      const h = tipo === "pico" ? r(0.1, 1) * alto : tipo === "pinos" ? (x % 20 ? 34 : 4) + r(0, 12) : (Math.sin(x / 48 + alto) * 0.5 + 0.5) * alto;
      c.lineTo(x, y - h);
    }
    c.lineTo(an, al); c.fill();
    if (tipo === "pico" && alto > 80) { c.save(); c.clip(); const g = c.createLinearGradient(0, y - alto, 0, y - 20); g.addColorStop(0, "rgba(255,255,255,.85)"); g.addColorStop(0.45, "rgba(255,255,255,0)"); c.fillStyle = g; c.fillRect(0, y - alto, an, alto); c.restore(); }
  }
  function barco(c) { c.fillStyle = "#2a1430"; c.beginPath(); c.moveTo(232, 330); c.lineTo(312, 330); c.lineTo(298, 346); c.lineTo(246, 346); c.fill(); c.fillStyle = "#fff4e0"; c.beginPath(); c.moveTo(270, 262); c.lineTo(270, 324); c.lineTo(236, 324); c.fill(); c.fillStyle = "#ffb8a0"; c.beginPath(); c.moveTo(275, 272); c.lineTo(275, 324); c.lineTo(304, 324); c.fill(); }
  function aurora(c, r, an) { c.save(); c.globalCompositeOperation = "lighter"; [["60,255,170", 70], ["80,190,255", 120], ["190,90,255", 40]].forEach(function (k, n) { for (let x = 0; x < an; x += 3) { const y = k[1] + Math.sin(x / 46 + n) * 26 + Math.sin(x / 17) * 6, h = 100 + Math.sin(x / 23 + n * 2) * 34, g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, "rgba(" + k[0] + ",0)"); g.addColorStop(0.25, "rgba(" + k[0] + ",.3)"); g.addColorStop(1, "rgba(" + k[0] + ",0)"); c.fillStyle = g; c.fillRect(x, y, 3, h); } }); c.restore(); }
  function volcan(c, r) {
    const g = c.createLinearGradient(80, 0, 330, 0); g.addColorStop(0, "#5a2028"); g.addColorStop(0.5, "#34101a"); g.addColorStop(1, "#1a0810"); c.fillStyle = g;
    c.beginPath(); c.moveTo(30, 420); c.quadraticCurveTo(140, 300, 172, 170); c.lineTo(230, 170); c.quadraticCurveTo(268, 310, 380, 420); c.fill();
    c.fillStyle = "#ffb040"; c.beginPath(); c.ellipse(201, 171, 29, 6, 0, 0, T); c.fill();
    [[-10, 9, 110], [8, 6, 150], [18, 4, 80]].forEach(function (k) { const l = c.createLinearGradient(0, 170, 0, 170 + k[2]); l.addColorStop(0, "#ffe27a"); l.addColorStop(0.4, "#ff6a1a"); l.addColorStop(1, "rgba(200,20,20,0)"); c.strokeStyle = l; c.lineWidth = k[1]; c.lineCap = "round"; c.beginPath(); c.moveTo(201 + k[0], 172); c.bezierCurveTo(201 + k[0] * 2, 215, 201 + k[0] * 0.5, 240, 201 + k[0] * 3, 170 + k[2]); c.stroke(); });
    for (let i = 0; i < 60; i++) { c.fillStyle = "rgba(255," + Math.round(r(90, 220)) + ",60," + r(0.4, 1) + ")"; c.beginPath(); c.arc(201 + r(-90, 90), 165 - r(0, 120), r(0.7, 3), 0, T); c.fill(); }
    for (let i = 0; i < 16; i++) { c.fillStyle = "rgba(60,20,34,.3)"; c.beginPath(); c.arc(200 + r(-60, 70), 60 + r(-40, 60), r(18, 44), 0, T); c.fill(); }
  }
  function anillo(c) { c.save(); c.translate(270, 170); c.rotate(-0.35); [["rgba(255,220,180,.8)", 7, 122], ["rgba(255,150,200,.6)", 5, 134], ["rgba(255,240,220,.4)", 2, 142]].forEach(function (k) { c.strokeStyle = k[0]; c.lineWidth = k[1]; c.beginPath(); c.ellipse(0, 0, k[2], k[2] * 0.24, 0, -0.35, Math.PI + 0.35); c.stroke(); }); c.restore(); bola(c, 80, 290, 26, "#a0fff0", "#0c5a78"); bola(c, 110, 80, 13, "#ffd0d0", "#8a2a4a"); }
  function bola(c, x, y, R, claro, oscuro) { const g = c.createRadialGradient(x - R * 0.4, y - R * 0.4, R * 0.05, x, y, R); g.addColorStop(0, claro); g.addColorStop(1, oscuro); c.fillStyle = g; c.beginPath(); c.arc(x, y, R, 0, T); c.fill(); }
  function tesoro(c, r, an) {
    for (let y = 0; y < 460; y += 32) for (let x = -(y / 32 % 2) * 30; x < an; x += 60) { c.fillStyle = "rgba(0,0,0," + r(0.1, 0.32) + ")"; Vida.redondo(c, x + 1.5, y + 1.5, 57, 29, 4); c.fill(); c.strokeStyle = "rgba(255,210,130,.13)"; c.lineWidth = 1; c.stroke(); }
    const g = c.createRadialGradient(200, 300, 10, 200, 300, 210); g.addColorStop(0, "rgba(255,226,120,.85)"); g.addColorStop(1, "rgba(255,190,60,0)"); c.fillStyle = g; c.fillRect(0, 0, an, 520);
    for (let i = 0; i < 520; i++) { const x = r(20, 380), t = 1 - Math.abs(x - 200) / 195, y = 410 - r(0, 130) * t; c.fillStyle = "#8a5208"; c.beginPath(); c.ellipse(x, y + 1.6, 8, 4.4, 0, 0, T); c.fill(); c.fillStyle = r() < 0.5 ? "#ffd54a" : "#ffb820"; c.beginPath(); c.ellipse(x, y, 8, 4.2, 0, 0, T); c.fill(); c.strokeStyle = "rgba(255,255,220,.75)"; c.lineWidth = 0.8; c.beginPath(); c.ellipse(x, y, 5.6, 2.6, 0, 2.6, 5.2); c.stroke(); }
    [["#ff4a78", 120, 320], ["#4ae0ff", 250, 300], ["#7aff9a", 190, 350], ["#c08aff", 300, 360]].forEach(function (k) { c.fillStyle = k[0]; c.beginPath(); c.moveTo(k[1] - 13, k[2]); c.lineTo(k[1] - 7, k[2] - 9); c.lineTo(k[1] + 7, k[2] - 9); c.lineTo(k[1] + 13, k[2]); c.lineTo(k[1], k[2] + 15); c.fill(); c.fillStyle = "rgba(255,255,255,.6)"; c.beginPath(); c.moveTo(k[1] - 13, k[2]); c.lineTo(k[1] - 7, k[2] - 9); c.lineTo(k[1], k[2]); c.lineTo(k[1], k[2] + 15); c.fill(); });
  }
  function castillo(c, r) {
    for (let i = 0; i < 7; i++) { const x = r(0, 400), y = r(40, 230); for (let k = 0; k < 6; k++) { c.fillStyle = "rgba(255,255,255,.5)"; c.beginPath(); c.arc(x + k * 13 - 30, y + Math.sin(k * 2) * 6, 12 + (k % 3) * 4, 0, T); c.fill(); } }
    [[140, 210, 34, 170], [176, 170, 50, 210], [228, 200, 36, 180], [114, 260, 180, 120]].forEach(function (t, i) {
      const g = c.createLinearGradient(t[0], 0, t[0] + t[2], 0); g.addColorStop(0, "#fff6ff"); g.addColorStop(1, "#b49ad8"); c.fillStyle = g; c.fillRect(t[0], t[1], t[2], t[3]);
      for (let x = t[0]; x < t[0] + t[2] - 4; x += 10) c.fillRect(x, t[1] - 6, 6, 7);
      if (i < 3) { c.fillStyle = "#ff4a8d"; c.beginPath(); c.moveTo(t[0] - 5, t[1] - 5); c.lineTo(t[0] + t[2] / 2, t[1] - 62); c.lineTo(t[0] + t[2] + 5, t[1] - 5); c.fill(); c.strokeStyle = "#ffd54a"; c.lineWidth = 2; c.beginPath(); c.moveTo(t[0] + t[2] / 2, t[1] - 62); c.lineTo(t[0] + t[2] / 2, t[1] - 82); c.stroke(); c.fillStyle = "#ffd54a"; c.fillRect(t[0] + t[2] / 2, t[1] - 82, 16, 9); }
      c.fillStyle = "#4a3a78"; for (let y = t[1] + 20; y < t[1] + t[3] - 30; y += 36) { Vida.redondo(c, t[0] + t[2] / 2 - 4, y, 8, 14, 4); c.fill(); }
    });
  }

  const hechos = [];
  function fondo(i, an, al) {
    return hechos[i] || (hechos[i] = Vida.dibujo(an, al, function (c) {
      const p = PAISAJES[i], r = Vida.azar(11 + i * 13);
      const g = c.createLinearGradient(0, 0, 0, 380); p.cielo.forEach(function (k, n) { g.addColorStop(n / 2, k); }); c.fillStyle = g; c.fillRect(0, 0, an, al);
      for (let k = 0; k < p.estrellas; k++) { c.fillStyle = "rgba(255,255,255," + r(0.25, 1) + ")"; const s = r(0.6, 1.9); c.fillRect(r(0, an), r(0, 260), s, s); }
      if (p.astro) { const a = p.astro, h = c.createRadialGradient(a[0], a[1], a[2] * 0.6, a[0], a[1], a[2] * 3); h.addColorStop(0, "rgba(255,230,190,.5)"); h.addColorStop(1, "rgba(255,230,190,0)"); c.fillStyle = h; c.fillRect(0, 0, an, al); bola(c, a[0], a[1], a[2], a[3], a[4]); }
      if (p.extra === aurora) aurora(c, r, an);
      p.capas.forEach(function (k) { capa(c, k[0], k[1], k[2], k[3], an, al, r); });
      if (p.agua) { const w = c.createLinearGradient(0, p.agua, 0, al); w.addColorStop(0, "#ffc79a"); w.addColorStop(0.12, "#2f9ac0"); w.addColorStop(1, "#06264a"); c.fillStyle = w; c.fillRect(0, p.agua, an, al); for (let k = 0; k < 150; k++) { const y = p.agua + Math.pow(r(), 1.5) * 220; c.fillStyle = "rgba(255,240,210," + r(0.08, 0.4) + ")"; c.fillRect(r(-10, an), y, r(8, 46), r(0.7, 1.8)); } }
      if (p.extra && p.extra !== aurora) p.extra(c, r, an);
      // Suelo oscuro abajo, para ver bien la bola y la pala
      const b = c.createLinearGradient(0, 330, 0, al); b.addColorStop(0, "rgba(6,5,24,0)"); b.addColorStop(0.45, "rgba(6,5,24,.82)"); b.addColorStop(1, "rgba(6,5,24,.96)"); c.fillStyle = b; c.fillRect(0, 330, an, al);
      c.fillStyle = "rgba(6,5,24,.24)"; c.fillRect(0, 0, an, al);
    }));
  }

  /* ---------- Materiales del muro ---------- */
  function ladrillos(c, an, al, col) {
    const r = Vida.azar(5);
    for (let y = 0, f = 0; y < al; y += 10, f++) for (let x = f % 2 ? -10 : 0; x < an; x += 20) {
      const k = r(-0.2, 0.16), g = c.createLinearGradient(x, y, x + 3, y + 10);
      g.addColorStop(0, Vida.css(Vida.tono(col, 0.5 + k))); g.addColorStop(0.25, Vida.css(Vida.tono(col, k + 0.08))); g.addColorStop(1, Vida.css(Vida.tono(col, k - 0.46)));
      c.fillStyle = "rgba(5,6,28,1)"; c.fillRect(x, y, 20, 10); c.fillStyle = g; Vida.redondo(c, x + 0.6, y + 0.6, 18.8, 8.8, 2.2); c.fill();
      c.fillStyle = "rgba(255,255,255,.5)"; c.fillRect(x + 3, y + 1.7, r(4, 11), 1.1);
      c.fillStyle = "rgba(255,255,255,.14)"; c.beginPath(); c.arc(x + r(5, 15), y + r(4, 7), r(0.6, 1.4), 0, T); c.fill();
    }
  }
  function metal(c, an, al) {
    const r = Vida.azar(9);
    for (let y = 0; y < al; y += 20) for (let x = 0; x < an; x += 20) {
      const g = c.createLinearGradient(x, y, x + 20, y + 20); g.addColorStop(0, "#fff0b8"); g.addColorStop(0.3, "#f0a828"); g.addColorStop(0.55, "#a8620c"); g.addColorStop(0.8, "#e09a2c"); g.addColorStop(1, "#6a3804");
      c.fillStyle = "#1c0e04"; c.fillRect(x, y, 20, 20); c.fillStyle = g; Vida.redondo(c, x + 0.7, y + 0.7, 18.6, 18.6, 2); c.fill();
      c.strokeStyle = "rgba(255,255,230,.2)"; c.lineWidth = 0.6; for (let i = 0; i < 6; i++) { const k = y + r(2, 18); c.beginPath(); c.moveTo(x + 2, k); c.lineTo(x + 18, k); c.stroke(); }
      [[4, 4], [16, 4], [4, 16], [16, 16]].forEach(function (t) { c.fillStyle = "#4a2602"; c.beginPath(); c.arc(x + t[0], y + t[1], 1.7, 0, T); c.fill(); c.fillStyle = "#fff4cc"; c.beginPath(); c.arc(x + t[0] - 0.5, y + t[1] - 0.5, 0.8, 0, T); c.fill(); });
    }
  }
  function rubi(c, an, al) {
    const r = Vida.azar(3);
    c.fillStyle = "#4a0628"; c.fillRect(0, 0, an, al);
    for (let y = 0; y < al; y += 10) for (let x = 0; x < an; x += 10) {
      const m = [x + r(3, 7), y + r(3, 7)], e = [[x, y], [x + 10, y], [x + 10, y + 10], [x, y + 10]];
      e.forEach(function (a, i) { const b = e[(i + 1) % 4]; c.fillStyle = ["#ffb0d0", "#d81e6a", "#780c40", "#ff4f94"][i]; c.globalAlpha = r(0.75, 1); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.lineTo(m[0], m[1]); c.fill(); }); c.globalAlpha = 1;
    }
  }
  function materiales(nivel, an, al) {
    const col = PAISAJES[nivel].muro;
    return [null, Vida.dibujo(an, al, function (c) { ladrillos(c, an, al, col); }), Vida.dibujo(an, al, function (c) { metal(c, an, al); }), Vida.dibujo(an, al, function (c) { rubi(c, an, al); })];
  }

  /* ---------- Bola, pala y cápsulas ---------- */
  const bolas = [["#ffffff", "#8fa6d8", "#26325e"], ["#fff6c0", "#ff8a2a", "#a81e08"], ["#f2e0ff", "#a45cff", "#3a0e80"]].map(function (k) {
    return Vida.dibujo(16, 16, function (c) { const g = c.createRadialGradient(5.6, 5, 0.4, 8, 8, 7); g.addColorStop(0, k[0]); g.addColorStop(0.55, k[1]); g.addColorStop(1, k[2]); c.fillStyle = g; c.beginPath(); c.arc(8, 8, 7, 0, T); c.fill(); c.fillStyle = "rgba(255,255,255,.9)"; c.beginPath(); c.arc(5.6, 5, 1.5, 0, T); c.fill(); }, 4);
  });
  function pala(c, x, y, an, al, rgb, laser, golpe) {
    const w = an / 2; c.save(); c.translate(x, y + golpe * 3);
    Vida.luz(c, -w * 0.5, al / 2, 34, rgb, 0.5 + golpe * 0.4); Vida.luz(c, w * 0.5, al / 2, 34, rgb, 0.5 + golpe * 0.4);
    c.fillStyle = "rgba(0,0,10,.5)"; Vida.redondo(c, -w + 2, 5, an, al, al / 2); c.fill();
    if (laser) [-1, 1].forEach(function (l) { c.fillStyle = "#c8cfee"; c.fillRect(l * (w - 9) - 3.5, -7, 7, 9); c.fillStyle = "#ff3d6a"; c.fillRect(l * (w - 9) - 1.5, -9, 3, 5); });
    let g = c.createLinearGradient(0, 0, 0, al); g.addColorStop(0, "#fbfcff"); g.addColorStop(0.3, "#99a2cc"); g.addColorStop(0.75, "#3b4170"); g.addColorStop(1, "#15172e"); c.fillStyle = g; Vida.redondo(c, -w, 0, an, al, al / 2); c.fill(); c.strokeStyle = "rgba(5,5,20,.9)"; c.lineWidth = 1; c.stroke();
    c.fillStyle = "rgb(" + rgb + ")"; Vida.redondo(c, -w + 14, al * 0.3, an - 28, al * 0.4, al * 0.2); c.fill(); c.fillStyle = "rgba(255,255,255," + (0.5 + golpe * 0.5) + ")"; c.fillRect(-w + 18, al * 0.36, an - 36, 1.2);
    [-1, 1].forEach(function (l) { c.fillStyle = "rgba(" + rgb + ",.9)"; c.beginPath(); c.arc(l * (w - 6.5), al / 2, 2.6, 0, T); c.fill(); });
    c.restore();
  }
  function capsula(c, p, col, letra, reloj) {
    const rgb = col.join(","); Vida.luz(c, p.x, p.y, 30, rgb, 0.7);
    c.save(); c.translate(p.x, p.y); c.rotate(Math.sin(reloj / 14) * 0.18);
    const g = c.createLinearGradient(0, -10, 0, 10); g.addColorStop(0, "#fff"); g.addColorStop(0.35, "rgb(" + rgb + ")"); g.addColorStop(1, Vida.css(Vida.tono(col, -0.55))); c.fillStyle = g; Vida.redondo(c, -17, -10, 34, 20, 10); c.fill(); c.strokeStyle = "#0a0918"; c.lineWidth = 1.4; c.stroke();
    c.fillStyle = "#0a0918"; c.font = "900 14px 'Exo 2', sans-serif"; c.textAlign = "center"; c.fillText(letra, 0, 5); c.restore();
  }

  return { PAISAJES: PAISAJES, fondo: fondo, materiales: materiales, bolas: bolas, pala: pala, capsula: capsula };
})();
