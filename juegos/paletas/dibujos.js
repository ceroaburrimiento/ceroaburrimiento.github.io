/* =========================================================
   PALETAS NEÓN · DIBUJOS
   Mesa de cristal con circuitos dentro, bandas de metal con tubos de luz,
   paletas con volumen y bola de plasma. Se pinta una vez y luego se copia.
   ========================================================= */

const PaletasDibujos = (function () {
  const T = Math.PI * 2;
  const ROSA = "255,61,139", CIAN = "51,240,255";

  function mesa(ancho, alto, banda) {
    return Vida.dibujo(ancho, alto, function (c) {
      const r = Vida.azar(41), m = alto / 2;
      const f = c.createLinearGradient(0, 0, 0, alto);
      f.addColorStop(0, "#3a0d3c"); f.addColorStop(0.3, "#170c34"); f.addColorStop(0.5, "#0b0d28"); f.addColorStop(0.7, "#0a1a3a"); f.addColorStop(1, "#063a52");
      c.fillStyle = f; c.fillRect(0, 0, ancho, alto);
      // Panal bajo el cristal: cada celda con su brillo
      const R = 15, h = R * Math.sqrt(3);
      for (let y = -1; y * h * 0.5 < alto + h; y++) for (let x = -1; x * R * 3 < ancho + R * 3; x++) {
        const px = x * R * 3 + (y % 2 ? R * 1.5 : 0), py = y * h * 0.5, rgb = py < m ? ROSA : CIAN, cerca = Math.abs(py - m) / m;
        c.beginPath(); for (let i = 0; i < 6; i++) { const a = i * T / 6; c.lineTo(px + Math.cos(a) * (R - 1), py + Math.sin(a) * (R - 1)); } c.closePath();
        const g = c.createLinearGradient(px - R, py - R, px + R, py + R); g.addColorStop(0, "rgba(255,255,255," + r(0.02, 0.075) + ")"); g.addColorStop(1, "rgba(0,0,20,.26)");
        c.fillStyle = g; c.fill();
        c.strokeStyle = "rgba(" + rgb + "," + (0.05 + cerca * 0.15) + ")"; c.lineWidth = 0.8; c.stroke();
        if (r() < 0.05) { c.fillStyle = "rgba(" + rgb + ",.2)"; c.fill(); }
      }
      // Circuitos
      c.lineWidth = 1.2;
      for (let i = 0; i < 24; i++) {
        let x = r(20, ancho - 20), y = r(20, alto - 20); const rgb = y < m ? ROSA : CIAN;
        c.strokeStyle = "rgba(" + rgb + ",.24)"; c.beginPath(); c.moveTo(x, y);
        for (let k = 0; k < 3; k++) { if (k % 2) x += r(-50, 50); else y += r(-36, 36); c.lineTo(x, y); } c.stroke();
        c.fillStyle = "rgba(" + rgb + ",.6)"; c.beginPath(); c.arc(x, y, 1.8, 0, T); c.fill();
      }
      // Líneas del campo, grabadas en el cristal
      function lineas(color, grueso) {
        c.strokeStyle = color; c.lineWidth = grueso;
        c.beginPath(); c.moveTo(banda, m); c.lineTo(ancho - banda, m); c.stroke();
        c.beginPath(); c.arc(ancho / 2, m, 50, 0, T); c.stroke();
        [0, alto].forEach(function (y) { c.beginPath(); c.arc(ancho / 2, y, 84, y ? Math.PI : 0, y ? T : Math.PI); c.stroke(); });
      }
      lineas("rgba(150,130,255,.16)", 9); lineas("rgba(170,160,255,.3)", 4); lineas("rgba(240,240,255,.75)", 1.3);
      // Reflejo del cristal en diagonal
      c.save(); c.globalCompositeOperation = "lighter";
      [[-40, 90, 0.075], [150, 34, 0.055], [250, 120, 0.04]].forEach(function (b) { const g = c.createLinearGradient(b[0], 0, b[0] + b[1], 0); g.addColorStop(0, "rgba(200,220,255,0)"); g.addColorStop(0.5, "rgba(200,220,255," + b[2] + ")"); g.addColorStop(1, "rgba(200,220,255,0)"); c.fillStyle = g; c.setTransform(2, 0, -1.1, 2, 420, 0); c.fillRect(b[0], 0, b[1], alto); });
      c.restore();
      const v = c.createRadialGradient(ancho / 2, m, 120, ancho / 2, m, 340); v.addColorStop(0, "rgba(0,0,16,0)"); v.addColorStop(1, "rgba(0,0,16,.55)"); c.fillStyle = v; c.fillRect(0, 0, ancho, alto);
      // Bandas de metal con tornillos y tubo de luz
      [0, 1].forEach(function (d) {
        c.save(); if (d) { c.translate(ancho, 0); c.scale(-1, 1); }
        const s = c.createLinearGradient(banda, 0, banda + 12, 0); s.addColorStop(0, "rgba(0,0,12,.6)"); s.addColorStop(1, "rgba(0,0,12,0)"); c.fillStyle = s; c.fillRect(banda, 0, 12, alto);
        const g = c.createLinearGradient(0, 0, banda, 0); g.addColorStop(0, "#2a2d4e"); g.addColorStop(0.35, "#8f98c6"); g.addColorStop(0.6, "#4c5280"); g.addColorStop(1, "#15172e"); c.fillStyle = g; c.fillRect(0, 0, banda, alto);
        for (let y = 20; y < alto; y += 52) { c.fillStyle = "#15172e"; c.beginPath(); c.arc(banda * 0.4, y, 1.9, 0, T); c.fill(); c.fillStyle = "rgba(255,255,255,.7)"; c.beginPath(); c.arc(banda * 0.36, y - 0.6, 0.8, 0, T); c.fill(); }
        const t = c.createLinearGradient(0, 0, 0, alto); t.addColorStop(0, "#ff5a9d"); t.addColorStop(0.46, "#b06bff"); t.addColorStop(0.54, "#7d8bff"); t.addColorStop(1, "#4df3ff"); c.fillStyle = t; c.fillRect(banda - 2, 0, 2, alto);
        c.restore();
      });
    });
  }

  // Paleta: cápsula de metal con núcleo de luz. `an` es su ancho de choque
  function paleta(c, x, y, an, al, rgb, brillo, haciaArriba) {
    const s = haciaArriba ? 1 : -1, w = an / 2, h = al / 2;
    c.save(); c.translate(x, y);
    // Reflejo en el cristal y sombra
    c.globalAlpha = 0.3; c.fillStyle = "rgb(" + rgb + ")"; Vida.redondo(c, -w + 4, s * 13 - 3, an - 8, 6, 3); c.fill(); c.globalAlpha = 1;
    c.fillStyle = "rgba(0,0,14,.55)"; Vida.redondo(c, -w - 1, -h + 4, an + 4, al + 3, h + 1); c.fill();
    Vida.luz(c, -w * 0.5, 0, 34 + brillo * 16, rgb, 0.5 + brillo * 0.5); Vida.luz(c, w * 0.5, 0, 34 + brillo * 16, rgb, 0.5 + brillo * 0.5);
    let g = c.createLinearGradient(0, -h - 1, 0, h + 1); g.addColorStop(0, "#f4f6ff"); g.addColorStop(0.28, "#8d95c0"); g.addColorStop(0.7, "#3a3f66"); g.addColorStop(1, "#14162c");
    c.fillStyle = g; Vida.redondo(c, -w, -h, an, al, h); c.fill();
    c.strokeStyle = "rgba(6,6,22,.9)"; c.lineWidth = 1; c.stroke();
    g = c.createLinearGradient(0, -h * 0.6, 0, h * 0.6); g.addColorStop(0, "#fff"); g.addColorStop(0.35, "rgb(" + rgb + ")"); g.addColorStop(1, "rgba(" + rgb + ",.72)");
    c.fillStyle = g; Vida.redondo(c, -w + 8, -h * 0.5, an - 16, al * 0.5, h * 0.5); c.fill();
    if (brillo > 0.02) { c.fillStyle = "rgba(255,255,255," + brillo * 0.8 + ")"; c.fill(); }
    // Topes de goma en las puntas
    [-1, 1].forEach(function (l) { c.fillStyle = "#14162c"; c.beginPath(); c.arc(l * (w - h), 0, h * 0.62, 0, T); c.fill(); c.fillStyle = "rgb(" + rgb + ")"; c.beginPath(); c.arc(l * (w - h), 0, h * 0.32, 0, T); c.fill(); });
    c.restore();
  }

  const bolas = {};
  function bola(c, x, y, r, rgb, giro) {
    c.fillStyle = "rgba(0,0,14,.5)"; c.beginPath(); c.ellipse(x + 3, y + 6, r, r * 0.8, 0, 0, T); c.fill();
    Vida.luz(c, x, y, r * 4.2, rgb, 0.85);
    const d = bolas[rgb] || (bolas[rgb] = Vida.dibujo(24, 24, function (b) {
      const g = b.createRadialGradient(9, 8, 0.5, 12, 12, 11); g.addColorStop(0, "#fff"); g.addColorStop(0.45, "#fdfdff"); g.addColorStop(0.8, "rgb(" + rgb + ")"); g.addColorStop(1, "rgba(" + rgb + ",.75)");
      b.fillStyle = g; b.beginPath(); b.arc(12, 12, 11, 0, T); b.fill();
      b.strokeStyle = "rgba(" + rgb + ",.9)"; b.lineWidth = 1.6; b.beginPath(); b.ellipse(12, 12, 10, 4, 0.5, 0, T); b.stroke(); // anillo: se nota el giro
    }, 3));
    Vida.poner(c, d, x, y, giro, r / 11);
  }

  // Premios que salen en mitad de la mesa
  const PREMIOS = {
    grande: { rgb: "45,252,155", texto: "¡Paleta grande!" },
    mini: { rgb: "255,176,32", texto: "¡Rival pequeño!" },
  };
  function premio(c, p, reloj) {
    const k = PREMIOS[p.tipo], e = Math.min(1, p.t / 14) * (1 + Math.sin(reloj / 9) * 0.05);
    Vida.luz(c, p.x, p.y, 40 * e, k.rgb, 0.75);
    c.save(); c.translate(p.x, p.y); c.scale(e, e);
    c.save(); c.rotate(reloj / 40); c.strokeStyle = "rgb(" + k.rgb + ")"; c.lineWidth = 2; c.setLineDash([9, 6]); c.beginPath(); c.arc(0, 0, 20, 0, T); c.stroke(); c.restore();
    const g = c.createRadialGradient(-5, -6, 1, 0, 0, 16); g.addColorStop(0, "rgba(255,255,255,.95)"); g.addColorStop(0.4, "rgba(" + k.rgb + ",.8)"); g.addColorStop(1, "rgba(" + k.rgb + ",.35)"); c.fillStyle = g; c.beginPath(); c.arc(0, 0, 15, 0, T); c.fill();
    c.strokeStyle = c.fillStyle = "#0a0918"; c.lineWidth = 2.6; c.lineCap = c.lineJoin = "round"; c.beginPath();
    const s = p.tipo === "grande" ? 1 : -1; // flechas hacia fuera o hacia dentro
    [-1, 1].forEach(function (l) { const punta = s > 0 ? 9 : 3; c.moveTo(l * 2.5, 0); c.lineTo(l * 9.5, 0); c.moveTo(l * (punta - s * 3.4), -3.6); c.lineTo(l * punta, 0); c.lineTo(l * (punta - s * 3.4), 3.6); }); c.stroke();
    c.restore();
  }

  return { mesa: mesa, paleta: paleta, bola: bola, premio: premio, PREMIOS: PREMIOS, ROSA: ROSA, CIAN: CIAN };
})();
