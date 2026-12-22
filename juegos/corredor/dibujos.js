/* =========================================================
   CORREDOR · DIBUJOS
   La ciudad (cuatro capas), el suelo mojado, los obstáculos y el
   corredor articulado. Las capas se pintan una vez y se copian.
   ========================================================= */

const CorredorDibujos = (function () {
  const T = Math.PI * 2;
  const ANCHO = 480, SUELO = 312, ALTO = 380;
  const NEON = ["255,61,139", "51,240,255", "163,92,255", "255,176,32", "45,252,155"];

  /* ---------- Cielo ---------- */
  const cielo = Vida.dibujo(ANCHO, SUELO, function (c) {
    const g = c.createLinearGradient(0, 0, 0, SUELO);
    g.addColorStop(0, "#050617"); g.addColorStop(0.45, "#120c38"); g.addColorStop(0.8, "#3a1657"); g.addColorStop(1, "#6b2462");
    c.fillStyle = g; c.fillRect(0, 0, ANCHO, SUELO);
    const r = Vida.azar(9);
    for (let i = 0; i < 120; i++) { c.fillStyle = "rgba(255,255,255," + r(0.15, 0.85) + ")"; const s = r(0.5, 1.5); c.fillRect(r(0, ANCHO), r(0, 170), s, s); }
    // Luna con cráteres
    const x = 356, y = 84, q = 42;
    let h = c.createRadialGradient(x, y, q * 0.8, x, y, q * 3.4);
    h.addColorStop(0, "rgba(255,150,190,.42)"); h.addColorStop(1, "rgba(255,120,190,0)");
    c.fillStyle = h; c.fillRect(0, 0, ANCHO, SUELO);
    c.save(); c.beginPath(); c.arc(x, y, q, 0, T); c.clip();
    h = c.createRadialGradient(x - 14, y - 16, 4, x, y, q * 1.2);
    h.addColorStop(0, "#fff4e2"); h.addColorStop(0.6, "#ffc6bf"); h.addColorStop(1, "#c96a9d");
    c.fillStyle = h; c.fillRect(x - q, y - q, q * 2, q * 2);
    for (let i = 0; i < 17; i++) { const a = r(0, T), d = r(0, q), k = r(2, 9); c.fillStyle = "rgba(170,70,120," + r(0.1, 0.28) + ")"; c.beginPath(); c.ellipse(x + Math.cos(a) * d, y + Math.sin(a) * d, k, k * 0.85, 0, 0, T); c.fill(); c.strokeStyle = "rgba(255,255,255,.2)"; c.lineWidth = 0.8; c.stroke(); }
    c.restore();
    // Nubes finas
    for (let i = 0; i < 24; i++) { const nx = r(-60, ANCHO), ny = r(90, 260), an = r(60, 200); const n = c.createLinearGradient(nx, 0, nx + an, 0); n.addColorStop(0, "rgba(255,150,200,0)"); n.addColorStop(0.5, "rgba(255,160,205," + r(0.03, 0.12) + ")"); n.addColorStop(1, "rgba(255,150,200,0)"); c.fillStyle = n; c.beginPath(); c.ellipse(nx + an / 2, ny, an / 2, r(2, 7), 0, 0, T); c.fill(); }
  });

  /* ---------- Edificios. Cada capa mide `largo` y se repite ---------- */
  function capa(largo, alto, fn, escala) {
    return Vida.dibujo(largo, alto, function (c) { fn(c, largo, alto); }, escala || 1.5);
  }

  const lejos = capa(720, 200, function (c, largo, alto) {
    const r = Vida.azar(21);
    let x = 0;
    while (x < largo) {
      const an = Math.min(largo - x, r(22, 52)), h = r(60, 170);
      const g = c.createLinearGradient(0, alto - h, 0, alto); g.addColorStop(0, "#241a52"); g.addColorStop(1, "#54256a");
      c.fillStyle = g; c.fillRect(x, alto - h, an + 0.5, h);
      if (r() < 0.4) { c.fillRect(x + an * 0.3, alto - h - 9, an * 0.4, 10); c.fillRect(x + an * 0.48, alto - h - 24, 1.4, 16); }
      for (let vy = alto - h + 6; vy < alto - 6; vy += 6) for (let vx = x + 3; vx < x + an - 3; vx += 5) if (r() < 0.28) { c.fillStyle = r() < 0.7 ? "rgba(255,210,150,.5)" : "rgba(140,220,255,.5)"; c.fillRect(vx, vy, 1.8, 2.6); }
      x += an;
    }
  });

  const medio = capa(960, 260, function (c, largo, alto) {
    const r = Vida.azar(57), carteles = ["24H", "ARCADE", "CERO", "NEON", "GO!", "PLAY"];
    let x = 0, n = 0;
    while (x < largo - 1) {
      let an = r(60, 104); if (largo - x - an < 50) an = largo - x;
      const h = r(100, 226), y = alto - h;
      // Fachada: cara iluminada y canto en sombra
      const g = c.createLinearGradient(x, 0, x + an, 0); g.addColorStop(0, "#2c2a5e"); g.addColorStop(0.82, "#191a42"); g.addColorStop(0.83, "#0c0d28"); g.addColorStop(1, "#0a0a22");
      c.fillStyle = g; c.fillRect(x, y, an + 0.5, h);
      c.fillStyle = "#3d3a78"; c.fillRect(x - 1, y, an + 2, 4);
      c.fillStyle = "rgba(0,0,0,.5)"; c.fillRect(x, y + 4, an, 2);
      for (let i = 0; i < an * h * 0.02; i++) { c.fillStyle = r() < 0.5 ? "rgba(255,255,255,.05)" : "rgba(0,0,0,.18)"; c.fillRect(x + r(0, an - 2), y + r(5, h), r(1, 5), 1); }
      // Ventanas con marco, cortinas y gente dentro
      const paso = 14;
      for (let vy = y + 14; vy < alto - 18; vy += 18) for (let vx = x + 7; vx < x + an * 0.82 - 9; vx += paso) {
        const luz = r();
        c.fillStyle = "#070819"; c.fillRect(vx - 1, vy - 1, 9, 12);
        if (luz < 0.42) { const w = c.createLinearGradient(0, vy, 0, vy + 10); const col = luz < 0.3 ? ["255,226,160", "255,160,80"] : ["170,240,255", "60,150,220"]; w.addColorStop(0, "rgb(" + col[0] + ")"); w.addColorStop(1, "rgb(" + col[1] + ")"); c.fillStyle = w; c.fillRect(vx, vy, 7, 10); if (r() < 0.3) { c.fillStyle = "rgba(20,10,40,.7)"; c.fillRect(vx + r(0, 4), vy + 4, 2.6, 6); } }
        else { c.fillStyle = "#15183a"; c.fillRect(vx, vy, 7, 10); c.fillStyle = "rgba(150,170,255,.16)"; c.fillRect(vx, vy, 3, 10); }
        c.fillStyle = "rgba(150,150,220,.35)"; c.fillRect(vx - 1.5, vy + 11, 10, 1.4);
      }
      // Azotea: depósito, antena o aire
      if (n % 3 === 0) { c.fillStyle = "#4a3a50"; c.fillRect(x + an * 0.3, y - 26, 24, 20); c.fillStyle = "rgba(0,0,0,.35)"; for (let k = 0; k < 24; k += 4) c.fillRect(x + an * 0.3 + k, y - 26, 1, 20); c.fillStyle = "#5e4a60"; c.beginPath(); c.moveTo(x + an * 0.3 - 2, y - 26); c.lineTo(x + an * 0.3 + 12, y - 35); c.lineTo(x + an * 0.3 + 26, y - 26); c.fill(); c.fillStyle = "#241c33"; c.fillRect(x + an * 0.3 + 2, y - 6, 2, 6); c.fillRect(x + an * 0.3 + 20, y - 6, 2, 6); }
      else if (n % 3 === 1) { c.strokeStyle = "#5a5a90"; c.lineWidth = 1.4; c.beginPath(); c.moveTo(x + an * 0.6, y); c.lineTo(x + an * 0.6, y - 30); c.moveTo(x + an * 0.6 - 6, y - 22); c.lineTo(x + an * 0.6 + 6, y - 22); c.moveTo(x + an * 0.6 - 4, y - 16); c.lineTo(x + an * 0.6 + 4, y - 16); c.stroke(); Vida.luz(c, x + an * 0.6, y - 31, 9, "255,60,80", 1); }
      // Cartel de neón
      if (h > 130) {
        const rgb = NEON[n % 5], texto = carteles[n % carteles.length];
        if (n % 2) { // vertical, letra a letra
          const cx = x + an * 0.82 - 4, cy = y + 24, al = texto.length * 14 + 10;
          c.fillStyle = "rgba(6,6,24,.92)"; c.fillRect(cx - 9, cy, 18, al); c.strokeStyle = "rgb(" + rgb + ")"; c.lineWidth = 1.6; c.strokeRect(cx - 7.5, cy + 1.5, 15, al - 3);
          c.font = "900 13px 'Exo 2', sans-serif"; c.textAlign = "center"; c.fillStyle = "#fff";
          for (let k = 0; k < texto.length; k++) c.fillText(texto[k], cx, cy + 17 + k * 14);
          Vida.luz(c, cx, cy + al / 2, al * 0.8, rgb, 0.55);
        } else {
          const cx = x + an * 0.41, cy = y + 38;
          c.font = "900 15px 'Exo 2', sans-serif"; const w = texto.length * 11 + 12;
          c.fillStyle = "rgba(6,6,24,.92)"; Vida.redondo(c, cx - w / 2, cy - 13, w, 24, 5); c.fill(); c.strokeStyle = "rgb(" + rgb + ")"; c.lineWidth = 1.8; c.stroke();
          c.textAlign = "center"; c.fillStyle = "#fff"; c.fillText(texto, cx, cy + 4.6);
          Vida.luz(c, cx, cy, w * 0.9, rgb, 0.55);
        }
      }
      x += an; n++;
    }
    // Niebla de la calle: separa la ciudad de los obstáculos
    const f = c.createLinearGradient(0, alto - 120, 0, alto); f.addColorStop(0, "rgba(46,18,84,0)"); f.addColorStop(1, "rgba(58,22,92,.88)");
    c.fillStyle = f; c.fillRect(0, alto - 120, largo, 120);
  });

  // Lo más cercano: farolas, valla y arbustos (oscuros, para que destaque el corredor)
  const cerca = capa(640, 150, function (c, largo, alto) {
    const r = Vida.azar(83);
    c.strokeStyle = "#1a1740"; c.lineWidth = 2; // valla
    c.beginPath(); for (let x = 0; x < largo; x += 16) { c.moveTo(x + 4, alto); c.lineTo(x + 4, alto - 26); } c.moveTo(0, alto - 22); c.lineTo(largo, alto - 22); c.moveTo(0, alto - 9); c.lineTo(largo, alto - 9); c.stroke();
    c.strokeStyle = "rgba(150,130,255,.28)"; c.lineWidth = 0.8; c.beginPath(); c.moveTo(0, alto - 23); c.lineTo(largo, alto - 23); c.stroke();
    [90, 410].forEach(function (x) {
      const g = c.createLinearGradient(x - 3, 0, x + 3, 0); g.addColorStop(0, "#5b5a8c"); g.addColorStop(1, "#15142f");
      c.fillStyle = g; c.fillRect(x - 2.4, 18, 4.8, alto - 18); c.fillRect(x - 5, alto - 14, 10, 14);
      c.strokeStyle = "#47467a"; c.lineWidth = 3.4; c.beginPath(); c.moveTo(x, 20); c.quadraticCurveTo(x + 2, 8, 22 + x, 9); c.stroke();
      c.fillStyle = "#ffe9bd"; Vida.redondo(c, x + 16, 8, 16, 5, 2); c.fill();
      const l = c.createLinearGradient(0, 12, 0, alto); l.addColorStop(0, "rgba(255,214,150,.36)"); l.addColorStop(1, "rgba(255,190,130,0)");
      c.fillStyle = l; c.beginPath(); c.moveTo(x + 18, 13); c.lineTo(x + 30, 13); c.lineTo(x + 66, alto); c.lineTo(x - 18, alto); c.fill();
      Vida.luz(c, x + 24, 11, 26, "255,210,140", 0.9);
    });
    [[230, 34], [270, 24], [560, 30], [600, 20]].forEach(function (k) { for (let i = 0; i < 26; i++) { c.fillStyle = i < 14 ? "#0f1636" : "#1c2a55"; c.beginPath(); c.ellipse(k[0] + r(-k[1], k[1]), alto - r(2, k[1] * 0.75), r(4, 9), r(3, 6), r(0, 3), 0, T); c.fill(); } });
  });

  /* ---------- Suelo: bordillo, asfalto mojado y reflejos ---------- */
  const suelo = Vida.dibujo(ANCHO, ALTO - SUELO, function (c, an, al) {
    const r = Vida.azar(15);
    const g = c.createLinearGradient(0, 0, 0, al); g.addColorStop(0, "#2a2852"); g.addColorStop(0.2, "#1a1a3a"); g.addColorStop(1, "#0a0a1c");
    c.fillStyle = g; c.fillRect(0, 0, an, al);
    for (let i = 0; i < 1500; i++) { c.fillStyle = r() < 0.5 ? "rgba(170,170,240,.12)" : "rgba(0,0,0,.35)"; c.fillRect(r(0, an), r(10, al), r(0.5, 1.8), r(0.5, 1.2)); }
    // Bordillo de losas
    const b = c.createLinearGradient(0, 0, 0, 12); b.addColorStop(0, "#8f8cc6"); b.addColorStop(0.25, "#55538a"); b.addColorStop(1, "#24234a");
    c.fillStyle = b; c.fillRect(0, 0, an, 12);
    for (let x = 0; x < an; x += 40) { c.fillStyle = "rgba(8,8,30,.65)"; c.fillRect(x, 1, 1.6, 11); c.fillStyle = "rgba(255,255,255,.14)"; c.fillRect(x + 1.6, 1, 1, 10); }
    // Reflejos de los neones en el agua
    c.globalCompositeOperation = "lighter";
    for (let i = 0; i < 9; i++) { const x = (i + 0.5) * (an / 9) + r(-10, 10), w = r(10, 26), rgb = NEON[i % 5]; for (let y = 15; y < al; y += 3) { const f = 1 - y / al; c.fillStyle = "rgba(" + rgb + "," + 0.2 * f * r(0.4, 1) + ")"; c.fillRect(x - w / 2 + r(-4, 4), y, w * r(0.6, 1.1), 1.7); } }
    c.globalCompositeOperation = "source-over";
    // Líneas de la calzada
    c.fillStyle = "rgba(255,240,200,.3)"; for (let x = 10; x < an; x += 80) { c.beginPath(); c.moveTo(x, 44); c.lineTo(x + 40, 44); c.lineTo(x + 36, 49); c.lineTo(x - 5, 49); c.fill(); }
  });

  /* ---------- Obstáculos ---------- */
  const pincho = Vida.dibujo(24, 30, function (c) { // 20 de ancho y 22 de alto, con base
    c.translate(2, 4);
    const g = c.createLinearGradient(0, 0, 20, 0); g.addColorStop(0, "#fafcff"); g.addColorStop(0.42, "#aab4d0"); g.addColorStop(0.5, "#4a5272"); g.addColorStop(1, "#252a44");
    c.fillStyle = g; c.beginPath(); c.moveTo(10, 0); c.lineTo(18.5, 20); c.lineTo(1.5, 20); c.closePath(); c.fill();
    c.fillStyle = "rgba(255,50,80,.85)"; c.beginPath(); c.moveTo(10, 0); c.lineTo(12.6, 6); c.lineTo(7.4, 6); c.fill();
    c.strokeStyle = "rgba(255,255,255,.7)"; c.lineWidth = 0.9; c.beginPath(); c.moveTo(10, 0.6); c.lineTo(2.4, 19); c.stroke();
    const b = c.createLinearGradient(0, 18, 0, 26); b.addColorStop(0, "#7d86a4"); b.addColorStop(1, "#1d2138");
    c.fillStyle = b; c.fillRect(-1, 18.5, 22, 7); c.fillStyle = "#ff3b5c"; c.fillRect(1, 20.6, 18, 1.6);
  }, 3);

  function caja(c, x, y, l, r) { // caja de madera con tablas, clavos y refuerzos de metal
    const g = c.createLinearGradient(x, y, x + l, y + l); g.addColorStop(0, "#d9914f"); g.addColorStop(0.6, "#9c5a2c"); g.addColorStop(1, "#5d3018");
    c.fillStyle = g; c.fillRect(x, y, l, l);
    for (let i = 0; i < 26; i++) { c.strokeStyle = r() < 0.5 ? "rgba(60,24,6,.35)" : "rgba(255,210,150,.22)"; c.lineWidth = r(0.4, 1); const yy = y + r(1, l - 1); c.beginPath(); c.moveTo(x + 1, yy); c.quadraticCurveTo(x + l / 2, yy + r(-1.4, 1.4), x + l - 1, yy); c.stroke(); }
    c.fillStyle = "rgba(40,14,4,.7)"; c.fillRect(x, y + l * 0.33, l, 1); c.fillRect(x, y + l * 0.66, l, 1);
    c.save(); c.beginPath(); c.rect(x, y, l, l); c.clip(); c.strokeStyle = "#c27b40"; c.lineWidth = 4; c.beginPath(); c.moveTo(x, y + l); c.lineTo(x + l, y); c.stroke(); c.strokeStyle = "rgba(40,14,4,.5)"; c.lineWidth = 0.8; c.beginPath(); c.moveTo(x - 2, y + l - 1); c.lineTo(x + l - 2, y - 1); c.moveTo(x + 2, y + l + 1); c.lineTo(x + l + 2, y + 1); c.stroke(); c.restore();
    c.strokeStyle = "#e2a262"; c.lineWidth = 2.4; c.strokeRect(x + 1.2, y + 1.2, l - 2.4, l - 2.4);
    c.fillStyle = "#cfd6ea"; [[2.4, 2.4], [l - 3.4, 2.4], [2.4, l - 3.4], [l - 3.4, l - 3.4]].forEach(function (p) { c.fillRect(x + p[0], y + p[1], 1.4, 1.4); });
    c.strokeStyle = "rgba(20,6,2,.8)"; c.lineWidth = 0.8; c.strokeRect(x, y, l, l);
  }
  const cajas = Vida.dibujo(26, 48, function (c) { const r = Vida.azar(5); caja(c, 2, 2, 22, r); caja(c, 2, 24, 22, r); }, 3);

  const barrera = Vida.dibujo(28, 72, function (c) { // bloque de hormigón con franjas de aviso y luz
    c.translate(3, 8);
    const g = c.createLinearGradient(0, 0, 22, 0); g.addColorStop(0, "#c9cbe0"); g.addColorStop(0.3, "#8d90ad"); g.addColorStop(1, "#3b3d5c");
    c.fillStyle = g; Vida.redondo(c, 0, 0, 22, 62, 3); c.fill();
    c.save(); c.clip(); Vida.grano(c, 22, 62, 220, "rgba(255,255,255,.3)", "rgba(20,20,50,.4)", 1.3, 4);
    [8, 34].forEach(function (y) { c.save(); c.beginPath(); c.rect(0, y, 22, 14); c.clip(); c.fillStyle = "#ffc21e"; c.fillRect(0, y, 22, 14); c.fillStyle = "#171426"; for (let k = -2; k < 5; k++) { c.beginPath(); c.moveTo(k * 9, y + 14); c.lineTo(k * 9 + 5, y + 14); c.lineTo(k * 9 + 15, y); c.lineTo(k * 9 + 10, y); c.fill(); } c.restore(); c.fillStyle = "rgba(255,255,255,.25)"; c.fillRect(0, y, 22, 2); });
    c.fillStyle = "rgba(0,0,0,.3)"; c.fillRect(17, 0, 5, 62); c.restore();
    c.fillStyle = "#2c2d47"; c.fillRect(7, -5, 8, 5); c.fillStyle = "#ff5a3c"; c.beginPath(); c.arc(11, -4, 3.6, Math.PI, 0); c.fill();
  }, 3);

  const drone = Vida.dibujo(50, 30, function (c) {
    c.translate(4, 6);
    c.strokeStyle = "#59608a"; c.lineWidth = 2.6; c.beginPath(); c.moveTo(5, 3); c.lineTo(15, 9); c.moveTo(37, 3); c.lineTo(27, 9); c.stroke();
    c.fillStyle = "#30365a"; c.fillRect(3, 0, 5, 6); c.fillRect(34, 0, 5, 6);
    const g = c.createLinearGradient(0, 3, 0, 19); g.addColorStop(0, "#eef3ff"); g.addColorStop(0.35, "#7f8bb8"); g.addColorStop(1, "#232849");
    c.fillStyle = g; c.beginPath(); c.moveTo(9, 10); c.quadraticCurveTo(11, 3, 21, 3); c.quadraticCurveTo(31, 3, 33, 10); c.quadraticCurveTo(31, 18, 21, 18); c.quadraticCurveTo(11, 18, 9, 10); c.fill();
    c.strokeStyle = "rgba(51,240,255,.9)"; c.lineWidth = 1.2; c.beginPath(); c.moveTo(11, 9); c.lineTo(31, 9); c.stroke();
    c.fillStyle = "#0a0d20"; c.beginPath(); c.arc(16, 12, 4.4, 0, T); c.fill(); c.fillStyle = "#ff2e4a"; c.beginPath(); c.arc(16, 12, 2.8, 0, T); c.fill(); c.fillStyle = "#fff"; c.fillRect(14.6, 10.4, 1.3, 1.3);
  }, 3);

  const chispa = Vida.dibujo(20, 20, function (c) {
    c.translate(10, 10);
    const g = c.createRadialGradient(-2, -2, 0, 0, 0, 8); g.addColorStop(0, "#fff"); g.addColorStop(0.4, "#9ff6ff"); g.addColorStop(1, "#13a7e8");
    c.fillStyle = g; c.beginPath(); c.moveTo(0, -8); c.lineTo(5.6, 0); c.lineTo(0, 8); c.lineTo(-5.6, 0); c.closePath(); c.fill();
    c.fillStyle = "rgba(0,60,130,.35)"; c.beginPath(); c.moveTo(0, -8); c.lineTo(5.6, 0); c.lineTo(0, 8); c.fill();
    c.fillStyle = "rgba(255,255,255,.75)"; c.beginPath(); c.moveTo(-0.6, -6); c.lineTo(-3.8, -0.4); c.lineTo(-0.6, -1.4); c.fill();
  }, 3);

  /* ---------- El corredor: huesos que se mueven ---------- */
  // Dibuja una pieza (muslo, brazo…) con sombra, color y brillo
  function hueso(c, x1, y1, x2, y2, g, oscuro) {
    c.lineCap = "round";
    c.strokeStyle = "#070719"; c.lineWidth = g + 2.2; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
    c.strokeStyle = oscuro ? "#3a2348" : "#6a3b78"; c.lineWidth = g; c.stroke();
    if (!oscuro) { c.strokeStyle = "rgba(255,190,150,.5)"; c.lineWidth = g * 0.28; c.beginPath(); c.moveTo(x1 + g * 0.22, y1); c.lineTo(x2 + g * 0.22, y2); c.stroke(); }
  }
  function miembro(c, x, y, a, b, l1, l2, g, oscuro, pie) { // a = ángulo del primer hueso, b = cuánto se dobla
    const x1 = x + Math.sin(a) * l1, y1 = y + Math.cos(a) * l1, x2 = x1 + Math.sin(a + b) * l2, y2 = y1 + Math.cos(a + b) * l2;
    hueso(c, x, y, x1, y1, g, oscuro);
    hueso(c, x1, y1, x2, y2, g * 0.82, oscuro);
    if (pie) { // zapatilla que brilla
      c.save(); c.translate(x2, y2); c.rotate(-(a + b) * 0.7);
      c.fillStyle = "#0a0a1c"; Vida.redondo(c, -3.6, -2.6, 11, 6.4, 3); c.fill();
      c.fillStyle = oscuro ? "#a8481f" : "#ff8a3d"; Vida.redondo(c, -2.8, -2, 9.4, 4.4, 2.4); c.fill();
      c.fillStyle = oscuro ? "#8a7a90" : "#fff"; c.fillRect(-2.6, 2, 9, 1.5);
      c.restore();
    } else { c.fillStyle = oscuro ? "#8d5a4a" : "#ffc9a0"; c.beginPath(); c.arc(x2, y2, g * 0.46, 0, T); c.fill(); }
  }

  // postura: "correr", "saltar", "caer", "deslizar", "golpe". (x, y) = suelo bajo los pies
  function corredor(c, x, y, fase, postura, giro) {
    c.save();
    c.translate(x, y);
    if (giro) { c.translate(0, -22); c.rotate(giro); c.translate(0, 22); }
    let cad = [0, -23], incl = 0.2, p1, p2, b1, b2;
    if (postura === "correr") {
      const s = Math.sin(fase), k = Math.cos(fase);
      cad[1] = -23.5 - Math.abs(k) * 2.6;
      p1 = [s * 0.95 + 0.12, -Math.max(0.08, 1.35 * Math.max(0, k) + 0.12)];
      p2 = [-s * 0.95 + 0.12, -Math.max(0.08, 1.35 * Math.max(0, -k) + 0.12)];
      b1 = [-s * 1.0, 1.35]; b2 = [s * 1.0, 1.35];
    } else if (postura === "saltar") { cad[1] = -26; p1 = [1.25, -1.5]; p2 = [-0.55, -0.75]; b1 = [-1.3, 0.9]; b2 = [2.3, 0.7]; incl = 0.12; }
    else if (postura === "caer") { cad[1] = -25; p1 = [0.75, -0.75]; p2 = [-0.2, -0.95]; b1 = [2.1, 0.5]; b2 = [-2.0, -0.4]; incl = 0.06; }
    else if (postura === "deslizar") { cad = [-5, -8]; p1 = [1.42, 0.05]; p2 = [1.15, -0.9]; b1 = [-0.9, -0.5]; b2 = [1.5, 0.3]; incl = -0.95; }
    else { p1 = [0.9, -0.6]; p2 = [-0.7, -0.4]; b1 = [2.4, 0.4]; b2 = [-2.3, -0.4]; incl = -0.5; }
    const hx = cad[0] + Math.sin(incl) * 16, hy = cad[1] - Math.cos(incl) * 16; // hombros
    miembro(c, hx, hy + 1.5, b2[0], b2[1], 8, 8, 4, true);          // brazo de detrás
    miembro(c, cad[0], cad[1], p2[0], p2[1], 11.5, 11.5, 5.6, true, true); // pierna de detrás
    // Tronco
    c.lineCap = "round"; c.strokeStyle = "#070719"; c.lineWidth = 13.6; c.beginPath(); c.moveTo(cad[0], cad[1]); c.lineTo(hx, hy + 1); c.stroke();
    const g = c.createLinearGradient(-8, 0, 9, 0); g.addColorStop(0, "#a53b1b"); g.addColorStop(0.5, "#ff8a3d"); g.addColorStop(1, "#ffd0a0");
    c.strokeStyle = g; c.lineWidth = 11.4; c.stroke();
    c.strokeStyle = "rgba(255,255,255,.85)"; c.lineWidth = 1.6; c.beginPath(); c.moveTo(cad[0] + 1.6, cad[1]); c.lineTo(hx + 1.6, hy + 2); c.stroke();
    miembro(c, cad[0], cad[1], p1[0], p1[1], 11.5, 11.5, 6, false, true); // pierna de delante
    // Cabeza con casco y visera de neón
    const kx = hx + Math.sin(incl) * 9.5 + 1, ky = hy - Math.cos(incl) * 9.5;
    c.fillStyle = "#070719"; c.beginPath(); c.arc(kx, ky, 8.6, 0, T); c.fill();
    const h = c.createRadialGradient(kx - 2, ky - 4, 1, kx, ky, 8.4); h.addColorStop(0, "#fff"); h.addColorStop(0.45, "#d7d2f2"); h.addColorStop(1, "#6b6494");
    c.fillStyle = h; c.beginPath(); c.arc(kx, ky, 7.5, 0, T); c.fill();
    c.save(); c.translate(kx, ky); c.rotate(incl * 0.5);
    c.fillStyle = "#0a1230"; Vida.redondo(c, 0.4, -3.4, 8, 6, 2.6); c.fill();
    c.fillStyle = "#33f0ff"; Vida.redondo(c, 1.6, -2.3, 6.4, 3.6, 1.7); c.fill(); c.fillStyle = "#fff"; c.fillRect(3, -1.7, 2.6, 1);
    c.fillStyle = "#ff3d8b"; c.fillRect(-7, -1, 6, 2);
    c.restore();
    miembro(c, hx, hy + 1.5, b1[0], b1[1], 8, 8, 4.4, false);        // brazo de delante
    c.restore();
    return { x: x + hx - 3, y: y + hy - 1 }; // cuello: de ahí sale la bufanda
  }

  return { ANCHO: ANCHO, ALTO: ALTO, SUELO: SUELO, cielo: cielo, lejos: lejos, medio: medio, cerca: cerca, suelo: suelo, pincho: pincho, cajas: cajas, barrera: barrera, drone: drone, chispa: chispa, corredor: corredor };
})();
