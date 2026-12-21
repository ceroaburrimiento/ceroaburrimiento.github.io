/* Página de Navidad: cuenta atrás y nieve suave (sin librerías) */
(function () {
  const L = typeof Idioma !== "undefined" ? Idioma.codigo : "es";
  const el = document.getElementById("cuenta-navidad");
  const hoy = new Date();
  const dia = function (a, m, d) { return Math.round((new Date(a, m, d) - new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate())) / 86400000); };
  const a = hoy.getFullYear();
  const T = {
    es: { nb: ["¡Hoy es Nochebuena! 🎄", "Mañana es Nochebuena 🎄", "Faltan {n} días para Nochebuena 🎄"], na: "¡Feliz Navidad! 🎁", nv: ["¡Hoy es Nochevieja! 🎆", "Mañana es Nochevieja 🎆", "Faltan {n} días para Nochevieja 🎆"], f: "¡Feliz Año Nuevo! 🎉" },
    en: { nb: ["It's Christmas Eve! 🎄", "Tomorrow is Christmas Eve 🎄", "{n} days to Christmas Eve 🎄"], na: "Merry Christmas! 🎁", nv: ["It's New Year's Eve! 🎆", "Tomorrow is New Year's Eve 🎆", "{n} days to New Year's Eve 🎆"], f: "Happy New Year! 🎉" },
    pt: { nb: ["Hoje é véspera de Natal! 🎄", "Amanhã é véspera de Natal 🎄", "Faltam {n} dias para a véspera de Natal 🎄"], na: "Feliz Natal! 🎁", nv: ["Hoje é véspera de Ano-Novo! 🎆", "Amanhã é véspera de Ano-Novo 🎆", "Faltam {n} dias para a véspera de Ano-Novo 🎆"], f: "Feliz Ano-Novo! 🎉" },
    fr: { nb: ["C'est le réveillon de Noël ! 🎄", "Demain, c'est le réveillon de Noël 🎄", "Plus que {n} jours avant le réveillon de Noël 🎄"], na: "Joyeux Noël ! 🎁", nv: ["C'est le réveillon du Nouvel An ! 🎆", "Demain, c'est le réveillon du Nouvel An 🎆", "Plus que {n} jours avant le réveillon du Nouvel An 🎆"], f: "Bonne année ! 🎉" },
  }[L];
  if (el && T) {
    const falta = function (t, n) { return n < 2 ? t[n] : t[2].replace("{n}", n); };
    const nb = dia(a, 11, 24), nv = dia(a, 11, 31);
    el.textContent = hoy.getMonth() === 0 && hoy.getDate() < 7 ? T.f : nb >= 0 ? falta(T.nb, nb) : nb === -1 ? T.na : falta(T.nv, nv);
    el.hidden = false;
  }

  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const c = document.createElement("canvas");
  c.className = "nieve";
  c.setAttribute("aria-hidden", "true");
  document.body.prepend(c);
  const x = c.getContext("2d");
  let copos = [], antes = 0;
  function medir() {
    c.width = innerWidth; c.height = innerHeight;
    copos = Array.from({ length: Math.min(70, Math.round(innerWidth / 14)) }, function () {
      return { x: Math.random() * c.width, y: Math.random() * c.height, r: 1 + Math.random() * 2.4, v: 18 + Math.random() * 32, f: Math.random() * 6 };
    });
  }
  function pintar(t) {
    const dt = Math.min(0.05, (t - antes) / 1000); antes = t;
    x.clearRect(0, 0, c.width, c.height);
    x.fillStyle = "rgba(255,255,255,0.7)";
    copos.forEach(function (p) {
      p.y += p.v * dt; p.x += Math.sin(t / 1400 + p.f) * 0.3;
      if (p.y > c.height + 4) { p.y = -4; p.x = Math.random() * c.width; }
      x.beginPath(); x.arc(p.x, p.y, p.r, 0, 7); x.fill();
    });
    requestAnimationFrame(pintar);
  }
  addEventListener("resize", medir);
  medir();
  requestAnimationFrame(pintar);
})();
