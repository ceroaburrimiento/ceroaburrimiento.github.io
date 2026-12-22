/* =========================================================
   DIBUJOS DE LA MEMORIA
   Doce figuras con volumen (como joyas esmaltadas) sobre cartas
   de papel con borde dorado, y el reverso. Se pintan una vez en
   canvas y pasan al CSS (--cara-estrella, --reverso…).
   ========================================================= */

const SIMBOLOS = [
  { id: "estrella", nombre: "estrella", color: "#ff8a3d" },
  { id: "corazon", nombre: "corazón", color: "#ff3d6e" },
  { id: "rayo", nombre: "rayo", color: "#f5c400" },
  { id: "diamante", nombre: "diamante", color: "#1fc4ea" },
  { id: "luna", nombre: "luna", color: "#8a5cff" },
  { id: "corona", nombre: "corona", color: "#ffb020" },
  { id: "planeta", nombre: "planeta", color: "#17b978" },
  { id: "nota", nombre: "nota", color: "#e23dc0" },
  { id: "fuego", nombre: "fuego", color: "#f4452f" },
  { id: "trebol", nombre: "trébol", color: "#3fa535" },
  { id: "ancla", nombre: "ancla", color: "#3566d6" },
  { id: "seta", nombre: "seta", color: "#d8324a" },
];

