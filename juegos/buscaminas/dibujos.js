/* =========================================================
   DIBUJOS DEL BUSCAMINAS
   Losas de piedra, tierra, banderas, minas, cráteres y flores.
   Se pintan una vez en canvas y pasan al CSS (--losa-1, --mina…).
   Polvo: terrones, humo y fuego encima del tablero.
   ========================================================= */

(function () {
  const TAU = Math.PI * 2;
  const raiz = document.documentElement.style;

  // Tierra oscura con piedrecitas y raíces (fondo de todo el campo)
  raiz.setProperty("--tierra", Vida.textura(320, 320, function (c, an, al) {
    const r = Vida.azar(31);
    c.fillStyle = "#3c2a20";
    c.fillRect(0, 0, an, al);
    for (let i = 0; i < 60; i++) {
      const x = r(0, an), y = r(0, al), t = r(20, 60), g = c.createRadialGradient(x, y, 0, x, y, t);
      const o = r() < 0.5;
      g.addColorStop(0, o ? "rgba(18,10,8,.3)" : "rgba(120,82,56,.2)");
      g.addColorStop(1, "rgba(0,0,0,0)");
      c.fillStyle = g;
      c.fillRect(x - t, y - t, t * 2, t * 2);
    }
    Vida.grano(c, an, al, 2600, "rgba(190,140,100,.22)", "rgba(10,5,3,.35)", 2, 9);
    for (let i = 0; i < 70; i++) {
      const x = r(0, an), y = r(0, al), t = r(1.5, 4), v = Math.round(r(95, 150));
      c.fillStyle = "rgba(0,0,0,.4)"; c.beginPath(); c.ellipse(x + 1, y + 1.5, t, t * 0.75, 0, 0, TAU); c.fill();
      c.fillStyle = "rgb(" + v + "," + (v - 12) + "," + (v - 20) + ")"; c.beginPath(); c.ellipse(x, y, t, t * 0.7, r(0, 3), 0, TAU); c.fill();
      c.fillStyle = "rgba(255,255,255,.25)"; c.beginPath(); c.ellipse(x - t * 0.3, y - t * 0.3, t * 0.4, t * 0.2, 0, 0, TAU); c.fill();
    }
  }, 1.5));

  // Cuatro losas distintas para que el suelo no parezca copiado
  function losa(semilla, base) {
    return Vida.textura(48, 48, function (c, an, al) {
      const r = Vida.azar(semilla);
      const g = c.createLinearGradient(0, 0, an, al);
      g.addColorStop(0, Vida.css(Vida.tono(base, 0.2)));
      g.addColorStop(1, Vida.css(Vida.tono(base, -0.22)));
      Vida.redondo(c, 0.5, 0.5, an - 1, al - 1, 7);
      c.save();
      c.clip();
      c.fillStyle = g;
      c.fillRect(0, 0, an, al);
      for (let i = 0; i < 7; i++) { // manchas
        c.fillStyle = r() < 0.5 ? "rgba(255,255,255,.07)" : "rgba(10,8,40,.1)";
        c.beginPath(); c.ellipse(r(0, an), r(0, al), r(4, 13), r(3, 8), r(0, 3), 0, TAU); c.fill();
      }
      Vida.grano(c, an, al, 170, "rgba(255,255,255,.2)", "rgba(10,8,30,.28)", 1.3, semilla);
      // grieta: un trazo oscuro y otro claro al lado
      if (semilla % 3) {
        const p = [[r(8, 40), 0]];
        for (let i = 0; i < 4; i++) p.push([p[i][0] + r(-9, 9), p[i][1] + r(4, 9)]);
        [["rgba(12,10,40,.6)", 0, 1.3], ["rgba(255,255,255,.22)", 1.1, 0.8]].forEach(function (k) {
          c.strokeStyle = k[0]; c.lineWidth = k[2]; c.beginPath();
          p.forEach(function (q) { c.lineTo(q[0] + k[1], q[1]); });
          c.stroke();
        });
      }
      if (semilla % 2) { // musgo en una esquina
        const ex = semilla % 4 === 1 ? 0 : an;
        for (let i = 0; i < 46; i++) {
          c.fillStyle = "rgba(" + Math.round(r(60, 110)) + "," + Math.round(r(150, 205)) + "," + Math.round(r(90, 130)) + ",.6)";
          c.beginPath(); c.arc(ex + (ex ? -1 : 1) * Math.abs(r(-13, 13)), al - Math.abs(r(-9, 9)), r(0.8, 2.3), 0, TAU); c.fill();
        }
      }
      // bisel
      c.lineWidth = 4;
      c.strokeStyle = "rgba(255,255,255,.42)"; c.beginPath(); c.moveTo(1, al - 5); c.lineTo(1, 1); c.lineTo(an - 5, 1); c.stroke();
      c.lineWidth = 6;
      c.strokeStyle = "rgba(10,6,40,.42)"; c.beginPath(); c.moveTo(5, al - 1); c.lineTo(an - 1, al - 1); c.lineTo(an - 1, 5); c.stroke();
      c.restore();
    });
  }
  [[3, [124, 120, 178]], [8, [114, 111, 168]], [5, [132, 126, 184]], [10, [119, 118, 180]]].forEach(function (d, i) { raiz.setProperty("--losa-" + (i + 1), losa(d[0], d[1])); });

  // Bandera que ondea, con su palo clavado
  raiz.setProperty("--bandera", Vida.textura(48, 48, function (c) {
    c.fillStyle = "rgba(0,0,0,.4)"; c.beginPath(); c.ellipse(21, 42, 12, 3, 0, 0, TAU); c.fill();
    let g = c.createLinearGradient(14, 0, 19, 0);
    g.addColorStop(0, "#fff3d8"); g.addColorStop(1, "#8d6a44");
    c.fillStyle = g; Vida.redondo(c, 14, 5, 4.6, 37, 2.3); c.fill();
    g = c.createLinearGradient(18, 0, 43, 0);
    g.addColorStop(0, "#ff5a6e"); g.addColorStop(0.35, "#ff8a5c"); g.addColorStop(0.6, "#e5223d"); g.addColorStop(1, "#ff6a58");
    c.fillStyle = g;
    c.beginPath(); c.moveTo(18, 7); c.bezierCurveTo(26, 3, 32, 12, 43, 8); c.lineTo(37.5, 16); c.lineTo(43, 25); c.bezierCurveTo(32, 29, 26, 20, 18, 25); c.closePath(); c.fill();
    c.strokeStyle = "rgba(80,0,20,.55)"; c.lineWidth = 1.2; c.stroke();
    c.fillStyle = "#ffd23f"; c.beginPath(); c.arc(16.3, 5, 3.4, 0, TAU); c.fill();
  }));

  // Mina de metal con pinchos y piloto rojo
  raiz.setProperty("--mina", Vida.textura(48, 48, function (c) {
    c.translate(24, 25);
    c.fillStyle = "rgba(0,0,0,.45)"; c.beginPath(); c.ellipse(1, 15, 15, 4, 0, 0, TAU); c.fill();
    for (let i = 0; i < 8; i++) {
      c.save(); c.rotate((i * TAU) / 8);
      const g = c.createLinearGradient(-3, 0, 3, 0);
      g.addColorStop(0, "#d6dcf2"); g.addColorStop(1, "#4a4d6c");
      c.fillStyle = g; c.beginPath(); c.moveTo(-3.4, -11); c.lineTo(-1.6, -20); c.lineTo(1.6, -20); c.lineTo(3.4, -11); c.fill();
      c.restore();
    }
    const g = c.createRadialGradient(-5, -6, 1, 0, 0, 15);
    g.addColorStop(0, "#aab0d2"); g.addColorStop(0.3, "#565a80"); g.addColorStop(1, "#15152a");
    c.fillStyle = g; c.beginPath(); c.arc(0, 0, 14, 0, TAU); c.fill();
    c.strokeStyle = "rgba(0,0,0,.45)"; c.lineWidth = 1.4; c.beginPath(); c.ellipse(0, 0, 14, 4.5, 0, 0, TAU); c.stroke();
    Vida.luz(c, 0, 0, 13, "255,60,70", 0.9);
    c.fillStyle = "#ff4354"; c.beginPath(); c.arc(0, 0, 4.2, 0, TAU); c.fill();
    c.fillStyle = "rgba(255,255,255,.85)"; c.beginPath(); c.arc(-1.4, -1.5, 1.3, 0, TAU); c.fill();
  }));

  raiz.setProperty("--crater", Vida.textura(48, 48, function (c) {
    const r = Vida.azar(12);
    const g = c.createRadialGradient(24, 25, 2, 24, 24, 24);
    g.addColorStop(0, "#ffb347"); g.addColorStop(0.16, "#e0431c"); g.addColorStop(0.4, "#2a120c"); g.addColorStop(0.72, "rgba(12,6,5,.92)"); g.addColorStop(1, "rgba(12,6,5,0)");
    c.fillStyle = g;
    c.beginPath();
    for (let i = 0; i <= 22; i++) { const a = (i / 22) * TAU, d = i % 2 ? r(20, 24) : r(15, 19); c.lineTo(24 + Math.cos(a) * d, 24 + Math.sin(a) * d); }
    c.fill();
    for (let i = 0; i < 16; i++) { c.fillStyle = r() < 0.4 ? "#ff8a3c" : "#120806"; c.beginPath(); c.arc(24 + r(-15, 15), 24 + r(-15, 15), r(0.6, 1.9), 0, TAU); c.fill(); }
  }));

  function flor(petalos, color, centro) {
    return Vida.textura(48, 48, function (c) {
      c.strokeStyle = "#3fae5a"; c.lineWidth = 2.6; c.lineCap = "round";
      c.beginPath(); c.moveTo(24, 43); c.quadraticCurveTo(22, 34, 24, 23); c.stroke();
      c.fillStyle = "#54cf70"; c.beginPath(); c.ellipse(30, 35, 6.5, 2.8, -0.6, 0, TAU); c.fill();
      for (let i = 0; i < petalos; i++) {
        c.save(); c.translate(24, 19); c.rotate((i * TAU) / petalos);
        c.fillStyle = Vida.css(i % 2 ? color : Vida.tono(color, 0.22));
        c.beginPath(); c.ellipse(0, -7.5, 4.3, 7, 0, 0, TAU); c.fill(); c.restore();
      }
      c.fillStyle = centro; c.beginPath(); c.arc(24, 19, 4.4, 0, TAU); c.fill();
      c.fillStyle = "rgba(255,255,255,.6)"; c.beginPath(); c.arc(22.8, 17.8, 1.4, 0, TAU); c.fill();
    });
  }
  raiz.setProperty("--flor-1", flor(6, [255, 92, 156], "#ffd23f"));
  raiz.setProperty("--flor-2", flor(5, [120, 190, 255], "#fff2b0"));
  raiz.setProperty("--flor-3", flor(7, [255, 205, 80], "#e8683a"));

  // Pala (para el botón Cavar)
  raiz.setProperty("--pala", Vida.textura(48, 48, function (c) {
    c.translate(24, 24); c.rotate(0.75);
    let g = c.createLinearGradient(-3, 0, 3, 0);
    g.addColorStop(0, "#e0a868"); g.addColorStop(1, "#7a4a22");
    c.fillStyle = g; Vida.redondo(c, -2.6, -20, 5.2, 27, 2); c.fill();
    c.strokeStyle = "#e0a868"; c.lineWidth = 4; c.lineCap = "round"; c.beginPath(); c.moveTo(-6, -20); c.lineTo(6, -20); c.stroke();
    g = c.createLinearGradient(-9, 0, 9, 0);
    g.addColorStop(0, "#f2f5ff"); g.addColorStop(0.5, "#aab2d0"); g.addColorStop(1, "#666c90");
    c.fillStyle = g; c.beginPath(); c.moveTo(-8, 3); c.lineTo(8, 3); c.quadraticCurveTo(9, 16, 0, 22); c.quadraticCurveTo(-9, 16, -8, 3); c.fill();
  }));
})();

