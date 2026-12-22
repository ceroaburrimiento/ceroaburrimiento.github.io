/* =========================================================
   MINI FÚTBOL · DIBUJOS
   Césped con textura, vallas con luces, porterías con red que se
   mueve, futbolistas vistos desde arriba y balón que rueda de verdad.
   ========================================================= */

const FutbolDibujos = (function () {
  const T = Math.PI * 2;

  /* ---------- Césped (se pinta una vez) ---------- */
  function campo(o) { // o: ancho, alto, borde, posteIzq, posteDer
    return Vida.dibujo(o.ancho, o.alto, function (c, an, al) {
      const r = Vida.azar(19), ar = o.borde, ab = al - o.borde, mitad = al / 2;
      // Pista oscura detrás de las porterías
      const p = c.createLinearGradient(0, 0, 0, al); p.addColorStop(0, "#1b2136"); p.addColorStop(0.5, "#0c1020"); p.addColorStop(1, "#1b2136");
      c.fillStyle = p; c.fillRect(0, 0, an, al);
      // Hierba en franjas, segada en dos sentidos
      const franjas = 10, h = (ab - ar) / franjas;
      for (let i = 0; i < franjas; i++) {
        const g = c.createLinearGradient(0, ar + i * h, 0, ar + (i + 1) * h);
        const claro = i % 2;
        g.addColorStop(0, claro ? "#1f8a4c" : "#15703b"); g.addColorStop(1, claro ? "#1a7f45" : "#126535");
        c.fillStyle = g; c.fillRect(0, ar + i * h, an, h + 0.5);
      }
      c.save(); c.beginPath(); c.rect(0, ar, an, ab - ar); c.clip();
      c.lineWidth = 0.7;
      for (let i = 0; i < 9500; i++) { // briznas
        const x = r(0, an), y = r(ar, ab), sube = Math.floor((y - ar) / h) % 2 ? -1 : 1;
        c.strokeStyle = r() < 0.5 ? "rgba(150,255,170," + r(0.06, 0.2) + ")" : "rgba(0,36,20," + r(0.1, 0.32) + ")";
        c.beginPath(); c.moveTo(x, y); c.lineTo(x + r(-0.9, 0.9), y + sube * r(1.5, 4.2)); c.stroke();
      }
      // Zonas gastadas delante de las porterías y en el centro
      [[an / 2, ar + 26, 58, 20], [an / 2, ab - 26, 58, 20], [an / 2, mitad, 30, 20]].forEach(function (z) {
        for (let i = 0; i < 240; i++) { const a = r(0, T), d = Math.sqrt(r()); c.fillStyle = "rgba(150,120,60," + r(0.05, 0.2) + ")"; c.fillRect(z[0] + Math.cos(a) * d * z[2], z[1] + Math.sin(a) * d * z[3], r(1, 3), r(0.7, 1.8)); }
      });
      // Luz de los cuatro focos del estadio
      [[0, ar], [an, ar], [0, ab], [an, ab]].forEach(function (f) { const g = c.createRadialGradient(f[0], f[1], 0, f[0], f[1], 250); g.addColorStop(0, "rgba(225,255,235,.26)"); g.addColorStop(1, "rgba(225,255,235,0)"); c.fillStyle = g; c.fillRect(0, ar, an, ab - ar); });
      const v = c.createRadialGradient(an / 2, mitad, 90, an / 2, mitad, 330); v.addColorStop(0, "rgba(0,14,20,.16)"); v.addColorStop(1, "rgba(0,8,24,.42)"); c.fillStyle = v; c.fillRect(0, ar, an, ab - ar);
      c.restore();

      // Líneas de cal
      function lineas(color, grueso) {
        c.strokeStyle = color; c.fillStyle = color; c.lineWidth = grueso;
        c.strokeRect(3, ar, an - 6, ab - ar);
        c.beginPath(); c.moveTo(3, mitad); c.lineTo(an - 3, mitad); c.stroke();
        c.beginPath(); c.arc(an / 2, mitad, 48, 0, T); c.stroke();
        c.beginPath(); c.arc(an / 2, mitad, 3, 0, T); c.fill();
        [[ar, 1], [ab, -1]].forEach(function (l) {
          const y = l[0], s = l[1];
          c.strokeRect(an / 2 - 104, Math.min(y, y + s * 84), 208, 84);
          c.strokeRect(an / 2 - 78, Math.min(y, y + s * 34), 156, 34);
          c.beginPath(); c.arc(an / 2, y + s * 60, 2.6, 0, T); c.fill();
          c.beginPath(); c.arc(an / 2, y + s * 60, 42, s > 0 ? 0.6 : Math.PI + 0.6, s > 0 ? Math.PI - 0.6 : T - 0.6); c.stroke();
          c.beginPath(); c.arc(3, y, 12, s > 0 ? 0 : -Math.PI / 2, s > 0 ? Math.PI / 2 : 0); c.stroke();
          c.beginPath(); c.arc(an - 3, y, 12, s > 0 ? Math.PI / 2 : Math.PI, s > 0 ? Math.PI : Math.PI * 1.5); c.stroke();
        });
      }
      lineas("rgba(190,255,215,.16)", 7);
      lineas("rgba(244,255,248,.86)", 2.4);
      for (let i = 0; i < 1300; i++) { c.fillStyle = "rgba(24,110,60,.4)"; c.fillRect(r(0, an), r(ar, ab), r(0.5, 1.5), r(0.5, 1.5)); } // la cal se va gastando
      // Valla baja delante de la grada
      [[0, 1], [al - 7, -1]].forEach(function (b) { c.fillStyle = "#3a4568"; c.fillRect(0, b[0], an, 7); c.fillStyle = "rgba(255,255,255,.25)"; c.fillRect(0, b[0] + (b[1] > 0 ? 5.6 : 0), an, 1.4); });
    });
  }

  // Tira de luces que va pasando por las vallas
  const FRASE = 260;
  const tira = Vida.dibujo(FRASE, 16, function (c) {
    c.fillStyle = "#070a1c"; c.fillRect(0, 0, FRASE, 16);
    c.font = "900 11px 'Exo 2', sans-serif"; c.textAlign = "center"; c.fillStyle = "#33f0ff"; c.fillText("CERO ABURRIMIENTO", 72, 12);
    c.fillStyle = "#ff3d8b"; c.fillText("★ MINI FÚTBOL ★", 197, 12);
    c.fillStyle = "rgba(5,6,20,.45)"; for (let x = 0; x < FRASE; x += 2) c.fillRect(x, 0, 0.7, 16); for (let y = 0; y < 16; y += 2) c.fillRect(0, y, FRASE, 0.7);
  });

  /* ---------- Futbolistas ---------- */
  const sombra = Vida.dibujo(64, 64, function (c) { const g = c.createRadialGradient(32, 32, 2, 32, 32, 27); g.addColorStop(0, "rgba(0,10,12,.62)"); g.addColorStop(0.6, "rgba(0,10,12,.3)"); g.addColorStop(1, "rgba(0,10,12,0)"); c.fillStyle = g; c.fillRect(0, 0, 64, 64); }, 1);

  function camiseta(rgb, numero) { // tronco visto desde arriba, mirando hacia arriba
    return Vida.dibujo(54, 34, function (c) {
      c.translate(27, 17);
      const col = rgb.split(",").map(Number);
      const g = c.createLinearGradient(-20, -8, 20, 10); g.addColorStop(0, Vida.css(Vida.tono(col, 0.35))); g.addColorStop(0.5, Vida.css(col)); g.addColorStop(1, Vida.css(Vida.tono(col, -0.55)));
      c.fillStyle = "#070b18"; c.beginPath(); c.ellipse(0, 0, 21.5, 12.5, 0, 0, T); c.fill();
      c.fillStyle = g; c.beginPath(); c.ellipse(0, 0, 20, 11, 0, 0, T); c.fill();
      c.save(); c.clip();
      c.fillStyle = "rgba(255,255,255,.8)"; c.fillRect(-15, -12, 3, 24); c.fillRect(12, -12, 3, 24);
      c.strokeStyle = "rgba(0,0,0,.18)"; c.lineWidth = 1; for (let i = -2; i < 3; i++) { c.beginPath(); c.moveTo(i * 5, -11); c.quadraticCurveTo(i * 5 + 3, 0, i * 5 - 1, 11); c.stroke(); } // arrugas
      c.restore();
      c.fillStyle = "#fff"; c.font = "900 11px 'Exo 2', sans-serif"; c.textAlign = "center"; c.save(); c.translate(0, 9.8); c.scale(1, 0.72); c.fillText(numero, 0, 0); c.restore();
      c.strokeStyle = "rgba(255,255,255,.55)"; c.lineWidth = 1.3; c.beginPath(); c.ellipse(-2, -1, 17, 8.6, 0, Math.PI * 1.08, Math.PI * 1.6); c.stroke();
    }, 3);
  }

  function cabeza(pelo, piel) {
    return Vida.dibujo(24, 24, function (c) {
      c.translate(12, 12);
      c.fillStyle = "#0a0c18"; c.beginPath(); c.arc(0, 0, 9, 0, T); c.fill();
      c.fillStyle = piel; c.beginPath(); c.arc(0, -0.8, 8, 0, T); c.fill();
      c.beginPath(); c.arc(0, -8.4, 1.7, 0, T); c.fill(); // nariz
      const g = c.createRadialGradient(-2.4, -2, 0.5, 0, 1, 9); g.addColorStop(0, Vida.css(Vida.tono(pelo, 0.4))); g.addColorStop(1, Vida.css(Vida.tono(pelo, -0.4)));
      c.fillStyle = g; c.beginPath(); c.arc(0, 1, 7.9, Math.PI * 1.02, Math.PI * 1.98, true); c.quadraticCurveTo(3, -6.6, 0, -4.4); c.quadraticCurveTo(-4, -7, -7.8, 0.4); c.fill();
      c.strokeStyle = "rgba(255,255,255,.2)"; c.lineWidth = 0.8; for (let i = -2; i < 3; i++) { c.beginPath(); c.moveTo(i * 2.2, -3.4); c.quadraticCurveTo(i * 3, 2, i * 2, 7.4); c.stroke(); }
    }, 3);
  }
  const cabezas = [cabeza([70, 40, 26], "#e9b48c"), cabeza([24, 22, 34], "#b87a52"), cabeza([222, 176, 80], "#f2c6a0"), cabeza([150, 50, 24], "#eebc98"), cabeza([60, 60, 78], "#8a5636")];
  const equipos = {};
  function equipo(rgb, numero, cara) {
    const k = rgb + numero + cara;
    return equipos[k] || (equipos[k] = { rgb: rgb, camiseta: camiseta(rgb, numero), cabeza: cabezas[cara], piel: ["#e9b48c", "#b87a52", "#f2c6a0", "#eebc98", "#8a5636"][cara], css: "rgb(" + rgb + ")" });
  }

  // j: x, y, ang (hacia dónde mira), fase (zancada), prisa 0-1, patada 0-1
  function jugador(c, j, e, radio) {
    [[-7, -6], [7, -6], [-6, 8], [7, 8]].forEach(function (d) { c.globalAlpha = 0.5; Vida.poner(c, sombra, j.x + d[0], j.y + d[1]); });
    c.globalAlpha = 1;
    // Aro: marca hasta dónde llega de verdad
    Vida.luz(c, j.x, j.y, radio * 1.75, e.rgb, 0.42);
    c.strokeStyle = "rgba(" + e.rgb + ",.9)"; c.lineWidth = 2; c.beginPath(); c.arc(j.x, j.y, radio - 1, 0, T); c.stroke();
    c.save();
    c.translate(j.x, j.y);
    c.rotate(j.ang);
    const s = Math.sin(j.fase) * j.prisa, p = j.patada;
    // Piernas y botas
    [-1, 1].forEach(function (l) {
      const z = (l > 0 ? -s : s) * 12 - (l > 0 ? p * 19 : 0);
      c.lineCap = "round";
      c.strokeStyle = "#0a0c18"; c.lineWidth = 9; c.beginPath(); c.moveTo(l * 6, 2); c.lineTo(l * 6.5, z); c.stroke();
      c.strokeStyle = e.piel; c.lineWidth = 6.6; c.stroke();
      c.strokeStyle = "#f4f6ff"; c.lineWidth = 6.6; c.beginPath(); c.moveTo(l * 6.4, z * 0.7); c.lineTo(l * 6.5, z); c.stroke(); // media
      c.fillStyle = "#0a0c18"; Vida.redondo(c, l * 6.5 - 4.6, z - 9.4, 9.2, 13, 4.4); c.fill();
      c.fillStyle = e.css; Vida.redondo(c, l * 6.5 - 3.6, z - 8.4, 7.2, 11, 3.6); c.fill();
      c.fillStyle = "rgba(255,255,255,.75)"; c.fillRect(l * 6.5 - 1.9, z - 5.4, 3.8, 1); c.fillRect(l * 6.5 - 1.9, z - 3, 3.8, 1);
    });
    // Brazos
    [-1, 1].forEach(function (l) {
      const z = (l > 0 ? s : -s) * 11 + p * 6 * l;
      c.strokeStyle = "#0a0c18"; c.lineWidth = 8; c.beginPath(); c.moveTo(l * 17, 0); c.quadraticCurveTo(l * 25, 2 + z * 0.3, l * 21, -4 + z); c.stroke();
      c.strokeStyle = e.piel; c.lineWidth = 5.6; c.stroke();
    });
    c.rotate(s * 0.12);
    c.drawImage(e.camiseta.c, -24, -15, 48, 30);
    c.rotate(-s * 0.12);
    c.drawImage(e.cabeza.c, -11, -13, 22, 22);
    c.restore();
  }

  /* ---------- Balón: 12 pentágonos sobre una esfera que gira ---------- */
  const puntos = [], F = (1 + Math.sqrt(5)) / 2, N = Math.hypot(1, F);
  [-1, 1].forEach(function (a) { [-F, F].forEach(function (b) { puntos.push([0, a / N, b / N], [a / N, b / N, 0], [b / N, 0, a / N]); }); });
  const costuras = [];
  for (let i = 0; i < 12; i++) for (let k = i + 1; k < 12; k++) if (puntos[i][0] * puntos[k][0] + puntos[i][1] * puntos[k][1] + puntos[i][2] * puntos[k][2] > 0.4) costuras.push([i, k]);

  function rodar(vx, vy, radio) { // gira la esfera lo que toca según lo que ha rodado
    const d = Math.hypot(vx, vy);
    if (d < 0.001) return;
    const ang = d / radio, ex = -vy / d, ey = vx / d, co = Math.cos(ang), se = Math.sin(ang);
    for (const p of puntos) {
      const punto = (ex * p[0] + ey * p[1]) * (1 - co);
      const x = p[0] * co + ey * p[2] * se + ex * punto, y = p[1] * co - ex * p[2] * se + ey * punto, z = p[2] * co + (ex * p[1] - ey * p[0]) * se;
      const l = Math.hypot(x, y, z); p[0] = x / l; p[1] = y / l; p[2] = z / l;
    }
  }
  const esfera = Vida.dibujo(40, 40, function (c) { c.fillStyle = "#0a0f1c"; c.beginPath(); c.arc(20, 20, 18, 0, T); c.fill(); c.fillStyle = "#f7f9ff"; c.beginPath(); c.arc(20, 20, 16.6, 0, T); c.fill(); }, 3);
  const volumen = Vida.dibujo(40, 40, function (c) { const g = c.createRadialGradient(14, 13, 1, 20, 20, 17); g.addColorStop(0, "rgba(255,255,255,.75)"); g.addColorStop(0.3, "rgba(255,255,255,0)"); g.addColorStop(0.65, "rgba(20,40,80,.14)"); g.addColorStop(1, "rgba(6,16,50,.66)"); c.fillStyle = g; c.beginPath(); c.arc(20, 20, 16.7, 0, T); c.fill(); }, 3);

  function balon(c, x, y, r) {
    c.globalAlpha = 0.55; [[-4, -3], [5, 6]].forEach(function (d) { Vida.poner(c, sombra, x + d[0], y + d[1], 0, r / 25); }); c.globalAlpha = 1;
    const e = r / 16.6;
    Vida.poner(c, esfera, x, y, 0, e);
    const q = r * 0.96;
    c.strokeStyle = "rgba(60,70,100,.55)"; c.lineWidth = 0.9; c.beginPath();
    for (const k of costuras) { const a = puntos[k[0]], b = puntos[k[1]]; if (a[2] > 0.05 && b[2] > 0.05) { c.moveTo(x + a[0] * q, y + a[1] * q); c.lineTo(x + b[0] * q, y + b[1] * q); } }
    c.stroke();
    c.fillStyle = "#141a30";
    for (const p of puntos) if (p[2] > 0.08) { c.beginPath(); c.ellipse(x + p[0] * q * 0.95, y + p[1] * q * 0.95, r * 0.33 * Math.max(0.2, p[2]), r * 0.33, Math.atan2(p[1], p[0]), 0, T); c.fill(); }
    Vida.poner(c, volumen, x, y, 0, e);
  }

  /* ---------- Portería con red ---------- */
  // golpe = { x, f } : dónde y con qué fuerza ha dado el balón en la red
  function porteria(c, o, y, dir, rgb, golpe) {
    const x1 = o.posteIzq, x2 = o.posteDer, fondo = o.borde - 8;
    c.save();
    const g = c.createLinearGradient(0, y, 0, y + dir * fondo); g.addColorStop(0, "rgba(" + rgb + ",.42)"); g.addColorStop(1, "rgba(" + rgb + ",.1)");
    c.fillStyle = "#0b1f1c"; c.fillRect(x1, Math.min(y, y + dir * fondo), x2 - x1, fondo);
    c.fillStyle = g; c.fillRect(x1, Math.min(y, y + dir * fondo), x2 - x1, fondo);
    function red(x, k) { // k: 0 en la línea de gol, 1 al fondo
      const e = golpe.f * Math.exp(-((x - golpe.x) * (x - golpe.x)) / 700);
      return y + dir * (k * fondo + e * k);
    }
    c.strokeStyle = "rgba(255,255,255,.62)"; c.lineWidth = 0.9; c.beginPath();
    for (let x = x1; x <= x2 + 0.1; x += (x2 - x1) / 18) for (let k = 0; k < 4; k++) { c.moveTo(x, red(x, k / 4)); c.lineTo(x, red(x, (k + 1) / 4)); }
    for (let k = 1; k <= 4; k++) for (let x = x1; x < x2 - 0.1; x += (x2 - x1) / 18) { c.moveTo(x, red(x, k / 4)); c.lineTo(x + (x2 - x1) / 18, red(x + (x2 - x1) / 18, k / 4)); }
    c.stroke();
    // Palos de metal
    c.lineCap = "round"; c.lineJoin = "round";
    c.strokeStyle = "rgba(0,10,20,.5)"; c.lineWidth = 6; c.beginPath(); c.moveTo(x1 + 2, y + 3); c.lineTo(x2 + 2, y + 3); c.stroke();
    c.strokeStyle = "#8893b4"; c.lineWidth = 5.4; c.beginPath(); c.moveTo(x1, y + dir * fondo); c.lineTo(x1, y); c.lineTo(x2, y); c.lineTo(x2, y + dir * fondo); c.stroke();
    c.strokeStyle = "#fff"; c.lineWidth = 2.6; c.stroke();
    [x1, x2].forEach(function (x) { c.fillStyle = "#dfe6fb"; c.beginPath(); c.arc(x, y, 4.6, 0, T); c.fill(); c.fillStyle = "#fff"; c.beginPath(); c.arc(x - 1, y - 1, 2, 0, T); c.fill(); });
    c.restore();
    Vida.luz(c, x1, y, 26, rgb, 0.7); Vida.luz(c, x2, y, 26, rgb, 0.7);
  }

  return { campo: campo, tira: tira, FRASE: FRASE, equipo: equipo, jugador: jugador, balon: balon, rodar: rodar, porteria: porteria };
})();
