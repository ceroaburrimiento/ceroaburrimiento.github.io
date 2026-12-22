/* =========================================================
   MINIGOLF · DIBUJOS
   Campo Clásico: césped segado, madera, piedra, arena y agua.
   Campo Cósmico: suelo de otro planeta, cristal y plasma.
   Todo ocupa exactamente lo mismo que en la física (fisica.js).
   ========================================================= */

const GolfDibujos = (function () {
  const T = Math.PI * 2;
  const { W, H, EDGE, R, CUP } = Golf;

  function bola3d(c, x, y, r, claro, oscuro) { const g = c.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.05, x, y, r); g.addColorStop(0, claro); g.addColorStop(1, oscuro); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, T); c.fill(); }

  /* ---------- Suelo (uno por campo) ---------- */
  const suelos = [];
  function suelo(i) { return suelos[i] || (suelos[i] = Vida.dibujo(W, H, i ? planeta : cesped)); }

  function cesped(c) {
    const r = Vida.azar(12);
    for (let y = 0, f = 0; y < H; y += 40, f++) { // franjas del cortacésped
      const g = c.createLinearGradient(0, y, 0, y + 40); g.addColorStop(0, f % 2 ? "#1f7a45" : "#17653a"); g.addColorStop(1, f % 2 ? "#1c7040" : "#135631"); c.fillStyle = g; c.fillRect(0, y, W, 40);
    }
    c.lineWidth = 0.8;
    for (let i = 0; i < 9000; i++) { const x = r(0, W), y = r(0, H), s = Math.floor(y / 40) % 2 ? 1 : -1; c.strokeStyle = ["rgba(150,255,160,.15)", "rgba(0,34,14,.26)", "rgba(215,255,150,.1)"][i % 3]; c.beginPath(); c.moveTo(x, y); c.lineTo(x + s * r(0, 1.6), y - r(1.5, 4.6)); c.stroke(); }
    for (let i = 0; i < 30; i++) { const x = r(EDGE + 6, W - EDGE - 6), y = r(EDGE + 6, H - EDGE - 6); c.globalAlpha = 0.75; c.fillStyle = i % 3 ? "#f4fff0" : "#ffe27a"; for (let k = 0; k < 5; k++) { c.beginPath(); c.arc(x + Math.cos(k * 1.257) * 1.5, y + Math.sin(k * 1.257) * 1.5, 0.95, 0, T); c.fill(); } c.fillStyle = "#ffb020"; c.beginPath(); c.arc(x, y, 0.8, 0, T); c.fill(); c.globalAlpha = 1; }
    const v = c.createRadialGradient(W / 2, H * 0.42, 100, W / 2, H / 2, 360); v.addColorStop(0, "rgba(210,255,170,.12)"); v.addColorStop(1, "rgba(0,12,20,.56)"); c.fillStyle = v; c.fillRect(0, 0, W, H);
  }
  function planeta(c) {
    const r = Vida.azar(77), g = c.createLinearGradient(0, 0, W, H); g.addColorStop(0, "#44246e"); g.addColorStop(0.5, "#301b5c"); g.addColorStop(1, "#4a1d5e"); c.fillStyle = g; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 46; i++) { const x = r(0, W), y = r(0, H), t = r(20, 80), m = c.createRadialGradient(x, y, 0, x, y, t); m.addColorStop(0, i % 2 ? "rgba(255,110,190,.1)" : "rgba(10,4,40,.26)"); m.addColorStop(1, "rgba(0,0,0,0)"); c.fillStyle = m; c.fillRect(x - t, y - t, t * 2, t * 2); }
    for (let i = 0; i < 26; i++) { // cráteres, planos: solo adornan
      const x = r(EDGE + 14, W - EDGE - 14), y = r(EDGE + 14, H - EDGE - 14), t = r(4, 15);
      c.fillStyle = "rgba(12,4,40,.3)"; c.beginPath(); c.ellipse(x, y, t, t * 0.8, 0, 0, T); c.fill();
      c.strokeStyle = "rgba(230,190,255,.2)"; c.lineWidth = 1.2; c.beginPath(); c.ellipse(x, y + 0.8, t, t * 0.8, 0, 0.2, 2.9); c.stroke();
      c.strokeStyle = "rgba(6,0,24,.45)"; c.beginPath(); c.ellipse(x, y, t, t * 0.8, 0, 3.4, 6); c.stroke();
    }
    for (let i = 0; i < 2600; i++) { c.fillStyle = i % 2 ? "rgba(255,220,255,.12)" : "rgba(0,0,20,.24)"; const s = r(0.5, 1.7); c.fillRect(r(0, W), r(0, H), s, s); }
    for (let i = 0; i < 70; i++) { const x = r(0, W), y = r(0, H); Vida.luz(c, x, y, r(2, 5), i % 2 ? "90,240,255" : "255,120,210", 0.8); }
    const v = c.createRadialGradient(W / 2, H * 0.42, 100, W / 2, H / 2, 360); v.addColorStop(0, "rgba(220,170,255,.12)"); v.addColorStop(1, "rgba(4,0,24,.6)"); c.fillStyle = v; c.fillRect(0, 0, W, H);
  }

  /* ---------- Muros: su cara de arriba y su canto, dentro del mismo rectángulo ---------- */
  function sombra(c, x, y, an, al) { c.save(); c.shadowColor = "rgba(0,0,12,.75)"; c.shadowBlur = 14; c.shadowOffsetX = 8; c.shadowOffsetY = 12; c.fillStyle = "#000"; c.fillRect(x, y, an, al); c.restore(); }
  function muro(c, q, cosmico, r) {
    const [x, y, an, al] = q, canto = Math.min(5, al * 0.3);
    sombra(c, x, y, an, al);
    c.save(); c.beginPath(); c.rect(x, y, an, al); c.clip();
    c.fillStyle = cosmico ? "#2a1258" : "#4a5058"; c.fillRect(x, y, an, al);
    const largo = Math.max(an, al), paso = largo / Math.max(1, Math.round(largo / (cosmico ? 20 : 17)));
    if (an >= al) for (let k = x; k < x + an - 1; k += paso) pieza(c, k, y, paso, al - canto, cosmico, r);
    else for (let k = y; k < y + al - 1; k += paso) pieza(c, x, k, an, paso, cosmico, r);
    const g = c.createLinearGradient(0, y + al - canto, 0, y + al); g.addColorStop(0, "rgba(0,0,14,.42)"); g.addColorStop(1, "rgba(0,0,14,.78)"); c.fillStyle = g; c.fillRect(x, y + al - canto, an, canto);
    c.restore();
    // Filo de neón
    c.strokeStyle = cosmico ? "#cfa8ff" : "#57ecff"; c.lineWidth = 1.4; c.globalAlpha = 0.9; c.strokeRect(x + 0.7, y + 0.7, an - 1.4, al - canto - 0.6); c.globalAlpha = 1;
  }
  function pieza(c, x, y, an, al, cosmico, r) {
    if (cosmico) { // cristal tallado
      const mx = x + an * r(0.3, 0.7), my = y + al * r(0.3, 0.7), e = [[x, y], [x + an, y], [x + an, y + al], [x, y + al]];
      e.forEach(function (a, i) { const b = e[(i + 1) % 4]; c.fillStyle = ["#dcb8ff", "#8a4ee8", "#4c2499", "#b07cff"][i]; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.lineTo(mx, my); c.fill(); });
      return;
    }
    const f = r(-0.12, 0.16), g = c.createLinearGradient(x, y, x + 3, y + al); g.addColorStop(0, Vida.css(Vida.tono([176, 186, 198], f + 0.12))); g.addColorStop(1, Vida.css(Vida.tono([176, 186, 198], f - 0.36)));
    c.fillStyle = g; Vida.redondo(c, x + 0.7, y + 0.7, an - 1.4, al - 1, 2.4); c.fill();
    for (let i = 0; i < 6; i++) { c.fillStyle = r() < 0.5 ? "rgba(0,0,0,.17)" : "rgba(255,255,255,.26)"; c.fillRect(x + r(1, an - 2), y + r(1, al - 2), r(0.7, 2), r(0.7, 1.6)); }
    if (r() < 0.35) { c.fillStyle = "rgba(60,150,70,.5)"; c.beginPath(); c.ellipse(x + r(3, an - 3), y + al - 1, r(2, 5), 2, 0, 0, T); c.fill(); } // musgo
  }

  function borde(c, cosmico) {
    const r = Vida.azar(5);
    [[0, 0, W, EDGE, 0], [0, H - EDGE, W, EDGE, 0], [0, 0, EDGE, H, 1], [W - EDGE, 0, EDGE, H, 1]].forEach(function (b, n) {
      const alto = b[4], g = alto ? c.createLinearGradient(b[0], 0, b[0] + EDGE, 0) : c.createLinearGradient(0, b[1], 0, b[1] + EDGE);
      (cosmico ? ["#8f86c8", "#4d4488", "#262050"] : ["#c98a4c", "#935a2a", "#54300f"]).forEach(function (k, i) { g.addColorStop(i / 2, k); });
      c.fillStyle = g; c.fillRect(b[0], b[1], b[2], b[3]);
      c.save(); c.beginPath(); c.rect(b[0], b[1], b[2], b[3]); c.clip();
      const largo = alto ? H : W;
      if (cosmico) for (let k = 14; k < largo; k += 44) { const x = alto ? b[0] + EDGE / 2 : k, y = alto ? k : b[1] + EDGE / 2; Vida.luz(c, x, y, 13, k % 88 === 14 ? "255,90,180" : "80,230,255", 0.9); c.fillStyle = "#fff"; c.beginPath(); c.arc(x, y, 1.7, 0, T); c.fill(); }
      else {
        c.lineWidth = 0.8; for (let i = 0; i < 26; i++) { const p = r(1, EDGE - 1); c.strokeStyle = i % 2 ? "rgba(50,22,4,.4)" : "rgba(255,214,150,.2)"; c.beginPath(); if (alto) { c.moveTo(b[0] + p, 0); for (let k = 0; k < largo; k += 40) c.quadraticCurveTo(b[0] + p + r(-2, 2), k + 20, b[0] + p, k + 40); } else { c.moveTo(0, b[1] + p); for (let k = 0; k < largo; k += 40) c.quadraticCurveTo(k + 20, b[1] + p + r(-2, 2), k + 40, b[1] + p); } c.stroke(); }
        for (let k = alto ? 70 : 90; k < largo; k += 90) { c.fillStyle = "rgba(30,12,2,.75)"; if (alto) c.fillRect(b[0], k, EDGE, 1.4); else c.fillRect(k, b[1], 1.4, EDGE); [-7, 8].forEach(function (d) { const x = alto ? b[0] + EDGE / 2 : k + d, y = alto ? k + d : b[1] + EDGE / 2; bola3d(c, x, y, 1.7, "#fff2cc", "#5a4020"); }); }
      }
      c.restore();
    });
    [[0, 0], [W - EDGE, 0], [0, H - EDGE], [W - EDGE, H - EDGE]].forEach(function (p) { const x = p[0] + EDGE / 2, y = p[1] + EDGE / 2; c.fillStyle = cosmico ? "#1c1640" : "#3c200a"; c.fillRect(p[0], p[1], EDGE, EDGE); bola3d(c, x, y, 5.5, "#fff", cosmico ? "#ff3d8b" : "#2dfc9b"); });
    // Sombra del borde sobre el suelo y filo de neón
    [[EDGE, EDGE, W - EDGE * 2, 13, 0, 1], [EDGE, EDGE, 10, H - EDGE * 2, 1, 0]].forEach(function (s) { const g = s[5] ? c.createLinearGradient(0, EDGE, 0, EDGE + 13) : c.createLinearGradient(EDGE, 0, EDGE + 10, 0); g.addColorStop(0, "rgba(0,0,12,.6)"); g.addColorStop(1, "rgba(0,0,12,0)"); c.fillStyle = g; c.fillRect(s[0], s[1], s[2], s[3]); });
    c.save(); c.strokeStyle = c.shadowColor = cosmico ? "#ff6ab0" : "#5dffb4"; c.shadowBlur = 10; c.lineWidth = 1.6; c.strokeRect(EDGE - 0.8, EDGE - 0.8, W - EDGE * 2 + 1.6, H - EDGE * 2 + 1.6); c.restore();
  }

  /* ---------- Todo lo que no se mueve en un hoyo ---------- */
  function fondo(h, i) {
    return Vida.dibujo(W, H, function (c) {
      const cosmico = i === 1, r = Vida.azar(h.start[0] + h.cup[1]);
      c.drawImage(suelo(i).c, 0, 0, W, H);
      // Alfombrilla de salida
      c.fillStyle = "rgba(0,0,12,.4)"; Vida.redondo(c, h.start[0] - 19, h.start[1] - 12, 40, 28, 5); c.fill();
      const a = c.createLinearGradient(0, h.start[1] - 14, 0, h.start[1] + 14); a.addColorStop(0, cosmico ? "#3b4a9a" : "#2d6a80"); a.addColorStop(1, cosmico ? "#232a66" : "#17404f"); c.fillStyle = a; Vida.redondo(c, h.start[0] - 20, h.start[1] - 14, 40, 28, 5); c.fill();
      c.strokeStyle = "rgba(255,255,255,.4)"; c.lineWidth = 1; Vida.redondo(c, h.start[0] - 17, h.start[1] - 11, 34, 22, 3); c.stroke();
      (h.slopes || []).forEach(function (q) { // rampas: más claras arriba, más oscuras abajo
        const m = [q[0] + q[2] / 2, q[1] + q[3] / 2], n = Math.hypot(q[4], q[5]), ux = q[4] / n * q[2] / 2, uy = q[5] / n * q[3] / 2, g = c.createLinearGradient(m[0] - ux, m[1] - uy, m[0] + ux, m[1] + uy);
        g.addColorStop(0, "rgba(235,215,255,.42)"); g.addColorStop(0.5, "rgba(150,90,240,.34)"); g.addColorStop(1, "rgba(30,6,80,.62)"); c.fillStyle = g; c.fillRect(q[0], q[1], q[2], q[3]);
        c.strokeStyle = "rgba(220,190,255,.55)"; c.lineWidth = 1; c.strokeRect(q[0] + 0.5, q[1] + 0.5, q[2] - 1, q[3] - 1);
      });
      (h.sand || []).forEach(function (q) {
        const [x, y, an, al] = q; c.save(); c.fillStyle = cosmico ? "#5a3a86" : "#8f6a34"; Vida.redondo(c, x - 2, y - 2, an + 4, al + 4, 13); c.fill();
        Vida.redondo(c, x, y, an, al, 11); c.clip();
        const g = c.createLinearGradient(0, y, 0, y + al); g.addColorStop(0, cosmico ? "#9a78c8" : "#c79b55"); g.addColorStop(0.35, cosmico ? "#c8a8ec" : "#ecca85"); g.addColorStop(1, cosmico ? "#b592de" : "#e0b86c"); c.fillStyle = g; c.fillRect(x, y, an, al);
        c.lineWidth = 1; for (let k = y + 5; k < y + al + 6; k += 6) [["rgba(80,40,20,.26)", 0], ["rgba(255,255,235,.4)", 1.3]].forEach(function (s) { c.strokeStyle = s[0]; c.beginPath(); for (let u = x; u <= x + an; u += 6) c.lineTo(u, k + Math.sin(u / 15 + k) * 1.7 + s[1]); c.stroke(); });
        for (let k = 0; k < an * al / 16; k++) { c.fillStyle = k % 2 ? "rgba(90,50,20,.3)" : "rgba(255,255,240,.5)"; c.fillRect(r(x, x + an), r(y, y + al), 0.9, 0.9); }
        const s = c.createLinearGradient(0, y, 0, y + 9); s.addColorStop(0, "rgba(40,16,10,.6)"); s.addColorStop(1, "rgba(40,16,10,0)"); c.fillStyle = s; c.fillRect(x, y, an, 9); c.restore();
      });
      (h.water || []).forEach(function (q) {
        const [x, y, an, al] = q, g = c.createLinearGradient(x, y, x + an * 0.3, y + al); (cosmico ? ["#0b5f8e", "#0d2f7c", "#3b1690"] : ["#0a5b86", "#0f7fb4", "#063a74"]).forEach(function (k, n) { g.addColorStop(n / 2, k); });
        c.fillStyle = g; c.fillRect(x, y, an, al);
        c.save(); c.beginPath(); c.rect(x, y, an, al); c.clip();
        for (let k = 0; k < 14; k++) { c.fillStyle = "rgba(4,20,60,.2)"; c.beginPath(); c.ellipse(r(x, x + an), r(y, y + al), r(8, 26), r(4, 11), 0, 0, T); c.fill(); }
        const s = c.createLinearGradient(0, y, 0, y + 14); s.addColorStop(0, "rgba(0,8,30,.75)"); s.addColorStop(1, "rgba(0,8,30,0)"); c.fillStyle = s; c.fillRect(x, y, an, 14); c.restore();
        // Orilla de piedrecitas, por dentro
        for (let k = 0; k < (an + al) * 2; k += 7.5) { let px, py; if (k < an) { px = x + k; py = y + 2; } else if (k < an + al) { px = x + an - 2; py = y + k - an; } else if (k < an * 2 + al) { px = x + an * 2 + al - k; py = y + al - 2; } else { px = x + 2; py = y + (an + al) * 2 - k; } if (px < EDGE + 1 || px > W - EDGE - 1) continue; const f = r(-0.2, 0.2); bola3d(c, px, py, r(2.5, 4.2), Vida.css(Vida.tono(cosmico ? [210, 170, 255] : [205, 214, 220], f)), Vida.css(Vida.tono(cosmico ? [84, 46, 150] : [92, 104, 112], f))); }
      });
      // Hoyo con fondo
      Vida.luz(c, h.cup[0], h.cup[1], 46, "255,255,220", 0.36);
      c.fillStyle = "rgba(255,255,255,.9)"; c.beginPath(); c.arc(h.cup[0], h.cup[1], CUP + 1.8, 0, T); c.fill();
      const n = c.createLinearGradient(0, h.cup[1] - CUP, 0, h.cup[1] + CUP); n.addColorStop(0, "#000"); n.addColorStop(0.6, "#0b0f16"); n.addColorStop(1, "#4a5563"); c.fillStyle = n; c.beginPath(); c.arc(h.cup[0], h.cup[1], CUP, 0, T); c.fill();
      (h.walls || []).forEach(function (q) { muro(c, q, cosmico, r); });
      borde(c, cosmico);
    });
  }

  /* ---------- Lo que se mueve ---------- */
  function agua(c, q, t, cosmico) {
    const [x, y, an, al] = q; c.save(); c.beginPath(); c.rect(x + 4, y + 4, an - 8, al - 8); c.clip(); c.globalCompositeOperation = "lighter";
    for (let k = 0; k < al / 11; k++) { // brillos que ondulan
      const yy = y + 8 + k * 11; c.strokeStyle = cosmico ? "rgba(150,140,255," + (0.2 + Math.sin(t / 26 + k) * 0.1) + ")" : "rgba(130,225,255," + (0.22 + Math.sin(t / 26 + k) * 0.1) + ")"; c.lineWidth = 1.6; c.beginPath();
      for (let u = x; u <= x + an; u += 6) c.lineTo(u, yy + Math.sin(u / 11 + t / 19 + k * 2.1) * 2.6 + Math.sin(u / 27 - t / 31) * 2.4); c.stroke();
    }
    for (let k = 0; k < 9; k++) { const f = (t / 95 + k * 0.37) % 1, px = x + ((k * 71 + Math.floor(t / 95 + k * 0.37) * 47) % an), py = y + ((k * 43 + Math.floor(t / 95 + k * 0.37) * 29) % al), e = Math.sin(f * Math.PI); c.fillStyle = "rgba(255,255,255," + e * 0.85 + ")"; c.beginPath(); c.moveTo(px - 5 * e, py); c.lineTo(px, py - 1.1); c.lineTo(px + 5 * e, py); c.lineTo(px, py + 1.1); c.fill(); }
    c.restore();
  }
  const caraRebote = {};
  function rebotador(c, q, golpe, t) {
    const r = q[2] * (1 + golpe * 0.1), d = caraRebote[q[2]] || (caraRebote[q[2]] = Vida.dibujo(q[2] * 2 + 4, q[2] * 2 + 4, function (b) { const m = q[2] + 2, R0 = q[2]; bola3d(b, m, m, R0, "#fff4c0", "#8a4a00"); b.fillStyle = "#3a1c02"; b.beginPath(); b.arc(m, m, R0 * 0.8, 0, T); b.fill(); bola3d(b, m, m, R0 * 0.72, "#ffb0d4", "#c01060"); b.fillStyle = "#fff"; b.beginPath(); for (let k = 0; k < 10; k++) { const a = k * Math.PI / 5 - Math.PI / 2, z = R0 * (k % 2 ? 0.2 : 0.46); b.lineTo(m + Math.cos(a) * z, m + Math.sin(a) * z); } b.fill(); b.fillStyle = "rgba(255,255,255,.55)"; b.beginPath(); b.ellipse(m - R0 * 0.3, m - R0 * 0.55, R0 * 0.3, R0 * 0.12, -0.5, 0, T); b.fill(); }, 3));
    c.fillStyle = "rgba(0,0,12,.45)"; c.beginPath(); c.ellipse(q[0] + 5, q[1] + 8, r, r * 0.92, 0, 0, T); c.fill();
    Vida.luz(c, q[0], q[1], r * 2.3, "255,170,60", 0.4 + golpe * 0.6 + Math.sin(t / 14) * 0.08);
    Vida.poner(c, d, q[0], q[1], 0, r / q[2]);
    if (golpe > 0) { c.fillStyle = "rgba(255,255,255," + golpe * 0.6 + ")"; c.beginPath(); c.arc(q[0], q[1], r, 0, T); c.fill(); }
  }
  function portal(c, x, y, rgb, t) {
    Vida.luz(c, x, y, 34, rgb, 0.7 + Math.sin(t / 13) * 0.15);
    c.fillStyle = "#04020e"; c.beginPath(); c.arc(x, y, 14, 0, T); c.fill();
    c.save(); c.globalCompositeOperation = "lighter"; c.lineCap = "round";
    for (let b = 0; b < 4; b++) { c.strokeStyle = "rgba(" + rgb + ",.8)"; c.beginPath(); for (let k = 0; k < 12; k++) { const a = t * 0.07 + b * T / 4 + k * 0.24, z = 13 - k * 1.05; c.lineWidth = 2; c.lineTo(x + Math.cos(a) * z, y + Math.sin(a) * z); } c.stroke(); }
    c.restore(); bola3d(c, x, y, 2.6, "#fff", "rgb(" + rgb + ")");
    c.strokeStyle = "#e8ecff"; c.lineWidth = 2.6; c.beginPath(); c.arc(x, y, 14.6, 0, T); c.stroke(); c.strokeStyle = "rgb(" + rgb + ")"; c.lineWidth = 1.4; c.beginPath(); c.arc(x, y, 14.6, 0, T); c.stroke();
  }
  function bloque(c, x, y, an, al, v) {
    c.fillStyle = "rgba(0,0,12,.5)"; c.fillRect(x + 5, y + 8, an, al);
    const g = c.createLinearGradient(0, y, 0, y + al); g.addColorStop(0, "#ffe08a"); g.addColorStop(0.3, "#ffb020"); g.addColorStop(0.72, "#c87408"); g.addColorStop(0.74, "#6a3804"); g.addColorStop(1, "#3a1c02"); c.fillStyle = g; Vida.redondo(c, x, y, an, al, 3); c.fill();
    c.save(); c.clip(); c.fillStyle = "rgba(30,14,2,.82)"; for (let k = -10; k < an; k += 18) { c.beginPath(); c.moveTo(x + k, y + al * 0.72); c.lineTo(x + k + 9, y + al * 0.72); c.lineTo(x + k + 17, y); c.lineTo(x + k + 8, y); c.fill(); } c.restore();
    c.fillStyle = "rgba(255,255,255,.55)"; c.fillRect(x + 3, y + 1.2, an - 6, 1.2);
    Vida.luz(c, v > 0 ? x + an - 4 : x + 4, y + 5, 11, "255,240,160", 0.9);
  }
  function molino(c, m, aspas, cosmico) {
    c.save(); c.lineCap = "round"; c.strokeStyle = "rgba(0,0,12,.42)"; c.lineWidth = 9; c.beginPath(); aspas.forEach(function (a) { c.moveTo(a[0] + 7, a[1] + 11); c.lineTo(a[2] + 7, a[3] + 11); }); c.stroke();
    aspas.forEach(function (a) {
      // El palo mide lo mismo que en la física; la tela va dentro de su grosor
      [[cosmico ? "#2c0a5c" : "#5a2c0c", 9], [cosmico ? "#a46bff" : "#c9813c", 7], [cosmico ? "#efe0ff" : "#ffe0ad", 1.6]].forEach(function (k) { c.strokeStyle = k[0]; c.lineWidth = k[1]; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(a[2], a[3]); c.stroke(); });
      const l = m.len * 2, ux = (a[2] - a[0]) / l, uy = (a[3] - a[1]) / l;
      for (let s = 3; s < l; s += 9) { if (Math.abs(s - m.len) < 13) continue; const px = a[0] + ux * s, py = a[1] + uy * s; c.strokeStyle = Math.round(s / 9) % 2 ? "#ff3d8b" : "#fff"; c.lineWidth = 3; c.beginPath(); c.moveTo(px - uy * 2, py + ux * 2); c.lineTo(px + uy * 2, py - ux * 2); c.stroke(); }
    });
    c.restore();
    Vida.luz(c, m.x, m.y, 26, "255,90,160", 0.6); bola3d(c, m.x, m.y, 9, "#fff", cosmico ? "#6a2ad0" : "#8a4a1c"); bola3d(c, m.x, m.y, 4.4, "#ffe9a0", "#ff8a1c");
  }

  // Bola de golf con hoyuelos: gira según rueda (matriz 3x3 en `giro`)
  const hoyuelos = []; for (let i = 0; i < 44; i++) { const y = 1 - (i + 0.5) / 22, z = Math.sqrt(1 - y * y), a = i * 2.39996; hoyuelos.push([Math.cos(a) * z, y, Math.sin(a) * z]); }
  const sinGiro = function () { return [1, 0, 0, 0, 1, 0, 0, 0, 1]; };
  function rodar(g, dx, dy) {
    const d = Math.hypot(dx, dy); if (d < 0.001 || d > 60) return g;
    const a = d / R, c = Math.cos(a), s = Math.sin(a), k = 1 - c, x = -dy / d, y = dx / d, q = [c + x * x * k, x * y * k, y * s, y * x * k, c + y * y * k, -x * s, -y * s, x * s, c], o = [];
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) o.push(q[i * 3] * g[j] + q[i * 3 + 1] * g[3 + j] + q[i * 3 + 2] * g[6 + j]);
    return o;
  }
  function bola(c, x, y, e, rgb, g) {
    const r = (R + 0.8) * e;
    c.fillStyle = "rgba(0,0,12,.5)"; c.beginPath(); c.ellipse(x + 3 * e, y + 5 * e, r, r * 0.8, 0, 0, T); c.fill();
    Vida.luz(c, x, y, r * 3, rgb, 0.5); bola3d(c, x, y, r, "#fff", "#aeb8d6");
    c.fillStyle = "rgba(70,84,130,.42)";
    hoyuelos.forEach(function (p) { const z = g[6] * p[0] + g[7] * p[1] + g[8] * p[2]; if (z < 0.2) return; c.beginPath(); c.arc(x + (g[0] * p[0] + g[1] * p[1] + g[2] * p[2]) * r * 0.94, y + (g[3] * p[0] + g[4] * p[1] + g[5] * p[2]) * r * 0.94, 0.75 * z * e, 0, T); c.fill(); });
    c.strokeStyle = "rgb(" + rgb + ")"; c.lineWidth = 1.1; c.beginPath(); c.arc(x, y, r, 0, T); c.stroke();
    c.fillStyle = "rgba(255,255,255,.95)"; c.beginPath(); c.arc(x - r * 0.35, y - r * 0.4, r * 0.24, 0, T); c.fill();
  }
  function bandera(c, x, y, t) {
    c.strokeStyle = "rgba(0,0,12,.4)"; c.lineWidth = 3; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 24, y + 15); c.stroke();
    const p = c.createLinearGradient(x - 1.6, 0, x + 1.6, 0); p.addColorStop(0, "#fff"); p.addColorStop(1, "#8a93b8"); c.fillStyle = p; c.fillRect(x - 1.5, y - 42, 3, 42); bola3d(c, x, y - 43, 2.6, "#fff4c0", "#c87a00");
    const g = c.createLinearGradient(x, 0, x + 28, 0); [0, 0.3, 0.55, 0.8, 1].forEach(function (k, i) { g.addColorStop(k, i % 2 ? "#ff7ab0" : "#e01a6a"); }); c.fillStyle = g; c.beginPath(); c.moveTo(x + 1, y - 41);
    for (let u = 0; u <= 27; u += 3) c.lineTo(x + 1 + u, y - 41 + u * 0.28 + Math.sin(t / 8 - u / 5) * u * 0.09); for (let u = 27; u >= 0; u -= 3) c.lineTo(x + 1 + u, y - 23 - u * 0.36 + Math.sin(t / 8 - u / 5) * u * 0.09); c.fill();
  }
  return { fondo: fondo, agua: agua, rebotador: rebotador, portal: portal, bloque: bloque, molino: molino, bola: bola, rodar: rodar, sinGiro: sinGiro, bandera: bandera };
})();