(function () {
  const TAU = Math.PI * 2;
  const AN = 120, AL = 160;
  const raiz = document.documentElement.style;
  const rgb = function (h) { return [1, 3, 5].map(function (i) { return parseInt(h.substr(i, 2), 16); }); };

  function oro(c, x0, y0, x1, y1) {
    const g = c.createLinearGradient(x0, y0, x1, y1);
    g.addColorStop(0, "#fff1b8"); g.addColorStop(0.3, "#d99a2b"); g.addColorStop(0.55, "#ffe08a"); g.addColorStop(1, "#8f5a12");
    return g;
  }

  // Una figura (dibujada en una caja de 64×64) con borde dorado, esmalte y brillo
  function joya(c, d, color, sinBorde) {
    const p = d instanceof Path2D ? d : new Path2D(d);
    const base = rgb(color);
    c.save();
    c.lineJoin = c.lineCap = "round";
    if (!sinBorde) {
      c.save(); c.translate(1.2, 3); c.fillStyle = c.strokeStyle = "rgba(60,30,10,.28)"; c.lineWidth = 5; c.stroke(p); c.fill(p); c.restore();
      c.strokeStyle = "#7a4a10"; c.lineWidth = 6; c.stroke(p);
      c.strokeStyle = oro(c, 6, 4, 56, 60); c.lineWidth = 4.4; c.stroke(p);
    }
    const g = c.createLinearGradient(10, 4, 50, 60);
    g.addColorStop(0, Vida.css(Vida.tono(base, 0.42))); g.addColorStop(0.45, Vida.css(base)); g.addColorStop(1, Vida.css(Vida.tono(base, -0.42)));
    c.fillStyle = g;
    c.fill(p);
    c.clip(p);
    c.save(); c.translate(2, 2.4); c.strokeStyle = "rgba(255,255,255,.5)"; c.lineWidth = 3; c.stroke(p); c.restore();   // luz arriba
    c.save(); c.translate(-2, -2.4); c.strokeStyle = "rgba(30,0,40,.28)"; c.lineWidth = 3.4; c.stroke(p); c.restore();   // sombra abajo
    c.fillStyle = "rgba(255,255,255,.2)"; c.beginPath(); c.ellipse(24, 10, 30, 17, -0.35, 0, TAU); c.fill();               // reflejo
    c.restore();
  }
  function linea(c, d, color, grosor) { c.strokeStyle = color; c.lineWidth = grosor; c.lineCap = c.lineJoin = "round"; c.stroke(new Path2D(d)); }
  function bola(c, x, y, r, color) {
    const g = c.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r), b = rgb(color);
    g.addColorStop(0, Vida.css(Vida.tono(b, 0.75))); g.addColorStop(0.5, color); g.addColorStop(1, Vida.css(Vida.tono(b, -0.45)));
    c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
  }

  const FIGURAS = {
    estrella: function (c, k) {
      joya(c, "M32 5l8.2 16.6 18.3 2.7-13.2 12.9 3.1 18.2L32 46.8l-16.4 8.6 3.1-18.2L5.5 24.3l18.3-2.7z", k);
      linea(c, "M32 12v20M32 32l-18-5M32 32l18-5M32 32l-10 16M32 32l10 16", "rgba(255,255,255,.35)", 1.4);
    },
    corazon: function (c, k) {
      joya(c, "M32 56S7 41 7 23a12.8 12.8 0 0 1 25-4 12.8 12.8 0 0 1 25 4c0 18-25 33-25 33z", k);
      linea(c, "M14 25a7.5 7.5 0 0 1 6-8", "rgba(255,255,255,.9)", 3.4);
    },
    rayo: function (c, k) { joya(c, "M38 4L12 36h15l-5 24 28-34H34z", k); linea(c, "M34 11L19 31", "rgba(255,255,255,.8)", 2.4); },
    diamante: function (c, k) {
      joya(c, "M17 9h30l13 15-28 33L4 24z", k);
      c.fillStyle = "rgba(255,255,255,.34)"; c.fill(new Path2D("M17 9l7 15H4zM32 9l8 15H24z"));
      c.fillStyle = "rgba(0,30,90,.22)"; c.fill(new Path2D("M47 9l13 15H40zM40 24h20L32 57z"));
      linea(c, "M4 24h56M17 9l7 15 8-15 8 15 7-15M24 24l8 33 8-33", "rgba(255,255,255,.75)", 1.3);
    },
    luna: function (c, k) {
      joya(c, "M41 6a27 27 0 1 0 17 37A22 22 0 0 1 41 6z", k);
      [[21, 40, 4], [15, 27, 2.6], [32, 50, 2.8]].forEach(function (q) { c.fillStyle = "rgba(40,0,90,.28)"; c.beginPath(); c.arc(q[0], q[1], q[2], 0, TAU); c.fill(); c.strokeStyle = "rgba(255,255,255,.35)"; c.lineWidth = 0.9; c.beginPath(); c.arc(q[0] + 0.5, q[1] + 0.6, q[2], 0, 1.7); c.stroke(); });
      joya(c, "M51 9l2 4.4 4.6.6-3.4 3.2.9 4.6-4.1-2.3-4.1 2.3.9-4.6-3.4-3.2 4.6-.6z", "#ffd23f");
    },
    corona: function (c, k) {
      joya(c, "M7 49l-2-30 14 12L32 9l13 22 14-12-2 30z", k);
      c.fillStyle = "rgba(120,50,0,.35)"; c.fillRect(8, 43, 48, 5);
      bola(c, 32, 36, 4.6, "#ff3d6e"); bola(c, 18, 38, 3.2, "#1fc4ea"); bola(c, 46, 38, 3.2, "#1fc4ea");
      bola(c, 32, 8, 4, "#ffe08a"); bola(c, 5.5, 18, 3.4, "#ffe08a"); bola(c, 58.5, 18, 3.4, "#ffe08a");
    },
    planeta: function (c, k) {
      c.save(); c.translate(32, 32); c.rotate(-0.35);
      c.lineWidth = 6.5; c.strokeStyle = "#7a4a10"; c.beginPath(); c.ellipse(0, 0, 28, 8.5, 0, Math.PI, TAU); c.stroke();
      c.lineWidth = 4.6; c.strokeStyle = oro(c, -28, 0, 28, 0); c.stroke();
      c.restore();
      const p = new Path2D(); p.arc(32, 32, 18, 0, TAU); joya(c, p, k);
      c.save(); c.clip(p); c.translate(32, 32); c.rotate(-0.35);
      [[-9, 3], [-1, 2], [8, 4]].forEach(function (q) { c.fillStyle = "rgba(0,60,50,.25)"; c.fillRect(-22, q[0], 44, q[1]); });
      c.restore();
      c.save(); c.translate(32, 32); c.rotate(-0.35);
      c.lineWidth = 6.5; c.strokeStyle = "#7a4a10"; c.beginPath(); c.ellipse(0, 0, 28, 8.5, 0, 0, Math.PI); c.stroke();
      c.lineWidth = 4.6; c.strokeStyle = oro(c, -28, 0, 28, 0); c.stroke();
      c.restore();
    },
    nota: function (c, k) {
      joya(c, "M22 13l33-8v34a8.5 7.5 0 1 1-6-7.2V17l-21 5v25a8.5 7.5 0 1 1-6-7.2z", k);
      linea(c, "M25 17l26-6", "rgba(255,255,255,.7)", 2);
    },
    fuego: function (c, k) {
      joya(c, "M33 4c3 13 18 19 18 35a19 19 0 0 1-38 0c0-9 6-14 9-21 2 7 4 9 7 10 1-9-2-15 4-24z", k);
      joya(c, "M33 26c1 8 9 11 9 19a10 10 0 0 1-20 0c0-6 4-8 5-12 2 3 3 4 4 4 1-4 0-7 2-11z", "#ffb52e", true);
      joya(c, "M32 41c0 4 4 5 4 9a4.2 4.2 0 0 1-8.4 0c0-4 4-5 4.4-9z", "#fff0a8", true);
    },
    trebol: function (c, k) {
      joya(c, "M30 38h4c0 9 2 14 6 19H26c3-5 4-10 4-19z", "#2b7d2a");
      [[32, 18], [19, 34], [45, 34]].forEach(function (q) { const p = new Path2D(); p.arc(q[0], q[1], 12, 0, TAU); joya(c, p, k); });
      linea(c, "M32 31V16M29 33l-12 1M35 33l12 1", "rgba(255,255,255,.45)", 1.6);
    },
    ancla: function (c, k) {
      joya(c, "M32 4a8 8 0 0 1 4 14.9V23h9v7h-9v20c7-1 12-5 14-11l-5 1 9-13 6 14-4-1c-3 11-12 18-24 18S11 51 8 40l-4 1 6-14 9 13-5-1c2 6 7 10 14 11V30h-9v-7h9v-4.1A8 8 0 0 1 32 4z", k);
      c.fillStyle = "#f6ecd6"; c.beginPath(); c.arc(32, 12, 3.4, 0, TAU); c.fill(); c.strokeStyle = oro(c, 28, 8, 36, 16); c.lineWidth = 1.6; c.stroke();
    },
    seta: function (c, k) {
      joya(c, "M22 34h20c-1 8 3 14 3 19 0 4-26 4-26 0 0-5 4-11 3-19z", "#f0d9b0");
      joya(c, "M4 35C4 17 16 7 32 7s28 10 28 28c0 5-56 5-56 0z", k);
      [[31, 17, 5.5], [16, 27, 4], [47, 26, 4.6], [33, 31, 3]].forEach(function (q) { c.fillStyle = "rgba(90,0,20,.3)"; c.beginPath(); c.ellipse(q[0] + 0.7, q[1] + 1.2, q[2], q[2] * 0.85, 0, 0, TAU); c.fill(); c.fillStyle = "#fff8ec"; c.beginPath(); c.ellipse(q[0], q[1], q[2], q[2] * 0.85, 0, 0, TAU); c.fill(); });
      c.fillStyle = "#3a2030"; c.beginPath(); c.ellipse(28, 45, 1.5, 2.6, 0, 0, TAU); c.ellipse(36, 45, 1.5, 2.6, 0, 0, TAU); c.fill();
    },
  };

  // Papel: marfil con fibras, borde dorado y un halo del color de la figura
  function carta(s) {
    return Vida.textura(AN, AL, function (c) {
      const col = rgb(s.color), r = Vida.azar(s.id.length * 13 + s.id.charCodeAt(0));
      Vida.redondo(c, 0, 0, AN, AL, 12); c.save(); c.clip();
      const g = c.createLinearGradient(0, 0, AN, AL);
      g.addColorStop(0, "#fffaf0"); g.addColorStop(1, "#ecd9b6");
      c.fillStyle = g; c.fillRect(0, 0, AN, AL);
      const h = c.createRadialGradient(AN / 2, AL / 2, 6, AN / 2, AL / 2, 74);
      h.addColorStop(0, Vida.css(col, 0.5)); h.addColorStop(0.6, Vida.css(col, 0.2)); h.addColorStop(1, Vida.css(col, 0.05));
      c.fillStyle = h; c.fillRect(0, 0, AN, AL);
      c.save(); c.translate(AN / 2, AL / 2); // rayos suaves
      for (let i = 0; i < 16; i++) { c.rotate(TAU / 16); c.fillStyle = Vida.css(col, i % 2 ? 0.1 : 0.02); c.beginPath(); c.moveTo(0, 0); c.lineTo(-13, -110); c.lineTo(13, -110); c.fill(); }
      c.restore();
      Vida.grano(c, AN, AL, 380, "rgba(255,255,255,.4)", "rgba(120,80,30,.12)", 1.2, 5);
      for (let i = 0; i < 24; i++) { const x = r(0, AN), y = r(0, AL); c.strokeStyle = "rgba(130,90,40,.13)"; c.lineWidth = 0.6; c.beginPath(); c.moveTo(x, y); c.lineTo(x + r(-7, 7), y + r(-3, 3)); c.stroke(); }
      c.restore();
      c.strokeStyle = oro(c, 0, 0, AN, AL); c.lineWidth = 3.4; Vida.redondo(c, 5.5, 5.5, AN - 11, AL - 11, 8.5); c.stroke();
      c.strokeStyle = Vida.css(Vida.tono(col, -0.15), 0.75); c.lineWidth = 1.2; Vida.redondo(c, 9.5, 9.5, AN - 19, AL - 19, 5.5); c.stroke();
      [[17, 18], [AN - 17, AL - 18]].forEach(function (q) { c.save(); c.translate(q[0], q[1]); c.rotate(Math.PI / 4); c.fillStyle = Vida.css(col); c.fillRect(-3.2, -3.2, 6.4, 6.4); c.restore(); });
      c.save(); c.translate(AN / 2 - 41, AL / 2 - 41); c.scale(82 / 64, 82 / 64); FIGURAS[s.id](c, s.color); c.restore();
    });
  }
  SIMBOLOS.forEach(function (s) { raiz.setProperty("--cara-" + s.id, carta(s)); });

  // Reverso: tela azul noche con rombos y el anillo del logo en relieve
  raiz.setProperty("--reverso", Vida.textura(AN, AL, function (c) {
    Vida.redondo(c, 0, 0, AN, AL, 12); c.save(); c.clip();
    const g = c.createLinearGradient(0, 0, AN, AL);
    g.addColorStop(0, "#5a3fd0"); g.addColorStop(0.5, "#3a2796"); g.addColorStop(1, "#231560");
    c.fillStyle = g; c.fillRect(0, 0, AN, AL);
    for (let y = -10; y < AL + 20; y += 15) for (let x = -10; x < AN + 20; x += 15) {
      const q = (Math.round(y / 15) % 2) * 7.5;
      c.save(); c.translate(x + q, y); c.rotate(Math.PI / 4);
      c.fillStyle = "rgba(255,255,255,.1)"; c.fillRect(-4, -4, 8, 8); c.fillStyle = "rgba(10,0,50,.28)"; c.fillRect(-2.8, -2.8, 6.8, 6.8); c.restore();
    }
    Vida.grano(c, AN, AL, 500, "rgba(255,255,255,.09)", "rgba(0,0,30,.14)", 1.2, 8);
    c.restore();
    c.strokeStyle = oro(c, 0, 0, AN, AL); c.lineWidth = 3.4; Vida.redondo(c, 5.5, 5.5, AN - 11, AL - 11, 8.5); c.stroke();
    c.strokeStyle = "rgba(255,224,138,.5)"; c.lineWidth = 1; Vida.redondo(c, 10, 10, AN - 20, AL - 20, 5); c.stroke();
    const x = AN / 2, y = AL / 2;
    Vida.luz(c, x, y, 46, "51,240,255", 0.5);
    c.fillStyle = "#1b1050"; c.beginPath(); c.arc(x, y, 27, 0, TAU); c.fill();
    c.strokeStyle = "#06303a"; c.lineWidth = 9; c.beginPath(); c.arc(x, y + 1.5, 21, 0, TAU); c.stroke();
    const a = c.createLinearGradient(x - 20, y - 20, x + 20, y + 20);
    a.addColorStop(0, "#c8fbff"); a.addColorStop(0.5, "#33f0ff"); a.addColorStop(1, "#0b8fb0");
    c.strokeStyle = a; c.lineWidth = 6.5; c.beginPath(); c.arc(x, y, 21, 0, TAU); c.stroke();
    c.fillStyle = a; c.beginPath(); c.moveTo(x - 5, y - 9); c.lineTo(x + 11, y); c.lineTo(x - 5, y + 9); c.closePath(); c.fill();
  }));
})();
