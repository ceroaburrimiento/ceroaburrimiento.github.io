/* =========================================================
   DIBUJOS DE ENCAJA
   Bloques de cristal, paisajes de cada nivel y la caja de
   metal de la derecha. Cada dibujo se hace una vez y luego
   se copia, así va rápido en el móvil.
     DibujosEncaja.bloque(color, tamaño)  → bloque de cristal
     DibujosEncaja.fantasma(color, tam.)  → dónde va a caer
     DibujosEncaja.gris(tamaño)           → bloque apagado (al perder)
     DibujosEncaja.fondo(nivel)           → paisaje del tablero
     DibujosEncaja.panel()                → caja de la derecha
   ========================================================= */

const DibujosEncaja = (function () {
  const hechos = {};
  function guardar(clave, crear) { return hechos[clave] || (hechos[clave] = crear()); }

  /* ---------- Bloques ---------- */
  function bloque(color, t) {
    return guardar("b" + color.join() + t, function () {
      return Vida.dibujo(t, t, function (c) {
        const r = t * 0.17;
        // Canto oscuro (da el grosor)
        let g = c.createLinearGradient(0, 0, 0, t);
        g.addColorStop(0, Vida.css(Vida.tono(color, -0.25)));
        g.addColorStop(1, Vida.css(Vida.tono(color, -0.72)));
        c.fillStyle = g;
        Vida.redondo(c, 0.4, 0.4, t - 0.8, t - 0.8, r);
        c.fill();
        // Cuerpo de cristal
        g = c.createLinearGradient(0, 0, t * 0.75, t);
        g.addColorStop(0, Vida.css(Vida.tono(color, 0.5)));
        g.addColorStop(0.42, Vida.css(color));
        g.addColorStop(1, Vida.css(Vida.tono(color, -0.45)));
        c.fillStyle = g;
        Vida.redondo(c, t * 0.08, t * 0.06, t * 0.84, t * 0.8, r * 0.85);
        c.fill();
        // Corazón tallado: más oscuro arriba y encendido abajo, como el cristal grueso
        g = c.createLinearGradient(0, t * 0.24, 0, t * 0.74);
        g.addColorStop(0, Vida.css(Vida.tono(color, -0.5), 0.75));
        g.addColorStop(0.55, Vida.css(Vida.tono(color, -0.15), 0.7));
        g.addColorStop(1, Vida.css(Vida.tono(color, 0.55), 0.9));
        c.fillStyle = g;
        Vida.redondo(c, t * 0.25, t * 0.23, t * 0.5, t * 0.47, r * 0.6);
        c.fill();
        // Reflejos
        c.fillStyle = "rgba(255,255,255,.62)";
        Vida.redondo(c, t * 0.15, t * 0.1, t * 0.62, t * 0.075, t * 0.04);
        c.fill();
        c.fillStyle = "rgba(255,255,255,.28)";
        Vida.redondo(c, t * 0.12, t * 0.2, t * 0.065, t * 0.46, t * 0.03);
        c.fill();
        c.fillStyle = "rgba(255,255,255,.9)";
        c.beginPath();
        c.arc(t * 0.83, t * 0.15, t * 0.045, 0, 7);
        c.fill();
      }, 3);
    });
  }

  function fantasma(color, t) {
    return guardar("f" + color.join() + t, function () {
      return Vida.dibujo(t, t, function (c) {
        c.fillStyle = Vida.css(color, 0.13);
        Vida.redondo(c, 1.5, 1.5, t - 3, t - 3, t * 0.16);
        c.fill();
        c.strokeStyle = Vida.css(Vida.tono(color, 0.25), 0.75);
        c.lineWidth = 1.4;
        c.stroke();
      }, 3);
    });
  }

  function gris(t) { return bloque([92, 96, 122], t); }

  /* ---------- Paisajes (uno por nivel, luego se repiten) ---------- */
  const TEMAS = [
    { arriba: "#0a0f33", abajo: "#154a5c", luz: "51,240,255" },   // aurora
    { arriba: "#140a35", abajo: "#5b1c64", luz: "255,61,139" },   // ciudad
    { arriba: "#06163a", abajo: "#0f5b7a", luz: "61,169,255" },   // mar
    { arriba: "#2b0f38", abajo: "#a2502c", luz: "255,138,61" },   // desierto
    { arriba: "#1a0712", abajo: "#7a1a18", luz: "255,80,60" },    // volcán
    { arriba: "#070519", abajo: "#2c1560", luz: "163,92,255" },   // espacio
  ];

  function montes(c, an, al, y, alto, color, semilla, paso) {
    const r = Vida.azar(semilla);
    c.fillStyle = color;
    c.beginPath();
    c.moveTo(0, al);
    let x = -10;
    c.lineTo(x, y);
    while (x < an + 20) {
      x += r(paso * 0.6, paso * 1.3);
      c.lineTo(x, y - r(alto * 0.4, alto));
      x += r(paso * 0.6, paso * 1.3);
      c.lineTo(x, y - r(0, alto * 0.25));
    }
    c.lineTo(an + 20, al);
    c.fill();
  }

  const ESCENAS = [
    function (c, an, al) { // Aurora boreal
      for (let k = 0; k < 3; k++) {
        const g = c.createLinearGradient(0, 90 + k * 40, 0, 270 + k * 30);
        g.addColorStop(0, "rgba(60,255,190,0)");
        g.addColorStop(0.6, ["rgba(60,255,190,.34)", "rgba(80,190,255,.3)", "rgba(170,110,255,.26)"][k]);
        g.addColorStop(1, "rgba(60,255,190,0)");
        c.fillStyle = g;
        c.beginPath();
        for (let x = 0; x <= an; x += 6) c.lineTo(x, 110 + k * 42 + Math.sin(x / 38 + k * 2) * 26);
        for (let x = an; x >= 0; x -= 6) c.lineTo(x, 245 + k * 34 + Math.sin(x / 30 + k) * 18);
        c.fill();
      }
      montes(c, an, al, 400, 90, "#0c2a44", 5, 46);
      montes(c, an, al, 450, 70, "#081a30", 9, 34);
    },
    function (c, an, al) { // Ciudad de noche
      const r = Vida.azar(21);
      Vida.luz(c, 170, 150, 90, "255,120,190", 0.5);
      c.fillStyle = "#ffb3d6";
      c.beginPath(); c.arc(170, 150, 32, 0, 7); c.fill();
      for (let capa = 0; capa < 2; capa++) {
        for (let x = -6; x < an; ) {
          const w = r(20, 40), h = r(60, 170) + (capa ? -10 : 50);
          c.fillStyle = capa ? "#160a2e" : "#2a1148";
          c.fillRect(x, al - h, w, h);
          for (let vy = al - h + 8; vy < al - 6; vy += 10) for (let vx = x + 5; vx < x + w - 5; vx += 8) {
            if (r() < 0.42) { c.fillStyle = r() < 0.5 ? "rgba(255,200,110,.75)" : "rgba(110,230,255,.65)"; c.fillRect(vx, vy, 3, 4); }
          }
          x += w + r(0, 5);
        }
      }
    },
    function (c, an, al) { // Mar con luna
      Vida.luz(c, 80, 130, 110, "190,225,255", 0.55);
      c.fillStyle = "#e6f3ff";
      c.beginPath(); c.arc(80, 130, 28, 0, 7); c.fill();
      c.fillStyle = "rgba(150,185,215,.55)";
      [[72, 122, 6], [88, 138, 8], [86, 118, 4]].forEach(function (m) { c.beginPath(); c.arc(m[0], m[1], m[2], 0, 7); c.fill(); });
      for (let k = 0; k < 6; k++) {
        c.fillStyle = "rgba(" + (20 - k * 2) + "," + (95 - k * 12) + "," + (140 - k * 14) + ",.9)";
        c.beginPath(); c.moveTo(0, al);
        for (let x = 0; x <= an; x += 5) c.lineTo(x, 315 + k * 28 + Math.sin(x / (16 + k * 3) + k * 1.9) * (4 + k));
        c.lineTo(an, al); c.fill();
      }
      const r = Vida.azar(8);
      for (let k = 0; k < 34; k++) { const y = r(322, 470); c.fillStyle = "rgba(220,240,255," + r(0.12, 0.45) + ")"; c.fillRect(80 + r(-1, 1) * (y - 300) * 0.28, y, r(5, 18), 1.4); }
    },
    function (c, an, al) { // Desierto al atardecer
      Vida.luz(c, 165, 300, 150, "255,170,90", 0.7);
      c.fillStyle = "#ffd58a";
      c.beginPath(); c.arc(165, 305, 38, 0, 7); c.fill();
      [["#8a3f2c", 360, 24], ["#64291f", 395, 18], ["#3c1716", 435, 14]].forEach(function (d, k) {
        c.fillStyle = d[0]; c.beginPath(); c.moveTo(0, al);
        for (let x = 0; x <= an; x += 5) c.lineTo(x, d[1] + Math.sin(x / (44 - k * 6) + k * 2.2) * d[2]);
        c.lineTo(an, al); c.fill();
      });
      c.strokeStyle = "#240d10"; c.lineCap = "round"; c.lineWidth = 9;
      c.beginPath(); c.moveTo(48, 440); c.lineTo(48, 372); c.moveTo(48, 412); c.lineTo(32, 412); c.lineTo(32, 392); c.moveTo(48, 402); c.lineTo(63, 402); c.lineTo(63, 384); c.stroke();
    },
    function (c, an, al) { // Volcán
      Vida.luz(c, 125, 275, 130, "255,110,50", 0.85);
      c.fillStyle = "#2c0f14";
      c.beginPath(); c.moveTo(-10, al); c.lineTo(98, 285); c.lineTo(152, 285); c.lineTo(an + 10, al); c.fill();
      c.strokeStyle = "#ff7a2c"; c.lineWidth = 4; c.lineJoin = "round";
      [[112, 285, 104, 330, 118, 370, 96, 430], [140, 285, 146, 325, 134, 360, 158, 420]].forEach(function (p) { c.beginPath(); c.moveTo(p[0], p[1]); for (let k = 2; k < 8; k += 2) c.lineTo(p[k], p[k + 1]); c.stroke(); });
      c.fillStyle = "#ffb04a"; c.beginPath(); c.ellipse(125, 285, 27, 5, 0, 0, 7); c.fill();
      const r = Vida.azar(31);
      for (let k = 0; k < 60; k++) { c.fillStyle = "rgba(255," + Math.round(r(110, 210)) + ",70," + r(0.3, 0.9) + ")"; c.beginPath(); c.arc(125 + r(-1, 1) * 90, r(90, 280), r(0.6, 2), 0, 7); c.fill(); }
      montes(c, an, al, 465, 34, "#14060a", 3, 30);
    },
    function (c, an) { // Espacio
      Vida.luz(c, 60, 330, 170, "255,80,170", 0.32);
      Vida.luz(c, 200, 140, 160, "80,130,255", 0.4);
      const g = c.createRadialGradient(138, 215, 6, 155, 235, 62);
      g.addColorStop(0, "#d9b8ff"); g.addColorStop(0.55, "#7a48c8"); g.addColorStop(1, "#24104e");
      c.fillStyle = g; c.beginPath(); c.arc(155, 235, 50, 0, 7); c.fill();
      c.strokeStyle = "rgba(255,205,150,.6)"; c.lineWidth = 6;
      c.beginPath(); c.ellipse(155, 235, 86, 18, -0.35, 0.2, Math.PI - 0.2); c.stroke();
    },
  ];

  function fondo(n) {
    const i = n % TEMAS.length;
    return guardar("fondo" + i, function () {
      return Vida.dibujo(240, 480, function (c, an, al) {
        const g = c.createLinearGradient(0, 0, 0, al);
        g.addColorStop(0, TEMAS[i].arriba);
        g.addColorStop(1, TEMAS[i].abajo);
        c.fillStyle = g;
        c.fillRect(0, 0, an, al);
        const r = Vida.azar(40 + i);
        for (let k = 0; k < 70; k++) { c.fillStyle = "rgba(255,255,255," + r(0.15, 0.8) + ")"; const s = r(0.6, 1.7); c.fillRect(r(0, an), r(0, 330), s, s); }
        ESCENAS[i](c, an, al);
        // Velo oscuro: lo importante son las piezas
        c.fillStyle = "rgba(6,6,20,.44)";
        c.fillRect(0, 0, an, al);
        // Casillas hundidas en el cristal
        for (let y = 0; y < 20; y++) for (let x = 0; x < 10; x++) {
          c.fillStyle = (x + y) % 2 ? "rgba(255,255,255,.022)" : "rgba(0,0,0,.09)";
          c.fillRect(x * 24, y * 24, 24, 24);
          c.fillStyle = "rgba(255,255,255,.05)";
          c.fillRect(x * 24, y * 24, 24, 0.7);
          c.fillRect(x * 24, y * 24, 0.7, 24);
        }
      });
    });
  }

  /* ---------- Caja de metal de la derecha ---------- */
  // Pantallas hundidas: [x, y, ancho, alto]
  const PANTALLAS = [[250, 24, 100, 156], [250, 204, 100, 62]];
  function panel() {
    return guardar("panel", function () {
      return Vida.dibujo(120, 480, function (c, an, al) {
        const g = c.createLinearGradient(0, 0, an, 0);
        g.addColorStop(0, "#15162c"); g.addColorStop(0.12, "#34375c"); g.addColorStop(0.5, "#24264a"); g.addColorStop(1, "#14152c");
        c.fillStyle = g;
        c.fillRect(0, 0, an, al);
        for (let y = 0; y < al; y += 2) { c.fillStyle = "rgba(255,255,255," + (y % 4 ? 0.012 : 0.03) + ")"; c.fillRect(0, y, an, 1); } // metal cepillado
        Vida.grano(c, an, al, 260, "rgba(255,255,255,.07)", "rgba(0,0,0,.18)", 1.3, 5);
        c.translate(-240, 0);
        PANTALLAS.forEach(function (p) {
          c.fillStyle = "rgba(0,0,0,.55)";
          Vida.redondo(c, p[0] - 2, p[1] - 2, p[2] + 4, p[3] + 4, 11); c.fill();
          const s = c.createLinearGradient(0, p[1], 0, p[1] + p[3]);
          s.addColorStop(0, "#070716"); s.addColorStop(1, "#12132e");
          c.fillStyle = s;
          Vida.redondo(c, p[0], p[1], p[2], p[3], 9); c.fill();
          c.strokeStyle = "rgba(255,255,255,.16)"; c.lineWidth = 1; c.stroke();
          c.save(); c.clip(); // reflejo del cristal
          c.fillStyle = "rgba(255,255,255,.045)";
          c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(p[0] + 66, p[1]); c.lineTo(p[0] + 20, p[1] + p[3]); c.lineTo(p[0], p[1] + p[3]); c.fill();
          c.restore();
        });
        [[247, 7], [353, 7], [247, 473], [353, 473]].forEach(function (t) { // tornillos
          c.fillStyle = "#0b0c1c"; c.beginPath(); c.arc(t[0], t[1], 3.6, 0, 7); c.fill();
          c.fillStyle = "#7d82b4"; c.beginPath(); c.arc(t[0], t[1] - 0.4, 2.7, 0, 7); c.fill();
          c.strokeStyle = "#2a2c50"; c.lineWidth = 1; c.beginPath(); c.moveTo(t[0] - 2, t[1] - 1.6); c.lineTo(t[0] + 2, t[1] + 1); c.stroke();
        });
      });
    });
  }

  return { bloque: bloque, fantasma: fantasma, gris: gris, fondo: fondo, panel: panel, luz: function (n) { return TEMAS[n % TEMAS.length].luz; } };
})();
