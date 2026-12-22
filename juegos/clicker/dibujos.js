/* =========================================================
   Dibujos de Fábrica de chispas.
     Maquinas.pintar(ctx, id, x, y, tam, t) → la máquina trabajando (t en segundos)
     Maquinas.icono(id)                     → url(…) para la tienda
     Escena.empezar({…})                    → el taller: núcleo, máquinas y chispas
   ========================================================= */

const Maquinas = (function () {
  const TAU = Math.PI * 2, BORDE = "#150c2e";
  // Forma con borde y relleno de arriba (claro) a abajo (oscuro)
  function caja(c, x, y, an, al, r, claro, oscuro) {
    const g = c.createLinearGradient(0, y, 0, y + al);
    g.addColorStop(0, claro); g.addColorStop(1, oscuro);
    c.fillStyle = g; c.strokeStyle = BORDE; c.lineWidth = 2.5; Vida.redondo(c, x, y, an, al, r); c.fill(); c.stroke();
  }
  function bola(c, x, y, r, color, borde) { c.fillStyle = color; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); if (borde) { c.strokeStyle = BORDE; c.lineWidth = 2.5; c.stroke(); } }
  function raya(c, puntos, color, w) { c.strokeStyle = color; c.lineWidth = w; c.lineCap = c.lineJoin = "round"; c.beginPath(); puntos.forEach(function (p, i) { i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]); }); c.stroke(); }
  function forma(c, d, claro, oscuro, y0, y1) { const p = new Path2D(d), g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, claro); g.addColorStop(1, oscuro); c.fillStyle = g; c.fill(p); c.strokeStyle = BORDE; c.lineWidth = 2.5; c.lineJoin = "round"; c.stroke(p); }

  const PINTAR = { // en una caja de 64×64 centrada en 0,0
    dedo: function (c, t) {
      const y = Math.abs(Math.sin(t * 7)) * -7;
      caja(c, -20, 17, 40, 11, 4, "#ffb35c", "#b3450f"); caja(c, -11, 12 + (y > -2 ? 2 : 0), 22, 7, 3, "#ff7d9c", "#c01a4c");
      c.save(); c.translate(0, y); // un guante que baja el índice sobre el botón
      caja(c, 5, -13, 9, 13, 4, "#ffe9cf", "#d99a6a"); caja(c, 12, -15, 8, 12, 4, "#ffe9cf", "#d99a6a");
      caja(c, -5, -13, 10, 24, 5, "#fff3e2", "#e8ab78"); caja(c, -14, -26, 34, 17, 7, "#fff3e2", "#eab586");
      caja(c, -16, -15, 9, 14, 4, "#fff3e2", "#e8ab78"); caja(c, -12, -33, 30, 9, 3, "#b79aff", "#5a2fd0"); c.restore();
    },
    gato: function (c, t) {
      c.save(); c.translate(17, 18); c.rotate(Math.sin(t * 2.2) * 0.35); raya(c, [[0, 4], [9, -4], [8, -18]], BORDE, 11); raya(c, [[0, 4], [9, -4], [8, -18]], "#ff9d45", 6.5); c.restore();
      forma(c, "M-19 28C-20 8-12 0 0 0S20 8 19 28z", "#ffb868", "#e06a18", 0, 28);
      forma(c, "M-18-24L-14-6A18 15 0 1 0 14-6L18-24 7-17H-7z", "#ffc67e", "#f08630", -24, 14);
      c.fillStyle = "#fff3e2"; c.beginPath(); c.ellipse(0, 6, 8, 5.5, 0, 0, TAU); c.fill();
      const cierra = (t * 0.45) % 1 > 0.9; // parpadea despacio, aburrido
      [-7, 7].forEach(function (x) { if (cierra) raya(c, [[x - 4, -3], [x + 4, -3]], BORDE, 2.5); else { bola(c, x, -3, 4.6, "#c7ff5e"); c.fillStyle = BORDE; c.fillRect(x - 1.3, -5, 2.6, 7); c.fillStyle = "#f59a45"; c.fillRect(x - 5, -9, 10, 4); } });
      bola(c, 0, 3, 2, "#ff6f91"); raya(c, [[-4, 9], [0, 7], [4, 9]], BORDE, 1.8);
    },
    consola: function (c, t) {
      forma(c, "M-20-28H16L20-6 26 2V28H-20z", "#ff6fae", "#8d1457", -28, 28);
      caja(c, -14, -21, 27, 20, 4, "#0f1440", "#1d2a75");
      const p = Math.floor(t * 4) % 4; // un marcianito que se mueve
      c.fillStyle = "#6dffb4"; c.fillRect(-9 + p * 4, -16, 8, 5); c.fillRect(-11 + p * 4, -12, 3, 3); c.fillRect(-2 + p * 4, -12, 3, 3);
      c.fillStyle = "#ffe14d"; c.fillRect(-1, -5 - ((t * 14) % 6), 2, 3);
      raya(c, [[-7, 12], [-7 + Math.sin(t * 5) * 3, 5]], BORDE, 4); bola(c, -7 + Math.sin(t * 5) * 3, 4, 4, "#ffe14d", true);
      bola(c, 7, 9, 3.6, Math.sin(t * 9) > 0 ? "#fff" : "#4de8ff", true); bola(c, 16, 10, 3.6, Math.sin(t * 9) > 0 ? "#6dffb4" : "#fff", true);
    },
    robot: function (c, t) {
      const b = Math.sin(t * 6) * 0.5;
      [-1, 1].forEach(function (s) { c.save(); c.translate(s * 16, 5); c.rotate(s * (-0.5 + b * s)); raya(c, [[0, 0], [s * 11, 8]], BORDE, 9); raya(c, [[0, 0], [s * 11, 8]], "#9ab4dc", 5); bola(c, s * 12, 9, 4.5, "#4de8ff", true); c.restore(); });
      caja(c, -15, 2, 30, 23, 7, "#e8f2ff", "#7088b5"); bola(c, 0, 12, 5, Math.sin(t * 6) > 0 ? "#ffd23f" : "#ff8c1a", true);
      raya(c, [[0, -24], [0, -31]], "#dbe6ff", 3); bola(c, 0, -31, 3.5, "#ff5470", true);
      caja(c, -17, -25, 34, 25, 8, "#f6faff", "#91a7d0"); caja(c, -12, -20, 24, 14, 5, "#111a40", "#1c2b66");
      [-5, 5].forEach(function (x) { bola(c, x, -13, 2.8, "#4df3ff"); });
      caja(c, -13, 25, 9, 5, 2, "#8aa0cc", "#48608f"); caja(c, 4, 25, 9, 5, 2, "#8aa0cc", "#48608f");
    },
    fabrica: function (c, t) {
      for (let i = 0; i < 3; i++) { const f = (t * 0.5 + i / 3) % 1; c.globalAlpha = (1 - f) * 0.6; bola(c, 16 + Math.sin(f * 5) * 4, -22 - f * 15, 4 + f * 6, "#d9ccff"); } c.globalAlpha = 1;
      caja(c, 11, -20, 10, 30, 2, "#ff9d7c", "#a53a20");
      forma(c, "M-28 28V-4L-14-14V-4L0-14V-4L11-12V0H28V28z", "#7fe9ff", "#1c5b9e", -14, 28);
      for (let i = 0; i < 4; i++) { c.fillStyle = Math.sin(t * 3 + i * 2) > -0.3 ? ["#ffe14d", "#ff7db4", "#6dffb4", "#ffe14d"][i] : "#17345f"; c.fillRect(-23 + i * 12, 5, 8, 7); }
      caja(c, -6, 16, 12, 12, 2, "#3d2a80", "#1d1048");
    },
    laser: function (c, t) {
      caja(c, -20, 17, 40, 11, 4, "#8f9cc4", "#3b456e"); forma(c, "M-10 18L-4 2H8L13 18z", "#aab7dc", "#566089", 2, 18);
      c.save(); c.translate(2, -3); c.rotate(0.3); caja(c, -26, -10, 44, 20, 9, "#ff8aa0", "#a8123c"); caja(c, -31, -6, 8, 12, 3, "#fff", "#9aa6cf");
      for (let i = 0; i < 3; i++) { c.fillStyle = (t * 6 + i) % 3 < 1 ? "#fff" : "#ffd23f"; c.fillRect(-12 + i * 10, -5, 5, 10); } c.restore();
      bola(c, -27, -12, 4 + Math.sin(t * 20) * 1.5, "#ffdbe3");
    },
    satelite: function (c, t) {
      c.save(); c.rotate(-0.35 + Math.sin(t) * 0.1);
      [-1, 1].forEach(function (s) { caja(c, s > 0 ? 12 : -30, -9, 18, 18, 2, "#4aa8ff", "#123a94"); raya(c, [[s * 21, -8], [s * 21, 8]], "#bfe2ff", 1.2); raya(c, [[s * 21 - 8, 0], [s * 21 + 8, 0]], "#bfe2ff", 1.2); });
      caja(c, -11, -13, 22, 26, 6, "#fff2c0", "#d08a1a"); forma(c, "M-10-15A12 12 0 0 1 10-15z", "#fff", "#a9b4d6", -25, -14); bola(c, 0, 1, 4, Math.sin(t * 7) > 0 ? "#ff5470" : "#7a1530", true); c.restore();
    },
    portal: function (c, t) {
      bola(c, 0, 0, 28, "#3a1a86", true);
      for (let i = 5; i > 0; i--) { c.save(); c.rotate(t * (1.1 + i * 0.25)); c.fillStyle = ["#fff", "#c9f6ff", "#5de0ff", "#8a5cff", "#5a25c9"][i - 1]; c.beginPath(); c.ellipse(1.5, 0, i * 5, i * 3.9, 0, 0, TAU); c.fill(); c.restore(); }
      c.strokeStyle = "#ffd77a"; c.lineWidth = 4; c.beginPath(); c.arc(0, 0, 27, 0, TAU); c.stroke();
      for (let i = 0; i < 6; i++) { const a = i * TAU / 6 - t * 0.5; bola(c, Math.cos(a) * 27, Math.sin(a) * 27, 3.2, i % 2 ? "#4de8ff" : "#ff7db4", true); }
    },
  };
  const iconos = {};
  return {
    pintar: function (c, id, x, y, tam, t) { c.save(); c.translate(x, y); c.scale(tam / 64, tam / 64); PINTAR[id](c, t); c.restore(); },
    icono: function (id) {
      return iconos[id] || (iconos[id] = Vida.textura(72, 72, function (c) { c.translate(36, id === "robot" || id === "dedo" ? 38 : 36); PINTAR[id](c, 0.62); }, 2));
    },
    estrella: function () {
      return Vida.textura(80, 80, function (c) {
        c.translate(40, 42); let d = "";
        for (let i = 0; i < 10; i++) { const r = i % 2 ? 15 : 33, a = i * Math.PI / 5 - Math.PI / 2; d += (i ? "L" : "M") + (Math.cos(a) * r).toFixed(1) + " " + (Math.sin(a) * r).toFixed(1); }
        const g = c.createLinearGradient(0, -34, 0, 30); g.addColorStop(0, "#fffbd0"); g.addColorStop(0.5, "#ffd23f"); g.addColorStop(1, "#f08a00");
        c.lineJoin = "round"; c.lineWidth = 9; c.strokeStyle = "#7a3a00"; c.stroke(new Path2D(d + "z")); c.lineWidth = 4; c.strokeStyle = "#fff3b0"; c.stroke(new Path2D(d + "z")); c.fillStyle = g; c.fill(new Path2D(d + "z"));
      }, 2);
    },
  };
})();

