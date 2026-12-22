/* =========================================================
   SNAKE · DIBUJOS
   Cinco paisajes con textura (jardín, desierto, nieve, volcán y espacio),
   serpiente con escamas y frutas. Todo se pinta una vez y luego se copia.
   ========================================================= */

const SnakeDibujos = (function () {
  const T = Math.PI * 2;
  const TAM = 24, CASILLAS = 20, BORDE = 18, LADO = TAM * CASILLAS + BORDE * 2;

  function bola(c, x, y, r, claro, oscuro) {
    const g = c.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r);
    g.addColorStop(0, claro); g.addColorStop(1, oscuro);
    c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, T); c.fill();
  }

  /* ---------- Paisajes ---------- */
  const PAISAJES = [
    { nombre: "Jardín", desde: 0, a: [22, 82, 50], b: [28, 97, 58], muro: [30, 92, 48], pared: seto, suelo: function (c, r) {
      hojas(c, r, 5200, ["rgba(120,255,150,.17)", "rgba(0,30,14,.3)", "rgba(200,255,160,.12)"], 6);
      for (let i = 0; i < 34; i++) { // florecillas
        const x = r(BORDE + 6, LADO - BORDE - 6), y = r(BORDE + 6, LADO - BORDE - 6), k = ["#ff9ecb", "#fff2b0", "#b9c8ff"][i % 3];
        c.globalAlpha = 0.62; c.fillStyle = k; for (let p = 0; p < 5; p++) { c.beginPath(); c.arc(x + Math.cos(p * 1.257) * 2.1, y + Math.sin(p * 1.257) * 2.1, 1.35, 0, T); c.fill(); }
        c.fillStyle = "#ffb020"; c.beginPath(); c.arc(x, y, 1.1, 0, T); c.fill(); c.globalAlpha = 1;
      }
    } },
    { nombre: "Desierto", desde: 15, a: [150, 98, 52], b: [165, 110, 60], muro: [178, 112, 62], pared: bloques, suelo: function (c, r) {
      c.lineWidth = 1.1;
      for (let i = 0; i < 95; i++) { // ondas del viento en la arena
        const x = r(BORDE, LADO - 80), y = r(BORDE, LADO - BORDE), l = r(30, 95);
        [["rgba(70,34,10,.2)", 0], ["rgba(255,226,170,.2)", 1.3]].forEach(function (k) { c.strokeStyle = k[0]; c.beginPath(); c.moveTo(x, y + k[1]); c.bezierCurveTo(x + l * 0.3, y - 5 + k[1], x + l * 0.6, y + 5 + k[1], x + l, y + k[1]); c.stroke(); });
      }
      for (let i = 0; i < 46; i++) { const x = r(BORDE + 4, LADO - BORDE - 4), y = r(BORDE + 4, LADO - BORDE - 4), t = r(1, 2.8); c.fillStyle = "rgba(40,16,4,.35)"; c.beginPath(); c.ellipse(x + 1.2, y + 1.4, t * 1.2, t, 0, 0, T); c.fill(); bola(c, x, y, t, "#d9b083", "#7b4c28"); }
    } },
    { nombre: "Nieve", desde: 35, a: [120, 156, 196], b: [136, 172, 210], muro: [150, 196, 232], pared: bloques, suelo: function (c, r) {
      for (let i = 0; i < 26; i++) { const x = r(0, LADO), y = r(0, LADO), t = r(18, 46), g = c.createRadialGradient(x, y, 0, x, y, t); g.addColorStop(0, "rgba(255,255,255,.2)"); g.addColorStop(1, "rgba(255,255,255,0)"); c.fillStyle = g; c.fillRect(x - t, y - t, t * 2, t * 2); }
      c.strokeStyle = "rgba(30,64,110,.2)"; c.lineWidth = 1; for (let i = 0; i < 20; i++) grieta(c, r, r(BORDE, LADO - BORDE), r(BORDE, LADO - BORDE), 4);
      c.fillStyle = "#fff"; for (let i = 0; i < 260; i++) { c.globalAlpha = r(0.2, 0.85); const s = r(0.6, 1.8); c.fillRect(r(BORDE, LADO - BORDE), r(BORDE, LADO - BORDE), s, s); } c.globalAlpha = 1;
    } },
    { nombre: "Volcán", desde: 60, a: [44, 28, 34], b: [54, 34, 40], muro: [70, 40, 42], pared: bloques, suelo: function (c, r) {
      for (let i = 0; i < 240; i++) { c.fillStyle = r() < 0.5 ? "rgba(0,0,0,.24)" : "rgba(180,130,130,.09)"; c.beginPath(); c.ellipse(r(BORDE, LADO - BORDE), r(BORDE, LADO - BORDE), r(1, 7), r(1, 4), r(0, 3), 0, T); c.fill(); }
      for (let i = 0; i < 30; i++) { const x = r(BORDE, LADO - BORDE), y = r(BORDE, LADO - BORDE), s = 900 + i * 37; [["rgba(255,70,10,.13)", 7], ["rgba(255,110,20,.55)", 2.2], ["rgba(255,225,120,.75)", 0.8]].forEach(function (k) { c.strokeStyle = k[0]; c.lineWidth = k[1]; grieta(c, Vida.azar(s), x, y, 5); }); }
    } },
    { nombre: "Espacio", desde: 100, a: [26, 28, 62], b: [34, 36, 78], muro: [74, 80, 150], pared: bloques, suelo: function (c, r) {
      for (let y = 0; y < CASILLAS; y += 2) for (let x = 0; x < CASILLAS; x += 2) { // planchas con tornillos
        const px = BORDE + x * TAM, py = BORDE + y * TAM;
        c.strokeStyle = "rgba(140,160,255,.16)"; c.lineWidth = 1; c.strokeRect(px + 1.5, py + 1.5, TAM * 2 - 3, TAM * 2 - 3);
        c.fillStyle = "rgba(180,200,255,.32)"; [[5, 5], [43, 5], [5, 43], [43, 43]].forEach(function (t) { c.beginPath(); c.arc(px + t[0], py + t[1], 1.1, 0, T); c.fill(); });
        if (r() < 0.2) { c.fillStyle = r() < 0.5 ? "rgba(51,240,255,.35)" : "rgba(255,61,139,.35)"; c.fillRect(px + 12, py + 22, 24, 3); }
      }
    } },
  ];

  function hojas(c, r, n, colores, largo) {
    c.lineWidth = 0.9;
    for (let i = 0; i < n; i++) { const x = r(BORDE, LADO - BORDE), y = r(BORDE, LADO - BORDE); c.strokeStyle = colores[i % 3]; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + r(-1, 1), y - largo * 0.5, x + r(-2.4, 2.4), y - r(2, largo)); c.stroke(); }
  }
  function grieta(c, r, x, y, tramos) {
    c.beginPath(); c.moveTo(x, y); let a = r(0, T);
    for (let i = 0; i < tramos; i++) { a += r(-0.9, 0.9); x += Math.cos(a) * r(6, 15); y += Math.sin(a) * r(6, 15); c.lineTo(x, y); }
    c.stroke();
  }
  function alrededor(fn, paso) { for (let p = paso / 2; p < LADO; p += paso) { fn(p, BORDE / 2); fn(p, LADO - BORDE / 2); fn(BORDE / 2, p); fn(LADO - BORDE / 2, p); } }
  function seto(c, r, col) {
    c.fillStyle = "#06170c"; marco(c);
    alrededor(function (x, y) { for (let i = 0; i < 3; i++) { const f = r(-0.35, 0.3); bola(c, x + r(-5, 5), y + r(-4, 4), r(5, 8), Vida.css(Vida.tono(col, f + 0.22)), Vida.css(Vida.tono(col, f - 0.45))); } }, 9);
    alrededor(function (x, y) { if (r() < 0.12) bola(c, x + r(-3, 3), y + r(-3, 3), 2, "#ffd0e4", "#ff3d8b"); }, 9);
  }
  function bloques(c, r, col) {
    c.fillStyle = Vida.css(Vida.tono(col, -0.78)); marco(c);
    alrededor(function (x, y) {
      const f = r(-0.18, 0.14), horizontal = y < BORDE || y > LADO - BORDE, an = horizontal ? 25 : BORDE - 2, al = horizontal ? BORDE - 2 : 25;
      const g = c.createLinearGradient(x, y - al / 2, x + 4, y + al / 2); g.addColorStop(0, Vida.css(Vida.tono(col, f + 0.25))); g.addColorStop(1, Vida.css(Vida.tono(col, f - 0.42)));
      c.fillStyle = g; Vida.redondo(c, x - an / 2, y - al / 2, an, al, 3.5); c.fill();
      c.strokeStyle = "rgba(255,255,255,.3)"; c.lineWidth = 1; c.beginPath(); c.moveTo(x - an / 2 + 3, y - al / 2 + 1.2); c.lineTo(x + an / 2 - 3, y - al / 2 + 1.2); c.stroke();
      for (let i = 0; i < 7; i++) { c.fillStyle = r() < 0.5 ? "rgba(0,0,0,.2)" : "rgba(255,255,255,.14)"; c.fillRect(x + r(-an / 2 + 2, an / 2 - 3), y + r(-al / 2 + 2, al / 2 - 3), r(0.8, 2.4), r(0.8, 1.8)); }
    }, 26.4);
  }
  function marco(c) { c.fillRect(0, 0, LADO, BORDE); c.fillRect(0, LADO - BORDE, LADO, BORDE); c.fillRect(0, 0, BORDE, LADO); c.fillRect(LADO - BORDE, 0, BORDE, LADO); }

  const hechos = [];
  function tablero(i) {
    return hechos[i] || (hechos[i] = Vida.dibujo(LADO, LADO, function (c) {
      const p = PAISAJES[i], r = Vida.azar(31 + i * 7);
      for (let y = 0; y < CASILLAS; y++) for (let x = 0; x < CASILLAS; x++) { c.fillStyle = Vida.css((x + y) % 2 ? p.a : p.b); c.fillRect(BORDE + x * TAM, BORDE + y * TAM, TAM, TAM); }
      p.suelo(c, r);
      // El damero se vuelve a marcar un poco para que se lean bien las casillas
      c.fillStyle = "rgba(0,0,12,.2)"; for (let y = 0; y < CASILLAS; y++) for (let x = y % 2; x < CASILLAS; x += 2) c.fillRect(BORDE + x * TAM, BORDE + y * TAM, TAM, TAM);
      const v = c.createRadialGradient(LADO / 2, LADO / 2, LADO * 0.22, LADO / 2, LADO / 2, LADO * 0.72); v.addColorStop(0, "rgba(4,4,24,0)"); v.addColorStop(1, "rgba(4,4,24,.62)"); c.fillStyle = v; c.fillRect(0, 0, LADO, LADO);
      // Sombra del muro sobre el suelo
      [[BORDE, BORDE, LADO, BORDE + 11, 0, 1], [BORDE, BORDE, BORDE + 11, LADO, 1, 0]].forEach(function (s) { const g = s[5] ? c.createLinearGradient(0, BORDE, 0, BORDE + 11) : c.createLinearGradient(BORDE, 0, BORDE + 11, 0); g.addColorStop(0, "rgba(0,0,10,.55)"); g.addColorStop(1, "rgba(0,0,10,0)"); c.fillStyle = g; c.fillRect(s[0], s[1], s[2] - s[0], s[3] - s[1]); });
      p.pared(c, r, p.muro);
      c.strokeStyle = "rgba(255,255,255,.2)"; c.lineWidth = 1; c.strokeRect(BORDE - 0.5, BORDE - 0.5, LADO - BORDE * 2 + 1, LADO - BORDE * 2 + 1);
    }));
  }

  /* ---------- Serpiente ---------- */
  // Una rodajita del cuerpo (mirando a la derecha); se repite a lo largo de la curva
  function rodaja(tipo) {
    return Vida.dibujo(11, 20, function (c, an, al) {
      const g = c.createLinearGradient(0, 0, 0, al);
      [[0, "#04351f"], [0.14, "#0d8f52"], [0.36, "#36f59b"], [0.5, "#8dffc9"], [0.64, "#2de08a"], [0.88, "#0a7442"], [1, "#032b19"]].forEach(function (k) { g.addColorStop(k[0], k[1]); });
      c.fillStyle = g; Vida.redondo(c, 0, 0, an, al, 5); c.fill();
      if (tipo) { // rombo del lomo
        c.fillStyle = tipo === 1 ? "rgba(3,60,48,.72)" : "rgba(255,224,102,.92)";
        const m = tipo === 1 ? 6.4 : 3; c.beginPath(); c.moveTo(an / 2, 10 - m); c.lineTo(an, 10); c.lineTo(an / 2, 10 + m); c.lineTo(0, 10); c.fill();
      }
      c.strokeStyle = "rgba(2,50,30,.36)"; c.lineWidth = 0.8; // escamas
      for (let y = 1; y < al; y += 3.6) { c.beginPath(); c.arc(an / 2 - 2, y + 1.8, 2.4, -1.2, 1.2); c.stroke(); }
    }, 3);
  }
  const cuerpo = [rodaja(0), rodaja(1), rodaja(2)];

  function cabeza(abierta) {
    return Vida.dibujo(40, 34, function (c) {
      c.translate(17, 17);
      function forma(e) { c.beginPath(); c.moveTo(-14, -8 * e); c.bezierCurveTo(-8, -15 * e, 6, -14 * e, 14, -7 * e); c.bezierCurveTo(19, -4 * e, 19, 4 * e, 14, 7 * e); c.bezierCurveTo(6, 14 * e, -8, 15 * e, -14, 8 * e); c.closePath(); }
      c.fillStyle = "#03281a"; c.save(); c.scale(1.08, 1.08); forma(1); c.fill(); c.restore();
      const g = c.createRadialGradient(-3, -5, 1, 0, 0, 19); g.addColorStop(0, "#b6ffdc"); g.addColorStop(0.4, "#3bf59f"); g.addColorStop(1, "#0a7a46");
      c.fillStyle = g; forma(1); c.fill();
      c.save(); forma(1); c.clip();
      c.strokeStyle = "rgba(2,60,36,.3)"; c.lineWidth = 0.9; for (let x = -13; x < 6; x += 4) for (let y = -12; y < 13; y += 4) { c.beginPath(); c.arc(x + (y / 4 % 2 ? 2 : 0), y, 2.3, -1.3, 1.3); c.stroke(); }
      c.fillStyle = "rgba(3,60,48,.6)"; c.beginPath(); c.moveTo(-14, 0); c.lineTo(-6, -4.5); c.lineTo(4, 0); c.lineTo(-6, 4.5); c.fill();
      if (abierta) { c.fillStyle = "#5c0c2a"; c.beginPath(); c.moveTo(3, 0); c.lineTo(21, -8); c.lineTo(21, 8); c.fill(); c.fillStyle = "#ff6d97"; c.beginPath(); c.ellipse(13, 0, 6, 2.6, 0, 0, T); c.fill(); }
      c.restore();
      if (!abierta) { c.fillStyle = "#06351f"; [-2.4, 2.4].forEach(function (y) { c.beginPath(); c.ellipse(14.6, y, 1.3, 0.8, 0, 0, T); c.fill(); }); }
      [-1, 1].forEach(function (l) { // ojos saltones
        c.fillStyle = "#04301c"; c.beginPath(); c.arc(5, l * 7.4, 5, 0, T); c.fill();
        bola(c, 5.2, l * 7.4, 4.1, "#fffbd0", "#ffb020");
        c.fillStyle = "#0a0a12"; c.beginPath(); c.ellipse(6.2, l * 7.4, 1.5, 3.1, 0, 0, T); c.fill();
        c.fillStyle = "#fff"; c.beginPath(); c.arc(4.6, l * 7.4 - 1.5, 1.1, 0, T); c.fill();
      });
    }, 3);
  }
  const cabezas = [cabeza(false), cabeza(true)];

  /* ---------- Frutas ---------- */
  function manzana(claro, medio, oscuro) {
    return Vida.dibujo(30, 32, function (c) {
      c.translate(15, 18);
      c.beginPath(); c.moveTo(0, -7); c.bezierCurveTo(-5, -12, -13, -8, -11.5, 1); c.bezierCurveTo(-10.5, 8, -5, 12, 0, 10); c.bezierCurveTo(5, 12, 10.5, 8, 11.5, 1); c.bezierCurveTo(13, -8, 5, -12, 0, -7); c.closePath();
      const g = c.createRadialGradient(-4, -4, 1, 0, 0, 14); g.addColorStop(0, claro); g.addColorStop(0.45, medio); g.addColorStop(1, oscuro); c.fillStyle = g; c.fill();
      c.strokeStyle = "rgba(20,0,10,.45)"; c.lineWidth = 0.8; c.stroke();
      c.strokeStyle = "#5a3218"; c.lineWidth = 2; c.lineCap = "round"; c.beginPath(); c.moveTo(0, -7); c.quadraticCurveTo(0, -11, 2, -14); c.stroke();
      const h = c.createLinearGradient(2, -14, 11, -10); h.addColorStop(0, "#1da75c"); h.addColorStop(1, "#8dffb0"); c.fillStyle = h; c.beginPath(); c.moveTo(1.5, -10.5); c.quadraticCurveTo(5, -17, 12, -13.5); c.quadraticCurveTo(8, -8, 1.5, -10.5); c.fill();
      c.fillStyle = "rgba(255,255,255,.85)"; c.save(); c.translate(-5.5, -3.4); c.rotate(-0.7); c.beginPath(); c.ellipse(0, 0, 3, 1.6, 0, 0, T); c.fill(); c.restore();
      c.fillStyle = "rgba(255,255,255,.25)"; c.beginPath(); c.arc(5.4, 5.6, 1.6, 0, T); c.fill();
    }, 3);
  }
  const frutas = {
    normal: manzana("#ffb0a0", "#ff3b4e", "#8d0a28"),
    oro: manzana("#fffbe0", "#ffc62e", "#a35a00"),
    mora: Vida.dibujo(30, 32, function (c) { [[-4.6, -3], [4.6, -3], [0, -5.6], [-6.4, 3], [6.4, 3], [0, 1.4], [-3.4, 8], [3.4, 8]].forEach(function (p) { bola(c, 15 + p[0], 17 + p[1], 5.1, "#c4dcff", "#2c3dc0"); }); c.fillStyle = "#3ddb7f"; [-1, 0, 1].forEach(function (l) { c.beginPath(); c.ellipse(15 + l * 5, 6.4 + Math.abs(l), 4, 1.8, l * 0.6, 0, T); c.fill(); }); }, 3),
  };

  return { TAM: TAM, CASILLAS: CASILLAS, BORDE: BORDE, LADO: LADO, PAISAJES: PAISAJES, tablero: tablero, cuerpo: cuerpo, cabezas: cabezas, frutas: frutas };
})();
