/* =========================================================
   DIBUJOS DEL TRES EN RAYA
   Madera del tablero, fichas de cristal con volumen y el
   robot que juega contra ti (sus caras se cambian con
   Robot.cara("normal" | "piensa" | "rie" | "triste" | "susto")).
   Las texturas se pintan una vez en canvas y pasan al CSS.
   ========================================================= */

(function () {
  function textura(an, al, fn, escala) { return "url(" + Vida.dibujo(an, al, fn, escala || 2).c.toDataURL("image/png") + ")"; }

  // Madera: vetas que ondulan alrededor de los nudos
  function madera(c, an, al, tonos, semilla) {
    const g = c.createLinearGradient(0, 0, an * 0.3, al);
    g.addColorStop(0, tonos[0]); g.addColorStop(1, tonos[1]);
    c.fillStyle = g;
    c.fillRect(0, 0, an, al);
    const r = Vida.azar(semilla);
    const nudos = [0, 1, 2].map(function () { return { x: r(0, an), y: r(0, al), f: r(5, 12) }; });
    for (let y = -10; y < al + 10; y += r(1.6, 4.4)) {
      c.strokeStyle = r() < 0.6 ? "rgba(25,10,4," + r(0.1, 0.32) + ")" : "rgba(255,200,140," + r(0.04, 0.13) + ")";
      c.lineWidth = r(0.5, 1.7);
      c.beginPath();
      for (let x = 0; x <= an; x += 8) {
        let d = Math.sin(x / 55 + y / 40) * 3;
        nudos.forEach(function (n) { const q = Math.hypot((x - n.x) / 3, y - n.y); d += (y > n.y ? 1 : -1) * n.f * Math.exp(-q * q / 160); });
        c.lineTo(x, y + d);
      }
      c.stroke();
    }
    nudos.forEach(function (n) {
      c.fillStyle = "rgba(30,12,4,.55)"; c.beginPath(); c.ellipse(n.x, n.y, 7, 3, 0, 0, 7); c.fill();
      c.strokeStyle = "rgba(30,12,4,.4)"; c.lineWidth = 1; c.beginPath(); c.ellipse(n.x, n.y, 12, 5, 0, 0, 7); c.stroke();
    });
  }

  // Fichas: el mismo trazo repetido, cada vez más fino y más claro, da el volumen
  function ficha(color, trazo) {
    return textura(140, 140, function (c) {
      c.lineCap = "round"; c.lineJoin = "round";
      c.save(); // sombra en la madera
      c.translate(5, 9); c.strokeStyle = "rgba(0,0,0,.32)"; c.lineWidth = 27; trazo(c); c.stroke();
      c.lineWidth = 21; c.stroke();
      c.restore();
      const capas = 13;
      for (let k = 0; k < capas; k++) {
        const f = k / (capas - 1);
        c.save();
        c.translate(-f * 2.4, -f * 3.6);
        c.strokeStyle = Vida.css(Vida.tono(color, -0.68 + f * 1.12));
        c.lineWidth = 27 - f * 19;
        trazo(c); c.stroke();
        c.restore();
      }
      c.save(); // brillo
      c.translate(-3.6, -5.6);
      c.strokeStyle = "rgba(255,255,255,.88)"; c.lineWidth = 2.6; c.setLineDash([22, 13, 7, 400]);
      trazo(c, true); c.stroke();
      c.restore();
    });
  }
  const raiz = document.documentElement.style;
  raiz.setProperty("--madera", textura(420, 420, function (c, an, al) { madera(c, an, al, ["#6b3f22", "#3f2212"], 7); }, 1.5));
  raiz.setProperty("--hueco", textura(130, 130, function (c, an, al) { madera(c, an, al, ["#c08a55", "#95602f"], 23); }));
  raiz.setProperty("--ficha-x", ficha([255, 61, 139], function (c) { c.beginPath(); c.moveTo(36, 36); c.lineTo(104, 104); c.moveTo(104, 36); c.lineTo(36, 104); }));
  raiz.setProperty("--ficha-o", ficha([40, 205, 245], function (c, brillo) { c.beginPath(); c.arc(70, 70, 36, brillo ? -2.9 : 0, brillo ? 3 : Math.PI * 2); }));
})();

/* ---------- El robot ---------- */
const Robot = (function () {
  const el = document.getElementById("robot");
  el.innerHTML =
    '<svg viewBox="0 0 120 112" aria-hidden="true">' +
    '<defs><linearGradient id="r-metal" x1="0" y1="0" x2="0.4" y2="1"><stop offset="0" stop-color="#f3f5ff"/><stop offset=".45" stop-color="#a9afd6"/><stop offset="1" stop-color="#50547f"/></linearGradient>' +
    '<linearGradient id="r-visor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#05060f"/><stop offset="1" stop-color="#1b1d3c"/></linearGradient></defs>' +
    '<ellipse cx="60" cy="107" rx="36" ry="4" fill="#000" opacity=".4"/>' +
    '<g class="r-cabeza">' +
    '<path d="M60 22V10" stroke="#8d93bd" stroke-width="4"/><circle class="r-luz" cx="60" cy="9" r="6.5"/><circle cx="58" cy="7" r="2" fill="#fff" opacity=".8"/>' +
    '<rect x="8" y="46" width="12" height="24" rx="5" fill="#6d72a0"/><rect x="100" y="46" width="12" height="24" rx="5" fill="#6d72a0"/>' +
    '<rect x="16" y="21" width="88" height="76" rx="21" fill="url(#r-metal)" stroke="#343860" stroke-width="2"/>' +
    '<path d="M28 28q32-7 64 0" stroke="#fff" stroke-width="4" stroke-linecap="round" fill="none" opacity=".75"/>' +
    '<rect x="25" y="34" width="70" height="50" rx="14" fill="url(#r-visor)" stroke="#2a2d50" stroke-width="2"/>' +
    '<path d="M30 40q3-4 12-4h16L38 80h-3q-7 0-7-8V46z" fill="#fff" opacity=".07"/>' +
    '<circle cx="24" cy="90" r="2" fill="#3b3f66"/><circle cx="96" cy="90" r="2" fill="#3b3f66"/>' +
    '<g class="r-led">' +
    '<g class="r-ojos"><rect class="r-normal" x="38" y="45" width="12" height="16" rx="6"/><rect class="r-normal" x="70" y="45" width="12" height="16" rx="6"/>' +
    '<circle class="r-susto" cx="44" cy="53" r="9"/><circle class="r-susto" cx="76" cy="53" r="9"/></g>' +
    '<path class="r-rie" d="M36 57q8-13 16 0M68 57q8-13 16 0"/><path class="r-triste" d="M36 50q8 11 16 3M84 50q-8 11-16 3"/>' +
    '<path class="r-boca r-normal r-piensa" d="M50 73h20"/><path class="r-boca r-rie" d="M44 68q16 16 32 0"/><path class="r-boca r-triste" d="M48 77q12-10 24 0"/><ellipse class="r-boca r-susto" cx="60" cy="74" rx="6" ry="5"/>' +
    '</g><path class="r-cejas" d="M34 40l17 7M86 40l-17 7"/></g></svg>';
  let vuelve = null;
  return {
    cara: function (cual, ms) {
      clearTimeout(vuelve);
      el.dataset.cara = cual;
      if (ms) vuelve = setTimeout(function () { el.dataset.cara = "normal"; }, ms);
    },
  };
})();
