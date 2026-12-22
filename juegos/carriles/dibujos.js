/* =========================================================
   CARRILES · DIBUJOS
   Coches, paisajes y objetos de la carretera. Cada cosa se pinta
   UNA vez (con sus texturas) y luego solo se copia: así va fluido.
   ========================================================= */

const CarrilesDibujos = (function () {
  const redondo = Vida.redondo, tono = Vida.tono, css = Vida.css;

  /* ---------- Coches (mirando hacia arriba) ---------- */

  function rueda(c, x, y, an, al) {
    c.fillStyle = "#07070c";
    redondo(c, x, y, an, al, 2.5);
    c.fill();
    c.fillStyle = "rgba(255,255,255,.12)";
    for (let i = 2; i < al - 1; i += 3) c.fillRect(x + 1, y + i, an - 2, 0.8);
  }

  // Silueta con morro y cola redondeados
  function silueta(c, x, y, an, al, morro, cola) {
    c.beginPath();
    c.moveTo(x + an * 0.5, y);
    c.bezierCurveTo(x + an * (0.5 + morro), y, x + an, y + al * 0.03, x + an, y + al * 0.17);
    c.lineTo(x + an, y + al * 0.88);
    c.bezierCurveTo(x + an, y + al * 0.98, x + an * (0.5 + cola), y + al, x + an * 0.5, y + al);
    c.bezierCurveTo(x + an * (0.5 - cola), y + al, x, y + al * 0.98, x, y + al * 0.88);
    c.lineTo(x, y + al * 0.17);
    c.bezierCurveTo(x, y + al * 0.03, x + an * (0.5 - morro), y, x + an * 0.5, y);
    c.closePath();
  }

  function chapa(c, x, an, color) { // brillo de la pintura: bordes oscuros, centro claro
    const g = c.createLinearGradient(x, 0, x + an, 0);
    g.addColorStop(0, css(tono(color, -0.62)));
    g.addColorStop(0.12, css(tono(color, -0.18)));
    g.addColorStop(0.3, css(tono(color, 0.3)));
    g.addColorStop(0.52, css(color));
    g.addColorStop(0.86, css(tono(color, -0.3)));
    g.addColorStop(1, css(tono(color, -0.68)));
    return g;
  }

  function cristal(c, puntos, arriba, abajo) {
    const g = c.createLinearGradient(0, arriba, 0, abajo);
    g.addColorStop(0, "#0a1326");
    g.addColorStop(0.5, "#24466f");
    g.addColorStop(1, "#0c1830");
    c.fillStyle = g;
    c.beginPath();
    puntos.forEach(function (p, i) { i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]); });
    c.closePath();
    c.fill();
    // Reflejo en diagonal
    c.save();
    c.clip();
    c.fillStyle = "rgba(200,235,255,.28)";
    c.beginPath();
    const x = puntos[0][0], an = puntos[1][0] - puntos[0][0];
    c.moveTo(x + an * 0.12, abajo); c.lineTo(x + an * 0.42, arriba); c.lineTo(x + an * 0.6, arriba); c.lineTo(x + an * 0.3, abajo);
    c.fill();
    c.restore();
    c.strokeStyle = "rgba(0,0,0,.5)";
    c.lineWidth = 0.8;
    c.stroke();
  }

  function luces(c, x, y, an, al, color, brillo) {
    c.fillStyle = color;
    redondo(c, x, y, an, al, 1.6);
    c.fill();
    c.fillStyle = brillo;
    c.fillRect(x + an * 0.25, y + al * 0.25, an * 0.4, al * 0.35);
  }

  const M = 12; // margen alrededor del coche dentro del dibujo

  function turismo(an, al, color, o) {
    o = o || {};
    return Vida.dibujo(an + M * 2, al + M * 2, function (c) {
      const x = M, y = M;
      // Ruedas asomando
      [0.17, 0.7].forEach(function (f) { rueda(c, x - 2, y + al * f, 7, 16); rueda(c, x + an - 5, y + al * f, 7, 16); });
      // Retrovisores
      c.fillStyle = css(tono(color, -0.35));
      redondo(c, x - 4, y + al * 0.36, 7, 4, 2); c.fill();
      redondo(c, x + an - 3, y + al * 0.36, 7, 4, 2); c.fill();
      // Carrocería
      silueta(c, x, y, an, al, o.morro || 0.38, o.cola || 0.42);
      c.fillStyle = chapa(c, x, an, color);
      c.fill();
      c.save();
      c.clip();
      const largo = c.createLinearGradient(0, y, 0, y + al);
      largo.addColorStop(0, "rgba(255,255,255,.3)");
      largo.addColorStop(0.16, "rgba(255,255,255,0)");
      largo.addColorStop(0.75, "rgba(0,0,0,0)");
      largo.addColorStop(1, "rgba(0,0,0,.45)");
      c.fillStyle = largo;
      c.fillRect(x, y, an, al);
      // Franjas de carreras
      if (o.franjas) {
        c.fillStyle = o.franjas;
        c.fillRect(x + an * 0.36, y, an * 0.1, al);
        c.fillRect(x + an * 0.54, y, an * 0.1, al);
      }
      // Líneas del capó y del maletero
      c.strokeStyle = "rgba(0,0,0,.38)";
      c.lineWidth = 1;
      c.beginPath();
      c.moveTo(x + an * 0.2, y + al * 0.09); c.lineTo(x + an * 0.17, y + al * 0.3);
      c.moveTo(x + an * 0.8, y + al * 0.09); c.lineTo(x + an * 0.83, y + al * 0.3);
      c.moveTo(x + an * 0.14, y + al * 0.86); c.lineTo(x + an * 0.86, y + al * 0.86);
      c.moveTo(x, y + al * 0.52); c.lineTo(x + an * 0.14, y + al * 0.52);
      c.moveTo(x + an, y + al * 0.52); c.lineTo(x + an * 0.86, y + al * 0.52);
      c.stroke();
      if (o.franjas) { // tomas de aire
        c.fillStyle = "rgba(0,0,0,.6)";
        redondo(c, x + an * 0.18, y + al * 0.17, an * 0.13, 3, 1); c.fill();
        redondo(c, x + an * 0.69, y + al * 0.17, an * 0.13, 3, 1); c.fill();
      }
      c.restore();
      // Cristales
      const a1 = y + al * 0.31, a2 = y + al * 0.44, b1 = y + al * 0.7, b2 = y + al * 0.8;
      cristal(c, [[x + an * 0.12, a1], [x + an * 0.88, a1], [x + an * 0.79, a2], [x + an * 0.21, a2]], a1, a2);
      cristal(c, [[x + an * 0.23, b1], [x + an * 0.77, b1], [x + an * 0.86, b2], [x + an * 0.14, b2]], b1, b2);
      c.fillStyle = "#101a30";
      c.beginPath(); c.moveTo(x + an * 0.08, a1 + 5); c.lineTo(x + an * 0.16, a2 + 2); c.lineTo(x + an * 0.16, b1 - 1); c.lineTo(x + an * 0.08, b2 - 6); c.fill();
      c.beginPath(); c.moveTo(x + an * 0.92, a1 + 5); c.lineTo(x + an * 0.84, a2 + 2); c.lineTo(x + an * 0.84, b1 - 1); c.lineTo(x + an * 0.92, b2 - 6); c.fill();
      // Brillo del techo
      const techo = c.createLinearGradient(x, 0, x + an, 0);
      techo.addColorStop(0.2, "rgba(255,255,255,0)");
      techo.addColorStop(0.38, "rgba(255,255,255,.4)");
      techo.addColorStop(0.6, "rgba(255,255,255,0)");
      c.fillStyle = techo;
      redondo(c, x + an * 0.2, a2 + 1, an * 0.6, b1 - a2 - 2, 5);
      c.fill();
      // Faros y pilotos
      luces(c, x + 4, y + 4, 9, 6, "#fff6cf", "#fff");
      luces(c, x + an - 13, y + 4, 9, 6, "#fff6cf", "#fff");
      luces(c, x + 4, y + al - 6, 11, 4, "#ff2036", "#ffb3ba");
      luces(c, x + an - 15, y + al - 6, 11, 4, "#ff2036", "#ffb3ba");
      if (o.aleron) {
        c.fillStyle = "rgba(0,0,0,.35)"; redondo(c, x + 1, y + al - 13, an - 2, 6, 2); c.fill();
        c.fillStyle = chapa(c, x, an, tono(color, -0.2)); redondo(c, x - 1, y + al - 16, an + 2, 6, 2.5); c.fill();
      }
      if (o.taxi) {
        c.fillStyle = "#111"; for (let i = 0; i < 8; i++) for (let k = 0; k < 2; k++) if ((i + k) % 2) c.fillRect(x + an * 0.2 + i * an * 0.075, y + al * 0.49 + k * 3, an * 0.075, 3);
        c.fillStyle = "#fff7c9"; redondo(c, x + an * 0.28, y + al * 0.55, an * 0.44, 8, 2); c.fill();
        c.fillStyle = "#1a1405"; c.font = "900 6.5px sans-serif"; c.textAlign = "center"; c.fillText("TAXI", x + an / 2, y + al * 0.55 + 6.4);
      }
      if (o.sirena) {
        c.fillStyle = "#10131f"; redondo(c, x + an * 0.18, y + al * 0.53, an * 0.64, 7, 2); c.fill();
        c.fillStyle = "#ff3048"; c.fillRect(x + an * 0.2, y + al * 0.53 + 1, an * 0.24, 5);
        c.fillStyle = "#3c7bff"; c.fillRect(x + an * 0.56, y + al * 0.53 + 1, an * 0.24, 5);
      }
    });
  }

  function camion(an, al, color) {
    return Vida.dibujo(an + M * 2, al + M * 2, function (c) {
      const x = M, y = M, cab = 34;
      [6, cab + 26, al - 40, al - 22].forEach(function (f) { rueda(c, x - 2, y + f, 7, 15); rueda(c, x + an - 5, y + f, 7, 15); });
      // Cabina
      c.fillStyle = css(tono(color, -0.4));
      redondo(c, x - 4, y + 13, 6, 8, 2); c.fill(); redondo(c, x + an - 2, y + 13, 6, 8, 2); c.fill();
      c.fillStyle = chapa(c, x, an, color);
      redondo(c, x + 1, y, an - 2, cab, 8); c.fill();
      cristal(c, [[x + 6, y + 8], [x + an - 6, y + 8], [x + an - 9, y + 17], [x + 9, y + 17]], y + 8, y + 17);
      luces(c, x + 4, y + 1, 9, 4, "#fff6cf", "#fff");
      luces(c, x + an - 13, y + 1, 9, 4, "#fff6cf", "#fff");
      // Enganche y remolque de chapa ondulada
      c.fillStyle = "#0a0b14"; c.fillRect(x + 8, y + cab - 1, an - 16, 6);
      const g = c.createLinearGradient(x, 0, x + an, 0);
      g.addColorStop(0, "#6c7488"); g.addColorStop(0.25, "#e8edf8"); g.addColorStop(0.6, "#b9c1d3"); g.addColorStop(1, "#525a6e");
      c.fillStyle = g;
      redondo(c, x - 1, y + cab + 4, an + 2, al - cab - 4, 3); c.fill();
      c.fillStyle = "rgba(20,26,44,.2)";
      for (let k = y + cab + 8; k < y + al - 5; k += 5) c.fillRect(x, k, an, 1.6);
      c.fillStyle = css(color, 0.85);
      c.fillRect(x - 1, y + cab + 22, an + 2, 16);
      c.fillStyle = "rgba(255,255,255,.25)"; c.fillRect(x + an * 0.2, y + cab + 6, an * 0.14, al - cab - 12);
      luces(c, x + 2, y + al - 5, 11, 4, "#ff2036", "#ffb3ba");
      luces(c, x + an - 13, y + al - 5, 11, 4, "#ff2036", "#ffb3ba");
    });
  }

  function sombra(an, al) {
    return Vida.dibujo(an + 30, al + 30, function (c) {
      c.filter = "blur(5px)";
      c.fillStyle = "rgba(0,0,0,.75)";
      redondo(c, 15, 15, an, al, 12);
      c.fill();
    }, 1);
  }

  /* ---------- Paisajes: un trozo de carretera de 600 que se repite ---------- */

  const IZQ = 52, DER = 308; // bordes de la calzada

  function asfalto(c, alto, semilla, base, claro) {
    const g = c.createLinearGradient(IZQ, 0, DER, 0);
    g.addColorStop(0, css(tono(base, -0.35)));
    g.addColorStop(0.12, css(base));
    g.addColorStop(0.5, css(tono(base, 0.05)));
    g.addColorStop(0.88, css(base));
    g.addColorStop(1, css(tono(base, -0.35)));
    c.fillStyle = g;
    c.fillRect(IZQ, 0, DER - IZQ, alto);
    const r = Vida.azar(semilla);
    // Grano del asfalto
    for (let i = 0; i < 5200; i++) {
      const s = r(0.4, 1.5);
      c.fillStyle = r() < 0.5 ? claro : "rgba(0,0,0,.3)";
      c.fillRect(r(IZQ, DER), r(0, alto), s, s);
    }
    // Rodadas: por donde pasan las ruedas está más oscuro y liso
    [96, 180, 264].forEach(function (x) {
      [-15, 15].forEach(function (d) {
        const m = c.createLinearGradient(x + d - 8, 0, x + d + 8, 0);
        m.addColorStop(0, "rgba(0,0,0,0)"); m.addColorStop(0.5, "rgba(0,0,0,.24)"); m.addColorStop(1, "rgba(0,0,0,0)");
        c.fillStyle = m; c.fillRect(x + d - 8, 0, 16, alto);
      });
    });
    // Grietas y parches
    c.lineWidth = 0.9;
    for (let i = 0; i < 5; i++) {
      let x = r(IZQ + 14, DER - 14), y = r(30, alto - 90);
      c.strokeStyle = "rgba(0,0,0,.45)";
      c.beginPath(); c.moveTo(x, y);
      for (let k = 0; k < 7; k++) { x += r(-7, 7); y += r(4, 11); c.lineTo(x, y); }
      c.stroke();
    }
    c.fillStyle = "rgba(0,0,0,.2)";
    redondo(c, r(70, 220), r(80, 420), 38, 54, 3); c.fill();
  }

  function lineas(c, alto) {
    // Líneas pintadas, con la pintura un poco gastada
    const r = Vida.azar(31);
    c.fillStyle = "rgba(240,244,255,.8)";
    [138, 222].forEach(function (x) { for (let y = 0; y < alto; y += 60) c.fillRect(x - 1.8, y + 8, 3.6, 32); });
    c.fillRect(IZQ + 7, 0, 3, alto);
    c.fillRect(DER - 10, 0, 3, alto);
    c.fillStyle = "rgba(20,20,34,.5)";
    for (let i = 0; i < 420; i++) {
      const cual = [138, 222, IZQ + 8.5, DER - 8.5][Math.floor(r(0, 4))];
      c.fillRect(cual + r(-2, 1.5), r(0, alto), r(0.5, 1.8), r(0.5, 2.4));
    }
  }

  function valla(c, x, alto, dir) { // quitamiedos de metal
    const g = c.createLinearGradient(x - 4, 0, x + 4, 0);
    g.addColorStop(0, "#3a4258"); g.addColorStop(0.35, "#c6cfe2"); g.addColorStop(0.6, "#7d879e"); g.addColorStop(1, "#2a3042");
    c.fillStyle = "rgba(0,0,0,.4)"; c.fillRect(x + dir * 3 - 3, 0, 7, alto);
    c.fillStyle = g; c.fillRect(x - 3.5, 0, 7, alto);
    for (let y = 10; y < alto; y += 40) {
      c.fillStyle = "#232a3b"; c.fillRect(x - 4.5, y, 9, 5);
      c.fillStyle = "rgba(255,255,255,.4)"; c.fillRect(x - 1, y + 1, 1.6, 1.6);
    }
  }

  const PAISAJES = [
    {
      nombre: "Ciudad", base: [42, 44, 62], claro: "rgba(170,180,220,.13)", faro: "255,196,120", particula: null,
      lados: function (c, an, alto, r) {
        // Acera de baldosas
        c.fillStyle = "#2b2c42"; c.fillRect(0, 0, an, alto);
        for (let y = 0; y < alto; y += 12) for (const x0 of [0, DER]) for (let x = x0; x < x0 + IZQ; x += 13) {
          c.fillStyle = "rgba(" + (r() < 0.5 ? "255,255,255," : "0,0,0,") + r(0.02, 0.1) + ")";
          c.fillRect(x + 0.6, y + 0.6, 11.8, 10.8);
        }
        // Azoteas con neones
        const neon = ["#ff3d8b", "#33f0ff", "#a35cff", "#ffb020", "#2dfc9b"];
        [[-14, 38], [DER + 14, 60]].forEach(function (l, lado) {
          let y = 0, n = lado;
          while (y < alto - 40) {
            const h = Math.min(alto - y, r(84, 136));
            const x = l[0], w = l[1] + (lado ? 0 : 6);
            c.fillStyle = "rgba(0,0,0,.5)"; c.fillRect(x + 4, y + 8, w, h - 6);
            const g = c.createLinearGradient(x, y, x + w, y + h);
            g.addColorStop(0, "#33365a"); g.addColorStop(1, "#191a30");
            c.fillStyle = g; c.fillRect(x, y + 3, w, h - 8);
            c.fillStyle = neon[n % 5]; c.globalAlpha = 0.9; c.lineWidth = 1.6; c.strokeStyle = neon[n % 5];
            c.strokeRect(x + 1.5, y + 4.5, w - 3, h - 11); c.globalAlpha = 0.16; c.lineWidth = 7; c.strokeRect(x + 1.5, y + 4.5, w - 3, h - 11); c.globalAlpha = 1;
            // Aire acondicionado y claraboya
            const cx = lado ? x + 9 : x + 18;
            c.fillStyle = "#5b6180"; redondo(c, cx, y + h * 0.28, 14, 14, 2); c.fill();
            c.strokeStyle = "#22253c"; c.lineWidth = 1.4; c.beginPath(); c.arc(cx + 7, y + h * 0.28 + 7, 4.6, 0, 7); c.moveTo(cx + 2.6, y + h * 0.28 + 7); c.lineTo(cx + 11.4, y + h * 0.28 + 7); c.moveTo(cx + 7, y + h * 0.28 + 2.6); c.lineTo(cx + 7, y + h * 0.28 + 11.4); c.stroke();
            c.fillStyle = "rgba(255,214,120,.75)"; c.fillRect(cx, y + h * 0.62, 14, 9); c.fillStyle = "rgba(0,0,0,.4)"; c.fillRect(cx + 6.4, y + h * 0.62, 1.2, 9);
            y += h; n += 2;
          }
        });
      },
      objetos: ["farola", "arbol", "farola", "coche"],
    },
    {
      nombre: "Costa", base: [66, 58, 78], claro: "rgba(255,214,190,.12)", faro: "255,170,110", particula: null,
      lados: function (c, an, alto, r) {
        // Arena a la izquierda
        let g = c.createLinearGradient(0, 0, IZQ, 0);
        g.addColorStop(0, "#b77a55"); g.addColorStop(1, "#d79a66");
        c.fillStyle = g; c.fillRect(0, 0, IZQ, alto);
        for (let i = 0; i < 1500; i++) { c.fillStyle = r() < 0.5 ? "rgba(255,226,170,.35)" : "rgba(90,40,30,.25)"; c.fillRect(r(0, IZQ), r(0, alto), 1, 1); }
        c.strokeStyle = "rgba(120,60,40,.25)"; c.lineWidth = 1.4;
        for (let y = 0; y < alto; y += 20) { c.beginPath(); c.moveTo(0, y); c.quadraticCurveTo(22, y + 7, 46, y); c.stroke(); }
        // Mar a la derecha, con orilla y reflejos del atardecer
        c.fillStyle = "#c78a5e"; c.fillRect(DER, 0, 16, alto);
        g = c.createLinearGradient(DER + 10, 0, an, 0);
        g.addColorStop(0, "#2f9fb0"); g.addColorStop(0.5, "#1a6f9e"); g.addColorStop(1, "#173f7d");
        c.fillStyle = g; c.beginPath(); c.moveTo(an, 0);
        for (let y = 0; y <= alto; y += 10) c.lineTo(DER + 14 + Math.sin((y / alto) * Math.PI * 6) * 3, y);
        c.lineTo(an, alto); c.fill();
        c.strokeStyle = "rgba(255,255,255,.8)"; c.lineWidth = 2.4; c.beginPath();
        for (let y = 0; y <= alto; y += 6) c.lineTo(DER + 14 + Math.sin((y / alto) * Math.PI * 6) * 3, y);
        c.stroke();
        for (let i = 0; i < 90; i++) { c.fillStyle = r() < 0.6 ? "rgba(255,196,140,.4)" : "rgba(255,255,255,.4)"; c.fillRect(r(DER + 20, an), r(0, alto), r(3, 9), 1.1); }
      },
      objetos: ["palmera", "sombrilla", "palmera", "farola"],
    },
    {
      nombre: "Desierto", base: [62, 50, 62], claro: "rgba(255,200,150,.14)", faro: "255,170,90", particula: "210,140,90",
      lados: function (c, an, alto, r) {
        [0, DER].forEach(function (x0) {
          const g = c.createLinearGradient(x0, 0, x0 + IZQ, 0);
          g.addColorStop(0, "#8d3f3c"); g.addColorStop(0.5, "#b65c3d"); g.addColorStop(1, "#97483c");
          c.fillStyle = g; c.fillRect(x0, 0, IZQ, alto);
          c.lineWidth = 2;
          for (let y = -10; y < alto; y += 15) { c.strokeStyle = "rgba(255,190,120," + r(0.08, 0.22) + ")"; c.beginPath(); c.moveTo(x0, y); c.bezierCurveTo(x0 + 18, y + 9, x0 + 34, y - 6, x0 + IZQ, y + 5); c.stroke(); }
          for (let i = 0; i < 900; i++) { c.fillStyle = r() < 0.5 ? "rgba(255,214,150,.3)" : "rgba(60,16,24,.3)"; c.fillRect(x0 + r(0, IZQ), r(0, alto), 1.1, 1.1); }
        });
      },
      objetos: ["cactus", "roca", "cactus", "roca", "farola"],
    },
    {
      nombre: "Nieve", base: [52, 60, 80], claro: "rgba(220,236,255,.16)", faro: "190,225,255", particula: "nieve",
      lados: function (c, an, alto, r) {
        [0, DER].forEach(function (x0) {
          const g = c.createLinearGradient(x0, 0, x0 + IZQ, 0);
          g.addColorStop(0, "#8fa9d6"); g.addColorStop(0.5, "#c4d5f2"); g.addColorStop(1, "#93abd6");
          c.fillStyle = g; c.fillRect(x0, 0, IZQ, alto);
          for (let i = 0; i < 24; i++) { c.fillStyle = "rgba(255,255,255," + r(0.15, 0.4) + ")"; c.beginPath(); c.ellipse(x0 + r(0, IZQ), r(12, alto - 12), r(8, 20), r(4, 9), 0, 0, 7); c.fill(); }
          for (let i = 0; i < 500; i++) { c.fillStyle = r() < 0.6 ? "rgba(255,255,255,.7)" : "rgba(70,96,150,.25)"; c.fillRect(x0 + r(0, IZQ), r(0, alto), 1.2, 1.2); }
        });
        // Nieve arrastrada sobre el arcén
        for (let i = 0; i < 40; i++) { const izq = r() < 0.5; c.fillStyle = "rgba(220,234,255,.5)"; c.beginPath(); c.ellipse(izq ? IZQ + 3 : DER - 3, r(0, alto), r(3, 8), r(8, 24), 0, 0, 7); c.fill(); }
      },
      objetos: ["pino", "pino", "roca", "pino", "farola"],
    },
  ];

  const trozos = {};
  function trozo(i, alto) {
    i = i % PAISAJES.length;
    if (!trozos[i]) {
      const p = PAISAJES[i];
      trozos[i] = Vida.dibujo(360, alto, function (c) {
        const r = Vida.azar(100 + i * 37);
        asfalto(c, alto, 11 + i, p.base, p.claro);
        c.save(); c.beginPath(); c.rect(0, 0, IZQ, alto); c.rect(DER, 0, 360 - DER, alto); c.clip();
        p.lados(c, 360, alto, r);
        c.restore();
        lineas(c, alto);
        valla(c, IZQ, alto, 1);
        valla(c, DER, alto, 1);
      });
    }
    return trozos[i];
  }

  /* ---------- Objetos de los lados (vistos desde arriba, con sombra) ---------- */

  function copa(c, x, y, r, hojas, colores) {
    c.fillStyle = "rgba(0,0,0,.38)"; c.beginPath(); c.arc(x + 6, y + 8, r, 0, 7); c.fill();
    const az = Vida.azar(Math.round(r * 91));
    colores.forEach(function (col, n) {
      c.fillStyle = col;
      const rr = r * (1 - n * 0.24);
      for (let i = 0; i < hojas; i++) { const a = (i / hojas) * 6.283 + n; c.beginPath(); c.arc(x - n * 2 + Math.cos(a) * rr * 0.62, y - n * 2.4 + Math.sin(a) * rr * 0.62, rr * az(0.36, 0.46), 0, 7); c.fill(); }
    });
  }

  const OBJETOS = {
    farola: function () { return null; }, // se dibuja aparte (brazo + luz)
    coche: null,
    arbol: Vida.dibujo(64, 64, function (c) { copa(c, 28, 28, 22, 9, ["#0f3d3a", "#1a6a52", "#2f9a68", "#63cf86"]); }),
    pino: Vida.dibujo(64, 64, function (c) {
      c.fillStyle = "rgba(20,30,70,.35)"; c.beginPath(); c.arc(36, 38, 22, 0, 7); c.fill();
      [[22, "#0d3b3d"], [17, "#175a52"], [12, "#227a62"], [6.5, "#3b9d78"]].forEach(function (k) {
        c.fillStyle = k[1]; c.beginPath();
        for (let i = 0; i < 22; i++) { const a = (i / 22) * 6.283, rr = i % 2 ? k[0] * 0.68 : k[0]; c.lineTo(29 + Math.cos(a) * rr, 29 + Math.sin(a) * rr); }
        c.fill();
      });
      c.fillStyle = "rgba(240,248,255,.85)";
      [[24, 20, 6], [34, 24, 4.5], [22, 32, 4], [31, 35, 4], [28, 28, 3.4]].forEach(function (k) { c.beginPath(); c.arc(k[0], k[1], k[2], 0, 7); c.fill(); });
    }),
    palmera: Vida.dibujo(80, 80, function (c) {
      function hojas(dx, dy, color, borde) {
        for (let i = 0; i < 8; i++) {
          c.save(); c.translate(36 + dx, 36 + dy); c.rotate((i / 8) * 6.283 + 0.2);
          c.fillStyle = color; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(16, -9, 32, 2); c.quadraticCurveTo(16, 7, 0, 0); c.fill();
          if (borde) { c.strokeStyle = borde; c.lineWidth = 1; c.beginPath(); c.moveTo(2, 0); c.quadraticCurveTo(16, -2, 30, 2); c.stroke(); }
          c.restore();
        }
      }
      hojas(7, 9, "rgba(60,20,20,.32)"); hojas(0, 0, "#1c7a58", "#8fe08a"); c.save(); c.translate(36, 36); c.rotate(0.4); c.scale(0.62, 0.62); c.translate(-36, -36); hojas(0, 0, "#39a86a", "#c8f59a"); c.restore();
      c.fillStyle = "#6b3d22"; c.beginPath(); c.arc(34, 38, 3, 0, 7); c.arc(39, 37, 3, 0, 7); c.fill();
    }),
    sombrilla: Vida.dibujo(50, 50, function (c) {
      c.fillStyle = "rgba(60,20,20,.35)"; c.beginPath(); c.arc(28, 30, 15, 0, 7); c.fill();
      for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? "#fff2e4" : "#ff3d8b"; c.beginPath(); c.moveTo(23, 23); c.arc(23, 23, 15, (i / 8) * 6.283, ((i + 1) / 8) * 6.283); c.fill(); }
      const g = c.createRadialGradient(18, 17, 1, 23, 23, 16); g.addColorStop(0, "rgba(255,255,255,.45)"); g.addColorStop(1, "rgba(60,0,40,.3)"); c.fillStyle = g; c.beginPath(); c.arc(23, 23, 15, 0, 7); c.fill();
      c.fillStyle = "#fff"; c.beginPath(); c.arc(23, 23, 1.8, 0, 7); c.fill();
    }),
    cactus: Vida.dibujo(50, 60, function (c) {
      function forma(dx, dy, col) { c.strokeStyle = col; c.lineCap = "round"; c.lineJoin = "round"; c.lineWidth = 9; c.beginPath(); c.moveTo(24 + dx, 50 + dy); c.lineTo(24 + dx, 12 + dy); c.stroke(); c.lineWidth = 6.5; c.beginPath(); c.moveTo(24 + dx, 36 + dy); c.lineTo(12 + dx, 36 + dy); c.lineTo(12 + dx, 24 + dy); c.moveTo(24 + dx, 30 + dy); c.lineTo(36 + dx, 30 + dy); c.lineTo(36 + dx, 19 + dy); c.stroke(); }
      forma(6, 4, "rgba(40,6,20,.4)"); forma(0, 0, "#1d5b48"); c.save(); c.translate(-1.2, 0); c.strokeStyle = "#55b97a"; c.lineWidth = 2.2; c.lineCap = "round"; c.beginPath(); c.moveTo(23, 48); c.lineTo(23, 13); c.moveTo(11.5, 34); c.lineTo(11.5, 25); c.moveTo(35.5, 28); c.lineTo(35.5, 20); c.stroke(); c.restore();
      c.fillStyle = "#ff6fa8"; c.beginPath(); c.arc(24, 9, 3, 0, 7); c.fill();
    }),
    roca: Vida.dibujo(50, 46, function (c) {
      c.fillStyle = "rgba(20,6,20,.4)"; c.beginPath(); c.ellipse(28, 28, 18, 13, 0, 0, 7); c.fill();
      const g = c.createLinearGradient(8, 6, 38, 36); g.addColorStop(0, "#b7a8b8"); g.addColorStop(0.5, "#75687f"); g.addColorStop(1, "#382f48");
      c.fillStyle = g; c.beginPath(); [[8, 24], [12, 12], [24, 7], [36, 12], [40, 25], [32, 34], [15, 34]].forEach(function (p) { c.lineTo(p[0], p[1]); }); c.fill();
      c.strokeStyle = "rgba(255,255,255,.35)"; c.lineWidth = 1; c.beginPath(); c.moveTo(12, 12); c.lineTo(21, 19); c.lineTo(36, 12); c.moveTo(21, 19); c.lineTo(17, 33); c.stroke();
    }),
  };

  // Farola: brazo que asoma sobre la carretera (la de la izquierda; la otra se gira)
  const farola = Vida.dibujo(70, 24, function (c) {
    c.fillStyle = "rgba(0,0,0,.35)"; c.fillRect(6, 15, 46, 3);
    const g = c.createLinearGradient(0, 8, 0, 14); g.addColorStop(0, "#aab3c9"); g.addColorStop(1, "#414a61");
    c.fillStyle = g; c.fillRect(4, 9, 46, 4); c.beginPath(); c.arc(6, 11, 5, 0, 7); c.fill();
    c.fillStyle = "#2b3145"; redondo(c, 44, 6, 18, 10, 4); c.fill();
    c.fillStyle = "#fff4d6"; redondo(c, 47, 8, 12, 6, 3); c.fill();
  });

  // Pórtico de autopista con el nombre del paisaje nuevo
  const arcos = {};
  function arco(p) {
    if (!arcos[p]) arcos[p] = Vida.dibujo(360, 70, function (c) {
      c.fillStyle = "rgba(0,0,0,.4)"; c.fillRect(0, 34, 360, 26);
      const g = c.createLinearGradient(0, 12, 0, 40);
      g.addColorStop(0, "#c3cbe0"); g.addColorStop(0.3, "#6d7690"); g.addColorStop(1, "#272d42");
      c.fillStyle = g; c.fillRect(0, 14, 360, 24);
      c.strokeStyle = "rgba(10,12,26,.55)"; c.lineWidth = 2; c.beginPath();
      for (let x = 0; x < 360; x += 24) { c.moveTo(x, 16); c.lineTo(x + 12, 36); c.lineTo(x + 24, 16); }
      c.stroke();
      c.fillStyle = "#0c1330"; redondo(c, 96, 6, 168, 40, 8); c.fill();
      c.strokeStyle = "#33f0ff"; c.lineWidth = 2.4; redondo(c, 99, 9, 162, 34, 6); c.stroke();
      c.globalAlpha = 0.25; c.lineWidth = 8; c.stroke(); c.globalAlpha = 1;
      c.fillStyle = "#fff"; c.font = "900 21px 'Exo 2', sans-serif"; c.textAlign = "center"; c.fillText(PAISAJES[p].nombre, 180, 33);
    });
    return arcos[p];
  }

  /* ---------- Otras piezas ---------- */

  const faros = Vida.dibujo(130, 190, function (c) {
    [44, 86].forEach(function (x) {
      const g = c.createLinearGradient(0, 190, 0, 0);
      g.addColorStop(0, "rgba(255,246,205,.5)"); g.addColorStop(0.35, "rgba(255,246,205,.2)"); g.addColorStop(1, "rgba(255,246,205,0)");
      c.fillStyle = g; c.beginPath(); c.moveTo(x - 4, 190); c.lineTo(x - 30, 0); c.lineTo(x + 30, 0); c.lineTo(x + 4, 190); c.fill();
    });
  }, 1);

  // Moneda girando: 8 posturas
  const monedas = [];
  for (let i = 0; i < 8; i++) monedas.push(Vida.dibujo(28, 28, function (c) {
    const an = Math.max(0.16, Math.abs(Math.cos((i / 8) * Math.PI)));
    c.translate(14, 14); c.scale(an, 1);
    c.fillStyle = "#8a4b00"; c.beginPath(); c.arc(1.4 / an, 0.8, 10.5, 0, 7); c.fill();
    const g = c.createLinearGradient(-9, -9, 9, 9); g.addColorStop(0, "#fff3b0"); g.addColorStop(0.45, "#ffc62e"); g.addColorStop(1, "#d98200");
    c.fillStyle = g; c.beginPath(); c.arc(0, 0, 10.5, 0, 7); c.fill();
    c.strokeStyle = "#b96a00"; c.lineWidth = 1.4; c.beginPath(); c.arc(0, 0, 7.6, 0, 7); c.stroke();
    c.fillStyle = "#a85c00"; c.beginPath(); c.moveTo(1.6, -6); c.lineTo(-3.6, 1); c.lineTo(-0.4, 1); c.lineTo(-1.6, 6); c.lineTo(3.8, -1.2); c.lineTo(0.6, -1.2); c.closePath(); c.fill();
  }));

  const TRAFICO = [
    { nombre: "berlina", al: 80, d: [[255, 138, 61], [45, 210, 140], [120, 132, 255], [51, 200, 235], [235, 240, 250], [190, 60, 220]].map(function (c) { return turismo(46, 80, c); }) },
    { nombre: "taxi", al: 80, d: [turismo(46, 80, [255, 200, 40], { taxi: true })] },
    { nombre: "policia", al: 80, d: [turismo(46, 80, [225, 232, 246], { sirena: true, franjas: "rgba(20,40,110,.75)" })] },
    { nombre: "camion", al: 128, d: [[255, 90, 90], [70, 140, 255], [60, 200, 120]].map(function (c) { return camion(50, 128, c); }) },
  ];

  return {
    IZQ: IZQ, DER: DER, PAISAJES: PAISAJES, OBJETOS: OBJETOS, TRAFICO: TRAFICO,
    trozo: trozo, arco: arco, farola: farola, faros: faros, monedas: monedas,
    tuyo: turismo(46, 82, [255, 45, 125], { franjas: "rgba(255,255,255,.9)", aleron: true, morro: 0.3, cola: 0.44 }),
    sombraCoche: sombra(46, 80), sombraCamion: sombra(50, 128),
  };
})();
