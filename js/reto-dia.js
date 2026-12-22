/* =========================================================
   RETO DEL DÍA
   - Cada día toca un juego (el mismo para todo el mundo).
   - Reto: jugar al menos 1 minuto a ese juego (con la pestaña a la vista).
   - Cumplir retos días seguidos hace racha 🔥 (y da medallas).
   - En el menú sale una tarjeta grande; en el juego del día,
     un aviso al entrar y otro al cumplirlo.
   Necesita js/lista-juegos.js antes.
   ========================================================= */
if (typeof Idioma !== "undefined") {
  Idioma.agregar({
    "Reto del día": "Daily challenge",
    "¡Reto del día cumplido!": "Daily challenge done!",
    "Racha:": "Streak:",
    "día": "day",
    "días": "days",
    "Juega 1 minuto y suma a tu racha": "Play for 1 minute to add to your streak",
    "¡Cumplido! Vuelve mañana para seguir la racha.": "Done! Come back tomorrow to keep your streak.",
    "Juega 1 minuto para cumplirlo y sumar a tu racha.": "Play for 1 minute to complete it and grow your streak.",
    "Cumplido": "Done",
    "Jugar": "Play",
  });
}

const RetoDia = (function () {
  if (typeof JUEGOS === "undefined") return null;

  const SEGUNDOS = 60;
  const t = function (s) { return typeof Idioma !== "undefined" ? Idioma.t(s) : s; };

  function fecha(d) { return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate(); }
  function numeroDia(d) { return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000); }
  function leerHechos() {
    try { return JSON.parse(localStorage.getItem("reto-hechos")) || []; } catch (e) { return []; }
  }

  // Juego de hoy: va pasando por todos sin repetir hasta dar la vuelta
  const hoy = new Date();
  const juegos = JUEGOS.filter(function (j) { return j.disponible !== false; });
  const juego = juegos[(numeroDia(hoy) * 7) % juegos.length];
  const carpeta = juego.enlace.split("/")[1];

  function hechoHoy() { return leerHechos().indexOf(fecha(hoy)) >= 0; }

  // Días seguidos con el reto cumplido (contando hoy, o hasta ayer si hoy aún no)
  function racha() {
    const hechos = leerHechos();
    const d = new Date(hoy);
    if (hechos.indexOf(fecha(d)) < 0) d.setDate(d.getDate() - 1);
    let n = 0;
    while (hechos.indexOf(fecha(d)) >= 0) { n++; d.setDate(d.getDate() - 1); }
    return n;
  }

  function cumplir() {
    if (hechoHoy()) return;
    const hechos = leerHechos();
    hechos.push(fecha(hoy));
    localStorage.setItem("reto-hechos", JSON.stringify(hechos.slice(-60)));
    const r = racha();
    if (r > (Number(localStorage.getItem("reto-mejor-racha")) || 0)) localStorage.setItem("reto-mejor-racha", r);
    avisar("✅", t("¡Reto del día cumplido!"), t("Racha:") + " " + r + " 🔥");
    if (typeof Efectos !== "undefined") { Efectos.sonido("estrella"); Efectos.confeti(40); }
  }

  function avisar(icono, titulo, texto) {
    const aviso = document.createElement("div");
    aviso.className = "aviso-logro aviso-reto";
    aviso.innerHTML = '<span class="aviso-icono">' + icono + '</span><span class="aviso-texto"><small>' +
      titulo + "</small><b>" + texto + "</b></span>";
    document.body.appendChild(aviso);
    setTimeout(function () { aviso.classList.add("fuera"); }, 3600);
    setTimeout(function () { aviso.remove(); }, 4100);
  }

  /* ---------- En el juego del día: contar el minuto ---------- */
  const enJuego = location.pathname.indexOf("/juegos/" + carpeta + "/") >= 0;
  if (enJuego && !hechoHoy()) {
    let segundos = 0;
    setTimeout(function () { avisar("⚡", t("Reto del día"), t("Juega 1 minuto y suma a tu racha")); }, 1200);
    const reloj = setInterval(function () {
      if (document.hidden) return;
      segundos++;
      if (segundos >= SEGUNDOS) { clearInterval(reloj); cumplir(); }
    }, 1000);
  }

  /* ---------- En el menú: la tarjeta del reto ---------- */
  const sitio = document.getElementById("reto-dia");
  if (sitio) {
    const hecho = hechoHoy();
    const r = racha();
    sitio.style.setProperty("--color", juego.color || "var(--cian)");
    sitio.innerHTML =
      '<div class="reto-icono" aria-hidden="true">' + juego.icono + "</div>" +
      '<div class="reto-info">' +
      '<small class="reto-etiqueta">' + t("Reto del día") + (r ? ' · <span class="reto-racha">🔥 ' + r + " " + t(r === 1 ? "día" : "días") + "</span>" : "") + "</small>" +
      "<b>" + t(juego.nombre) + "</b>" +
      "<span>" + (hecho ? t("¡Cumplido! Vuelve mañana para seguir la racha.") : t("Juega 1 minuto para cumplirlo y sumar a tu racha.")) + "</span>" +
      "</div>" +
      (hecho
        ? '<span class="reto-ok" aria-label="' + t("Cumplido") + '">✅</span>'
        : '<a class="boton reto-jugar" href="' + juego.enlace + '">' + t("Jugar") + "</a>");
    sitio.hidden = false;
  }

  return { juego: juego, racha: racha, hechoHoy: hechoHoy };
})();
