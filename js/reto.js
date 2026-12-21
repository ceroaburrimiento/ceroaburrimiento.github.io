/* =========================================================
   RETA A UN AMIGO
   Añade un botón en cada juego (encima de «Cómo se juega») que
   comparte tu récord con el enlace del juego:
   «🎮 Mi récord en Minigolf: 31 golpes en 9 hoyos. ¿Me superas?»
   Necesita js/lista-juegos.js (para saber el récord de cada juego).
   ========================================================= */
(function () {
  const seccion = document.querySelector(".como-se-juega");
  if (!seccion || typeof JUEGOS === "undefined") return;

  const carpeta = location.pathname.split("/juegos/")[1];
  if (!carpeta) return;
  const nombreCarpeta = carpeta.split("/")[0];
  const juego = JUEGOS.find(function (j) { return j.enlace.indexOf("juegos/" + nombreCarpeta + "/") === 0; });
  if (!juego) return;

  const lengua = typeof Idioma !== "undefined" ? Idioma.codigo : "es";
  const t = function (s) { return typeof Idioma !== "undefined" ? Idioma.t(s) : s; };

  // En otro idioma hace falta la traducción de los récords (está en en-menu.js / pt-menu.js)
  if (lengua !== "es") {
    const s = document.createElement("script");
    s.src = "../../js/" + lengua + "-menu.js";
    document.head.appendChild(s);
  }

  const caja = document.createElement("div");
  caja.className = "reto-amigo";
  caja.innerHTML =
    '<button class="boton boton-reto" type="button">' +
    '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/>' +
    '<line x1="8.59" x2="15.42" y1="13.51" y2="17.49"/><line x1="15.41" x2="8.59" y1="6.51" y2="10.49"/></svg>' +
    "<span></span></button><small class=\"reto-aviso\" aria-live=\"polite\"></small>";
  seccion.parentNode.insertBefore(caja, seccion);
  { const s = document.createElement("script"); s.src = new URL("opinion.js", document.currentScript.src).href; document.head.appendChild(s); }
  const boton = caja.querySelector("button");
  const aviso = caja.querySelector(".reto-aviso");

  function leerRecord() {
    try {
      const r = juego.record ? juego.record() : null;
      return /^\d+\/\d+$/.test(r) ? null : r; // «3/6» de los tests es una colección, no un récord que superar
    } catch (e) { return null; }
  }

  // El texto del botón cambia según tengas récord o no
  function pintar() {
    boton.querySelector("span").textContent = leerRecord() ? t("Reta a un amigo") : t("Invita a un amigo");
  }
  pintar();
  // Al volver a la pestaña o tras jugar, el récord puede haber cambiado
  document.addEventListener("visibilitychange", pintar);
  setInterval(pintar, 5000);

  boton.addEventListener("click", function () {
    const url = "https://ceroaburrimiento.github.io/" + (lengua !== "es" ? lengua + "/" : "") + "juegos/" + nombreCarpeta + "/";
    const h1 = document.querySelector("h1");
    const nombre = h1 ? h1.textContent.trim() : t(juego.nombre);
    let record = leerRecord();
    let texto;
    if (record) {
      record = Idioma.record(record);
      texto = {
        es: "🎮 Mi récord en " + nombre + ": " + record + ". ¿Me superas? Gratis y sin registro 👉 " + url,
        en: "🎮 My best in " + nombre + ": " + record + ". Can you beat me? Free, no sign-up 👉 " + url,
        pt: "🎮 Meu recorde em " + nombre + ": " + record + ". Consegue me superar? Grátis e sem cadastro 👉 " + url,
        fr: "🎮 Mon record à " + nombre + " : " + record + ". Tu peux me battre ? Gratuit et sans inscription 👉 " + url,
      }[lengua];
    } else {
      texto = {
        es: "🎮 Juega gratis a " + nombre + " conmigo, sin registro 👉 " + url,
        en: "🎮 Play " + nombre + " for free with me, no sign-up 👉 " + url,
        pt: "🎮 Jogue " + nombre + " de graça comigo, sem cadastro 👉 " + url,
        fr: "🎮 Joue à " + nombre + " gratuitement avec moi, sans inscription 👉 " + url,
      }[lengua];
    }

    if (typeof Efectos !== "undefined") Efectos.sonido("clic");
    if (navigator.share) {
      navigator.share({ text: texto }).catch(function () {});
    } else if (navigator.clipboard) {
      navigator.clipboard.writeText(texto).then(function () {
        aviso.textContent = t("¡Copiado! Pégaselo a quien quieras 📋");
        setTimeout(function () { aviso.textContent = ""; }, 3000);
      });
    }
  });
})();