/* ---------- Terrones, humo y fuego (solo se mueve cuando hace falta) ---------- */

const Polvo = (function () {
  const MARGEN = 40; // el lienzo sale un poco del tablero para que nada se corte
  const canvas = document.getElementById("polvo");
  const tableroEl = document.getElementById("tablero");
  const cosas = Vida.particulas(420);
  let ctx, ancho = 0, alto = 0, enMarcha = false, antes = 0, ondas = [];

  function medir() {
    const a = tableroEl.offsetWidth + MARGEN * 2, b = tableroEl.offsetHeight + MARGEN * 2;
    if (a === ancho && b === alto) return;
    ancho = a; alto = b;
    canvas.style.width = a + "px";
    canvas.style.height = b + "px";
    ctx = Vida.lienzo(canvas, a, b);
  }

  function centro(el) { return { x: el.offsetLeft - tableroEl.offsetLeft + el.offsetWidth / 2 + MARGEN, y: el.offsetTop - tableroEl.offsetTop + el.offsetHeight / 2 + MARGEN }; }

  function andar() {
    if (enMarcha) return;
    enMarcha = true;
    antes = performance.now();
    requestAnimationFrame(paso);
  }
  function paso(t) {
    const dt = Math.min(3, (t - antes) / 16.67);
    antes = t;
    Vida.medir(dt);
    cosas.actualizar(dt);
    ondas.forEach(function (o) { o.t += dt; });
    ondas = ondas.filter(function (o) { return o.t < 24; });
    ctx.clearRect(0, 0, ancho, alto);
    ondas.forEach(function (o) {
      const f = o.t / 24;
      Vida.luz(ctx, o.x, o.y, o.r * (1.1 + f), "255,170,70", (1 - f) * 0.95);
      ctx.strokeStyle = "rgba(255,225,170," + (1 - f) * 0.8 + ")";
      ctx.lineWidth = 5 * (1 - f) + 0.5;
      ctx.beginPath(); ctx.arc(o.x, o.y, o.r * (0.3 + f * 1.3), 0, 7); ctx.stroke();
    });
    cosas.dibujar(ctx);
    if (cosas.cuantas() || ondas.length) requestAnimationFrame(paso);
    else { ctx.clearRect(0, 0, ancho, alto); enMarcha = false; }
  }

  return {
    // Trocitos de losa al destapar
    cavar: function (el, cuantos) {
      if (Vida.reducido) return;
      medir();
      const p = centro(el);
      for (let i = 0; i < cuantos; i++) {
        cosas.lanzar({ tipo: "trozo", x: p.x + (Math.random() - 0.5) * 16, y: p.y, vx: (Math.random() - 0.5) * 5, vy: -1.5 - Math.random() * 3.6, gravedad: 0.3, vida: 22 + Math.random() * 14, tam: 3 + Math.random() * 4, color: Math.random() < 0.55 ? "138,132,190" : "96,66,46" });
      }
      cosas.lanzar({ tipo: "humo", x: p.x, y: p.y, vy: -0.3, vida: 20, tam: 8, color: "150,120,96", alfa: 0.25 });
      andar();
    },
    explotar: function (el, grande) {
      if (Vida.reducido) return;
      medir();
      const p = centro(el), k = grande ? 1.7 : 1;
      ondas.push({ x: p.x, y: p.y, r: 34 * k, t: 0 });
      cosas.explotar(p.x, p.y, 12 * k, "255,190,90", 6 * k);
      cosas.explotar(p.x, p.y, 7 * k, "110,76,54", 5 * k, "trozo", { gravedad: 0.28, tam: 5, roce: 0.98 });
      cosas.explotar(p.x, p.y, 4 * k, "70,58,66", 1.6, "humo", { tam: 11, vida: 46, alfa: 0.4 });
      andar();
    },
    parar: function () { cosas.vaciar(); ondas = []; },
  };
})();
