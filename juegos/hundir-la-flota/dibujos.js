/* =========================================================
   Dibujos de Hundir la flota: agua viva, barcos vistos desde
   arriba, misiles, salpicaduras, fuego y humo.
     Barcos.pintar(ctx, n, x, y, largo, vertical, estado)
     Barcos.icono(n)       → url(…) para la lista
     Mar.crear(tablero, enemigo) → un mar:
       .estado({ barcos, tiros, ultimo })   qué se ve
       .mira(i, clase)                      punto de mira (o -1)
       .previa({ casillas, vale, n, vertical })
       .misil(i, resultado, alLlegar)       dispara y avisa al caer
       .hundir(casillas) · .texto(i, t, color)
   ========================================================= */

const Barcos = (function () {
  const L = 32, TAU = Math.PI * 2, LARGOS = [5, 4, 3, 3, 2], OSCURO = "#0d1526";

  function casco(c, an, ancho, claro, medio, sombra, punta) {
    const y0 = 16 - ancho / 2, y1 = 16 + ancho / 2, d = new Path2D();
    d.moveTo(3, 16); d.quadraticCurveTo(punta * 0.45, y0 + 1, punta, y0); d.lineTo(an - 9, y0); d.quadraticCurveTo(an - 3, y0 + 1, an - 3, 16); d.quadraticCurveTo(an - 3, y1 - 1, an - 9, y1); d.lineTo(punta, y1); d.quadraticCurveTo(punta * 0.45, y1 - 1, 3, 16);
    const g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, claro); g.addColorStop(0.5, medio); g.addColorStop(1, sombra);
    c.fillStyle = g; c.strokeStyle = OSCURO; c.lineWidth = 2; c.lineJoin = "round"; c.fill(d); c.stroke(d);
    return d;
  }
  function caja(c, x, y, an, al, r, claro, oscuro) {
    c.fillStyle = "rgba(5,10,25,.45)"; Vida.redondo(c, x + 1, y + 2, an, al, r); c.fill();
    const g = c.createLinearGradient(0, y, 0, y + al); g.addColorStop(0, claro); g.addColorStop(1, oscuro);
    c.fillStyle = g; c.strokeStyle = OSCURO; c.lineWidth = 1.2; Vida.redondo(c, x, y, an, al, r); c.fill(); c.stroke();
  }
  function torreta(c, x, r, atras) {
    const s = atras ? 1 : -1;
    c.strokeStyle = OSCURO; c.lineWidth = 3.4; c.lineCap = "round"; c.beginPath(); [-2.4, 2.4].forEach(function (d) { c.moveTo(x, 16 + d); c.lineTo(x + s * r * 2.1, 16 + d); }); c.stroke();
    c.strokeStyle = "#e8eef8"; c.lineWidth = 1.7; c.stroke();
    const g = c.createRadialGradient(x - 2, 13, 1, x, 16, r); g.addColorStop(0, "#fff"); g.addColorStop(0.5, "#a9b7cf"); g.addColorStop(1, "#56647f");
    c.fillStyle = g; c.strokeStyle = OSCURO; c.lineWidth = 1.3; c.beginPath(); c.arc(x, 16, r, 0, TAU); c.fill(); c.stroke();
  }
  const PINTAR = [
    function (c, an) { // portaaviones: pista con aviones y torre
      casco(c, an, 27, "#9fb0cb", "#64748f", "#2f3b55", 26);
      c.fillStyle = "#39465f"; Vida.redondo(c, 17, 6, an - 27, 20, 4); c.fill();
      c.strokeStyle = "#ffe07a"; c.lineWidth = 1.4; c.setLineDash([8, 5]); c.beginPath(); c.moveTo(20, 18); c.lineTo(an - 14, 18); c.stroke(); c.setLineDash([]);
      c.strokeStyle = "rgba(255,255,255,.65)"; c.lineWidth = 1; c.strokeRect(19, 9, an - 33, 15);
      [36, 58, 122].forEach(function (x, i) { c.fillStyle = i % 2 ? "#ff9d5c" : "#e9f1ff"; c.beginPath(); c.moveTo(x - 7, 20); c.lineTo(x + 4, 18.5); c.lineTo(x + 7, 16.5); c.lineTo(x + 7, 23.5); c.lineTo(x + 4, 21.5); c.fill(); c.beginPath(); c.moveTo(x - 2, 20); c.lineTo(x + 3, 14); c.lineTo(x + 3, 26); c.fill(); });
      caja(c, 80, 5, 24, 9, 2, "#f2f6ff", "#8697b5"); caja(c, 86, 6, 8, 6, 2, "#ff8a5c", "#b03a1a");
    },
    function (c, an) { // acorazado: tres torretas y puente
      casco(c, an, 23, "#c3cede", "#8394b0", "#3d4b68", 30); c.fillStyle = "rgba(166,122,78,.65)"; Vida.redondo(c, 24, 9, an - 36, 14, 5); c.fill();
      torreta(c, 36, 6.5); torreta(c, 100, 6.5, true); caja(c, 50, 8, 34, 16, 4, "#eef3fc", "#7c8dab"); caja(c, 55, 11, 10, 10, 3, "#6fe3ff", "#1c6f9e"); [72, 79].forEach(function (x) { c.fillStyle = OSCURO; c.beginPath(); c.arc(x, 16, 3.4, 0, TAU); c.fill(); c.fillStyle = "#ff7a4a"; c.beginPath(); c.arc(x, 16, 2, 0, TAU); c.fill(); });
    },
    function (c, an) { // crucero: puente blanco y radar
      casco(c, an, 19, "#d7e6f2", "#8fa9c0", "#3d5670", 26); torreta(c, 30, 5.4); caja(c, 40, 9, 26, 14, 4, "#fff", "#94a9c4"); caja(c, 43, 11, 7, 10, 2, "#6fe3ff", "#1c6f9e");
      c.strokeStyle = "#ff5470"; c.lineWidth = 2; c.beginPath(); c.arc(59, 16, 4, -1.2, 1.9); c.stroke(); caja(c, 72, 11, 12, 10, 2, "#ffd77a", "#b8781a");
    },
    function (c, an) { // submarino: puro oscuro con vela
      const g = c.createLinearGradient(0, 8, 0, 25); g.addColorStop(0, "#8fa0c4"); g.addColorStop(0.35, "#4c5b82"); g.addColorStop(1, "#1a2340");
      c.fillStyle = g; c.strokeStyle = OSCURO; c.lineWidth = 2; Vida.redondo(c, 4, 8, an - 14, 16, 8); c.fill(); c.stroke();
      c.fillStyle = "#2b3658"; c.beginPath(); c.moveTo(an - 14, 16); c.lineTo(an - 3, 7); c.lineTo(an - 6, 16); c.lineTo(an - 3, 25); c.fill(); c.stroke();
      caja(c, 36, 11, 24, 10, 5, "#a9b8dc", "#39466c"); c.fillStyle = "#ffe07a"; c.beginPath(); c.arc(44, 16, 2.6, 0, TAU); c.fill(); c.strokeStyle = "rgba(255,255,255,.55)"; c.lineWidth = 2; c.lineCap = "round"; c.beginPath(); c.moveTo(13, 11.5); c.lineTo(an - 24, 11.5); c.stroke();
    },
    function (c, an) { // destructor: pequeño y afilado
      casco(c, an, 16, "#d5dcea", "#8c9ab5", "#3f4a66", 22); torreta(c, 23, 4.6); caja(c, 31, 10, 16, 12, 3, "#fff", "#8799b8"); caja(c, 33, 12, 5, 8, 2, "#6fe3ff", "#1c6f9e"); c.fillStyle = "#ff5470"; c.beginPath(); c.arc(43, 16, 2.6, 0, TAU); c.fill();
    },
  ];
  const guardados = {};
  function barco(n, quemado) {
    const k = n + (quemado ? "q" : "");
    return guardados[k] || (guardados[k] = Vida.dibujo(LARGOS[n] * L, L, function (c, an) {
      PINTAR[n](c, an);
      if (!quemado) return;
      c.globalCompositeOperation = "source-atop"; c.fillStyle = "rgba(24,12,14,.66)"; c.fillRect(0, 0, an, L);
      const r = Vida.azar(n + 5); for (let i = 0; i < an / 7; i++) { c.fillStyle = i % 3 ? "rgba(0,0,0,.6)" : "rgba(255,110,40,.75)"; c.beginPath(); c.arc(r(8, an - 6), r(7, 25), r(1.5, 5), 0, TAU); c.fill(); }
    }, 3));
  }
  return {
    // x, y: centro del barco
    pintar: function (c, n, x, y, vertical, quemado, balanceo) {
      const an = LARGOS[n] * L;
      c.save(); c.translate(x, y); if (vertical) c.rotate(Math.PI / 2);
      c.fillStyle = "rgba(2,8,28,.45)"; c.beginPath(); c.ellipse(2, vertical ? -3 : 4, an / 2 - 2, 12, 0, 0, TAU); c.fill();
      if (!quemado) { c.strokeStyle = "rgba(225,250,255,.5)"; c.lineWidth = 2; c.beginPath(); c.ellipse(0, 0, an / 2 + 0.5 + balanceo, 14.5 + balanceo * 0.6, 0, 0, TAU); c.stroke(); }
      c.rotate(quemado ? 0.05 : balanceo * 0.008);
      const b = barco(n, quemado); c.drawImage(b.c, -an / 2, -L / 2, an, L);
      c.restore();
    },
    icono: function (n) { const k = "i" + n; return guardados[k] || (guardados[k] = "url(" + barco(n).c.toDataURL() + ")"); },
    largo: function (n) { return LARGOS[n]; },
  };
})();

