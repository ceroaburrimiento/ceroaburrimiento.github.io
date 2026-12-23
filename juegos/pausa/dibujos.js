/* =========================================================
   PAUSA LA BOLA · DIBUJOS
   Cuatro mundos (cambian cada 5 niveles), el hoyo y la bola.
   ========================================================= */
const PausaDibujos = (function () {
  const W = 400, H = 600, T = Math.PI * 2;

  function manchas(c, r, cuantas, colores, min, max) {
    for (let i = 0; i < cuantas; i++) {
      const x = r(0, W), y = r(0, H), t = r(min, max), g = c.createRadialGradient(x, y, 0, x, y, t);
      g.addColorStop(0, colores[i % colores.length]); g.addColorStop(1, "rgba(0,0,0,0)");
      c.fillStyle = g; c.fillRect(x - t, y - t, t * 2, t * 2);
    }
  }
  function base(c, colores) { const g = c.createLinearGradient(0, 0, W, H); colores.forEach(function (k, i) { g.addColorStop(i / (colores.length - 1), k); }); c.fillStyle = g; c.fillRect(0, 0, W, H); }
  function vineta(c, luz, sombra) { const v = c.createRadialGradient(W / 2, H * 0.45, 90, W / 2, H / 2, 400); v.addColorStop(0, luz); v.addColorStop(1, sombra); c.fillStyle = v; c.fillRect(0, 0, W, H); }

  function cosmos(c) {
    const r = Vida.azar(77); base(c, ["#44246e", "#301b5c", "#4a1d5e"]);
    manchas(c, r, 46, ["rgba(255,110,190,.12)", "rgba(10,4,40,.3)"], 25, 95);
    for (let i = 0; i < 24; i++) { // cráteres
      const x = r(20, W - 20), y = r(20, H - 20), t = r(5, 19);
      c.fillStyle = "rgba(12,4,40,.3)"; c.beginPath(); c.ellipse(x, y, t, t * 0.8, 0, 0, T); c.fill();
      c.strokeStyle = "rgba(230,190,255,.2)"; c.lineWidth = 1.3; c.beginPath(); c.ellipse(x, y + 0.8, t, t * 0.8, 0, 0.2, 2.9); c.stroke();
      c.strokeStyle = "rgba(6,0,24,.45)"; c.beginPath(); c.ellipse(x, y, t, t * 0.8, 0, 3.4, 6); c.stroke();
    }
    Vida.grano(c, W, H, 2600, "rgba(255,220,255,.13)", "rgba(0,0,20,.25)", 1.7);
    for (let i = 0; i < 70; i++) Vida.luz(c, r(0, W), r(0, H), r(2, 5), i % 2 ? "90,240,255" : "255,120,210", 0.8);
    vineta(c, "rgba(220,170,255,.12)", "rgba(4,0,24,.62)");
  }
  function cesped(c) {
    const r = Vida.azar(12);
    for (let y = 0, f = 0; y < H; y += 50, f++) { c.fillStyle = f % 2 ? "#1f7a45" : "#17653a"; c.fillRect(0, y, W, 50); }
    for (let i = 0; i < 9000; i++) { const x = r(0, W), y = r(0, H), s = Math.floor(y / 50) % 2 ? 1 : -1; c.strokeStyle = ["rgba(150,255,160,.16)", "rgba(0,34,14,.28)", "rgba(215,255,150,.1)"][i % 3]; c.lineWidth = 0.9; c.beginPath(); c.moveTo(x, y); c.lineTo(x + s * r(0, 2), y - r(2, 6)); c.stroke(); }
    for (let i = 0; i < 34; i++) { const x = r(24, W - 24), y = r(24, H - 24); c.fillStyle = i % 3 ? "rgba(244,255,240,.75)" : "rgba(255,226,122,.75)"; for (let k = 0; k < 5; k++) { c.beginPath(); c.arc(x + Math.cos(k * 1.257) * 2, y + Math.sin(k * 1.257) * 2, 1.2, 0, T); c.fill(); } c.fillStyle = "#ffb020"; c.beginPath(); c.arc(x, y, 1, 0, T); c.fill(); }
    vineta(c, "rgba(210,255,170,.13)", "rgba(0,12,20,.6)");
  }
  function hielo(c) {
    const r = Vida.azar(31); base(c, ["#1c5f92", "#174a7c", "#0f3564"]);
    manchas(c, r, 40, ["rgba(150,235,255,.16)", "rgba(4,20,60,.28)"], 30, 110);
    for (let i = 0; i < 16; i++) { // grietas
      let x = r(0, W), y = r(0, H), a = r(0, T); const p = [[x, y]];
      for (let k = 0; k < 7; k++) { a += r(-0.7, 0.7); x += Math.cos(a) * r(12, 30); y += Math.sin(a) * r(12, 30); p.push([x, y]); }
      [["rgba(4,24,60,.4)", 2.4, 1.2], ["rgba(215,248,255,.34)", 1.1, 0]].forEach(function (q) { c.strokeStyle = q[0]; c.lineWidth = q[1]; c.beginPath(); p.forEach(function (z) { c.lineTo(z[0] + q[2], z[1] + q[2]); }); c.stroke(); });
    }
    for (let i = 0; i < 60; i++) { c.strokeStyle = "rgba(255,255,255,.13)"; c.lineWidth = 1; const x = r(0, W), y = r(0, H), l = r(14, 60); c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + l / 2, y - r(2, 12), x + l, y - r(-6, 10)); c.stroke(); }
    Vida.grano(c, W, H, 1600, "rgba(255,255,255,.24)", "rgba(0,14,50,.2)", 1.6);
    vineta(c, "rgba(200,245,255,.16)", "rgba(0,8,36,.62)");
  }
  function lava(c) {
    const r = Vida.azar(9); base(c, ["#3a1626", "#2a101f", "#421520"]);
    manchas(c, r, 36, ["rgba(255,110,40,.13)", "rgba(10,0,8,.4)"], 30, 100);
    for (let i = 0; i < 13; i++) { // ríos de lava finos
      let x = r(0, W), y = r(0, H), a = r(0, T); const p = [[x, y]];
      for (let k = 0; k < 8; k++) { a += r(-0.8, 0.8); x += Math.cos(a) * r(14, 32); y += Math.sin(a) * r(14, 32); p.push([x, y]); }
      c.lineJoin = c.lineCap = "round";
      [["rgba(255,80,20,.16)", 11], ["rgba(12,0,6,.7)", 5], ["rgba(255,106,30,.72)", 2.4], ["rgba(255,220,130,.6)", 0.9]].forEach(function (q) { c.strokeStyle = q[0]; c.lineWidth = q[1]; c.beginPath(); p.forEach(function (z) { c.lineTo(z[0], z[1]); }); c.stroke(); });
    }
    Vida.grano(c, W, H, 2600, "rgba(255,170,120,.12)", "rgba(0,0,0,.4)", 2);
    for (let i = 0; i < 40; i++) Vida.luz(c, r(0, W), r(0, H), r(2, 5), "255,150,60", 0.7);
    vineta(c, "rgba(255,150,90,.1)", "rgba(12,0,6,.66)");
  }

  const MUNDOS = [
    { pinta: cosmos, rgb: "51,240,255", ambiente: "#33f0ff" },
    { pinta: cesped, rgb: "255,226,63", ambiente: "#2dfc9b" },
    { pinta: hielo, rgb: "255,122,210", ambiente: "#7fd8ff" },
    { pinta: lava, rgb: "120,255,190", ambiente: "#ff8a3d" },
  ];
  const hechos = [];
  function suelo(c, i) { c.drawImage((hechos[i] || (hechos[i] = Vida.dibujo(W, H, MUNDOS[i].pinta))).c, 0, 0, W, H); }

  function esfera(c, x, y, r, claro, oscuro) { const g = c.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.05, x, y, r); g.addColorStop(0, claro); g.addColorStop(1, oscuro); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, T); c.fill(); }

  // Hoyo: agujero negro con borde de neón que gira despacio
  function hoyo(c, x, y, r, rgb, t, brillo) {
    Vida.luz(c, x, y, r * (3 + Math.sin(t * 0.06) * 0.25), rgb, 0.55 + brillo * 0.45);
    const g = c.createRadialGradient(x, y + r * 0.35, r * 0.1, x, y, r); g.addColorStop(0, "#000"); g.addColorStop(0.75, "#05030f"); g.addColorStop(1, "#1a1236"); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, T); c.fill();
    c.strokeStyle = "rgb(" + rgb + ")"; c.lineWidth = 3; c.beginPath(); c.arc(x, y, r + 1, 0, T); c.stroke();
    c.strokeStyle = "#fff"; c.lineWidth = 1.2; c.beginPath(); c.arc(x, y, r + 1, 0, T); c.stroke();
    c.save(); c.translate(x, y); c.rotate(t * 0.012); c.setLineDash([5, 7]); c.strokeStyle = "rgba(" + rgb + ",.8)"; c.lineWidth = 2; c.beginPath(); c.arc(0, 0, r + 8, 0, T); c.stroke(); c.restore();
  }

  // Bola de golf con hoyuelos que ruedan
  const puntos = []; for (let i = 0; i < 40; i++) { const y = 1 - (i + 0.5) / 20, z = Math.sqrt(1 - y * y), a = i * 2.39996; puntos.push([Math.cos(a) * z, y, Math.sin(a) * z]); }
  let giro = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  function rodar(dx, dy, r) {
    const d = Math.hypot(dx, dy); if (d < 0.01 || d > 60) return;
    const a = d / r, c = Math.cos(a), s = Math.sin(a), k = 1 - c, x = -dy / d, y = dx / d, q = [c + x * x * k, x * y * k, y * s, y * x * k, c + y * y * k, -x * s, -y * s, x * s, c], g = giro, o = [];
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) o.push(q[i * 3] * g[j] + q[i * 3 + 1] * g[3 + j] + q[i * 3 + 2] * g[6 + j]);
    giro = o;
  }
  function bola(c, x, y, r, rgb, senuelo) {
    c.fillStyle = "rgba(0,0,12,.45)"; c.beginPath(); c.ellipse(x + r * 0.3, y + r * 0.5, r, r * 0.8, 0, 0, T); c.fill();
    Vida.luz(c, x, y, r * 2.8, senuelo ? "255,60,90" : "255,255,255", 0.4);
    esfera(c, x, y, r, senuelo ? "#ffd0d8" : "#fff", senuelo ? "#d3123e" : "#aeb8d6");
    if (senuelo) { c.strokeStyle = "#fff"; c.lineCap = "round"; c.lineWidth = r * 0.26; const k = r * 0.36; c.beginPath(); c.moveTo(x - k, y - k); c.lineTo(x + k, y + k); c.moveTo(x + k, y - k); c.lineTo(x - k, y + k); c.stroke(); return; }
    const g = giro; c.fillStyle = "rgba(70,84,130,.42)";
    puntos.forEach(function (p) { const z = g[6] * p[0] + g[7] * p[1] + g[8] * p[2]; if (z < 0.2) return; c.beginPath(); c.arc(x + (g[0] * p[0] + g[1] * p[1] + g[2] * p[2]) * r * 0.92, y + (g[3] * p[0] + g[4] * p[1] + g[5] * p[2]) * r * 0.92, r * 0.09 * z, 0, T); c.fill(); });
    c.strokeStyle = "rgb(" + rgb + ")"; c.lineWidth = 1.2; c.beginPath(); c.arc(x, y, r, 0, T); c.stroke();
    c.fillStyle = "rgba(255,255,255,.95)"; c.beginPath(); c.arc(x - r * 0.35, y - r * 0.4, r * 0.22, 0, T); c.fill();
  }

  // Nube que tapa el camino
  const nubeHecha = Vida.dibujo(110, 80, function (c) {
    [[36, 48, 21], [58, 36, 26], [78, 48, 20], [56, 52, 22]].forEach(function (p) { c.fillStyle = "rgba(20,10,50,.55)"; c.beginPath(); c.arc(p[0] + 2, p[1] + 6, p[2], 0, T); c.fill(); });
    [[36, 48, 21], [78, 48, 20], [56, 52, 22], [58, 36, 26]].forEach(function (p) { esfera(c, p[0], p[1], p[2], "#ffffff", "#b9bfe6"); });
  });
  function nube(c, x, y, t, i) { Vida.poner(c, nubeHecha, x + Math.sin(t * 0.03 + i * 2) * 3, y + Math.cos(t * 0.024 + i) * 2, 0, 0.92); }

  function marco(c, rgb) {
    c.strokeStyle = "rgba(" + rgb + ",.22)"; c.lineWidth = 9; Vida.redondo(c, 9, 9, W - 18, H - 18, 18); c.stroke();
    c.strokeStyle = "rgba(" + rgb + ",.95)"; c.lineWidth = 2.4; c.stroke();
  }
  return { W: W, H: H, MUNDOS: MUNDOS, suelo: suelo, hoyo: hoyo, bola: bola, rodar: rodar, nube: nube, marco: marco, esfera: esfera };
})();
