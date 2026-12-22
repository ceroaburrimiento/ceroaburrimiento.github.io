/* =========================================================
   Dibujos de Piedra, papel o tijera: guante rosa contra mano de robot.
     Manos.pieza(quien, jugada) → dibujo de Vida (mira a la derecha)
     Manos.icono(quien, jugada) → url(…) para botones e historial
     Manos.robot(cara)          → url(…)   cara: normal, feliz, apuro o piensa
   ========================================================= */

const Manos = (function () {
  const AN = 260, AL = 170, TAU = Math.PI * 2;
  const TINTAS = {
    tu: { luz: [255, 178, 212], base: [246, 70, 140], sombra: [150, 20, 84], borde: "#4a0a2c" },
    robot: { luz: [232, 246, 255], base: [140, 172, 208], sombra: [62, 86, 128], borde: "#14203c" },
  };

  // Un dedo: cápsula con borde, volumen y brillo
  function dedo(c, t, x1, y1, x2, y2, w, robot) {
    const raya = function (ancho, estilo, dx, dy, corta) {
      c.lineCap = "round"; c.lineWidth = ancho; c.strokeStyle = estilo;
      c.beginPath(); c.moveTo(x1 + dx, y1 + dy); c.lineTo(x2 + dx - (corta || 0) * Math.sign(x2 - x1), y2 + dy); c.stroke();
    };
    raya(w + 6, t.borde, 0, 0);
    raya(w, Vida.css(t.sombra), 0, 0);
    raya(w - 5, Vida.css(t.base), 0, -1.5);
    raya(w * 0.3, Vida.css(t.luz, 0.85), 0, -w * 0.2, 2);
    if (robot) { // articulaciones
      const l = Math.hypot(x2 - x1, y2 - y1), n = l > 40 ? 2 : l > 14 ? 1 : 0;
      for (let i = 1; i <= n; i++) {
        const f = i / (n + 1), x = x1 + (x2 - x1) * f, y = y1 + (y2 - y1) * f;
        c.fillStyle = t.borde; c.beginPath(); c.arc(x, y, w * 0.36, 0, TAU); c.fill();
        c.fillStyle = "#4df3ff"; c.beginPath(); c.arc(x, y, w * 0.2, 0, TAU); c.fill();
      }
    }
  }

  function palma(c, t, x, y, rx, ry, robot) {
    c.fillStyle = t.borde; Vida.redondo(c, x - rx - 3, y - ry - 3, rx * 2 + 6, ry * 2 + 6, 28); c.fill();
    const g = c.createLinearGradient(x, y - ry, x, y + ry);
    g.addColorStop(0, Vida.css(t.luz)); g.addColorStop(0.35, Vida.css(t.base)); g.addColorStop(1, Vida.css(t.sombra));
    c.fillStyle = g; Vida.redondo(c, x - rx, y - ry, rx * 2, ry * 2, 25); c.fill();
    if (robot) { c.fillStyle = "#14203c"; c.beginPath(); c.arc(x - 8, y + 6, 14, 0, TAU); c.fill(); c.fillStyle = "#4df3ff"; c.beginPath(); c.arc(x - 8, y + 6, 8, 0, TAU); c.fill(); c.fillStyle = "#e6feff"; c.beginPath(); c.arc(x - 10, y + 3, 3, 0, TAU); c.fill(); }
  }

  function brazo(c, robot) {
    if (robot) {
      const g = c.createLinearGradient(0, 62, 0, 116); g.addColorStop(0, "#dcecff"); g.addColorStop(0.45, "#7f9cc6"); g.addColorStop(1, "#31466f");
      c.fillStyle = "#14203c"; c.fillRect(0, 58, 74, 60); c.fillStyle = g; c.fillRect(0, 62, 70, 52);
      c.fillStyle = "#14203c"; [14, 28, 42].forEach(function (x) { c.fillRect(x, 62, 4, 52); });
      const a = c.createLinearGradient(0, 50, 0, 126); a.addColorStop(0, "#8ff6ff"); a.addColorStop(0.5, "#17a6d6"); a.addColorStop(1, "#0a4d78");
      c.fillStyle = "#14203c"; Vida.redondo(c, 54, 46, 26, 84, 9); c.fill(); c.fillStyle = a; Vida.redondo(c, 57, 49, 20, 78, 7); c.fill();
      return;
    }
    const g = c.createLinearGradient(0, 56, 0, 122); g.addColorStop(0, "#8a6bff"); g.addColorStop(0.5, "#5a34d8"); g.addColorStop(1, "#2b1480");
    c.fillStyle = "#1c0c50"; c.fillRect(0, 53, 66, 72); c.fillStyle = g; c.fillRect(0, 56, 62, 66);
    c.fillStyle = "rgba(255,210,63,.95)"; c.fillRect(12, 56, 7, 66); c.fillRect(27, 56, 7, 66);
    c.fillStyle = "#4a0a2c"; Vida.redondo(c, 50, 42, 32, 92, 15); c.fill();
    const p = c.createLinearGradient(0, 45, 0, 131); p.addColorStop(0, "#fff"); p.addColorStop(0.5, "#ffe1ee"); p.addColorStop(1, "#d490b2");
    c.fillStyle = p; Vida.redondo(c, 53, 45, 26, 86, 12); c.fill();
  }

  function mano(c, quien, jugada, sinBrazo) {
    const r = quien === "robot", t = TINTAS[quien];
    if (!sinBrazo) brazo(c, r);
    if (jugada === "piedra") {
      palma(c, t, 116, 88, 42, 43, r);
      for (let i = 3; i >= 0; i--) dedo(c, t, 136, 55 + i * 22, 156 - Math.abs(i - 1.3) * 4, 55 + i * 22, 22, r);
      dedo(c, t, 100, 58, 134, 82, 23, r);
    } else if (jugada === "papel") {
      dedo(c, t, 106, 54, 134, 18, 22, r);
      dedo(c, t, 140, 122, 206, 142, 19, r);
      dedo(c, t, 142, 102, 230, 110, 21, r);
      dedo(c, t, 142, 80, 236, 78, 21, r);
      dedo(c, t, 140, 60, 222, 46, 20, r);
      palma(c, t, 116, 90, 41, 43, r);
    } else {
      dedo(c, t, 134, 92, 226, 112, 23, r);
      dedo(c, t, 134, 68, 218, 26, 23, r);
      palma(c, t, 116, 90, 41, 43, r);
      dedo(c, t, 128, 124, 144, 124, 19, r);
      dedo(c, t, 134, 106, 152, 107, 20, r);
      dedo(c, t, 104, 74, 140, 98, 22, r);
    }
  }

  function ojos(c, cara) {
    [-1, 1].forEach(function (s) {
      const x = 60 + s * 15, y = cara === "piensa" ? 50 : 55;
      c.strokeStyle = c.fillStyle = cara === "apuro" ? "#ffd23f" : "#4df3ff"; c.lineWidth = 5; c.lineCap = "round";
      if (cara === "feliz") { c.beginPath(); c.arc(x, y + 5, 7, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); return; }
      c.beginPath(); c.arc(x + (cara === "piensa" ? 3 : 0), y, cara === "apuro" ? 8 : 6.5, 0, TAU); c.fill();
      if (cara === "apuro") { c.fillStyle = "#121a3c"; c.beginPath(); c.arc(x, y, 3, 0, TAU); c.fill(); }
    });
    c.lineWidth = 4; c.beginPath();
    if (cara === "feliz") { c.arc(60, 66, 9, 0, Math.PI); c.closePath(); c.fill(); }
    else if (cara === "apuro") { c.moveTo(49, 75); c.quadraticCurveTo(54, 67, 60, 74); c.quadraticCurveTo(66, 81, 71, 73); c.stroke(); }
    else if (cara === "piensa") { c.moveTo(56, 74); c.lineTo(68, 72); c.stroke(); }
    else { c.moveTo(51, 72); c.quadraticCurveTo(60, 79, 69, 72); c.stroke(); }
  }

  function pintarRobot(cara) {
    return Vida.textura(120, 120, function (c) {
      const g = c.createRadialGradient(46, 36, 6, 60, 60, 60);
      g.addColorStop(0, "#5cb4ff"); g.addColorStop(1, "#0d2350");
      c.fillStyle = g; c.beginPath(); c.arc(60, 60, 58, 0, TAU); c.fill();
      c.save(); c.beginPath(); c.arc(60, 60, 56, 0, TAU); c.clip();
      c.strokeStyle = "#b8c6e6"; c.lineWidth = 5; c.beginPath(); c.moveTo(60, 30); c.lineTo(60, 16); c.stroke();
      c.fillStyle = cara === "apuro" ? "#ff5470" : cara === "piensa" ? "#ffd23f" : "#4dffab"; c.beginPath(); c.arc(60, 14, 7, 0, TAU); c.fill();
      c.fillStyle = "#8fa3cc"; Vida.redondo(c, 15, 48, 12, 26, 5); c.fill(); Vida.redondo(c, 93, 48, 12, 26, 5); c.fill();
      const m = c.createLinearGradient(20, 28, 100, 100); m.addColorStop(0, "#f4f8ff"); m.addColorStop(0.5, "#b9c7e4"); m.addColorStop(1, "#6d7fa8");
      c.fillStyle = m; Vida.redondo(c, 24, 28, 72, 66, 17); c.fill();
      c.fillStyle = "#121a3c"; Vida.redondo(c, 32, 38, 56, 47, 12); c.fill();
      ojos(c, cara);
      c.fillStyle = "#7d8fb8"; Vida.redondo(c, 38, 98, 44, 30, 8); c.fill();
      c.restore();
      c.lineWidth = 4; c.strokeStyle = "rgba(255,255,255,.75)"; c.beginPath(); c.arc(60, 60, 57, 0, TAU); c.stroke();
    }, 1.5);
  }

  const guardados = {};
  function una(k, fn) { return guardados[k] || (guardados[k] = fn()); }
  return {
    pieza: function (quien, j) { return una(quien + j, function () { return Vida.dibujo(AN, AL, function (c) { mano(c, quien, j); }); }); },
    icono: function (quien, j) {
      return una("i" + quien + j, function () {
        return Vida.textura(150, 150, function (c) {
          c.translate(75, 75); c.rotate(-Math.PI / 2); c.scale(0.79, 0.79);
          c.translate(j === "piedra" ? -120 : -152, -84);
          mano(c, quien, j, true);
        }, 1.6);
      });
    },
    robot: function (cara) { return una("cara" + cara, function () { return pintarRobot(cara); }); },
  };
})();
