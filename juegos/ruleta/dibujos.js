/* =========================================================
   Dibujos de la Ruleta (lienzo de 400 x 400)
     Rueda.pintar(ctx, {angulo, bola:{a, f, alto, cola}, numero, color})
     Rueda.rehacer()  → vuelve a dibujar los números (al cargar la letra)
   El cuenco de madera y la luz no giran; los números y la torre, sí.
   ========================================================= */
const Rueda = (function () {
  const TAU = Math.PI * 2, PASO = TAU / 37, C = 200;
  const COL = { rojo: ["#ff5a68", "#c3132c"], negro: ["#3c3a55", "#14131f"], verde: ["#3fe08d", "#0c8a4c"] };
  let cuenco, disco, torre;
  function oro(c, x, y, r) { const g = c.createLinearGradient(x - r, y - r, x + r, y + r); g.addColorStop(0, "#fff4c0"); g.addColorStop(0.35, "#f3bb3c"); g.addColorStop(0.6, "#9c6712"); g.addColorStop(1, "#ffdf85"); return g; }
  function aro(c, r, w) { c.beginPath(); c.arc(C, C, r, 0, TAU); c.strokeStyle = oro(c, C, C, r); c.lineWidth = w; c.stroke(); }

  function hacer() {
    cuenco = Vida.dibujo(400, 400, function (c) {
      const g = c.createRadialGradient(C, C, 150, C, C, 198); g.addColorStop(0, "#2a1206"); g.addColorStop(0.3, "#6e3817"); g.addColorStop(0.62, "#a45a26"); g.addColorStop(0.8, "#7a3f1a"); g.addColorStop(1, "#3a1b0a");
      c.beginPath(); c.arc(C, C, 198, 0, TAU); c.fillStyle = g; c.fill(); c.save(); c.clip();
      const r = Vida.azar(12); for (let i = 0; i < 130; i++) { c.strokeStyle = r() < 0.5 ? "rgba(40,14,2," + r(0.08, 0.3) + ")" : "rgba(255,205,140," + r(0.04, 0.15) + ")"; c.lineWidth = r(0.5, 1.6); const a = r(0, TAU); c.beginPath(); c.arc(C, C, r(158, 198), a, a + r(0.2, 1)); c.stroke(); }
      const l = c.createLinearGradient(40, 20, 360, 390); l.addColorStop(0, "rgba(255,240,205,.5)"); l.addColorStop(0.35, "rgba(255,240,205,0)"); l.addColorStop(0.7, "rgba(0,0,0,0)"); l.addColorStop(1, "rgba(0,0,0,.45)"); c.fillStyle = l; c.fillRect(0, 0, 400, 400); c.restore();
      aro(c, 196, 3.5); c.beginPath(); c.arc(C, C, 177, 0, TAU); c.strokeStyle = "rgba(0,0,0,.35)"; c.lineWidth = 9; c.stroke(); // carril de la bola
      for (let i = 0; i < 8; i++) { c.save(); c.translate(C, C); c.rotate(i * TAU / 8 + 0.2); c.translate(165, 0); if (i % 2) c.rotate(Math.PI / 2); c.beginPath(); c.moveTo(-9, 0); c.lineTo(0, -4); c.lineTo(9, 0); c.lineTo(0, 4); c.closePath(); c.fillStyle = "rgba(0,0,0,.4)"; c.translate(1, 2); c.fill(); c.translate(-1, -2); c.fillStyle = oro(c, 0, 0, 6); c.fill(); c.restore(); }
    });
    disco = Vida.dibujo(400, 400, function (c) {
      ORDEN.forEach(function (n, i) {
        const a = -Math.PI / 2 + i * PASO - PASO / 2, col = COL[colorDe(n)];
        const g = c.createRadialGradient(C, C, 88, C, C, 154); g.addColorStop(0, col[1]); g.addColorStop(0.42, col[1]); g.addColorStop(0.44, col[0]); g.addColorStop(1, col[1]);
        c.beginPath(); c.moveTo(C, C); c.arc(C, C, 153, a, a + PASO); c.closePath(); c.fillStyle = g; c.fill();
        c.save(); c.translate(C, C); c.rotate(a + PASO / 2); c.translate(137, 0); c.rotate(Math.PI / 2); c.fillStyle = "#fff"; c.font = '900 17px "Exo 2", "Trebuchet MS", sans-serif'; c.textAlign = "center"; c.textBaseline = "middle"; c.shadowColor = "rgba(0,0,0,.6)"; c.shadowBlur = 3; c.fillText(n, 0, 1); c.restore();
      });
      // Huecos de las casillas: hondos y con separadores de metal
      const s = c.createRadialGradient(C, C, 88, C, C, 122); s.addColorStop(0, "rgba(0,0,0,.6)"); s.addColorStop(0.5, "rgba(0,0,0,.1)"); s.addColorStop(1, "rgba(0,0,0,.5)"); c.beginPath(); c.arc(C, C, 122, 0, TAU); c.fillStyle = s; c.fill();
      for (let i = 0; i < 37; i++) { c.save(); c.translate(C, C); c.rotate(-Math.PI / 2 + (i - 0.5) * PASO); c.fillStyle = "rgba(0,0,0,.45)"; c.fillRect(90, 0.6, 32, 2); c.fillStyle = "#f7dc93"; c.fillRect(90, -0.9, 63, 1.6); c.restore(); }
      aro(c, 154, 3); aro(c, 122, 2.4);
      const m = c.createRadialGradient(C, C, 10, C, C, 91); m.addColorStop(0, "#c07a3a"); m.addColorStop(0.7, "#7d4319"); m.addColorStop(1, "#43200a"); c.beginPath(); c.arc(C, C, 90, 0, TAU); c.fillStyle = m; c.fill();
      c.save(); c.clip(); const r = Vida.azar(4); for (let i = 0; i < 16; i++) { c.save(); c.translate(C, C); c.rotate(i * TAU / 16); c.fillStyle = i % 2 ? "rgba(35,12,0,.32)" : "rgba(255,210,150,.1)"; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, 90, 0, TAU / 16); c.fill(); for (let k = 0; k < 5; k++) { c.strokeStyle = "rgba(30,10,0,.2)"; c.lineWidth = 0.8; const q = r(0, 0.39); c.beginPath(); c.moveTo(Math.cos(q) * 20, Math.sin(q) * 20); c.lineTo(Math.cos(q) * 90, Math.sin(q) * 90); c.stroke(); } c.restore(); } c.restore();
      aro(c, 90, 3.5);
    });
    torre = Vida.dibujo(150, 150, function (c) {
      c.translate(75, 75); for (let i = 0; i < 4; i++) { c.save(); c.rotate(i * TAU / 4); c.fillStyle = "rgba(0,0,0,.35)"; Vida.redondo(c, 0, 0, 60, 9, 4); c.fill(); const g = c.createLinearGradient(0, -5, 0, 5); g.addColorStop(0, "#fff0b5"); g.addColorStop(0.5, "#e3a52c"); g.addColorStop(1, "#7d500b"); c.fillStyle = g; Vida.redondo(c, 0, -4.5, 58, 9, 4.5); c.fill(); const b = c.createRadialGradient(57, -3, 1, 60, 0, 10); b.addColorStop(0, "#fffbe4"); b.addColorStop(0.5, "#efb537"); b.addColorStop(1, "#7d500b"); c.fillStyle = b; c.beginPath(); c.arc(60, 0, 9, 0, TAU); c.fill(); c.restore(); }
    });
  }

  function pintar(c, e) {
    if (!cuenco) hacer();
    c.clearRect(0, 0, 400, 400); Vida.poner(c, cuenco, C, C); Vida.poner(c, disco, C, C, e.angulo); 
    // Luz fija de la lámpara sobre la rueda
    const l = c.createLinearGradient(90, 70, 310, 330); l.addColorStop(0, "rgba(255,255,255,.26)"); l.addColorStop(0.4, "rgba(255,255,255,0)"); l.addColorStop(0.65, "rgba(0,0,0,0)"); l.addColorStop(1, "rgba(0,0,0,.34)"); c.beginPath(); c.arc(C, C, 154, 0, TAU); c.fillStyle = l; c.fill();
    if (e.bola) {
      const b = e.bola, R = 198;
      if (b.cola > 0.03) for (let i = 9; i > 0; i--) { const a = b.a + i * 0.045 * b.cola * 2; c.fillStyle = "rgba(255,255,255," + 0.045 * (10 - i) * b.cola + ")"; c.beginPath(); c.arc(C + Math.cos(a) * R * b.f, C + Math.sin(a) * R * b.f, 7.5 - i * 0.4, 0, TAU); c.fill(); }
      const x = C + Math.cos(b.a) * R * b.f, y = C + Math.sin(b.a) * R * b.f, r = 8 + b.alto * 5, s = 2 + b.alto * 13;
      c.fillStyle = "rgba(0,0,0," + (0.5 - b.alto * 0.25) + ")"; c.beginPath(); c.arc(x + s * 0.7, y + s, r, 0, TAU); c.fill();
      const g = c.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r); g.addColorStop(0, "#fff"); g.addColorStop(0.55, "#e9e9f5"); g.addColorStop(1, "#8f90ab"); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
    }
    if (e.numero === null || e.numero === undefined) {
      Vida.poner(c, torre, C, C, e.angulo); const p = c.createRadialGradient(C - 8, C - 10, 2, C, C, 27); p.addColorStop(0, "#fffbe4"); p.addColorStop(0.45, "#f0b535"); p.addColorStop(1, "#6e4508"); c.fillStyle = "rgba(0,0,0,.35)"; c.beginPath(); c.arc(C + 3, C + 6, 26, 0, TAU); c.fill(); c.fillStyle = p; c.beginPath(); c.arc(C, C, 25, 0, TAU); c.fill(); c.strokeStyle = "rgba(110,69,8,.7)"; c.lineWidth = 2; c.beginPath(); c.arc(C, C, 13, 0, TAU); c.stroke();
    } else {
      const k = COL[e.color], g = c.createRadialGradient(C - 20, C - 30, 5, C, C, 70); g.addColorStop(0, k[0]); g.addColorStop(1, k[1]); Vida.luz(c, C, C, 120, e.color === "rojo" ? "255,80,100" : e.color === "verde" ? "80,255,160" : "190,180,255", 0.7);
      c.fillStyle = g; c.beginPath(); c.arc(C, C, 66, 0, TAU); c.fill(); aro(c, 66, 6); c.fillStyle = "#fff"; c.font = '900 74px "Exo 2", "Trebuchet MS", sans-serif'; c.textAlign = "center"; c.textBaseline = "middle"; c.shadowColor = "rgba(0,0,0,.5)"; c.shadowOffsetY = 6; c.shadowBlur = 5; c.fillText(e.numero, C, C + 4); c.shadowColor = "transparent"; c.shadowOffsetY = c.shadowBlur = 0;
    }
    // Puntero
    c.beginPath(); c.moveTo(C - 13, 3); c.lineTo(C + 13, 3); c.lineTo(C, 27); c.closePath(); c.lineJoin = "round"; c.fillStyle = "#33f0ff"; c.strokeStyle = "#06263a"; c.lineWidth = 4; c.stroke(); c.fill();
  }
  return { pintar: pintar, rehacer: function () { cuenco = null; } };
})();
