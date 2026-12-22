/* =========================================================
   BARAJA: 52 cartas y su reverso, pintadas con canvas
   (papel, símbolos con brillo y figuras propias, sin imágenes).
     Baraja.cara(valor, palo) → url(…) para usar de fondo
        valor: 2…14 (11 = J, 12 = Q, 13 = K, 14 = A)
        palo: "corazones", "diamantes", "picas" o "treboles"
     Baraja.cara(valor, palo, ancho) → carta «compacta»: número y palo grandes,
                                para cartas pequeñas (ancho = píxeles en pantalla)
     Baraja.dorso()           → url(…) del reverso
     Baraja.ficha(valor)      → url(…) de una ficha (sin número, va como texto encima)
     Baraja.poner(el, valor, palo, ancho) → convierte el elemento en una carta con
                                dos caras (estilos .carta3d en vida.css);
                                con la clase «tapada» se ve el reverso
     Baraja.alCambiar(fn)     → avisa cuando llega la letra buena
                                (hay que volver a pedir las cartas)
   Proporción de la carta: 5 / 7. Necesita vida.js antes.
   ========================================================= */

const Baraja = (function () {
  const AN = 200, AL = 280, TAU = Math.PI * 2;
  const LETRAS = { 11: "J", 12: "Q", 13: "K", 14: "A" };
  const FORMAS = { // en una caja de 24×24
    corazones: "M12 21.5S3 15.8 3 9.2A4.9 4.9 0 0 1 12 6.6 4.9 4.9 0 0 1 21 9.2C21 15.8 12 21.5 12 21.5z",
    diamantes: "M12 1.5C14 5.5 17 9 20 12 17 15 14 18.5 12 22.5 10 18.5 7 15 4 12 7 9 10 5.5 12 1.5z",
    picas: "M12 1.5S3 8.5 3 14a4.5 4.5 0 0 0 7.7 3.2C10.5 19.5 9.7 21 8.5 22.5h7c-1.2-1.5-2-3-2.2-5.3A4.5 4.5 0 0 0 21 14C21 8.5 12 1.5 12 1.5z",
    treboles: "M12 1.8a4.5 4.5 0 0 1 3.9 6.8 4.5 4.5 0 1 1-2.7 8.1C13.3 19.3 14.2 21 15.5 22.5h-7c1.3-1.5 2.2-3.2 2.3-5.8a4.5 4.5 0 1 1-2.7-8.1A4.5 4.5 0 0 1 12 1.8z",
  };
  const COLOR = { corazones: [214, 28, 62], diamantes: [226, 62, 34], picas: [30, 32, 66], treboles: [22, 74, 58] };
  const formas = {};
  Object.keys(FORMAS).forEach(function (p) { formas[p] = new Path2D(FORMAS[p]); });

  function simbolo(c, palo, x, y, tam, alReves) {
    const col = COLOR[palo];
    c.save();
    c.translate(x, y);
    if (alReves) c.rotate(Math.PI);
    c.scale(tam / 24, tam / 24);
    c.translate(-12, -12);
    const g = c.createLinearGradient(4, 2, 20, 23);
    g.addColorStop(0, Vida.css(Vida.tono(col, 0.34))); g.addColorStop(0.45, Vida.css(col)); g.addColorStop(1, Vida.css(Vida.tono(col, -0.35)));
    c.fillStyle = g;
    c.fill(formas[palo]);
    if (tam > 24) {
      c.clip(formas[palo]);
      c.fillStyle = "rgba(255,255,255,.2)";
      c.beginPath(); c.ellipse(8, 5, 9, 6, -0.5, 0, TAU); c.fill();
    }
    c.restore();
  }

  function papel(c, semilla) {
    Vida.redondo(c, 0, 0, AN, AL, 15);
    c.save(); c.clip();
    const g = c.createLinearGradient(0, 0, AN, AL);
    g.addColorStop(0, "#fffdf6"); g.addColorStop(0.6, "#f8f0de"); g.addColorStop(1, "#e9dabb");
    c.fillStyle = g; c.fillRect(0, 0, AN, AL);
    Vida.grano(c, AN, AL, 420, "rgba(255,255,255,.55)", "rgba(130,95,45,.09)", 1.3, semilla);
    const r = Vida.azar(semilla);
    for (let i = 0; i < 26; i++) { const x = r(0, AN), y = r(0, AL); c.strokeStyle = "rgba(130,95,45,.1)"; c.lineWidth = 0.6; c.beginPath(); c.moveTo(x, y); c.lineTo(x + r(-9, 9), y + r(-3, 3)); c.stroke(); }
    c.lineWidth = 3; c.strokeStyle = "rgba(255,255,255,.95)"; Vida.redondo(c, 1.5, 1.5, AN - 3, AL - 3, 14); c.stroke();
    c.restore();
    c.lineWidth = 1.6; c.strokeStyle = "#b79f72"; Vida.redondo(c, 0.8, 0.8, AN - 1.6, AL - 1.6, 14.5); c.stroke();
  }

  function esquinas(c, valor, palo) {
    const t = LETRAS[valor] || String(valor);
    [0, 1].forEach(function (k) {
      c.save();
      if (k) { c.translate(AN, AL); c.rotate(Math.PI); }
      c.fillStyle = Vida.css(COLOR[palo]);
      c.font = "900 " + (t.length > 1 ? 35 : 41) + "px 'Exo 2', 'Trebuchet MS', sans-serif";
      c.textAlign = "center"; c.textBaseline = "alphabetic";
      if (t.length > 1) { c.save(); c.translate(25, 42); c.scale(0.84, 1); c.fillText(t, 0, 0); c.restore(); }
      else c.fillText(t, 24, 43);
      simbolo(c, palo, 24, 66, 25);
      c.restore();
    });
  }

  // Dónde va cada símbolo del 2 al 10: [columna -1…1, fila 0…1]
  const SITIOS = {
    2: [[0, 0], [0, 1]], 3: [[0, 0], [0, 0.5], [0, 1]], 4: [[-1, 0], [1, 0], [-1, 1], [1, 1]],
    5: [[-1, 0], [1, 0], [0, 0.5], [-1, 1], [1, 1]], 6: [[-1, 0], [1, 0], [-1, 0.5], [1, 0.5], [-1, 1], [1, 1]],
    7: [[-1, 0], [1, 0], [0, 0.25], [-1, 0.5], [1, 0.5], [-1, 1], [1, 1]],
    8: [[-1, 0], [1, 0], [0, 0.25], [-1, 0.5], [1, 0.5], [0, 0.75], [-1, 1], [1, 1]],
    9: [[-1, 0], [1, 0], [-1, 0.333], [1, 0.333], [0, 0.5], [-1, 0.667], [1, 0.667], [-1, 1], [1, 1]],
    10: [[-1, 0], [1, 0], [0, 0.167], [-1, 0.333], [1, 0.333], [-1, 0.667], [1, 0.667], [0, 0.833], [-1, 1], [1, 1]],
  };

  function oro(c, x0, y0, x1, y1) {
    const g = c.createLinearGradient(x0, y0, x1, y1);
    g.addColorStop(0, "#fff0b0"); g.addColorStop(0.35, "#dda02f"); g.addColorStop(0.6, "#ffe28c"); g.addColorStop(1, "#97601a");
    return g;
  }

  /* ---------- Figuras: medio cuerpo que se repite dado la vuelta ---------- */

  const ROPA = { // color de la túnica y del forro
    corazones: [[200, 32, 66], [255, 190, 70]], diamantes: [[222, 98, 30], [60, 60, 150]],
    picas: [[52, 58, 140], [205, 45, 80]], treboles: [[24, 122, 92], [240, 176, 60]],
  };
  const PELO = { 11: ["#d98b34", "#8a4c16"], 12: ["#7a3a1c", "#3d1a0c"], 13: ["#e8e3ee", "#9a93ae"] };

  function busto(c, valor, palo) {
    const ropa = ROPA[palo][0], forro = ROPA[palo][1], pelo = PELO[valor];
    const f = function (d, estilo) { c.fillStyle = estilo; c.fill(new Path2D(d)); };
    const l = function (d, estilo, w) { c.strokeStyle = estilo; c.lineWidth = w; c.lineCap = c.lineJoin = "round"; c.stroke(new Path2D(d)); };
    let g = c.createLinearGradient(0, 60, 0, 130); g.addColorStop(0, pelo[0]); g.addColorStop(1, pelo[1]);
    // melena por detrás
    if (valor === 12) f("M100 50C72 48 66 78 70 98 64 108 66 122 74 128L126 128C134 122 136 108 130 98 134 78 128 48 100 50z", g);
    else if (valor === 13) f("M100 56C74 54 70 78 72 96 68 104 74 112 82 110L118 110C126 112 132 104 128 96 130 78 126 54 100 56z", g);
    else f("M100 54C76 52 74 76 74 92 70 100 76 104 84 102L116 102C124 104 130 100 126 92 126 76 124 52 100 54z", g);
    // túnica
    g = c.createLinearGradient(40, 105, 160, 150);
    g.addColorStop(0, Vida.css(Vida.tono(ropa, 0.3))); g.addColorStop(0.5, Vida.css(ropa)); g.addColorStop(1, Vida.css(Vida.tono(ropa, -0.4)));
    f("M30 160C32 128 60 114 84 110L116 110C140 114 168 128 170 160z", g);
    [48, 62, 138, 152].forEach(function (x) { l("M" + x + " " + (Math.abs(x - 100) > 45 ? 126 : 119) + "C" + (x - 3) + " 136 " + (x - 2) + " 146 " + (x - 4) + " 160", "rgba(0,0,0,.2)", 2); });
    // cuello: triángulo del forro con ribete dorado
    f("M84 109L100 152 116 109z", Vida.css(forro));
    l("M82 109L100 154 118 109", oro(c, 82, 109, 118, 150), 5);
    l("M38 138C58 124 72 120 84 116M162 138C142 124 128 120 116 116", oro(c, 38, 120, 162, 138), 3.5);
    // cuello y cara
    f("M91 96h18v15c-5 7-13 7-18 0z", "#dba27c");
    g = c.createLinearGradient(82, 62, 120, 108); g.addColorStop(0, "#ffe2c8"); g.addColorStop(0.6, "#f7c6a0"); g.addColorStop(1, "#d99a72");
    f("M82 76C82 62 118 62 118 76C119 92 112 107 100 107C88 107 81 92 82 76z", g);
    // cara
    c.fillStyle = "#fff"; [92, 108].forEach(function (x) { c.beginPath(); c.ellipse(x, 83, 4.3, 2.8, 0, 0, TAU); c.fill(); });
    c.fillStyle = "#2a2348"; [92.5, 108.5].forEach(function (x) { c.beginPath(); c.arc(x, 83.2, 2.2, 0, TAU); c.fill(); });
    l("M87.5 80C90 78.5 94 78.5 96.5 80.5M103.5 80.5C106 78.5 110 78.5 112.5 80", "#3a2230", 1.6);
    l("M86.5 76C90 73.5 94 74 96.5 75.5M103.5 75.5C106 74 110 73.5 113.5 76", pelo[1], valor === 13 ? 2.6 : 1.9);
    l("M101 84C102 88 103.5 90.5 100.5 91.5", "rgba(150,80,50,.75)", 1.6);
    c.fillStyle = "rgba(235,90,90,.28)"; [88, 112].forEach(function (x) { c.beginPath(); c.arc(x, 91, 4, 0, TAU); c.fill(); });
    if (valor === 13) {
      f("M81 84C82 92 86 94 90 95C94 93.5 98 93.5 100 95.5C102 93.5 106 93.5 110 95C114 94 118 92 119 84C122 104 112 122 100 125C88 122 78 104 81 84z", g = c.createLinearGradient(80, 88, 118, 124));
      g.addColorStop(0, "#ffffff"); g.addColorStop(1, "#a49cba");
      f("M81 84C82 92 86 94 90 95C94 93.5 98 93.5 100 95.5C102 93.5 106 93.5 110 95C114 94 118 92 119 84C122 104 112 122 100 125C88 122 78 104 81 84z", g);
      l("M94 99.5C98 101.5 102 101.5 106 99.5", "#a33a44", 2.4);
      l("M92 106C93 112 96 118 99 121M108 106C107 112 104 118 101 121M100 105v16", "rgba(110,100,140,.5)", 1.2);
    } else {
      l(valor === 12 ? "M95 98C98 101 102 101 105 98" : "M95 98C99 100 103 99.5 106 97", "#c22f4a", valor === 12 ? 3 : 2.3);
      if (valor === 12) { f("M82 80C80 62 92 60 100 62C108 60 120 62 118 80C114 70 108 68 100 69C92 68 86 70 82 80z", pelo[0]); c.fillStyle = oro(c, 80, 94, 84, 102); [81, 119].forEach(function (x) { c.beginPath(); c.arc(x, 97, 3, 0, TAU); c.fill(); }); }
      else f("M82 82C79 64 92 58 104 61C116 62 121 70 118 82C116 75 112 71 108 71C100 74 90 72 86 73C84 76 83 78 82 82z", pelo[0]);
    }
    // tocado
    if (valor === 13) {
      f("M78 66L74 38 88 50 100 32 112 50 126 38 122 66C108 71 92 71 78 66z", oro(c, 74, 34, 126, 70));
      l("M78 66L74 38 88 50 100 32 112 50 126 38 122 66C108 71 92 71 78 66z", "#7a4a10", 1.4);
      f("M79 61C92 66 108 66 121 61L122 66C108 71 92 71 78 66z", Vida.css(ropa));
      [[100, 31, 3.6], [74, 37, 3], [126, 37, 3]].forEach(function (q) { c.fillStyle = "#fff6d0"; c.beginPath(); c.arc(q[0], q[1], q[2], 0, TAU); c.fill(); c.strokeStyle = "#97601a"; c.lineWidth = 1; c.stroke(); });
      c.fillStyle = Vida.css(forro); c.beginPath(); c.arc(100, 54, 4.2, 0, TAU); c.fill(); c.strokeStyle = "#7a4a10"; c.stroke();
    } else if (valor === 12) {
      f("M80 64C84 52 88 58 90 48 94 56 97 50 100 40 103 50 106 56 110 48 112 58 116 52 120 64C108 59 92 59 80 64z", oro(c, 80, 42, 120, 64));
      l("M80 64C84 52 88 58 90 48 94 56 97 50 100 40 103 50 106 56 110 48 112 58 116 52 120 64C108 59 92 59 80 64z", "#7a4a10", 1.3);
      [[100, 40], [90, 47], [110, 47]].forEach(function (q) { c.fillStyle = Vida.css(Vida.tono(ropa, 0.25)); c.beginPath(); c.arc(q[0], q[1], 3.2, 0, TAU); c.fill(); });
    } else {
      f("M76 68C74 52 92 44 110 46C122 47 128 56 124 66C110 60 90 62 76 68z", Vida.css(ropa));
      f("M74 68C90 60 112 58 126 65L127 71C112 65 90 67 75 74z", Vida.css(forro));
      l("M118 58C132 50 140 38 146 34", "#fff7e6", 6); l("M118 58C132 50 140 38 146 34", Vida.css(Vida.tono(forro, 0.3)), 2);
    }
    // lo que llevan en la mano
    if (valor === 13) { l("M150 150V60", "#6b7296", 8); l("M150 150V56", "#eef2ff", 4.5); f("M145 60L150 42 155 60z", "#eef2ff"); l("M139 122h22", oro(c, 139, 120, 161, 124), 6); c.fillStyle = "#f7c6a0"; Vida.redondo(c, 142, 126, 16, 13, 6); c.fill(); }
    else if (valor === 12) { l("M52 150C50 134 54 118 50 100", "#2f8a4c", 3.5); f("M51 122c8-6 14-5 17-1-6 4-12 4-17 1z", "#46b066"); for (let i = 0; i < 6; i++) { const a = (i * TAU) / 6; c.fillStyle = Vida.css(i % 2 ? Vida.tono(ropa, 0.35) : Vida.tono(ropa, 0.6)); c.beginPath(); c.arc(50 + Math.cos(a) * 7, 92 + Math.sin(a) * 7, 6, 0, TAU); c.fill(); } c.fillStyle = "#ffd23f"; c.beginPath(); c.arc(50, 92, 5, 0, TAU); c.fill(); c.fillStyle = "#f7c6a0"; Vida.redondo(c, 44, 128, 15, 13, 6); c.fill(); }
    else { l("M50 152V48", "#6b3b18", 6); l("M49 152V48", "#c58a4c", 2.2); f("M50 46L43 62 50 70 57 62z", "#eef2ff"); f("M52 66C64 60 70 70 68 84 62 78 56 78 52 80z", "#c3cae6"); c.fillStyle = "#f7c6a0"; Vida.redondo(c, 42, 122, 16, 13, 6); c.fill(); }
  }

  function figura(c, valor, palo) {
    const x = 42, y = 27, an = AN - 84, al = AL - 54, ropa = ROPA[palo][0];
    c.save();
    Vida.redondo(c, x, y, an, al, 7); c.clip();
    const g = c.createLinearGradient(0, y, 0, y + al);
    g.addColorStop(0, Vida.css(Vida.tono(ropa, 0.72))); g.addColorStop(0.5, "#fff6e0"); g.addColorStop(1, Vida.css(Vida.tono(ropa, 0.72)));
    c.fillStyle = g; c.fillRect(x, y, an, al);
    for (let yy = y; yy < y + al + 12; yy += 12) for (let xx = x; xx < x + an + 12; xx += 12) { c.fillStyle = Vida.css(ropa, 0.1); c.save(); c.translate(xx + (Math.round((yy - y) / 12) % 2) * 6, yy); c.rotate(Math.PI / 4); c.fillRect(-2.5, -2.5, 5, 5); c.restore(); }
    [0, 1].forEach(function (k) {
      c.save();
      if (k) { c.translate(AN, AL); c.rotate(Math.PI); }
      c.beginPath(); c.moveTo(0, 0); c.lineTo(AN, 0); c.lineTo(AN, AL / 2 - 12); c.lineTo(0, AL / 2 + 12); c.clip(); // se cortan en diagonal
      busto(c, valor, palo);
      c.restore();
    });
    c.strokeStyle = oro(c, x, 130, x + an, 150); c.lineWidth = 5; c.beginPath(); c.moveTo(0, AL / 2 + 12); c.lineTo(AN, AL / 2 - 12); c.stroke();
    c.restore();
    c.strokeStyle = oro(c, x, y, x + an, y + al); c.lineWidth = 3; Vida.redondo(c, x, y, an, al, 7); c.stroke();
    simbolo(c, palo, x + 16, y + 17, 23);
    simbolo(c, palo, x + an - 16, y + al - 17, 23, true);
  }

  function pintar(valor, palo) {
    return Vida.textura(AN, AL, function (c) {
      papel(c, valor * 7 + palo.length);
      if (valor === 14) {
        c.save(); c.translate(100, 140);
        for (let i = 0; i < 24; i++) { c.rotate(TAU / 24); c.fillStyle = Vida.css(COLOR[palo], i % 2 ? 0.13 : 0.05); c.beginPath(); c.moveTo(0, -46); c.lineTo(-6, -70); c.lineTo(0, i % 2 ? -88 : -78); c.lineTo(6, -70); c.fill(); }
        c.strokeStyle = oro(c, -60, -60, 60, 60); c.lineWidth = 2.6; c.beginPath(); c.arc(0, 0, 60, 0, TAU); c.stroke();
        c.restore();
        simbolo(c, palo, 100, 140, 88);
      } else if (valor > 10) figura(c, valor, palo);
      else {
        const tam = valor > 8 ? 37 : valor > 5 ? 41 : 46;
        SITIOS[valor].forEach(function (q) { simbolo(c, palo, 100 + q[0] * 33, 47 + q[1] * 186, tam, q[1] > 0.5); });
      }
      esquinas(c, valor, palo);
    }, 1.7);
  }

  /* ---------- Carta compacta: se lee bien aunque sea pequeña ---------- */
  function pintarCompacta(valor, palo, escala) {
    return Vida.textura(AN, AL, function (c) {
      papel(c, valor * 7 + palo.length);
      const t = LETRAS[valor] || String(valor);
      simbolo(c, palo, 160, 47, 58);
      if (valor > 10 && valor < 14) {
        const ropa = ROPA[palo][0];
        c.save();
        Vida.redondo(c, 15, 94, AN - 30, 172, 9); c.clip();
        const g = c.createLinearGradient(0, 94, 0, 266); g.addColorStop(0, Vida.css(Vida.tono(ropa, 0.75))); g.addColorStop(1, "#fff6e0");
        c.fillStyle = g; c.fillRect(15, 94, AN - 30, 172);
        c.translate(100, 97); c.scale(1.36, 1.36); c.translate(-100, -31);
        busto(c, valor, palo);
        c.restore();
        c.strokeStyle = oro(c, 15, 94, 185, 266); c.lineWidth = 4; Vida.redondo(c, 15, 94, AN - 30, 172, 9); c.stroke();
      } else {
        if (valor === 14) { c.strokeStyle = oro(c, 40, 120, 160, 250); c.lineWidth = 4; c.beginPath(); c.arc(100, 184, 78, 0, TAU); c.stroke(); }
        simbolo(c, palo, 100, 184, valor === 14 ? 112 : 138);
      }
      // El número, lo último: así el rabito de la Q queda por encima del dibujo
      c.fillStyle = Vida.css(COLOR[palo]);
      c.font = "900 96px 'Exo 2', 'Trebuchet MS', sans-serif";
      c.textAlign = "left"; c.textBaseline = "alphabetic";
      c.translate(t.length > 1 ? 8 : 14, 82); if (t.length > 1) c.scale(0.86, 1);
      if (valor === 12) { c.lineWidth = 7; c.lineJoin = "round"; c.strokeStyle = "#fbf4e4"; c.strokeText(t, 0, 0); }
      c.fillText(t, 0, 0);
    }, escala);
  }

  /* ---------- Fichas de mentira ---------- */
  const FICHAS = { 10: [40, 130, 235], 20: [28, 168, 96], 25: [28, 168, 96], 50: [226, 52, 110], 100: [52, 46, 84] };
  const fichas = {};
  function pintarFicha(valor) {
    const col = FICHAS[valor] || FICHAS[10];
    return Vida.textura(100, 100, function (c) {
      c.translate(50, 50);
      const g = c.createRadialGradient(-14, -18, 6, 0, 0, 50);
      g.addColorStop(0, Vida.css(Vida.tono(col, 0.3))); g.addColorStop(0.7, Vida.css(col)); g.addColorStop(1, Vida.css(Vida.tono(col, -0.4)));
      c.fillStyle = g; c.beginPath(); c.arc(0, 0, 49, 0, TAU); c.fill();
      for (let i = 0; i < 8; i++) {
        c.save(); c.rotate((i * TAU) / 8);
        c.fillStyle = i % 2 ? "#ffe08a" : "#fffaf0"; c.beginPath(); c.arc(0, 0, 48, -0.17, 0.17); c.arc(0, 0, 36, 0.17, -0.17, true); c.fill();
        c.restore();
      }
      c.strokeStyle = "rgba(255,255,255,.55)"; c.lineWidth = 1.4; c.beginPath(); c.arc(0, 0, 47.5, 3.5, 5.6); c.stroke();
      c.strokeStyle = "rgba(0,0,0,.35)"; c.beginPath(); c.arc(0, 0, 47.5, 0.3, 2.6); c.stroke();
      c.fillStyle = Vida.css(Vida.tono(col, -0.45)); c.beginPath(); c.arc(0, 0, 34, 0, TAU); c.fill();
      const h = c.createLinearGradient(0, -32, 0, 32); h.addColorStop(0, Vida.css(Vida.tono(col, -0.15))); h.addColorStop(1, Vida.css(Vida.tono(col, 0.22)));
      c.fillStyle = h; c.beginPath(); c.arc(0, 0, 31.5, 0, TAU); c.fill();
      c.strokeStyle = "#ffe08a"; c.lineWidth = 1.6; c.setLineDash([4, 3.2]); c.beginPath(); c.arc(0, 0, 28, 0, TAU); c.stroke();
    }, 2);
  }

  /* ---------- Carta de dos caras ---------- */
  const LETRA_DE = function (v) { return LETRAS[v] || String(v); };
  function fondo(el) {
    const v = Number(el.dataset.valor);
    if (v) el.lastElementChild.style.backgroundImage = Baraja.cara(v, el.dataset.palo, Number(el.dataset.ancho) || 0);
  }
  function poner(el, valor, palo, ancho) {
    if (!el.classList.contains("carta3d")) {
      el.classList.add("carta3d");
      const d = document.createElement("span"), f = document.createElement("span");
      d.className = "cara3d dorso3d"; f.className = "cara3d frente3d";
      d.style.backgroundImage = Baraja.dorso();
      el.append(d, f);
    }
    if (valor) {
      el.dataset.valor = valor; el.dataset.palo = palo; el.dataset.ancho = ancho || "";
      fondo(el);
    }
    return el;
  }

  let guardadas = {}, reverso = null;
  const avisos = [];
  if (document.fonts && document.fonts.load && !document.fonts.check("900 40px 'Exo 2'")) {
    document.fonts.load("900 40px 'Exo 2'").then(function (l) { if (!l.length) return; guardadas = {}; document.querySelectorAll(".carta3d").forEach(fondo); avisos.forEach(function (fn) { fn(); }); }).catch(function () {});
  }

  return {
    cara: function (valor, palo, ancho) {
      const escala = ancho ? Math.max(0.6, Math.min(1.7, Math.ceil(ancho * Math.min(3, devicePixelRatio || 1) / 20) / 10)) : 0;
      const k = valor + palo + escala;
      return guardadas[k] || (guardadas[k] = escala ? pintarCompacta(valor, palo, escala) : pintar(valor, palo));
    },
    letra: LETRA_DE,
    poner: poner,
    ficha: function (valor) { return fichas[valor] || (fichas[valor] = pintarFicha(valor)); },
    dorso: function () {
      return reverso || (reverso = Vida.textura(AN, AL, function (c) {
        papel(c, 3);
        Vida.redondo(c, 11, 11, AN - 22, AL - 22, 9); c.save(); c.clip();
        const g = c.createLinearGradient(0, 0, AN, AL);
        g.addColorStop(0, "#7a3cf0"); g.addColorStop(0.5, "#4a21b0"); g.addColorStop(1, "#2a1070");
        c.fillStyle = g; c.fillRect(0, 0, AN, AL);
        for (let y = 0; y < AL + 20; y += 20) for (let x = 0; x < AN + 20; x += 20) {
          c.save(); c.translate(x + (Math.round(y / 20) % 2) * 10, y); c.rotate(Math.PI / 4);
          c.strokeStyle = "rgba(255,226,150,.32)"; c.lineWidth = 1.2; c.strokeRect(-6, -6, 12, 12); c.fillStyle = "rgba(255,255,255,.13)"; c.fillRect(-2.5, -2.5, 5, 5); c.restore();
        }
        c.restore();
        c.strokeStyle = oro(c, 0, 0, AN, AL); c.lineWidth = 3; Vida.redondo(c, 16, 16, AN - 32, AL - 32, 6); c.stroke();
        Vida.luz(c, 100, 140, 74, "51,240,255", 0.4);
        c.fillStyle = "#22095e"; c.beginPath(); c.arc(100, 140, 45, 0, TAU); c.fill();
        c.strokeStyle = oro(c, 55, 95, 145, 185); c.lineWidth = 3; c.stroke();
        const a = c.createLinearGradient(70, 110, 130, 170); a.addColorStop(0, "#d0fcff"); a.addColorStop(0.5, "#33f0ff"); a.addColorStop(1, "#0b8fb0");
        c.strokeStyle = a; c.lineWidth = 9; c.beginPath(); c.arc(100, 140, 30, 0, TAU); c.stroke();
        c.fillStyle = a; c.beginPath(); c.moveTo(93, 127); c.lineTo(116, 140); c.lineTo(93, 153); c.closePath(); c.fill();
      }, 1.7));
    },
    alCambiar: function (fn) { avisos.push(fn); },
  };
})();
