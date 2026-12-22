/* =========================================================
   LA ESCENA DEL AHORCADO
   Un muñeco de trapo, una horca de madera y un cielo que se
   va poniendo de tormenta con cada fallo. Todo en canvas.
     Escena.nueva()      → empieza una palabra
     Escena.fallo(n)     → aparece la pieza número n (1 a 6)
     Escena.ganar()      → se rompe la cuerda y el muñeco salta
     Escena.perder()     → cae el rayo
   ========================================================= */

const Escena = (function () {
  const AN = 360, AL = 230, SUELO = 202;
  const NUDO = { x: 218, y: 36 };   // de dónde cuelga la cuerda
  const CUERDA = 26;
  const lienzo = document.getElementById("dibujo");
  const ctx = Vida.lienzo(lienzo, AN, AL);
  const particulas = Vida.particulas(200);
  const temblor = Vida.temblor();
  const quieto = Vida.reducido;

  /* ---------- Dibujos que se hacen una vez ---------- */

  function monte(c, y, alto, color, semilla, paso) {
    const r = Vida.azar(semilla);
    c.fillStyle = color;
    c.beginPath();
    c.moveTo(-5, AL);
    c.lineTo(-5, y);
    let x = -5;
    while (x < AN + 20) {
      const an = r(paso * 0.7, paso * 1.3);
      c.quadraticCurveTo(x + an / 2, y - r(alto * 0.5, alto) * 2, x + an, y - r(0, alto * 0.3));
      x += an;
    }
    c.lineTo(x, AL);
    c.fill();
  }

  function cielo(tormenta) {
    return Vida.dibujo(AN, AL, function (c) {
      const g = c.createLinearGradient(0, 0, 0, SUELO);
      (tormenta ? [[0, "#0d0c1c"], [0.55, "#2a2745"], [1, "#4b3a52"]] : [[0, "#2b1d62"], [0.45, "#9a3f86"], [0.8, "#ff8f5e"], [1, "#ffd27a"]])
        .forEach(function (p) { g.addColorStop(p[0], p[1]); });
      c.fillStyle = g;
      c.fillRect(0, 0, AN, AL);
      const r = Vida.azar(12);
      for (let i = 0; i < 40; i++) { c.fillStyle = "rgba(255,255,255," + r(0.1, tormenta ? 0.25 : 0.7) + ")"; const s = r(0.6, 1.5); c.fillRect(r(0, AN), r(0, 90), s, s); }
      if (!tormenta) {
        Vida.luz(c, 306, 150, 110, "255,200,120", 0.9);
        c.fillStyle = "#fff0c2";
        c.beginPath(); c.arc(306, 150, 20, 0, 7); c.fill();
      }
      monte(c, 176, 26, tormenta ? "#2b2640" : "#8a3f74", 4, 90);
      monte(c, 190, 18, tormenta ? "#1f1c31" : "#5c2a5e", 17, 64);
      // Pueblecito a lo lejos con ventanas encendidas
      [[16, 13, 17], [33, 11, 23], [48, 15, 14], [282, 13, 16], [299, 10, 22], [313, 15, 15], [332, 12, 19]].forEach(function (k, i) {
        c.fillStyle = tormenta ? "#151324" : "#3a1c4a";
        c.fillRect(k[0], 192 - k[2], k[1], k[2] + 8);
        c.beginPath(); c.moveTo(k[0] - 2, 192 - k[2]); c.lineTo(k[0] + k[1] / 2, 184 - k[2]); c.lineTo(k[0] + k[1] + 2, 192 - k[2]); c.fill();
        c.fillStyle = i % 3 === 1 ? "#ffd98a" : "#ffb648";
        c.fillRect(k[0] + 3, 196 - k[2], 3, 4);
        if (k[1] > 12) c.fillRect(k[0] + 9, 199 - k[2], 3, 4);
      });
    });
  }
  const CIELO = cielo(false), CIELO_MALO = cielo(true);

  function nube(oscura, semilla) {
    return Vida.dibujo(150, 60, function (c) {
      const r = Vida.azar(semilla);
      const claro = oscura ? [92, 90, 122] : [255, 190, 190];
      for (let capa = 0; capa < 2; capa++) for (let i = 0; i < 9; i++) {
        const x = r(28, 122), y = r(24, 38) + (capa ? -3 : 3), t = r(11, 20);
        const g = c.createRadialGradient(x - 4, y - 6, 1, x, y, t);
        const col = Vida.tono(claro, capa ? 0.1 : -0.45);
        g.addColorStop(0, Vida.css(col, 0.95)); g.addColorStop(0.7, Vida.css(col, 0.6)); g.addColorStop(1, Vida.css(col, 0));
        c.fillStyle = g;
        c.beginPath(); c.arc(x, y, t, 0, 7); c.fill();
      }
    }, 1.5);
  }
  const NUBES = [nube(false, 3), nube(false, 8)], NEGRAS = [nube(true, 3), nube(true, 8)];

  // Madera con vetas, nudos y cantos. Se dibuja tumbada
  function madera(largo, grueso, semilla) {
    return Vida.dibujo(largo, grueso, function (c) {
      const g = c.createLinearGradient(0, 0, 0, grueso);
      g.addColorStop(0, "#c98a4e"); g.addColorStop(0.18, "#a3683a"); g.addColorStop(0.75, "#7a4725"); g.addColorStop(1, "#472711");
      c.fillStyle = g;
      Vida.redondo(c, 0, 0, largo, grueso, 2);
      c.fill();
      c.clip();
      const r = Vida.azar(semilla);
      for (let i = 0; i < grueso * 1.3; i++) {
        c.strokeStyle = r() < 0.5 ? "rgba(50,24,8,.38)" : "rgba(255,205,145,.18)";
        c.lineWidth = r(0.4, 1);
        const y = r(0, grueso);
        c.beginPath(); c.moveTo(0, y);
        for (let x = 0; x <= largo; x += 14) c.lineTo(x, y + Math.sin(x / 20 + i) * 0.9);
        c.stroke();
      }
      for (let i = 0; i < largo / 50; i++) {
        const x = r(10, largo - 10), y = r(3, grueso - 3);
        c.fillStyle = "#4a2811"; c.beginPath(); c.ellipse(x, y, 4, 2, 0, 0, 7); c.fill();
        c.strokeStyle = "rgba(50,24,8,.5)"; c.beginPath(); c.ellipse(x, y, 6.5, 3.4, 0, 0, 7); c.stroke();
      }
    });
  }
  const POSTE = madera(182, 13, 5), VIGA = madera(140, 12, 9), PUNTAL = madera(58, 8, 2);
  const PASTO = Vida.dibujo(AN, 40, function (c) {
    const g = c.createLinearGradient(0, 6, 0, 40);
    g.addColorStop(0, "#3f7a3c"); g.addColorStop(0.4, "#214f2e"); g.addColorStop(1, "#0f2a1d");
    c.fillStyle = g;
    c.beginPath(); c.moveTo(0, 40); c.lineTo(0, 14);
    c.quadraticCurveTo(AN * 0.45, 4, AN, 13); c.lineTo(AN, 40); c.fill();
    const r = Vida.azar(6);
    for (let i = 0; i < 330; i++) {
      const x = r(0, AN), y = 12 + r(0, 24) - Math.sin((x / AN) * 3) * 4;
      c.strokeStyle = ["#5fa84a", "#2f6b35", "#86c65c", "#1d4529"][Math.floor(r(0, 4))];
      c.lineWidth = r(0.7, 1.4);
      c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + r(-2, 2), y - 4, x + r(-4, 4), y - r(5, 10)); c.stroke();
    }
  });

  // --- El muñeco ---
  function tela(c, color, x, y, an, al, r) {
    const g = c.createLinearGradient(x, y, x + an, y + al * 0.5);
    g.addColorStop(0, Vida.css(Vida.tono(color, 0.3))); g.addColorStop(0.5, Vida.css(color)); g.addColorStop(1, Vida.css(Vida.tono(color, -0.45)));
    c.fillStyle = g;
    Vida.redondo(c, x, y, an, al, r);
    c.fill();
    c.save(); c.clip();
    for (let k = 0; k < an + al; k += 2.4) { // trama
      c.strokeStyle = "rgba(0,0,0,.08)"; c.lineWidth = 0.6;
      c.beginPath(); c.moveTo(x + k, y); c.lineTo(x + k - al, y + al); c.moveTo(x + an - k, y); c.lineTo(x + an - k + al, y + al); c.stroke();
    }
    c.restore();
    c.strokeStyle = "rgba(40,20,10,.55)"; c.lineWidth = 1; Vida.redondo(c, x, y, an, al, r); c.stroke();
  }
  function paja(c, x, y, hacia, semilla) {
    const r = Vida.azar(semilla);
    for (let i = 0; i < 11; i++) {
      c.strokeStyle = r() < 0.5 ? "#ffd76a" : "#d79f38"; c.lineWidth = 1.2;
      c.beginPath(); c.moveTo(x + r(-3, 3), y); c.lineTo(x + r(-5.5, 5.5), y + hacia * r(4, 8.5)); c.stroke();
    }
  }
  function cabeza(cara) {
    return Vida.dibujo(50, 56, function (c) {
      paja(c, 25, 47, 1, 3);
      const g = c.createRadialGradient(19, 20, 3, 25, 28, 24);
      g.addColorStop(0, "#f4d8a4"); g.addColorStop(0.6, "#d4a867"); g.addColorStop(1, "#8a6233");
      c.fillStyle = g;
      c.beginPath(); c.ellipse(25, 28, 17.5, 19.5, 0, 0, 7); c.fill();
      c.save(); c.clip();
      for (let k = -20; k < 80; k += 2.6) { c.strokeStyle = "rgba(90,55,20,.14)"; c.lineWidth = 0.7; c.beginPath(); c.moveTo(k, 0); c.lineTo(k - 6, 56); c.moveTo(0, k); c.lineTo(50, k + 5); c.stroke(); }
      c.restore();
      c.strokeStyle = "rgba(60,32,10,.6)"; c.lineWidth = 1.1; c.beginPath(); c.ellipse(25, 28, 17.5, 19.5, 0, 0, 7); c.stroke();
      // Gorro de lana
      c.fillStyle = "#c2334d"; c.beginPath(); c.moveTo(7.5, 21); c.quadraticCurveTo(12, 2, 27, 4); c.quadraticCurveTo(40, 6, 42.5, 21); c.closePath(); c.fill();
      c.fillStyle = "rgba(255,255,255,.18)"; c.beginPath(); c.ellipse(19, 12, 6, 4, -0.6, 0, 7); c.fill();
      c.fillStyle = "#ffe9d6"; Vida.redondo(c, 6, 18, 38, 6, 3); c.fill();
      c.beginPath(); c.arc(27, 4, 3.8, 0, 7); c.fill();
      // Mofletes
      c.fillStyle = "rgba(240,90,90,.35)"; c.beginPath(); c.arc(14, 36, 3.6, 0, 7); c.arc(36, 36, 3.6, 0, 7); c.fill();
      c.strokeStyle = c.fillStyle = "#2a1408"; c.lineCap = "round"; c.lineWidth = 1.9;
      if (cara === "feliz") {
        c.beginPath(); c.arc(18, 31, 3, Math.PI, 0); c.stroke(); c.beginPath(); c.arc(32, 31, 3, Math.PI, 0); c.stroke();
        c.fillStyle = "#5e1420"; c.beginPath(); c.arc(25, 36, 6, 0, Math.PI); c.fill();
      } else if (cara === "mal") {
        [18, 32].forEach(function (x) { c.beginPath(); c.moveTo(x - 3, 27); c.lineTo(x + 3, 33); c.moveTo(x + 3, 27); c.lineTo(x - 3, 33); c.stroke(); });
        c.beginPath(); c.arc(25, 44, 5, Math.PI * 1.15, Math.PI * 1.85); c.stroke();
      } else {
        const miedo = cara === "miedo";
        [18, 32].forEach(function (x) { // botones por ojos
          c.fillStyle = miedo ? "#fff" : "#2a1408"; c.beginPath(); c.arc(x, 30, miedo ? 4.6 : 3.2, 0, 7); c.fill();
          c.fillStyle = miedo ? "#2a1408" : "#fff"; c.beginPath(); c.arc(x + (miedo ? 0 : 1), miedo ? 30.5 : 29, miedo ? 1.8 : 1, 0, 7); c.fill();
        });
        if (miedo) { c.beginPath(); c.moveTo(18, 40); [21, 24, 27, 30, 32].forEach(function (x, i) { c.lineTo(x, i % 2 ? 40 : 38); }); c.stroke(); c.fillStyle = "#7fd8ff"; c.beginPath(); c.ellipse(41, 29, 2, 3.4, 0, 0, 7); c.fill(); }
        else { c.beginPath(); c.moveTo(20, 40); c.lineTo(30, 39); c.stroke(); [22, 25, 28].forEach(function (x) { c.lineWidth = 1; c.beginPath(); c.moveTo(x, 37.6); c.lineTo(x, 42); c.stroke(); }); }
      }
    }, 3);
  }
  const CARAS = { normal: cabeza("normal"), miedo: cabeza("miedo"), mal: cabeza("mal"), feliz: cabeza("feliz") };
  const CUERPO = Vida.dibujo(34, 48, function (c) {
    tela(c, [58, 116, 196], 4, 3, 26, 41, 7);
    c.fillStyle = "#f2b13c"; c.save(); c.translate(12, 28); c.rotate(-0.15); c.fillRect(-4.5, -4.5, 10, 10); c.restore();
    c.strokeStyle = "#5a3410"; c.lineWidth = 0.9; [[7, 23], [7, 27], [7, 31], [18, 23], [18, 27], [18, 31]].forEach(function (p) { c.beginPath(); c.moveTo(p[0] - 1.6, p[1]); c.lineTo(p[0] + 1.6, p[1]); c.stroke(); });
    [11, 19].forEach(function (y) { c.fillStyle = "#ffe9b8"; c.beginPath(); c.arc(22, y, 2.1, 0, 7); c.fill(); });
    c.fillStyle = "#5b371a"; c.fillRect(4, 38, 26, 4.5); c.fillStyle = "#ffd45e"; c.fillRect(14.5, 37.5, 6, 5.5); // cinturón
  }, 3);
  const BRAZO = Vida.dibujo(18, 44, function (c) { paja(c, 9, 33, 1, 8); tela(c, [58, 116, 196], 4, 2, 10, 32, 5); }, 3);
  const PIERNA = Vida.dibujo(20, 46, function (c) { paja(c, 9, 32, 1, 4); tela(c, [120, 82, 52], 3.5, 2, 11, 31, 4); c.fillStyle = "#33231a"; Vida.redondo(c, 2.5, 36, 15, 7, 3); c.fill(); c.fillStyle = "rgba(255,255,255,.2)"; c.fillRect(4, 37, 8, 1.4); }, 3);
  const CUERVO = [0, 1].map(function (pico) {
    return Vida.dibujo(26, 20, function (c) {
      c.shadowColor = "rgba(200,200,255,.9)"; c.shadowBlur = 5; // filo de luz para que se vean de noche
      c.fillStyle = "#3a3658"; c.beginPath(); c.ellipse(12, 11, 8, 5, -0.25, 0, 7); c.fill();
      c.beginPath(); c.moveTo(6, 12); c.lineTo(0, 16); c.lineTo(8, 15); c.fill();
      c.beginPath(); c.arc(19, 6, 4, 0, 7); c.fill();
      c.fillStyle = "#f0a53a"; c.beginPath(); c.moveTo(22, 5); c.lineTo(26, 6.5 - pico); c.lineTo(22, 7); if (pico) { c.lineTo(26, 9); c.lineTo(21, 8.4); } c.fill();
      c.fillStyle = "#ff5a5a"; c.beginPath(); c.arc(20, 5, 1, 0, 7); c.fill();
      c.strokeStyle = "#f0a53a"; c.lineWidth = 1; c.beginPath(); c.moveTo(11, 15); c.lineTo(11, 19); c.moveTo(14, 15); c.lineTo(14, 19); c.stroke();
    });
  });

  /* ---------- Estado ---------- */
  let piezas, fallos, fase, angulo, giro, miembros, tormenta, rayo, dibujoRayo, cuervos, caidaY, caidaV, tFase, tiempo = 0;
  const gotas = Array.from({ length: 70 }, function () { return { x: Math.random() * 420, y: Math.random() * AL, v: 6 + Math.random() * 4 }; });

  function nueva() {
    piezas = [0, 0, 0, 0, 0, 0]; // cuánto ha aparecido cada una (0 a 1)
    fallos = 0;
    fase = "juego"; // "juego", "ganar", "perder"
    angulo = 0.05; giro = 0;
    miembros = [0, 1, 2, 3].map(function () { return { a: 0, v: 0 }; });
    tormenta = tormenta || 0;
    rayo = 0;
    cuervos = [];
    caidaY = 0; caidaV = 0; tFase = 0;
  }

  function hacerRayo(fuerza) {
    rayo = quieto ? 0 : fuerza;
    let x = 60 + Math.random() * 240, y = 0;
    dibujoRayo = [[x, y]];
    while (y < 175) { x += (Math.random() - 0.5) * 38; y += 12 + Math.random() * 18; dibujoRayo.push([x, y]); }
  }

  function fallo(n) {
    fallos = n;
    giro += (n % 2 ? 1 : -1) * 0.055;
    temblor.dar(3 + n);
    if (n >= 3) hacerRayo(0.4 + n * 0.1);
    if (n === 2 || n === 4) cuervos.push({ x: n === 2 ? 128 : 168, t: 0 });
    for (let i = 0; i < 12; i++) particulas.lanzar({ tipo: "trozo", x: NUDO.x + (Math.random() - 0.5) * 30, y: 70 + Math.random() * 60, vx: (Math.random() - 0.5) * 3, vy: -Math.random() * 2, gravedad: 0.12, color: "255,210,100", tam: 2 + Math.random() * 2.5, vida: 40 });
  }

  function ganar() {
    fase = "ganar"; tFase = 0; fallos = 6;
    particulas.explotar(NUDO.x, NUDO.y + 14, 22, "255,225,150", 4);
    cuervos.forEach(function (k) { k.vuela = 1; });
  }

  function perder() {
    fase = "perder"; tFase = 0;
    hacerRayo(1);
    giro += 0.09;
    temblor.dar(12);
  }

  /* ---------- Movimiento ---------- */
  function actualizar(dt) {
    tiempo += dt;
    tFase += dt;
    const quiere = fase === "ganar" ? 0 : fase === "perder" ? 1 : fallos / 6;
    tormenta += (quiere - tormenta) * (1 - Math.pow(0.95, dt));
    for (let i = 0; i < 6; i++) if (i < fallos && piezas[i] < 1) piezas[i] = Math.min(1, piezas[i] + dt * (fase === "ganar" ? 0.12 : 0.055));
    if (rayo > 0) rayo = Math.max(0, rayo - dt * 0.035);
    // Péndulo con un poco de viento
    let empuje = -angulo * 0.012;
    if (!quieto) empuje += Math.sin(tiempo / 47) * 0.0005 * (1 + tormenta * 3);
    if (fase === "ganar") {
      angulo *= Math.pow(0.85, dt); giro = 0;
      if (tFase > 14 || quieto) {
        caidaV += 0.45 * dt;
        caidaY += caidaV * dt;
        const tope = SUELO - 187;
        if (caidaY >= tope) {
          if (caidaV > 1.5) for (let i = 0; i < 6; i++) particulas.lanzar({ tipo: "humo", x: NUDO.x + (Math.random() - 0.5) * 34, y: SUELO, vx: (Math.random() - 0.5) * 3, vy: -Math.random(), color: "230,220,190", tam: 3, vida: 26, alfa: 0.4 });
          caidaY = tope;
          caidaV = quieto ? 0 : -4.6; // ¡salta de alegría!
        }
      }
    } else {
      giro += empuje * dt;
      giro *= Math.pow(0.985, dt);
      angulo += giro * dt;
    }
    // Brazos y piernas van un poco por detrás del cuerpo
    const alegre = fase === "ganar" && tFase > 8;
    miembros.forEach(function (m, i) {
      const lado = i % 2 ? 1 : -1;
      const reposo = alegre ? (i < 2 ? lado * -2.45 + Math.sin(tiempo / 5 + i) * 0.28 : lado * -(caidaV < 0 ? 0.5 : 0.18)) : lado * -(i < 2 ? 0.34 : 0.14);
      m.v += ((reposo - m.a) * 0.045 - giro * 0.6) * dt;
      m.v *= Math.pow(0.9, dt);
      m.a += m.v * dt;
    });
    cuervos.forEach(function (k) { k.t += dt; if (k.vuela) k.vuela += dt; });
    particulas.actualizar(dt);
  }

  /* ---------- Pintar ---------- */
  function rebote(t) { return t >= 1 ? 1 : 1 + 2.7 * Math.pow(t - 1, 3) + 1.7 * Math.pow(t - 1, 2); }
  function pieza(d, i, x, y, giroP, arriba) { // cuelga de su punto de arriba
    if (piezas[i] <= 0) return;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(giroP);
    const s = quieto ? 1 : Math.max(0.01, rebote(piezas[i]));
    ctx.scale(s, s);
    ctx.drawImage(d.c, -d.ancho / 2, -arriba, d.ancho, d.alto);
    ctx.restore();
  }

  function cuerda(x1, y1, x2, y2) {
    ctx.lineCap = "round";
    ctx.strokeStyle = "#4a3014"; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    ctx.strokeStyle = "#d9b476"; ctx.lineWidth = 3.4; ctx.stroke();
    ctx.strokeStyle = "rgba(80,48,16,.75)"; ctx.lineWidth = 1;
    const largo = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / largo, uy = (y2 - y1) / largo;
    for (let k = 2; k < largo; k += 4) { const x = x1 + ux * k, y = y1 + uy * k; ctx.beginPath(); ctx.moveTo(x - 1.8, y + 1.2); ctx.lineTo(x + 1.8, y - 1.2); ctx.stroke(); }
  }

  function muneco() {
    const suelto = fase === "ganar" && (tFase > 14 || quieto);
    ctx.save();
    ctx.translate(NUDO.x, NUDO.y);
    // Lo que queda de la cuerda
    if (suelto) cuerda(0, 0, Math.sin(tiempo / 16) * 2, 12);
    ctx.translate(0, suelto ? caidaY : 0);
    ctx.rotate(angulo);
    if (!suelto) cuerda(0, 0, 0, CUERDA + (piezas[0] ? 4 : 0));
    if (!piezas[0] && !suelto) { // lazo vacío
      ctx.strokeStyle = "#4a3014"; ctx.lineWidth = 5; ctx.beginPath(); ctx.ellipse(0, CUERDA + 15, 11, 15, 0, 0, 7); ctx.stroke();
      ctx.strokeStyle = "#d9b476"; ctx.lineWidth = 3.2; ctx.stroke();
      ctx.fillStyle = "#c79d5c"; Vida.redondo(ctx, -4, CUERDA - 9, 8, 13, 2); ctx.fill();
      ctx.strokeStyle = "rgba(80,48,16,.8)"; ctx.lineWidth = 1; for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.moveTo(-4, CUERDA - 6 + k * 3); ctx.lineTo(4, CUERDA - 7 + k * 3); ctx.stroke(); }
    }
    pieza(PIERNA, 4, -6.5, 108, miembros[2].a, 4);
    pieza(PIERNA, 5, 6.5, 108, miembros[3].a, 4);
    pieza(BRAZO, 2, -11, 74, miembros[0].a, 4);
    pieza(BRAZO, 3, 11, 74, miembros[1].a, 4);
    pieza(CUERPO, 1, 0, 67, 0, 1);
    const cara = fase === "ganar" ? "feliz" : fase === "perder" ? "mal" : fallos >= 4 ? "miedo" : "normal";
    const tiembla = cara === "miedo" && !quieto ? Math.sin(tiempo * 1.7) * 0.7 : 0;
    pieza(CARAS[cara], 0, tiembla, 26, -angulo * 0.4 - giro * 2, 4);
    if (!suelto && piezas[0]) { ctx.strokeStyle = "#4a3014"; ctx.lineWidth = 5.4; ctx.beginPath(); ctx.moveTo(-10, 68); ctx.quadraticCurveTo(0, 74, 10, 68); ctx.stroke(); ctx.strokeStyle = "#d9b476"; ctx.lineWidth = 3.4; ctx.stroke(); }
    ctx.restore();
  }

  function dibujar(dt) {
    ctx.save();
    ctx.clearRect(0, 0, AN, AL);
    temblor.aplicar(ctx, dt);
    ctx.drawImage(CIELO.c, 0, 0, AN, AL);
    ctx.globalAlpha = Math.min(1, tormenta);
    ctx.drawImage(CIELO_MALO.c, 0, 0, AN, AL);
    ctx.globalAlpha = 1;
    if (rayo > 0 && dibujoRayo) {
      ctx.fillStyle = "rgba(190,200,255," + rayo * 0.3 + ")"; // luz suave, sin parpadeos
      ctx.fillRect(0, 0, AN, AL);
      ctx.lineJoin = "round";
      [["rgba(150,170,255," + rayo * 0.45 + ")", 8], ["rgba(255,255,255," + Math.min(1, rayo * 1.4) + ")", 2.2]].forEach(function (k) {
        ctx.strokeStyle = k[0]; ctx.lineWidth = k[1]; ctx.beginPath();
        dibujoRayo.forEach(function (p) { ctx.lineTo(p[0], p[1]); });
        ctx.stroke();
      });
    }
    for (let i = 0; i < 4; i++) { // nubes: se vuelven negras
      const x = ((i * 118 + (quieto ? 0 : tiempo * (0.1 + i * 0.04))) % 520) - 80, y = 24 + (i % 3) * 17;
      ctx.globalAlpha = 0.75 * (1 - tormenta);
      Vida.poner(ctx, NUBES[i % 2], x, y);
      ctx.globalAlpha = Math.min(1, tormenta * 1.3);
      Vida.poner(ctx, NEGRAS[i % 2], x, y - 4, 0, 1.25);
    }
    ctx.globalAlpha = 1;
    // Suelo, sombra y horca
    ctx.drawImage(PASTO.c, 0, AL - 40, AN, 40);
    ctx.fillStyle = "rgba(0,0,0,.35)";
    ctx.beginPath(); ctx.ellipse(116, SUELO + 2, 34, 5, 0, 0, 7); ctx.fill();
    if (piezas[1]) { const lejos = Math.min(1, Math.max(0.35, 1 - (SUELO - 187 - caidaY) / 60)); ctx.fillStyle = "rgba(0,0,0," + 0.32 * lejos + ")"; ctx.beginPath(); ctx.ellipse(NUDO.x + Math.sin(angulo) * 150, SUELO + 3, 24 * lejos, 4, 0, 0, 7); ctx.fill(); }
    Vida.poner(ctx, POSTE, 112, SUELO - 88, Math.PI / 2);
    Vida.poner(ctx, PUNTAL, 134, 50, -Math.PI / 4);
    Vida.poner(ctx, VIGA, 166, 28);
    [[112, 24], [112, 33], [155, 28]].forEach(function (t) { ctx.fillStyle = "#1d1712"; ctx.beginPath(); ctx.arc(t[0], t[1], 2, 0, 7); ctx.fill(); ctx.fillStyle = "#b9b3a8"; ctx.beginPath(); ctx.arc(t[0] - 0.5, t[1] - 0.6, 1.1, 0, 7); ctx.fill(); });
    ctx.strokeStyle = "#4a3014"; ctx.lineWidth = 5; ctx.strokeRect(NUDO.x - 3, 20, 6, 16); ctx.strokeStyle = "#d9b476"; ctx.lineWidth = 3; ctx.strokeRect(NUDO.x - 3, 20, 6, 16); // vueltas de la cuerda
    cuervos.forEach(function (k, i) {
      const llega = quieto ? 1 : Math.min(1, k.t / 40), v = k.vuela || 0;
      const x = k.x - (1 - llega) * 150 + v * 3, y = 13 - (1 - llega) * 40 - v * 1.6;
      if (y < -20) return;
      const aletea = llega < 1 || v;
      Vida.poner(ctx, CUERVO[Math.floor(tiempo / 50 + i) % 5 === 0 ? 1 : 0], x, y + (aletea ? Math.sin(tiempo / 2) * 2 : 0), aletea ? -0.2 : 0);
    });
    muneco();
    particulas.dibujar(ctx);
    // Lluvia
    if (tormenta > 0.45 && !quieto) {
      ctx.strokeStyle = "rgba(190,210,255," + (tormenta - 0.4) * 0.75 + ")"; ctx.lineWidth = 1; ctx.beginPath();
      gotas.forEach(function (g) { g.y += g.v * dt; g.x -= g.v * 0.2 * dt; if (g.y > AL) { g.y = -10; g.x = Math.random() * 420; } ctx.moveTo(g.x, g.y); ctx.lineTo(g.x - 1.8, g.y + 9); });
      ctx.stroke();
    }
    const v = ctx.createRadialGradient(AN / 2, AL / 2, 90, AN / 2, AL / 2, 225); // bordes oscuros
    v.addColorStop(0, "rgba(5,3,18,0)"); v.addColorStop(1, "rgba(5,3,18,.6)");
    ctx.fillStyle = v; ctx.fillRect(-10, -10, AN + 20, AL + 20);
    ctx.restore();
  }

  nueva();
  Lienzo.bucle(function (dt) { Vida.medir(dt); actualizar(dt); dibujar(dt); });

  return { nueva: nueva, fallo: fallo, ganar: ganar, perder: perder };
})();
