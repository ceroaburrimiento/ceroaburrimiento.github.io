/* =========================================================
   LA PARRILLA DE SALIDA DE REFLEJOS
   Noche de carreras: un semáforo de cinco luces y dos coches.
   El rosa es el tuyo. El de al lado es tu mejor toque: sale
   justo en el tiempo que tardaste aquella vez.
     Pista.quieta()            → antes de empezar
     Pista.espera()            → se encienden las luces rojas
     Pista.luces("amarilla" | "azul" | null) → luces falsas
     Pista.ya(msRival)         → ¡verde!
     Pista.salir()             → arrancas
     Pista.pronto()            → te has adelantado: se cala
   Todo en canvas, con los dibujos ya preparados: en el momento
   del verde solo se copian y no se retrasa la medida.
   ========================================================= */

const Pista = (function () {
  const AN = 360, AL = 450, HORIZONTE = 168;
  const ctx = Vida.lienzo(document.getElementById("pista"), AN, AL);
  const particulas = Vida.particulas(160);
  const temblor = Vida.temblor();
  const COLORES = { roja: "255,45,65", verde: "45,252,155", amarilla: "255,214,50", azul: "70,150,255", ambar: "255,150,40" };

  /* ---------- Fondo ---------- */
  const FONDO = Vida.dibujo(AN, AL, function (c) {
    let g = c.createLinearGradient(0, 0, 0, HORIZONTE);
    g.addColorStop(0, "#070620"); g.addColorStop(0.6, "#2a1254"); g.addColorStop(1, "#a03a78");
    c.fillStyle = g; c.fillRect(0, 0, AN, HORIZONTE + 2);
    const r = Vida.azar(14);
    for (let i = 0; i < 60; i++) { c.fillStyle = "rgba(255,255,255," + r(0.15, 0.8) + ")"; const s = r(0.5, 1.5); c.fillRect(r(0, AN), r(0, 120), s, s); }
    // Ciudad
    for (let x = 0; x < AN; ) {
      const w = r(12, 26), h = r(14, 58) * (1.25 - Math.abs(x - 180) / 260);
      c.fillStyle = "#170c33"; c.fillRect(x, HORIZONTE - h, w, h + 2);
      for (let y = HORIZONTE - h + 4; y < HORIZONTE - 3; y += 6) for (let v = x + 3; v < x + w - 3; v += 5) if (r() < 0.45) { c.fillStyle = r() < 0.6 ? "rgba(255,205,120,.8)" : "rgba(120,220,255,.7)"; c.fillRect(v, y, 2, 2.6); }
      x += w + r(0, 3);
    }
    // Hierba a los lados
    g = c.createLinearGradient(0, HORIZONTE, 0, AL);
    g.addColorStop(0, "#1b2b3a"); g.addColorStop(1, "#0c1f1c");
    c.fillStyle = g; c.fillRect(0, HORIZONTE, AN, AL);
    // Gradas con público
    [-1, 1].forEach(function (lado) {
      c.save(); c.translate(180, 0); c.scale(lado, 1);
      for (let fila = 0; fila < 7; fila++) {
        const a = fila / 7, y0 = HORIZONTE - 6 - fila * 4, y1 = 250 - fila * 21;
        c.fillStyle = fila % 2 ? "#2c2a55" : "#24224a";
        c.beginPath(); c.moveTo(34 + fila * 3, y0); c.lineTo(182, y1); c.lineTo(182, y1 + 24); c.lineTo(34 + fila * 3, y0 + 6); c.fill();
        for (let k = 0; k < 40; k++) {
          const t = Math.pow(r(), 0.7), x = 40 + fila * 3 + t * 140, y = y0 + (y1 - y0) * t;
          c.fillStyle = ["#ffb39a", "#ffd23f", "#ff5f9e", "#6fe3ff", "#c9a4ff", "#fff"][Math.floor(r(0, 6))];
          c.globalAlpha = 0.45 + t * 0.4; c.beginPath(); c.arc(x, y + 1, 0.8 + t * 2.4, 0, 7); c.fill(); c.globalAlpha = 1;
        }
      }
      // Valla con anuncios
      c.fillStyle = "#101026"; c.beginPath(); c.moveTo(22, HORIZONTE + 1); c.lineTo(182, 276); c.lineTo(182, 306); c.lineTo(22, HORIZONTE + 6); c.fill();
      c.strokeStyle = "#ff3d8b"; c.lineWidth = 2; c.beginPath(); c.moveTo(22, HORIZONTE + 1); c.lineTo(182, 276); c.stroke();
      c.strokeStyle = "#33f0ff"; c.beginPath(); c.moveTo(22, HORIZONTE + 6); c.lineTo(182, 306); c.stroke();
      c.restore();
    });
    // Asfalto
    g = c.createLinearGradient(0, HORIZONTE, 0, AL);
    g.addColorStop(0, "#3a3656"); g.addColorStop(0.35, "#2b2a3e"); g.addColorStop(1, "#1b1a28");
    c.fillStyle = g; c.beginPath(); c.moveTo(166, HORIZONTE); c.lineTo(194, HORIZONTE); c.lineTo(420, AL); c.lineTo(-60, AL); c.fill();
    c.save(); c.clip();
    for (let i = 0; i < 1500; i++) { const y = HORIZONTE + Math.pow(r(), 0.6) * (AL - HORIZONTE), s = 0.3 + (y - HORIZONTE) / 190; c.fillStyle = r() < 0.5 ? "rgba(255,255,255,.07)" : "rgba(0,0,0,.22)"; c.fillRect(r(0, AN), y, s * 1.6, s); }
    [105, 255].forEach(function (x) { // goma quemada
      [-30, 30].forEach(function (d) { c.fillStyle = "rgba(5,4,12,.42)"; c.beginPath(); c.moveTo(180 + (x + d - 180) * 0.05, HORIZONTE); c.lineTo(x + d - 10, AL); c.lineTo(x + d + 10, AL); c.fill(); });
    });
    c.restore();
    function enPista(x, z) { return [180 + x / z, HORIZONTE + 252 / z]; }
    [-235, 235].forEach(function (x) { // piano rojo y blanco
      for (let k = 0; k < 26; k++) {
        const z0 = 0.85 * Math.pow(1.16, k), z1 = 0.85 * Math.pow(1.16, k + 1), w = x < 0 ? -20 : 20;
        c.fillStyle = k % 2 ? "#f2f2ff" : "#e8304e";
        c.beginPath(); [enPista(x, z0), enPista(x + w, z0), enPista(x + w, z1), enPista(x, z1)].forEach(function (p) { c.lineTo(p[0], p[1]); }); c.fill();
      }
    });
    for (let k = 0; k < 14; k++) { // línea del centro
      const z0 = 0.9 * Math.pow(1.3, k), z1 = z0 * 1.14;
      c.fillStyle = "rgba(255,255,255,.85)"; c.beginPath(); [enPista(-3.5, z0), enPista(3.5, z0), enPista(3.5, z1), enPista(-3.5, z1)].forEach(function (p) { c.lineTo(p[0], p[1]); }); c.fill();
    }
    for (let f = 0; f < 3; f++) for (let k = 0; k < 22; k++) { // línea de salida a cuadros
      const z0 = 1.36 + f * 0.075, z1 = z0 + 0.075, x = -235 + (k * 470) / 22;
      c.fillStyle = (k + f) % 2 ? "#f5f5ff" : "#111120"; c.beginPath(); [enPista(x, z0), enPista(x + 470 / 22, z0), enPista(x + 470 / 22, z1), enPista(x, z1)].forEach(function (p) { c.lineTo(p[0], p[1]); }); c.fill();
    }
  });

  // Arco con el semáforo
  const LUCES = [84, 132, 180, 228, 276];
  const ARCO = Vida.dibujo(AN, 180, function (c) {
    [14, 346].forEach(function (x) { // postes de celosía
      c.strokeStyle = "#5a5f8c"; c.lineWidth = 2.4;
      c.beginPath(); c.moveTo(x - 6, 20); c.lineTo(x - 6, 180); c.moveTo(x + 6, 20); c.lineTo(x + 6, 180); c.stroke();
      c.lineWidth = 1.3; c.beginPath(); for (let y = 22; y < 180; y += 13) { c.moveTo(x - 6, y); c.lineTo(x + 6, y + 13); c.moveTo(x + 6, y); c.lineTo(x - 6, y + 13); } c.stroke();
    });
    let g = c.createLinearGradient(0, 14, 0, 32);
    g.addColorStop(0, "#9aa0cf"); g.addColorStop(1, "#3f436c");
    c.fillStyle = g; c.fillRect(4, 14, 352, 13);
    g = c.createLinearGradient(0, 28, 0, 92);
    g.addColorStop(0, "#33365c"); g.addColorStop(0.15, "#1c1d38"); g.addColorStop(1, "#0a0a1a");
    c.fillStyle = g; Vida.redondo(c, 52, 26, 256, 66, 15); c.fill();
    c.strokeStyle = "#6d72a6"; c.lineWidth = 2; c.stroke();
    [[60, 34], [300, 34], [60, 84], [300, 84]].forEach(function (t) { c.fillStyle = "#8d92c4"; c.beginPath(); c.arc(t[0], t[1], 2, 0, 7); c.fill(); });
    LUCES.forEach(function (x) {
      c.fillStyle = "#04040c"; c.beginPath(); c.arc(x, 59, 20.5, 0, 7); c.fill();
      const q = c.createRadialGradient(x - 5, 53, 2, x, 59, 17);
      q.addColorStop(0, "#3b3b55"); q.addColorStop(1, "#14141f");
      c.fillStyle = q; c.beginPath(); c.arc(x, 59, 17, 0, 7); c.fill();
      c.strokeStyle = "rgba(255,255,255,.2)"; c.lineWidth = 3; c.beginPath(); c.arc(x, 59, 19, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); // visera
    });
  });
  function lampara(rgb) {
    return Vida.dibujo(38, 38, function (c) {
      const col = rgb.split(",").map(Number);
      const g = c.createRadialGradient(15, 14, 1, 19, 19, 17);
      g.addColorStop(0, "#fff"); g.addColorStop(0.3, Vida.css(Vida.tono(col, 0.45))); g.addColorStop(0.75, "rgb(" + rgb + ")"); g.addColorStop(1, Vida.css(Vida.tono(col, -0.35)));
      c.fillStyle = g; c.beginPath(); c.arc(19, 19, 17, 0, 7); c.fill();
      c.strokeStyle = "rgba(0,0,0,.14)"; c.lineWidth = 0.8;
      for (let k = 6; k < 36; k += 4) { c.beginPath(); c.moveTo(k, 4); c.lineTo(k, 34); c.moveTo(4, k); c.lineTo(34, k); c.stroke(); }
    });
  }
  const LAMPARAS = {};
  Object.keys(COLORES).forEach(function (k) { LAMPARAS[k] = lampara(COLORES[k]); });

  /* ---------- Coches (vistos por detrás) ---------- */
  function coche(color) {
    return Vida.dibujo(130, 92, function (c) {
      c.fillStyle = "rgba(0,0,0,.45)"; c.beginPath(); c.ellipse(65, 84, 60, 7, 0, 0, 7); c.fill();
      [[9, 48], [99, 48]].forEach(function (p) { // ruedas
        const g = c.createLinearGradient(p[0], 0, p[0] + 22, 0); g.addColorStop(0, "#07070d"); g.addColorStop(0.5, "#33333f"); g.addColorStop(1, "#07070d");
        c.fillStyle = g; Vida.redondo(c, p[0], p[1], 22, 37, 6); c.fill();
        c.strokeStyle = "rgba(255,255,255,.09)"; c.lineWidth = 1; for (let y = p[1] + 5; y < p[1] + 35; y += 4) { c.beginPath(); c.moveTo(p[0] + 2, y); c.lineTo(p[0] + 20, y); c.stroke(); }
      });
      let g = c.createLinearGradient(0, 12, 0, 74); // carrocería
      g.addColorStop(0, Vida.css(Vida.tono(color, 0.5))); g.addColorStop(0.4, Vida.css(color)); g.addColorStop(1, Vida.css(Vida.tono(color, -0.6)));
      c.fillStyle = g;
      c.beginPath(); c.moveTo(14, 72); c.quadraticCurveTo(8, 46, 24, 41); c.lineTo(38, 18); c.quadraticCurveTo(65, 11, 92, 18); c.lineTo(106, 41); c.quadraticCurveTo(122, 46, 116, 72); c.quadraticCurveTo(65, 80, 14, 72); c.fill();
      c.strokeStyle = Vida.css(Vida.tono(color, -0.7)); c.lineWidth = 1.2; c.stroke();
      g = c.createLinearGradient(0, 18, 0, 40); // luna trasera
      g.addColorStop(0, "#9fd8ff"); g.addColorStop(0.35, "#2b3a66"); g.addColorStop(1, "#0c1026");
      c.fillStyle = g; c.beginPath(); c.moveTo(42, 21); c.quadraticCurveTo(65, 15.5, 88, 21); c.lineTo(98, 39); c.quadraticCurveTo(65, 35, 32, 39); c.fill();
      c.fillStyle = "rgba(255,255,255,.35)"; c.beginPath(); c.moveTo(46, 20); c.lineTo(58, 18); c.lineTo(48, 37); c.lineTo(36, 38); c.fill();
      c.fillStyle = "rgba(255,255,255,.85)"; [[59, 4], [67, 4]].forEach(function (f) { c.fillRect(f[0], 40, f[1], 13); }); // franjas
      g = c.createLinearGradient(0, 30, 0, 41); // alerón
      g.addColorStop(0, Vida.css(Vida.tono(color, 0.6))); g.addColorStop(1, Vida.css(Vida.tono(color, -0.45)));
      c.fillStyle = "#12121f"; c.fillRect(33, 38, 5, 12); c.fillRect(92, 38, 5, 12);
      c.fillStyle = g; Vida.redondo(c, 9, 31, 112, 8.5, 4); c.fill();
      c.fillStyle = "rgba(255,255,255,.5)"; Vida.redondo(c, 13, 32.2, 104, 1.8, 1); c.fill();
      c.fillStyle = "#0a0a14"; Vida.redondo(c, 20, 51, 90, 13, 6); c.fill(); // pilotos
      [[23, 26], [81, 26]].forEach(function (p) { const q = c.createLinearGradient(0, 53, 0, 62); q.addColorStop(0, "#ff9aa6"); q.addColorStop(0.5, "#ff2038"); q.addColorStop(1, "#8d0a1c"); c.fillStyle = q; Vida.redondo(c, p[0], 53, p[1], 9, 4); c.fill(); });
      c.fillStyle = "#e9ecff"; Vida.redondo(c, 52, 53, 26, 9, 2); c.fill();
      c.fillStyle = "#1a1b35"; c.font = "900 7.5px sans-serif"; c.textAlign = "center"; c.fillText("★ 0 ★", 65, 60.4);
      c.fillStyle = "#101019"; Vida.redondo(c, 24, 68, 82, 10, 4); c.fill(); // difusor y escapes
      [44, 86].forEach(function (x) { c.fillStyle = "#9da2c4"; c.beginPath(); c.arc(x, 73, 5, 0, 7); c.fill(); c.fillStyle = "#050509"; c.beginPath(); c.arc(x, 73, 3.4, 0, 7); c.fill(); });
    }, 3);
  }
  const TUYO = coche([255, 61, 139]), RIVAL = coche([60, 190, 240]);

  /* ---------- Estado ---------- */
  let modo = "quieta", t = 0, falsa = null, msRival = 0;
  const tu = { x: -92, d: 0, v: 0, va: false }, el = { x: 92, d: 0, v: 0, va: false };

  function aparcar() { [tu, el].forEach(function (k) { k.d = 0; k.v = 0; k.va = false; }); }
  function poner(m) { modo = m; t = 0; falsa = null; }

  function humareda(k) {
    for (let i = 0; i < 16; i++) particulas.lanzar({ tipo: "humo", x: 180 + k.x + (i % 2 ? 40 : -40) + (Math.random() - 0.5) * 16, y: 420, vx: (Math.random() - 0.5) * 2.6, vy: -Math.random() * 1.1, color: "214,214,240", tam: 5 + Math.random() * 6, vida: 38 + Math.random() * 26, alfa: 0.36, roce: 0.96 });
  }
  function arranca(k) { if (k.va) return; k.va = true; humareda(k); }

  function dibujarCoche(d, k) {
    const z = 1 + k.d;
    if (z > 26) return;
    const s = 1.02 / z, x = 180 + k.x / z, y = HORIZONTE + 252 / z;
    const vibra = Vida.reducido || k.va ? 0 : Math.sin(performance.now() / (modo === "espera" ? 16 : 28)) * 0.5;
    ctx.drawImage(d.c, x - 65 * s, y - 84 * s + vibra, 130 * s, 92 * s);
    const fuerza = modo === "espera" || modo === "quieta" ? 0.75 : 0.4;
    Vida.luz(ctx, x - 29 * s, y - 27 * s, 26 * s, "255,40,60", fuerza);
    Vida.luz(ctx, x + 29 * s, y - 27 * s, 26 * s, "255,40,60", fuerza);
    if (k.va) [-21, 21].forEach(function (e) { Vida.luz(ctx, x + e * s, y - 10 * s, (15 + Math.random() * 9) * s, "255,170,70", 0.9); });
  }

  function dibujar(dt) {
    t += dt * 16.667;
    [tu, el].forEach(function (k) { if (k.va) { k.v += 0.0019 * dt; k.d += k.v * dt; } });
    if (modo === "ya" && t >= msRival) arranca(el);
    if (modo === "quieta" && !Vida.reducido && Math.random() < 0.08 * dt) particulas.lanzar({ tipo: "humo", x: 180 + tu.x + (Math.random() < 0.5 ? -21 : 21), y: 410, vx: (Math.random() - 0.5) * 0.5, vy: -0.3, color: "190,190,215", tam: 3, vida: 40, alfa: 0.2 });

    // Qué color manda ahora
    let color = null, cuantas = 0;
    if (modo === "espera") { color = falsa || "roja"; cuantas = falsa ? 5 : Math.min(5, Math.floor(t / 240) + 1); }
    else if (modo === "ya") { color = "verde"; cuantas = 5; }
    else if (modo === "pronto") { color = "ambar"; cuantas = 5; }

    ctx.save();
    ctx.clearRect(0, 0, AN, AL);
    temblor.aplicar(ctx, dt);
    ctx.drawImage(FONDO.c, 0, 0, AN, AL);
    if (color) { // el color del semáforo baña la pista
      ctx.fillStyle = "rgba(" + COLORES[color] + "," + (color === "verde" ? 0.34 : 0.05 + cuantas * 0.022) + ")";
      ctx.fillRect(-10, -10, AN + 20, AL + 20);
      Vida.luz(ctx, 180, 330, 190, COLORES[color], color === "verde" ? 0.5 : 0.06 * cuantas);
    }
    dibujarCoche(RIVAL, el);
    dibujarCoche(TUYO, tu);
    particulas.actualizar(dt);
    particulas.dibujar(ctx);
    ctx.drawImage(ARCO.c, 0, 0, AN, 180);
    for (let i = 0; i < cuantas; i++) {
      Vida.luz(ctx, LUCES[i], 59, 46, COLORES[color], 0.8);
      Vida.poner(ctx, LAMPARAS[color], LUCES[i], 59);
    }
    ctx.restore();
  }

  Lienzo.bucle(function (dt) { Vida.medir(dt); dibujar(dt); });

  return {
    quieta: function () { poner("quieta"); aparcar(); },
    espera: function () { poner("espera"); aparcar(); particulas.vaciar(); },
    luces: function (cual) { falsa = cual; },
    ya: function (ms) { poner("ya"); msRival = ms; },
    salir: function () { arranca(tu); temblor.dar(5); },
    pronto: function () {
      poner("pronto");
      temblor.dar(8);
      for (let i = 0; i < 14; i++) particulas.lanzar({ tipo: "humo", x: 180 + tu.x + (Math.random() - 0.5) * 30, y: 370, vx: (Math.random() - 0.5) * 1.2, vy: -0.8 - Math.random(), color: "70,66,84", tam: 7, vida: 60, alfa: 0.5 });
    },
  };
})();