const Escena = (function () {
  const AN = 400, AL = 300, X = 200, Y = 146, R = 62, TAU = Math.PI * 2;
  // Dónde trabaja cada máquina (el satélite da vueltas alrededor del núcleo)
  const SITIO = { dedo: [44, 252], gato: [44, 184], consola: [44, 116], robot: [44, 48], fabrica: [356, 252], portal: [356, 158], laser: [356, 62] };
  const COLORES = [[255, 176, 32], [255, 92, 158], [60, 220, 255], [70, 255, 150], [178, 110, 255], [255, 120, 70], [255, 236, 150]];
  let ctx, o, color = -1, fondo, esfera, aro1, aro2, antes = 0, pulso = 0, rayos = [], cuandoRayos = 0;
  const parts = Vida.particulas(170), textos = Vida.textos(), temblor = Vida.temblor();
  let viajes = [], deuda = {};

  function pintarFondo() {
    return Vida.dibujo(AN, AL, function (c) {
      let g = c.createLinearGradient(0, 0, 0, AL); g.addColorStop(0, "#2a1c5e"); g.addColorStop(0.75, "#191042"); g.addColorStop(1, "#0d0828"); c.fillStyle = g; c.fillRect(0, 0, AN, AL);
      for (let i = 0; i < 5; i++) for (let k = 0; k < 4; k++) { // paredes de chapa con remaches
        c.fillStyle = (i + k) % 2 ? "rgba(255,255,255,.028)" : "rgba(0,0,0,.09)"; c.fillRect(i * 80 + 2, k * 66 + 2, 76, 62);
        c.fillStyle = "rgba(255,255,255,.17)"; [[8, 8], [72, 8], [8, 58], [72, 58]].forEach(function (q) { c.fillRect(i * 80 + q[0] - 1, k * 66 + q[1] - 1, 2.4, 2.4); });
      }
      [[0, 24], [0, 280]].forEach(function (q) { c.fillStyle = "#0c0726"; c.fillRect(q[0], q[1] - 7, AN, 11); g = c.createLinearGradient(0, q[1] - 6, 0, q[1] + 3); g.addColorStop(0, "#7d6bd0"); g.addColorStop(1, "#2a1d66"); c.fillStyle = g; c.fillRect(q[0], q[1] - 5, AN, 7); });
      c.fillStyle = "#0b0622"; c.fillRect(0, 284, AN, 16);
      g = c.createRadialGradient(X, Y, 40, X, Y, 240); g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, "rgba(4,1,18,.6)"); c.fillStyle = g; c.fillRect(0, 0, AN, AL);
      Vida.grano(c, AN, AL, 700, "rgba(255,255,255,.05)", "rgba(0,0,0,.1)", 1.5);
      Object.keys(SITIO).forEach(function (k) { const s = SITIO[k]; c.strokeStyle = "rgba(0,0,0,.4)"; c.lineWidth = 9; c.beginPath(); c.moveTo(s[0], s[1] + 10); c.quadraticCurveTo((s[0] + X) / 2, s[1] + 20, X, Y); c.stroke(); c.strokeStyle = "#43358f"; c.lineWidth = 5; c.stroke(); c.strokeStyle = "rgba(255,255,255,.12)"; c.lineWidth = 1.5; c.stroke(); }); // cables hasta el núcleo
      Object.keys(SITIO).forEach(function (k) { const s = SITIO[k]; c.fillStyle = "rgba(6,3,24,.55)"; c.beginPath(); c.ellipse(s[0], s[1] + 25, 31, 7, 0, 0, TAU); c.fill(); c.strokeStyle = "rgba(160,140,255,.35)"; c.lineWidth = 1.5; c.stroke(); });
      // pie del núcleo
      g = c.createLinearGradient(150, 0, 250, 0); g.addColorStop(0, "#3a3168"); g.addColorStop(0.4, "#a99fe0"); g.addColorStop(1, "#2a2154");
      c.fillStyle = "#0c0726"; c.beginPath(); c.moveTo(150, 292); c.lineTo(170, 214); c.lineTo(230, 214); c.lineTo(250, 292); c.fill(); c.fillStyle = g; c.beginPath(); c.moveTo(155, 289); c.lineTo(173, 217); c.lineTo(227, 217); c.lineTo(245, 289); c.fill();
      c.fillStyle = "rgba(10,5,34,.55)"; c.fillRect(162, 252, 76, 5); c.fillRect(158, 270, 84, 5);
    });
  }

  function aro(r, w, dientes) {
    return Vida.dibujo(r * 2 + 20, r * 2 + 20, function (c, a) {
      c.translate(a / 2, a / 2);
      for (let i = 0; i < dientes; i++) {
        const de = (i * TAU) / dientes, hasta = de + (TAU / dientes) * 0.74;
        c.lineCap = "butt"; c.strokeStyle = "#0c0726"; c.lineWidth = w + 5; c.beginPath(); c.arc(0, 0, r, de - 0.03, hasta + 0.03); c.stroke();
        const g = c.createLinearGradient(0, -r, 0, r); g.addColorStop(0, "#f3eeff"); g.addColorStop(0.5, "#8f82cf"); g.addColorStop(1, "#40357e");
        c.strokeStyle = g; c.lineWidth = w; c.beginPath(); c.arc(0, 0, r, de, hasta); c.stroke();
        const m = (de + hasta) / 2; c.fillStyle = "#1a1040"; c.beginPath(); c.arc(Math.cos(m) * r, Math.sin(m) * r, w * 0.26, 0, TAU); c.fill();
      }
    });
  }

  function pintarEsfera(col) {
    return Vida.dibujo(R * 2 + 8, R * 2 + 8, function (c, a) {
      const m = a / 2; const g = c.createRadialGradient(m, m, 4, m, m, R);
      g.addColorStop(0, "#fff"); g.addColorStop(0.16, Vida.css(Vida.tono(col, 0.75))); g.addColorStop(0.5, Vida.css(col)); g.addColorStop(0.86, Vida.css(Vida.tono(col, -0.55))); g.addColorStop(1, Vida.css(Vida.tono(col, -0.8)));
      c.fillStyle = g; c.beginPath(); c.arc(m, m, R, 0, TAU); c.fill();
    });
  }
  const cristal = Vida.dibujo(R * 2 + 8, R * 2 + 8, function (c, a) {
    const m = a / 2; c.lineWidth = 4; c.strokeStyle = "rgba(255,255,255,.75)"; c.beginPath(); c.arc(m, m, R, 0, TAU); c.stroke();
    const g = c.createLinearGradient(0, 6, 0, m); g.addColorStop(0, "rgba(255,255,255,.75)"); g.addColorStop(1, "rgba(255,255,255,0)"); c.fillStyle = g; c.beginPath(); c.ellipse(m - 6, m - 30, 38, 20, -0.25, 0, TAU); c.fill();
  });

  function hacerRayos(n) {
    rayos = [];
    for (let i = 0; i < n; i++) {
      const a = Math.random() * TAU, p = [[0, 0]];
      for (let k = 1; k <= 5; k++) p.push([Math.cos(a) * R * k / 5.2 + (Math.random() - 0.5) * 17, Math.sin(a) * R * k / 5.2 + (Math.random() - 0.5) * 17]);
      rayos.push(p);
    }
  }

  function chispa(i) { // de la máquina al núcleo por su cable
    const s = i === "satelite" ? sat() : SITIO[i];
    viajes.push({ x: s[0], y: s[1] + (i === "satelite" ? 0 : 10), cx: (s[0] + X) / 2, cy: s[1] + (i === "satelite" ? 0 : 20), f: 0 });
  }
  function sat(t) { const a = (t === undefined ? antes / 1000 : t) * 0.7; return [X + Math.cos(a) * 104, Y - 18 + Math.sin(a) * 44, Math.sin(a)]; }

  function pintar(ahora) {
    const dt = Math.min(3, (ahora - antes) / 16.7 || 1), t = Vida.reducido ? 0.62 : ahora / 1000, tengo = o.tengo(), turbo = o.turbo();
    antes = ahora; pulso = Math.max(0, pulso - 0.09 * dt);
    const nivel = o.nivel() % COLORES.length;
    if (nivel !== color) { color = nivel; esfera = pintarEsfera(COLORES[nivel]); }
    const rgb = COLORES[color].join(","), c = ctx;
    c.save(); temblor.aplicar(c, dt);
    c.drawImage(fondo.c, 0, 0, AN, AL);
    // máquinas y chispas que mandan
    for (const id in SITIO) {
      const n = tengo[id]; if (!n) continue;
      const s = SITIO[id];
      if (id === "laser") { const y0 = s[1] - 9; c.globalCompositeOperation = "lighter"; [[9, 0.25], [4, 0.7], [1.5, 1]].forEach(function (q) { c.strokeStyle = "rgba(255,80,120," + q[1] * (0.75 + Math.sin(t * 18) * 0.25) + ")"; c.lineWidth = q[0]; c.beginPath(); c.moveTo(s[0] - 27, y0 - 3); c.lineTo(X + 34, Y - 40); c.stroke(); }); c.globalCompositeOperation = "source-over"; }
      Maquinas.pintar(c, id, s[0], s[1] - 3, 58, t * (turbo ? 2.2 : 1));
      etiqueta(c, s[0] + 25, s[1] - 24, n);
    }
    if (!Vida.reducido) Object.keys(tengo).forEach(function (id) {
      if (!tengo[id] || id === "laser") return;
      deuda[id] = (deuda[id] || Math.random()) + dt * 0.012 * (1 + Math.min(4, Math.log2(tengo[id]))) * (turbo ? 3 : 1) * Vida.calidad;
      if (deuda[id] > 1) { deuda[id] = 0; if (viajes.length < 40) chispa(id); }
    });
    viajes = viajes.filter(function (v) {
      v.f += 0.022 * dt; const f = v.f, g = 1 - f; if (f >= 1) { pulso = Math.max(pulso, 0.25); return false; }
      const x = g * g * v.x + 2 * g * f * v.cx + f * f * X, y = g * g * v.y + 2 * g * f * v.cy + f * f * Y;
      if (Math.hypot(x - X, y - Y) > R) { Vida.luz(c, x, y, 13, rgb, 1); c.fillStyle = "#fff"; c.fillRect(x - 1.7, y - 1.7, 3.4, 3.4); }
      return true;
    });
    const S = tengo.satelite ? sat(t) : null;
    const dibujaSat = function () { Maquinas.pintar(c, "satelite", S[0], S[1], 42 + S[2] * 8, t); etiqueta(c, S[0] + 20, S[1] - 18, tengo.satelite); };
    if (S && S[2] < 0) dibujaSat();
    // núcleo
    Vida.luz(c, X, Y, 165 + pulso * 40 + Math.sin(t * 2) * 6, rgb, turbo ? 0.95 : 0.6 + pulso * 0.35);
    const v = turbo ? 3 : 1;
    Vida.poner(c, aro2, X, Y, -t * 0.35 * v); Vida.poner(c, aro1, X, Y, t * 0.6 * v);
    const tam = 1 - pulso * 0.07 + (Vida.reducido ? 0 : Math.sin(t * 2.6) * 0.012);
    Vida.poner(c, esfera, X, Y, 0, tam);
    if (ahora > cuandoRayos) { hacerRayos(Vida.reducido ? 3 : 3 + (pulso > 0.4 || turbo ? 4 : 0)); cuandoRayos = ahora + (Vida.reducido ? 1e9 : 90); }
    c.save(); c.translate(X, Y); c.scale(tam, tam); c.globalCompositeOperation = "lighter"; c.lineJoin = c.lineCap = "round";
    [[6, "rgba(" + rgb + ",.35)"], [2, "rgba(255,255,255,.95)"]].forEach(function (q) { c.lineWidth = q[0]; c.strokeStyle = q[1]; c.beginPath(); rayos.forEach(function (p) { p.forEach(function (z, i) { i ? c.lineTo(z[0], z[1]) : c.moveTo(z[0], z[1]); }); }); c.stroke(); });
    c.restore();
    Vida.poner(c, cristal, X, Y, 0, tam);
    if (pulso > 0.3) { const f = 1 - pulso; c.globalAlpha = pulso; c.strokeStyle = "#fff"; c.lineWidth = 5 * pulso; c.beginPath(); c.arc(X, Y, R + 8 + f * 60, 0, TAU); c.stroke(); c.globalAlpha = 1; }
    if (S && S[2] >= 0) dibujaSat();
    parts.actualizar(dt); parts.dibujar(c); textos.actualizar(dt * 1.15); textos.dibujar(c, AN);
    c.restore();
    Vida.medir(dt);
  }

  function etiqueta(c, x, y, n) {
    c.font = "900 13px 'Exo 2', sans-serif"; c.textAlign = "center"; c.textBaseline = "middle";
    const an = Math.max(18, c.measureText(n).width + 9); x = Math.min(x, AN - an / 2 - 4);
    c.fillStyle = "#150c2e"; Vida.redondo(c, x - an / 2 - 1.5, y - 10.5, an + 3, 21, 10); c.fill(); c.fillStyle = "#ffd23f"; Vida.redondo(c, x - an / 2, y - 9, an, 18, 9); c.fill(); c.fillStyle = "#2b1600"; c.fillText(n, x, y + 1); c.textBaseline = "alphabetic";
  }

  return {
    ancho: AN,
    // o = { canvas, tengo: fn, turbo: fn, nivel: fn }
    empezar: function (opciones) {
      o = opciones; ctx = Vida.lienzo(o.canvas, AN, AL); fondo = pintarFondo(); aro1 = aro(76, 9, 6); aro2 = aro(92, 7, 10);
      let ultima = 0;
      (function bucle(ahora) {
        requestAnimationFrame(bucle);
        if (document.hidden || (Vida.reducido && ahora - ultima < 200 && !pulso)) return;
        const r = o.canvas.getBoundingClientRect(); if (ultima && (r.bottom < 0 || r.top > innerHeight)) return; // si estás mirando la tienda, no gasta
        ultima = ahora || performance.now(); pintar(ultima);
      })(performance.now());
    },
    toque: function (x, y, texto, fuerte) {
      pulso = 1; cuandoRayos = 0;
      parts.explotar(x, y, fuerte ? 26 : 8, COLORES[Math.max(0, color)].join(","), fuerte ? 9 : 5);
      if (fuerte) { parts.explotar(x, y, 14, "255,255,255", 6); temblor.dar(8); }
      textos.decir(x + (Math.random() - 0.5) * 24, y - 12, texto, fuerte ? "#fff3a0" : "#ffd23f", fuerte ? 34 : 21);
    },
    compra: function (id) { const s = SITIO[id] || sat(); parts.explotar(s[0], s[1], 18, "255,255,255", 5); for (let i = 0; i < 4; i++) chispa(id); },
    fiesta: function () { pulso = 1; parts.explotar(X, Y, 50, "255,255,255", 11); temblor.dar(10); },
  };
})();