const Mar = (function () {
  const T = 320, L = 32, TAU = Math.PI * 2;
  const cx = function (i) { return (i % 10) * L + L / 2; }, cy = function (i) { return Math.floor(i / 10) * L + L / 2; };

  // Un trozo de agua que se repite sin costuras; dos capas moviéndose hacen el oleaje
  const olas = Vida.dibujo(160, 160, function (c) {
    c.lineCap = "round";
    for (let k = -1; k < 9; k++) for (let v = 0; v < 2; v++) {
      const f = k % 8 + v * 3.1, y0 = k * 20 + v * 9;
      c.strokeStyle = v ? "rgba(255,255,255,.2)" : "rgba(130,225,255,.26)"; c.lineWidth = v ? 1.4 : 3.2;
      const y = function (x) { return y0 + Math.sin(x * TAU / 160 * 2 + f) * 5 + Math.sin(x * TAU / 160 * 5 + f * 2) * 2; };
      for (let t = 0; t < 4; t++) { const de = (t * 40 + f * 17) % 160, la = 14 + ((t * 7 + k * 5 + 20) % 14); for (let o = -160; o <= 0; o += 160) { c.beginPath(); for (let x = de + o; x <= de + o + la; x += 3) c.lineTo(x, y(x)); c.stroke(); } }
    }
  }, 2);
  function fondo(enemigo) {
    return Vida.dibujo(T, T, function (c) {
      const g = c.createRadialGradient(110, 80, 20, 160, 170, 250); const q = enemigo ? ["#2577c4", "#144a94", "#0b2560"] : ["#1fb4c9", "#0f7aa5", "#0a4275"];
      g.addColorStop(0, q[0]); g.addColorStop(0.55, q[1]); g.addColorStop(1, q[2]); c.fillStyle = g; c.fillRect(0, 0, T, T);
      const r = Vida.azar(enemigo ? 7 : 3); for (let i = 0; i < 9; i++) { const x = r(0, T), y = r(0, T), t = r(30, 80), l = c.createRadialGradient(x, y, 2, x, y, t); l.addColorStop(0, i % 2 ? "rgba(3,12,50,.3)" : "rgba(130,240,255,.16)"); l.addColorStop(1, "rgba(0,0,0,0)"); c.fillStyle = l; c.fillRect(0, 0, T, T); }
    });
  }
  const rejilla = Vida.dibujo(T, T, function (c) {
    for (let i = 0; i < 100; i++) if ((i + Math.floor(i / 10)) % 2) { c.fillStyle = "rgba(255,255,255,.045)"; c.fillRect((i % 10) * L, Math.floor(i / 10) * L, L, L); }
    c.strokeStyle = "rgba(200,240,255,.3)"; c.lineWidth = 1; c.beginPath(); for (let k = 1; k < 10; k++) { c.moveTo(k * L, 0); c.lineTo(k * L, T); c.moveTo(0, k * L); c.lineTo(T, k * L); } c.stroke();
    const g = c.createRadialGradient(160, 160, 120, 160, 160, 235); g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, "rgba(2,6,35,.45)"); c.fillStyle = g; c.fillRect(0, 0, T, T);
  });
  const boya = Vida.dibujo(L, L, function (c) { // tiro al agua: boya blanca con su onda
    c.strokeStyle = "rgba(225,250,255,.6)"; c.lineWidth = 1.6; c.beginPath(); c.ellipse(16, 17, 11, 9, 0, 0, TAU); c.stroke();
    c.fillStyle = "rgba(2,10,40,.45)"; c.beginPath(); c.arc(17, 18, 5.5, 0, TAU); c.fill();
    const g = c.createRadialGradient(14, 13, 1, 16, 16, 6); g.addColorStop(0, "#fff"); g.addColorStop(1, "#a9bdd8"); c.fillStyle = g; c.beginPath(); c.arc(16, 16, 5.4, 0, TAU); c.fill();
  });
  const crater = Vida.dibujo(L, L, function (c) {
    let d = ""; for (let i = 0; i < 16; i++) { const r = i % 2 ? 9 : 14, a = i * TAU / 16; d += (i ? "L" : "M") + (16 + Math.cos(a) * r) + " " + (16 + Math.sin(a) * r); }
    c.fillStyle = "#ff5a36"; c.strokeStyle = "#4a0712"; c.lineWidth = 2; c.lineJoin = "round"; c.fill(new Path2D(d + "z")); c.stroke(new Path2D(d + "z")); c.fillStyle = "#2a0a10"; c.beginPath(); c.arc(16, 16, 7.5, 0, TAU); c.fill();
  });
  const cohete = Vida.dibujo(40, 20, function (c) { // apunta a la derecha
    c.strokeStyle = "#1a1230"; c.lineWidth = 2; c.lineJoin = "round";
    c.fillStyle = "#ff5470"; c.beginPath(); c.moveTo(4, 2); c.lineTo(15, 6); c.lineTo(15, 14); c.lineTo(4, 18); c.closePath(); c.fill(); c.stroke();
    const g = c.createLinearGradient(0, 5, 0, 15); g.addColorStop(0, "#fff"); g.addColorStop(1, "#97a7c8"); c.fillStyle = g; Vida.redondo(c, 7, 5, 21, 10, 3); c.fill(); c.stroke();
    c.fillStyle = "#ff5470"; c.beginPath(); c.moveTo(27, 5); c.quadraticCurveTo(36, 6, 38, 10); c.quadraticCurveTo(36, 14, 27, 15); c.closePath(); c.fill(); c.stroke();
  });
  function llama(c, x, y, t, tam) {
    const h = (1 + Math.sin(t * 11 + x) * 0.18) * tam, w = Math.sin(t * 8 + y) * 2 * tam;
    [["#ff5a1f", 8, 19], ["#ffb020", 5.4, 13], ["#fff3b0", 2.8, 7]].forEach(function (q) { c.fillStyle = q[0]; c.beginPath(); c.moveTo(x - q[1] * tam, y); c.quadraticCurveTo(x - q[1] * tam, y - q[2] * 0.5 * h, x + w, y - q[2] * h); c.quadraticCurveTo(x + q[1] * tam, y - q[2] * 0.5 * h, x + q[1] * tam, y); c.quadraticCurveTo(x, y + q[1] * 0.8 * tam, x - q[1] * tam, y); c.fill(); });
  }

  const mares = [];
  function crear(tablero, enemigo) {
    const canvas = document.createElement("canvas"); canvas.className = "agua-viva"; canvas.setAttribute("aria-hidden", "true"); tablero.before(canvas);
    const c = Vida.lienzo(canvas, T, T), agua = fondo(enemigo), parts = Vida.particulas(150), textos = Vida.textos(), temblor = Vida.temblor();
    let e = { barcos: [], tiros: [], ultimo: -1 }, mira = -1, previa = null, misiles = [], ondas = [], pendientes = [], humo = 0, sucio = true, textoHasta = 0;

    function impacto(m) {
      const x = cx(m.i), y = cy(m.i);
      if (m.r === "agua") {
        ondas.push({ x: x, y: y, t: 0 }, { x: x, y: y, t: -9 });
        parts.explotar(x, y, 16, "225,250,255", 3.4, "trozo", { gravedad: 0.16, tam: 4, vida: 26 });
        for (let k = 0; k < 7; k++) parts.lanzar({ tipo: "humo", x: x + (Math.random() - 0.5) * 8, y: y, vx: (Math.random() - 0.5), vy: -1.6 - Math.random() * 2, gravedad: 0.1, color: "225,250,255", tam: 4.5, vida: 26, alfa: 0.8 });
      } else {
        parts.explotar(x, y, 18, "255,190,70", 6); parts.explotar(x, y, 8, "90,100,125", 3.6, "trozo", { gravedad: 0.1, tam: 6 });
        parts.lanzar({ tipo: "luz", x: x, y: y, color: "255,180,80", tam: 90, vida: 20 }); temblor.dar(m.r === "hundido" ? 9 : 4); ondas.push({ x: x, y: y, t: 0, fuego: true });
      }
    }

    function pintar(ahora, dt) {
      const t = Vida.reducido ? 0.7 : ahora / 1000;
      c.save(); temblor.aplicar(c, dt);
      c.drawImage(agua.c, -4, -4, T + 8, T + 8);
      [[9, 5, 160, 1], [-6, 8, 208, 0.7]].forEach(function (q) {
        const la = q[2], ox = ((t * q[0]) % la + la) % la - la, oy = ((t * q[1]) % la + la) % la - la; c.globalAlpha = q[3];
        for (let x = ox; x < T; x += la) for (let y = oy; y < T; y += la) c.drawImage(olas.c, x, y, la, la);
      }); c.globalAlpha = 1;
      c.drawImage(rejilla.c, 0, 0, T, T);
      if (previa) previa.casillas.forEach(function (i) { c.fillStyle = previa.vale ? "rgba(70,255,160,.55)" : "rgba(255,60,85,.6)"; c.fillRect(cx(i) - 15, cy(i) - 15, 30, 30); });
      e.barcos.forEach(function (b) {
        const a = b.casillas[0], z = b.casillas[b.casillas.length - 1];
        Barcos.pintar(c, b.n, (cx(a) + cx(z)) / 2, (cy(a) + cy(z)) / 2, z - a >= 10, b.hundido, Vida.reducido ? 0 : Math.sin(t * 1.7 + b.n * 1.3));
      });
      if (previa && previa.n >= 0 && previa.casillas.length === Barcos.largo(previa.n)) { const a = previa.casillas[0], z = previa.casillas[previa.casillas.length - 1]; c.globalAlpha = 0.85; Barcos.pintar(c, previa.n, (cx(a) + cx(z)) / 2, (cy(a) + cy(z)) / 2 - 3, z - a >= 10, false, 0); c.globalAlpha = 1; }
      ondas = ondas.filter(function (o) { o.t += dt; if (o.t < 0) return true; const f = o.t / 32; if (f >= 1) return false; c.globalAlpha = 1 - f; c.strokeStyle = o.fuego ? "#ffd58a" : "#eafcff"; c.lineWidth = 3.5 * (1 - f) + 0.5; c.beginPath(); c.ellipse(o.x, o.y, 5 + f * 32, 4 + f * 26, 0, 0, TAU); c.stroke(); return true; }); c.globalAlpha = 1;
      for (let i = 0; i < 100; i++) if (e.tiros[i] === 1) Vida.poner(c, boya, cx(i), cy(i) + (Vida.reducido ? 0 : Math.sin(t * 2 + i) * 0.8)); else if (e.tiros[i] === 2) Vida.poner(c, crater, cx(i), cy(i), 0, 0.92);
      for (let i = 0; i < 100; i++) if (e.tiros[i] === 2) llama(c, cx(i), cy(i) + 5, t, 0.95);
      if (e.ultimo >= 0) { c.strokeStyle = "#ffd23f"; c.lineWidth = 2.5; Vida.redondo(c, cx(e.ultimo) - 15, cy(e.ultimo) - 15, 30, 30, 6); c.stroke(); }
      if (mira >= 0) {
        const x = cx(mira), y = cy(mira), s = 15 + (Vida.reducido ? 0 : Math.sin(t * 9) * 1.5);
        c.fillStyle = "rgba(255,255,255,.14)"; c.fillRect(0, y - 16, T, 32); c.fillRect(x - 16, 0, 32, T);
        [[5.5, "#25040f"], [2.8, "#ff5c86"]].forEach(function (q) { c.lineWidth = q[0]; c.strokeStyle = q[1]; c.lineCap = "round"; c.beginPath(); c.arc(x, y, s - 4, 0, TAU); [0, 1, 2, 3].forEach(function (k) { const a = k * TAU / 4; c.moveTo(x + Math.cos(a) * (s - 8), y + Math.sin(a) * (s - 8)); c.lineTo(x + Math.cos(a) * (s + 4), y + Math.sin(a) * (s + 4)); }); c.stroke(); });
      }
      // misiles: suben, giran y caen
      misiles = misiles.filter(function (m) {
        m.f += dt / 23; const f = Math.min(1, m.f), x1 = cx(m.i), y1 = cy(m.i), x0 = 160 + (x1 - 160) * 0.25, y0 = enemigo ? T + 24 : -24;
        const pos = function (g) { return [x0 + (x1 - x0) * g, y0 + (y1 - y0) * g - Math.sin(g * Math.PI) * 62]; }, p = pos(f), q = pos(Math.max(0, f - 0.04));
        if (f >= 1) { impacto(m); m.alLlegar(); return false; }
        c.fillStyle = "rgba(2,8,30,.4)"; c.beginPath(); c.ellipse(x0 + (x1 - x0) * f, y0 + (y1 - y0) * f, 10, 5, 0, 0, TAU); c.fill();
        parts.lanzar({ tipo: "humo", x: q[0], y: q[1], color: "240,240,255", tam: 4, vida: 20, alfa: 0.6 }); Vida.luz(c, q[0], q[1], 24, "255,170,60", 0.9);
        Vida.poner(c, cohete, p[0], p[1], Math.atan2(p[1] - q[1], p[0] - q[0]), 0.85 + Math.sin(f * Math.PI) * 0.5); return true;
      });
      pendientes = pendientes.filter(function (p) { p.t -= dt; if (p.t > 0) return true; parts.explotar(cx(p.i), cy(p.i), 12, "255,190,70", 5); parts.lanzar({ tipo: "luz", x: cx(p.i), y: cy(p.i), color: "255,150,60", tam: 80, vida: 18 }); temblor.dar(5); return false; });
      humo += dt * Vida.calidad; if (humo > 9 && !Vida.reducido) { humo = 0; const h = e.barcos.filter(function (b) { return b.hundido; }); h.forEach(function (b) { const i = b.casillas[Math.floor(Math.random() * b.casillas.length)]; parts.lanzar({ tipo: "humo", x: cx(i), y: cy(i) - 8, vx: 0.25, vy: -0.6, color: "38,36,52", tam: 4.5, vida: 55, alfa: 0.55 }); }); }
      parts.actualizar(dt); parts.dibujar(c); textos.actualizar(dt); textos.dibujar(c, T);
      c.restore();
    }

    const mar = {
      pintar: function (ahora, dt, par) {
        if (!canvas.offsetParent) return;
        const vivo = misiles.length || ondas.length || pendientes.length || parts.cuantas() || mira >= 0 || ahora < textoHasta;
        if (!vivo && !sucio && (Vida.reducido || par)) { return; }
        sucio = false; pintar(ahora, dt);
      },
      estado: function (n) { e = n; sucio = true; },
      mira: function (i) { mira = i; sucio = true; },
      previa: function (p) { previa = p || null; sucio = true; },
      misil: function (i, r, alLlegar) { misiles.push({ i: i, r: r, f: Vida.reducido ? 0.93 : 0, alLlegar: alLlegar }); },
      hundir: function (casillas) { casillas.forEach(function (i, k) { pendientes.push({ i: i, t: 5 + k * 6 }); }); },
      texto: function (i, t, color) { textoHasta = performance.now() + 2500; textos.decir(Math.max(56, Math.min(264, cx(i))), Math.max(46, cy(i) - 12), t, color, 25); },
      volando: function () { return misiles.length > 0; },
      vaciar: function () { misiles = []; pendientes = []; },
    };
    mares.push(mar);
    return mar;
  }
  let antes = 0, par = false;
  (function bucle(ahora) {
    requestAnimationFrame(bucle);
    if (document.hidden) return;
    const dt = Math.min(3, (ahora - antes) / 16.7 || 1); antes = ahora; par = !par;
    mares.forEach(function (m) { m.pintar(ahora, dt, par); });
    Vida.medir(dt);
  })(performance.now());
  return { crear: crear };
})();
