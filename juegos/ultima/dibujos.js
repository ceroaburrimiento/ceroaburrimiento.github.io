/* =========================================================
   Dibujos de ¡Última!: cartas esmaltadas y las caras de los rivales.
     Naipes.cara(color, valor) → url(…)   (color null = comodín)
     Naipes.dorso()            → url(…)
     Naipes.muestra(color)     → url(…) del botón para elegir color
     Naipes.rival(n, cara)     → url(…)   cara: normal, feliz o apuro
   Cada color lleva su dibujo (ola, corazón, hoja, sol) para
   distinguirlos sin depender del color.
   ========================================================= */

const Naipes = (function () {
  const AN = 200, AL = 296, TAU = Math.PI * 2, ESCALA = 1.4;
  const TINTAS = {
    cian: [[70, 232, 255], [8, 142, 205], [6, 66, 128]],
    rosa: [[255, 128, 180], [240, 44, 116], [130, 10, 66]],
    verde: [[120, 255, 180], [22, 184, 100], [6, 92, 58]],
    amarillo: [[255, 236, 120], [255, 180, 22], [178, 92, 4]],
  };
  const ORDEN = ["cian", "rosa", "amarillo", "verde"];
  const DIBUJOS = { // en una caja de 24×24
    cian: "M2 14c3-6 6-6 9-2 3 4 6 4 11-3-1 8-5 12-11 12S2 19 2 14zM5 8c3-5 7-5 10-1-3-1-6 0-10 1z",
    rosa: "M12 21.5S3 15.8 3 9.2A4.9 4.9 0 0 1 12 6.6 4.9 4.9 0 0 1 21 9.2C21 15.8 12 21.5 12 21.5z",
    verde: "M4 21C2 10 8 3 21 3c1 12-5 18-14 16l5-7-8 9z",
    amarillo: "M12 1l2.3 5 5-2.3-2 5.2L23 11l-5.3 2.3 2.3 5-5.2-2L12 22l-2.3-5.5-5.2 2.3 2.3-5.2L1 11l5.5-2.2L4.3 3.7l5.4 2.3z",
  };
  const caminos = {};
  ORDEN.forEach(function (k) { caminos[k] = new Path2D(DIBUJOS[k]); });

  function figura(c, color, x, y, tam, estilo) {
    c.save();
    c.translate(x - tam / 2, y - tam / 2);
    c.scale(tam / 24, tam / 24);
    c.fillStyle = estilo;
    c.fill(caminos[color]);
    c.restore();
  }

  function rayos(c, x, y, estilo) {
    c.fillStyle = estilo;
    for (let i = 0; i < 16; i++) { const a = (i * TAU) / 16; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * 300, y + Math.sin(a) * 300); c.lineTo(x + Math.cos(a + 0.2) * 300, y + Math.sin(a + 0.2) * 300); c.fill(); }
  }

  // El cuerpo de la carta: esmalte brillante con el borde biselado
  function cuerpo(c, relleno) {
    Vida.redondo(c, 0, 0, AN, AL, 24);
    c.save(); c.clip();
    relleno();
    const b = c.createLinearGradient(0, 0, AN, AL * 0.7);
    b.addColorStop(0, "rgba(255,255,255,.42)"); b.addColorStop(0.42, "rgba(255,255,255,.06)"); b.addColorStop(0.43, "rgba(255,255,255,0)");
    c.fillStyle = b; c.fillRect(0, 0, AN, AL);
    c.restore();
    c.lineWidth = 5; c.strokeStyle = "rgba(6,4,24,.75)"; Vida.redondo(c, 2.5, 2.5, AN - 5, AL - 5, 22); c.stroke();
    c.lineWidth = 3; c.strokeStyle = "rgba(255,255,255,.6)"; Vida.redondo(c, 7, 7, AN - 14, AL - 14, 18); c.stroke();
  }

  function medallon(c, color) {
    const t = color ? TINTAS[color] : null;
    c.fillStyle = "rgba(0,0,0,.3)"; c.beginPath(); c.arc(100, 153, 74, 0, TAU); c.fill();
    if (t) { const g = c.createLinearGradient(40, 80, 160, 220); g.addColorStop(0, "#fff"); g.addColorStop(0.5, Vida.css(t[0])); g.addColorStop(1, Vida.css(t[1])); c.fillStyle = g; c.beginPath(); c.arc(100, 148, 74, 0, TAU); c.fill(); }
    else ORDEN.forEach(function (k, i) { c.fillStyle = Vida.css(TINTAS[k][1]); c.beginPath(); c.moveTo(100, 148); c.arc(100, 148, 74, (i * TAU) / 4 - 0.8, ((i + 1) * TAU) / 4 - 0.8); c.fill(); });
    const h = c.createRadialGradient(84, 120, 8, 100, 148, 68);
    h.addColorStop(0, "#39346e"); h.addColorStop(1, "#12102e");
    c.fillStyle = h; c.beginPath(); c.arc(100, 148, 64, 0, TAU); c.fill();
  }

  function letra(c, t, x, y, tam, color, grosor) {
    c.font = "900 " + tam + "px 'Exo 2', 'Trebuchet MS', sans-serif";
    c.textAlign = "center"; c.textBaseline = "middle"; c.lineJoin = "round";
    if (grosor) { c.lineWidth = grosor; c.strokeStyle = "rgba(8,5,30,.85)"; c.strokeText(t, x, y); }
    c.fillStyle = color; c.fillText(t, x, y);
  }

  function linea(c, d, estilo, w) { c.lineCap = c.lineJoin = "round"; c.strokeStyle = estilo; c.lineWidth = w; c.stroke(new Path2D(d)); }

  // Los símbolos de las cartas especiales, en una caja de 100×100 centrada en 0,0
  function especial(c, valor, tinta) {
    if (valor === "salto") {
      c.strokeStyle = tinta; c.lineWidth = 15; c.lineCap = "round";
      c.beginPath(); c.arc(0, 0, 36, 0, TAU); c.stroke(); c.beginPath(); c.moveTo(-24, 24); c.lineTo(24, -24); c.stroke();
    } else if (valor === "giro") {
      [0, 1].forEach(function (k) { c.save(); if (k) c.rotate(Math.PI); linea(c, "M-32 10C-32 -22 -4 -34 20 -22M4 -40L24 -20 -2 -8", tinta, 13); c.restore(); });
    } else if (valor === "comodin") {
      ORDEN.forEach(function (k, i) { c.save(); c.rotate((i * TAU) / 4 + 0.78); const g = c.createLinearGradient(0, 0, 0, -48); g.addColorStop(0, Vida.css(TINTAS[k][1])); g.addColorStop(1, Vida.css(TINTAS[k][0])); c.fillStyle = g; c.fill(new Path2D("M0 0C-26 -16 -22 -44 0 -52 22 -44 26 -16 0 0z")); c.restore(); });
      c.fillStyle = "#fff"; c.beginPath(); c.arc(0, 0, 9, 0, TAU); c.fill();
    } else { // +2 y +4: cartitas en abanico
      const n = valor === "mas2" ? 2 : 4;
      for (let i = 0; i < n; i++) {
        c.save(); c.translate(0, 12); c.rotate((i - (n - 1) / 2) * 0.36); c.translate(0, -30);
        const t = n === 4 ? TINTAS[ORDEN[i]] : null;
        c.fillStyle = t ? Vida.css(t[1]) : tinta; Vida.redondo(c, -14, -21, 28, 42, 5); c.fill();
        c.lineWidth = 2.5; c.strokeStyle = "#fff"; c.stroke();
        c.restore();
      }
      letra(c, "+" + n, 0, 26, 54, "#fff", 10);
    }
  }

  const signo = { salto: "⊘", giro: "⇄", mas2: "+2", comodin: "", mas4: "+4" };
  function esquinas(c, color, valor) {
    [0, 1].forEach(function (k) {
      c.save();
      if (k) { c.translate(AN, AL); c.rotate(Math.PI); }
      const t = /^\d$/.test(valor) ? valor : signo[valor];
      if (valor === "salto" || valor === "giro" || valor === "comodin") { c.translate(37, 40); c.scale(valor === "comodin" ? 0.5 : 0.42, valor === "comodin" ? 0.5 : 0.42); c.save(); if (valor !== "comodin") { c.shadowColor = "rgba(0,0,0,.6)"; c.shadowBlur = 6; } especial(c, valor, "#fff"); c.restore(); }
      else letra(c, t, t.length > 1 ? 42 : 34, 42, 50, "#fff", 9);
      c.restore();
    });
    if (color) {
      figura(c, color, 163, 40, 38, "rgba(6,4,24,.45)"); figura(c, color, 162, 38, 36, "#fff");
      c.save(); c.translate(AN, AL); c.rotate(Math.PI); figura(c, color, 163, 40, 38, "rgba(6,4,24,.45)"); figura(c, color, 162, 38, 36, "#fff"); c.restore();
    }
  }

  function fondoCuatro(c) {
    c.fillStyle = "#1a1640"; c.fillRect(0, 0, AN, AL);
    ORDEN.forEach(function (k, i) {
      const g = c.createRadialGradient(100, 148, 30, 100, 148, 200);
      g.addColorStop(0, Vida.css(TINTAS[k][2])); g.addColorStop(1, Vida.css(TINTAS[k][1]));
      c.fillStyle = g; c.beginPath(); c.moveTo(100, 148);
      for (let q = 0; q <= 12; q++) { const r = q * 24, a = (i * TAU) / 4 - 0.8 + q * 0.07; c.lineTo(100 + Math.cos(a) * r, 148 + Math.sin(a) * r); }
      for (let q = 12; q >= 0; q--) { const r = q * 24, a = ((i + 1) * TAU) / 4 - 0.8 + q * 0.07; c.lineTo(100 + Math.cos(a) * r, 148 + Math.sin(a) * r); }
      c.fill();
    });
  }

  function pintarCara(color, valor) {
    return Vida.textura(AN, AL, function (c) {
      cuerpo(c, function () {
        if (!color) { fondoCuatro(c); return; }
        const t = TINTAS[color];
        const g = c.createLinearGradient(0, 0, AN * 0.7, AL);
        g.addColorStop(0, Vida.css(t[0])); g.addColorStop(0.45, Vida.css(t[1])); g.addColorStop(1, Vida.css(t[2]));
        c.fillStyle = g; c.fillRect(0, 0, AN, AL);
        rayos(c, 100, 148, "rgba(255,255,255,.09)");
      });
      medallon(c, color);
      if (/^\d$/.test(valor)) {
        letra(c, valor, 100, 154, 108, "#fff", 0);
        if (valor === "6" || valor === "9") { c.fillStyle = Vida.css(TINTAS[color][0]); Vida.redondo(c, 78, 194, 44, 7, 3.5); c.fill(); }
      } else { c.save(); c.translate(100, 148); c.scale(1.08, 1.08); especial(c, valor, "#fff"); c.restore(); }
      esquinas(c, color, valor);
    }, ESCALA);
  }

  function pintarDorso() {
    return Vida.textura(AN, AL, function (c) {
      cuerpo(c, function () {
        const g = c.createLinearGradient(0, 0, AN, AL);
        g.addColorStop(0, "#6a34d8"); g.addColorStop(0.5, "#3a1a92"); g.addColorStop(1, "#1d0c56");
        c.fillStyle = g; c.fillRect(0, 0, AN, AL);
        rayos(c, 100, 148, "rgba(255,255,255,.07)");
        ORDEN.forEach(function (k, i) { figura(c, k, i % 2 ? 160 : 40, i < 2 ? 46 : 250, 34, Vida.css(TINTAS[k][0], 0.85)); });
      });
      medallon(c, null);
      const a = c.createLinearGradient(70, 110, 130, 190); a.addColorStop(0, "#d0fcff"); a.addColorStop(1, "#16b8dc");
      c.fillStyle = a; c.fill(new Path2D("M82 116a5 5 0 0 1 7-4l46 31a6 6 0 0 1 0 10l-46 31a5 5 0 0 1-7-4z"));
    }, ESCALA);
  }

  /* ---------- Rivales ---------- */

  function ojos(c, x, y, sep, cara, tinta, blanco) {
    [-1, 1].forEach(function (s) {
      const cx = x + s * sep;
      if (cara === "feliz") { c.strokeStyle = tinta; c.lineWidth = 5; c.lineCap = "round"; c.beginPath(); c.arc(cx, y + 4, 7.5, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); return; }
      const r = cara === "apuro" ? 9.5 : 8;
      if (blanco) { c.fillStyle = "#fff"; c.beginPath(); c.arc(cx, y, r, 0, TAU); c.fill(); }
      c.fillStyle = tinta; c.beginPath(); c.arc(cx, y, blanco ? (cara === "apuro" ? 3.2 : 4.6) : r * 0.8, 0, TAU); c.fill();
      c.fillStyle = "#fff"; c.beginPath(); c.arc(cx + 1.8, y - 2, 1.7, 0, TAU); c.fill();
      if (cara === "apuro") linea(c, "M" + (cx - 7 * s) + " " + (y - 17) + "L" + (cx + 7 * s) + " " + (y - 13), tinta, 3.5);
    });
  }
  function boca(c, x, y, cara, tinta) {
    if (cara === "feliz") { c.fillStyle = tinta; c.beginPath(); c.arc(x, y - 3, 11, 0, Math.PI); c.closePath(); c.fill(); c.fillStyle = "#ff7c97"; c.beginPath(); c.arc(x, y + 4, 4, 0, Math.PI); c.fill(); }
    else linea(c, cara === "apuro" ? "M" + (x - 9) + " " + (y + 2) + "q4.5 -6 9 0t9 0" : "M" + (x - 8) + " " + y + "q8 6 16 0", tinta, 3.6);
  }
  function gota(c, x, y) { c.fillStyle = "#8fe6ff"; c.fill(new Path2D("M" + x + " " + y + "c5 8 7 11 7 14a7 7 0 0 1-14 0c0-3 2-6 7-14z")); }

  function pintarRival(n, cara) {
    const fondo = [[40, 120, 220], [150, 60, 220], [235, 120, 40]][n];
    return Vida.textura(120, 120, function (c) {
      const g = c.createRadialGradient(46, 36, 6, 60, 60, 60);
      g.addColorStop(0, Vida.css(Vida.tono(fondo, 0.35))); g.addColorStop(1, Vida.css(Vida.tono(fondo, -0.62)));
      c.fillStyle = g; c.beginPath(); c.arc(60, 60, 58, 0, TAU); c.fill();
      c.save(); c.beginPath(); c.arc(60, 60, 56, 0, TAU); c.clip();
      if (n === 0) { // Robi, el robot
        linea(c, "M60 30V16", "#b8c6e6", 5); c.fillStyle = cara === "apuro" ? "#ff5470" : "#4dffab"; c.beginPath(); c.arc(60, 14, 7, 0, TAU); c.fill();
        c.fillStyle = "#8fa3cc"; Vida.redondo(c, 15, 48, 12, 26, 5); c.fill(); Vida.redondo(c, 93, 48, 12, 26, 5); c.fill();
        let m = c.createLinearGradient(20, 28, 100, 100); m.addColorStop(0, "#f4f8ff"); m.addColorStop(0.5, "#b9c7e4"); m.addColorStop(1, "#6d7fa8");
        c.fillStyle = m; Vida.redondo(c, 24, 28, 72, 66, 17); c.fill();
        c.fillStyle = "#121a3c"; Vida.redondo(c, 32, 40, 56, 43, 12); c.fill();
        ojos(c, 60, 56, 14, cara, "#4df3ff", false); boca(c, 60, 73, cara, "#4df3ff");
        c.fillStyle = "#7d8fb8"; Vida.redondo(c, 38, 98, 44, 30, 8); c.fill();
      } else if (n === 1) { // Chispa, de otro planeta
        linea(c, "M44 34C40 22 34 18 28 14M76 34C80 22 86 18 92 14", "#c88bff", 5); [28, 92].forEach(function (x) { c.fillStyle = "#ffe14d"; c.beginPath(); c.arc(x, 14, 7, 0, TAU); c.fill(); });
        const m = c.createLinearGradient(30, 26, 90, 120); m.addColorStop(0, "#f0b8ff"); m.addColorStop(0.5, "#b45cf5"); m.addColorStop(1, "#5a1ea8");
        c.fillStyle = m; c.fill(new Path2D("M60 26C92 26 100 52 96 72 92 90 100 104 108 122H12C20 104 28 90 24 72 20 52 28 26 60 26z"));
        c.fillStyle = "rgba(255,255,255,.22)"; [[36, 88, 5], [84, 94, 6], [74, 104, 3.5]].forEach(function (q) { c.beginPath(); c.arc(q[0], q[1], q[2], 0, TAU); c.fill(); });
        ojos(c, 60, 57, 17, cara, "#2a0d4a", true); boca(c, 60, 80, cara, "#2a0d4a");
      } else { // Nova, la zorra
        c.fillStyle = "#e8742a"; c.fill(new Path2D("M22 60L20 14C32 18 44 26 50 36zM98 60L100 14C88 18 76 26 70 36z"));
        c.fillStyle = "#4a1e14"; c.fill(new Path2D("M28 44L27 25C33 28 39 33 42 39zM92 44L93 25C87 28 81 33 78 39z"));
        const m = c.createLinearGradient(30, 30, 90, 110); m.addColorStop(0, "#ffb05c"); m.addColorStop(0.6, "#f08030"); m.addColorStop(1, "#b84c12");
        c.fillStyle = m; c.fill(new Path2D("M60 30C88 30 102 50 100 66 98 84 76 102 60 106 44 102 22 84 20 66 18 50 32 30 60 30z"));
        c.fillStyle = "#fff4e6"; c.fill(new Path2D("M60 70C70 62 86 62 99 68 95 86 74 102 60 106 46 102 25 86 21 68 34 62 50 62 60 70z"));
        ojos(c, 60, 60, 18, cara, "#331208", cara !== "feliz"); c.fillStyle = "#331208"; c.fill(new Path2D("M53 78C53 73 67 73 67 78 67 82 62 85 60 85 58 85 53 82 53 78z")); boca(c, 60, 92, cara, "#331208");
      }
      if (cara === "apuro") gota(c, 95, 30);
      c.restore();
      c.lineWidth = 4; c.strokeStyle = "rgba(255,255,255,.75)"; c.beginPath(); c.arc(60, 60, 57, 0, TAU); c.stroke();
    }, 1.5);
  }

  let guardados = {};
  const avisos = [];
  function una(k, fn) { return guardados[k] || (guardados[k] = fn()); }
  if (document.fonts && document.fonts.load && !document.fonts.check("900 40px 'Exo 2'")) {
    document.fonts.load("900 40px 'Exo 2'").then(function (l) { if (!l.length) return; guardados = {}; avisos.forEach(function (fn) { fn(); }); }).catch(function () {});
  }

  return {
    cara: function (color, valor) { return una(color + valor, function () { return pintarCara(color, valor); }); },
    dorso: function () { return una("dorso", pintarDorso); },
    rival: function (n, cara) { return una("rival" + n + cara, function () { return pintarRival(n, cara); }); },
    muestra: function (color) {
      return una("muestra" + color, function () {
        return Vida.textura(96, 96, function (c) {
          const t = TINTAS[color], g = c.createLinearGradient(0, 0, 70, 96);
          g.addColorStop(0, Vida.css(t[0])); g.addColorStop(0.5, Vida.css(t[1])); g.addColorStop(1, Vida.css(t[2]));
          c.fillStyle = g; c.fillRect(0, 0, 96, 96);
          figura(c, color, 49, 51, 54, "rgba(6,4,24,.4)"); figura(c, color, 48, 48, 54, "#fff");
        }, 2);
      });
    },
    alCambiar: function (fn) { avisos.push(fn); },
  };
})();
