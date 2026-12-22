/* =========================================================
   ESQUIVA · DIBUJOS
   Espacio, planetas, rocas con cráteres, nave y ayudas.
   Todo se pinta una vez con sus texturas y luego solo se copia.
   ========================================================= */

const EsquivaDibujos = (function () {
  const T = Math.PI * 2;

  /* ---------- Nebulosas (un color por sector). Se repiten sin que se note la junta ---------- */
  const TONOS = [
    { fondo: ["#070a22", "#0d0b2c"], nubes: ["60,90,255", "130,60,230", "40,170,220"] },
    { fondo: ["#1a0722", "#120a2c"], nubes: ["230,50,150", "120,60,255", "255,110,90"] },
    { fondo: ["#04161c", "#07122a"], nubes: ["30,200,160", "40,120,240", "140,230,120"] },
    { fondo: ["#1e0a0c", "#160a22"], nubes: ["255,90,50", "220,50,110", "255,180,70"] },
  ];
  const nebulosas = TONOS.map(function (t, n) {
    return Vida.dibujo(360, 720, function (c, an, al) {
      const r = Vida.azar(41 + n * 13);
      const g = c.createLinearGradient(0, 0, 0, al);
      g.addColorStop(0, t.fondo[0]); g.addColorStop(0.5, t.fondo[1]); g.addColorStop(1, t.fondo[0]);
      c.fillStyle = g; c.fillRect(0, 0, an, al);
      function nube(x, y, rad, col, a) {
        [y - al, y, y + al].forEach(function (yy) {
          const q = c.createRadialGradient(x, yy, 0, x, yy, rad);
          q.addColorStop(0, "rgba(" + col + "," + a + ")"); q.addColorStop(0.5, "rgba(" + col + "," + a * 0.4 + ")"); q.addColorStop(1, "rgba(" + col + ",0)");
          c.fillStyle = q; c.fillRect(x - rad, yy - rad, rad * 2, rad * 2);
        });
      }
      c.globalCompositeOperation = "lighter";
      // Una banda de nubes en diagonal, con muchas bolas pequeñas para que tenga textura
      for (let i = 0; i < 90; i++) {
        const y = r(0, al), centro = an / 2 + Math.sin((y / al) * T) * 110;
        nube(centro + r(-90, 90), y, r(20, 95), t.nubes[Math.floor(r(0, 3))], r(0.03, 0.13));
      }
      c.globalCompositeOperation = "source-over";
      for (let i = 0; i < 26; i++) { const y = r(0, al); nube(an / 2 + Math.sin((y / al) * T) * 110 + r(-70, 70), y, r(16, 46), "4,4,16", r(0.12, 0.3)); }
      for (let i = 0; i < 260; i++) { c.fillStyle = "rgba(255,255,255," + r(0.12, 0.7) + ")"; const s = r(0.4, 1.1); c.fillRect(r(0, an), r(0, al), s, s); }
    }, 1);
  });

  /* ---------- Planetas ---------- */
  function planeta(radio, colores, anillo, semilla) {
    const lado = radio * (anillo ? 4.4 : 2.6);
    return Vida.dibujo(lado, lado, function (c) {
      const r = Vida.azar(semilla), m = lado / 2;
      c.translate(m, m);
      function aro(desde, hasta) {
        c.save(); c.rotate(-0.4); c.scale(1, 0.28);
        [[1.95, 0.5, "255,220,180"], [1.68, 0.75, "255,170,140"], [1.45, 0.4, "200,150,255"]].forEach(function (a) { c.strokeStyle = "rgba(" + a[2] + "," + a[1] + ")"; c.lineWidth = radio * 0.17; c.beginPath(); c.arc(0, 0, radio * a[0], desde, hasta); c.stroke(); });
        c.restore();
      }
      const halo = c.createRadialGradient(0, 0, radio * 0.9, 0, 0, radio * 1.28);
      halo.addColorStop(0, "rgba(" + colores[2] + ",.5)"); halo.addColorStop(1, "rgba(" + colores[2] + ",0)");
      c.fillStyle = halo; c.beginPath(); c.arc(0, 0, radio * 1.28, 0, T); c.fill();
      if (anillo) aro(Math.PI, T);
      c.save();
      c.beginPath(); c.arc(0, 0, radio, 0, T); c.clip();
      c.fillStyle = "rgb(" + colores[0] + ")"; c.fillRect(-radio, -radio, radio * 2, radio * 2);
      c.rotate(-0.35);
      for (let i = 0; i < 26; i++) { // franjas de nubes
        c.fillStyle = "rgba(" + colores[i % 3] + "," + r(0.12, 0.45) + ")";
        const y = r(-radio, radio), h = r(1.5, radio * 0.2);
        c.beginPath(); c.moveTo(-radio, y); c.bezierCurveTo(-radio * 0.3, y + r(-6, 6), radio * 0.3, y + r(-6, 6), radio, y); c.lineTo(radio, y + h); c.bezierCurveTo(radio * 0.3, y + h + r(-6, 6), -radio * 0.3, y + h + r(-6, 6), -radio, y + h); c.fill();
      }
      c.rotate(0.35);
      const s = c.createRadialGradient(-radio * 0.45, -radio * 0.5, radio * 0.1, -radio * 0.1, -radio * 0.1, radio * 1.25);
      s.addColorStop(0, "rgba(255,255,255,.35)"); s.addColorStop(0.35, "rgba(255,255,255,0)"); s.addColorStop(0.7, "rgba(3,3,18,.55)"); s.addColorStop(1, "rgba(3,3,18,.94)");
      c.fillStyle = s; c.fillRect(-radio, -radio, radio * 2, radio * 2);
      c.restore();
      if (anillo) aro(0, Math.PI);
    }, 1.5);
  }
  const planetas = [
    planeta(46, ["96,70,190", "190,120,240", "120,140,255"], true, 5),
    planeta(64, ["30,110,170", "110,220,220", "90,200,255"], false, 9),
    planeta(38, ["190,80,60", "250,170,100", "255,130,90"], false, 12),
  ];

  /* ---------- Rocas: textura que gira + sombra que no gira (la luz viene siempre de arriba) ---------- */
  const R = 40; // radio del dibujo; en el juego se escala
  function roca(semilla, base, tipo) {
    return Vida.dibujo(R * 2 + 12, R * 2 + 12, function (c, lado) {
      const r = Vida.azar(semilla);
      c.translate(lado / 2, lado / 2);
      const pts = [];
      const n = tipo === "cristal" ? 9 : 16;
      for (let i = 0; i < n; i++) { const a = (i / n) * T, q = R * r(tipo === "cristal" ? 0.78 : 0.87, 1.04); pts.push([Math.cos(a) * q, Math.sin(a) * q]); }
      c.beginPath();
      if (tipo === "cristal") pts.forEach(function (p) { c.lineTo(p[0], p[1]); });
      else for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; const m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; i ? c.quadraticCurveTo(p[0], p[1], m[0], m[1]) : c.moveTo(m[0], m[1]); if (i === n - 1) c.quadraticCurveTo(q[0], q[1], (pts[0][0] + pts[1][0]) / 2, (pts[0][1] + pts[1][1]) / 2); }
      c.closePath();
      c.fillStyle = Vida.css(base); c.fill();
      c.save(); c.clip();
      for (let i = 0; i < 420; i++) { // grano de la piedra
        c.fillStyle = r() < 0.5 ? Vida.css(Vida.tono(base, 0.45), r(0.1, 0.4)) : Vida.css(Vida.tono(base, -0.6), r(0.1, 0.45));
        const s = r(0.8, 4); c.fillRect(r(-R, R), r(-R, R), s, s * r(0.5, 1));
      }
      if (tipo === "cristal") { // caras talladas
        pts.forEach(function (p, i) { const q = pts[(i + 1) % n]; c.fillStyle = i % 2 ? "rgba(255,255,255," + r(0.12, 0.36) + ")" : "rgba(0,40,40," + r(0.12, 0.36) + ")"; c.beginPath(); c.moveTo(r(-7, 7), r(-7, 7)); c.lineTo(p[0], p[1]); c.lineTo(q[0], q[1]); c.fill(); c.strokeStyle = "rgba(220,255,240,.55)"; c.lineWidth = 1; c.beginPath(); c.moveTo(0, 0); c.lineTo(p[0], p[1]); c.stroke(); });
      } else {
        for (let i = 0; i < 7; i++) { // cráteres
          const a = r(0, T), d = r(0, R * 0.72), x = Math.cos(a) * d, y = Math.sin(a) * d, q = r(3.5, 11);
          c.fillStyle = Vida.css(Vida.tono(base, 0.4), 0.7); c.beginPath(); c.arc(x + 1.2, y + 1.4, q, 0, T); c.fill();
          const g = c.createRadialGradient(x + q * 0.3, y + q * 0.3, 0, x, y, q);
          g.addColorStop(0, Vida.css(Vida.tono(base, -0.35))); g.addColorStop(1, Vida.css(Vida.tono(base, -0.72)));
          c.fillStyle = g; c.beginPath(); c.arc(x, y, q * 0.92, 0, T); c.fill();
        }
      }
      if (tipo === "lava") { // grietas encendidas
        for (let i = 0; i < 6; i++) {
          let x = r(-12, 12), y = r(-12, 12), a = r(0, T);
          c.beginPath(); c.moveTo(x, y);
          for (let k = 0; k < 7; k++) { a += r(-0.7, 0.7); x += Math.cos(a) * 8; y += Math.sin(a) * 8; c.lineTo(x, y); }
          c.lineCap = "round"; c.strokeStyle = "rgba(255,70,20,.55)"; c.lineWidth = 6; c.stroke();
          c.strokeStyle = "#ffb23a"; c.lineWidth = 2.4; c.stroke(); c.strokeStyle = "#fff3c0"; c.lineWidth = 0.9; c.stroke();
        }
      }
      c.restore();
    });
  }
  const sombraRoca = Vida.dibujo(R * 2 + 12, R * 2 + 12, function (c, lado) {
    const m = lado / 2;
    const g = c.createRadialGradient(m - 14, m - 18, 4, m, m, R + 5);
    g.addColorStop(0, "rgba(255,255,255,.34)"); g.addColorStop(0.35, "rgba(255,255,255,0)"); g.addColorStop(0.68, "rgba(4,3,18,.5)"); g.addColorStop(0.94, "rgba(4,3,18,.86)"); g.addColorStop(1, "rgba(4,3,18,0)");
    c.fillStyle = g; c.fillRect(0, 0, lado, lado);
  }, 1);

  const TIPOS = {
    normal: { rgb: "255,138,61", d: [roca(3, [150, 104, 78]), roca(14, [128, 100, 96]), roca(27, [166, 116, 74])] },
    rapido: { rgb: "80,220,255", d: [roca(8, [120, 196, 226], "hielo"), roca(19, [150, 214, 240], "hielo")] },
    zigzag: { rgb: "60,250,160", d: [roca(6, [46, 176, 128], "cristal"), roca(22, [60, 196, 120], "cristal")] },
    grande: { rgb: "255,70,50", d: [roca(33, [96, 56, 60], "lava"), roca(48, [84, 52, 66], "lava")] },
  };
  // Cola de fuego de cada tipo
  Object.keys(TIPOS).forEach(function (k) {
    const rgb = TIPOS[k].rgb;
    TIPOS[k].cola = Vida.dibujo(40, 100, function (c) {
      const g = c.createLinearGradient(0, 100, 0, 0);
      g.addColorStop(0, "rgba(" + rgb + ",.75)"); g.addColorStop(0.4, "rgba(" + rgb + ",.25)"); g.addColorStop(1, "rgba(" + rgb + ",0)");
      c.fillStyle = g; c.beginPath(); c.moveTo(1, 100); c.quadraticCurveTo(8, 40, 20, 0); c.quadraticCurveTo(32, 40, 39, 100); c.fill();
      const h = c.createLinearGradient(0, 100, 0, 30);
      h.addColorStop(0, "rgba(255,255,235,.7)"); h.addColorStop(1, "rgba(255,255,235,0)");
      c.fillStyle = h; c.beginPath(); c.moveTo(11, 100); c.quadraticCurveTo(15, 60, 20, 34); c.quadraticCurveTo(25, 60, 29, 100); c.fill();
    }, 1);
  });

  /* ---------- Nave ---------- */
  const nave = Vida.dibujo(64, 64, function (c) {
    c.translate(32, 32);
    function espejo(fn) { fn(); c.save(); c.scale(-1, 1); fn(); c.restore(); }
    // Alas
    espejo(function () {
      const g = c.createLinearGradient(4, -4, 27, 16);
      g.addColorStop(0, "#cfc4ff"); g.addColorStop(0.45, "#7f5be6"); g.addColorStop(1, "#38207e");
      c.fillStyle = g; c.beginPath(); c.moveTo(4, -6); c.lineTo(25, 11); c.lineTo(26, 18); c.lineTo(15, 16); c.lineTo(6, 19); c.closePath(); c.fill();
      c.strokeStyle = "rgba(255,255,255,.55)"; c.lineWidth = 1; c.beginPath(); c.moveTo(5, -5); c.lineTo(25, 11); c.stroke();
      c.strokeStyle = "rgba(20,8,60,.6)"; c.beginPath(); c.moveTo(9, 4); c.lineTo(17, 16); c.moveTo(6, 8); c.lineTo(22, 13); c.stroke();
      c.fillStyle = "#33f0ff"; c.fillRect(23.4, 6, 2.6, 12); c.fillStyle = "#fff"; c.fillRect(24.2, 7, 1, 7);
      // Motor
      const m = c.createLinearGradient(4, 0, 11, 0); m.addColorStop(0, "#dfe4f5"); m.addColorStop(0.5, "#8b93ad"); m.addColorStop(1, "#343a52");
      c.fillStyle = m; Vida.redondo(c, 4, 9, 7, 13, 2); c.fill(); c.fillStyle = "#101426"; c.fillRect(4.6, 19.4, 5.8, 2.6);
    });
    // Fuselaje de metal
    const f = c.createLinearGradient(-8, 0, 8, 0);
    f.addColorStop(0, "#5f5a86"); f.addColorStop(0.3, "#f6f3ff"); f.addColorStop(0.55, "#bdb4e4"); f.addColorStop(1, "#4a4274");
    c.fillStyle = f; c.beginPath(); c.moveTo(0, -27); c.bezierCurveTo(5, -20, 8.5, -6, 7.5, 8); c.lineTo(4, 20); c.lineTo(-4, 20); c.lineTo(-7.5, 8); c.bezierCurveTo(-8.5, -6, -5, -20, 0, -27); c.fill();
    c.fillStyle = "#ff3d8b"; c.beginPath(); c.moveTo(0, -27); c.bezierCurveTo(2.4, -23.6, 4.2, -19.6, 5.4, -15.6); c.lineTo(-5.4, -15.6); c.bezierCurveTo(-4.2, -19.6, -2.4, -23.6, 0, -27); c.fill();
    c.strokeStyle = "rgba(30,20,70,.45)"; c.lineWidth = 0.9; c.beginPath(); c.moveTo(-7.4, 6); c.lineTo(7.4, 6); c.moveTo(-5.6, 13); c.lineTo(5.6, 13); c.stroke();
    // Cabina de cristal
    const v = c.createLinearGradient(-4, -12, 4, 3); v.addColorStop(0, "#c9fbff"); v.addColorStop(0.4, "#2aa9d8"); v.addColorStop(1, "#08234f");
    c.fillStyle = v; c.beginPath(); c.ellipse(0, -5, 4.3, 8.4, 0, 0, T); c.fill();
    c.strokeStyle = "rgba(20,14,50,.7)"; c.lineWidth = 1; c.stroke();
    c.fillStyle = "rgba(255,255,255,.85)"; c.beginPath(); c.ellipse(-1.5, -8.6, 1.1, 2.7, 0.2, 0, T); c.fill();
  }, 3);

  /* ---------- Premios y ayudas ---------- */
  const estrella = Vida.dibujo(32, 32, function (c) {
    c.translate(16, 16);
    function forma(r1, r2) { c.beginPath(); for (let i = 0; i < 10; i++) { const a = (i / 10) * T - Math.PI / 2, r = i % 2 ? r2 : r1; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); }
    c.lineJoin = "round"; c.fillStyle = "#a85400"; c.strokeStyle = "#a85400"; c.lineWidth = 3; forma(12, 6); c.fill(); c.stroke();
    const g = c.createLinearGradient(-8, -11, 8, 11); g.addColorStop(0, "#fffbd0"); g.addColorStop(0.5, "#ffd42e"); g.addColorStop(1, "#ff9d14");
    c.fillStyle = g; forma(12, 6); c.fill();
    c.strokeStyle = "rgba(255,255,255,.6)"; c.lineWidth = 0.8; for (let i = 0; i < 5; i++) { const a = (i / 5) * T - Math.PI / 2; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a) * 10, Math.sin(a) * 10); c.stroke(); }
  });

  function capsula(rgb, icono) {
    return Vida.dibujo(44, 44, function (c) {
      c.translate(22, 22);
      const g = c.createRadialGradient(-6, -7, 1, 0, 0, 17); g.addColorStop(0, "rgba(255,255,255,.95)"); g.addColorStop(0.3, "rgba(" + rgb + ",.75)"); g.addColorStop(0.8, "rgba(" + rgb + ",.35)"); g.addColorStop(1, "rgba(" + rgb + ",.9)");
      c.fillStyle = "rgba(8,8,30,.75)"; c.beginPath(); c.arc(0, 0, 16, 0, T); c.fill();
      c.fillStyle = g; c.beginPath(); c.arc(0, 0, 16, 0, T); c.fill();
      c.strokeStyle = "#fff"; c.lineWidth = 1.6; c.stroke();
      c.strokeStyle = "#0a0a22"; c.fillStyle = "#0a0a22"; c.lineWidth = 3; c.lineCap = "round"; c.lineJoin = "round";
      icono(c);
    });
  }
  const ayudas = {
    escudo: { rgb: "80,190,255", d: capsula("80,190,255", function (c) { c.beginPath(); c.moveTo(0, -8); c.lineTo(7, -5); c.quadraticCurveTo(7, 5, 0, 9); c.quadraticCurveTo(-7, 5, -7, -5); c.closePath(); c.fill(); }) },
    iman: { rgb: "255,90,150", d: capsula("255,90,150", function (c) { c.lineWidth = 4.4; c.lineCap = "butt"; c.beginPath(); c.moveTo(-5.4, 7); c.lineTo(-5.4, -1); c.arc(0, -1, 5.4, Math.PI, T); c.lineTo(5.4, 7); c.stroke(); c.fillStyle = "#fff"; c.fillRect(-7.6, 4, 4.4, 3.4); c.fillRect(3.2, 4, 4.4, 3.4); }) },
    onda: { rgb: "255,190,60", d: capsula("255,190,60", function (c) { c.beginPath(); c.arc(0, 0, 2.6, 0, T); c.fill(); c.lineWidth = 2.2; c.beginPath(); c.arc(0, 0, 6, 0, T); c.stroke(); c.lineWidth = 1.6; c.beginPath(); c.arc(0, 0, 9.6, 0, T); c.stroke(); }) },
  };

  const burbuja = Vida.dibujo(76, 76, function (c) {
    c.translate(38, 38);
    const g = c.createRadialGradient(0, 0, 18, 0, 0, 35); g.addColorStop(0, "rgba(80,190,255,0)"); g.addColorStop(0.75, "rgba(80,190,255,.16)"); g.addColorStop(0.95, "rgba(160,230,255,.75)"); g.addColorStop(1, "rgba(160,230,255,0)");
    c.fillStyle = g; c.beginPath(); c.arc(0, 0, 36, 0, T); c.fill();
    c.strokeStyle = "rgba(255,255,255,.8)"; c.lineWidth = 2.4; c.lineCap = "round"; c.beginPath(); c.arc(0, 0, 28, Math.PI * 1.1, Math.PI * 1.42); c.stroke();
  });

  return { nebulosas: nebulosas, planetas: planetas, TIPOS: TIPOS, sombraRoca: sombraRoca, R: R, nave: nave, estrella: estrella, ayudas: ayudas, burbuja: burbuja };
})();
