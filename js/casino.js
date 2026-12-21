/* =========================================================
   FICHAS DEL CASINO (de mentira, nunca dinero real)
   Las comparten Ruleta, Póker y Tragaperras: lo que ganas en
   uno te sirve en los otros. Si te quedas sin fichas, te
   regalamos otras 1000.
   ========================================================= */
const Casino = (function () {
  const INICIO = 1000;
  const MINIMO = 10;
  const CLAVE = "casino-fichas";
  const CLAVE_RECORD = "casino-record";

  function leer() {
    const n = Number(localStorage.getItem(CLAVE));
    return Number.isFinite(n) && localStorage.getItem(CLAVE) !== null ? n : INICIO;
  }
  let fichas = leer();
  let regalo = false;
  if (fichas < MINIMO) { fichas = INICIO; regalo = true; localStorage.setItem(CLAVE, fichas); }

  function record() { return Math.max(INICIO, Number(localStorage.getItem(CLAVE_RECORD)) || 0); }

  // Guarda las fichas; devuelve true si es un récord nuevo
  function poner(n) {
    fichas = Math.max(0, Math.floor(n));
    localStorage.setItem(CLAVE, fichas);
    if (fichas > record()) { localStorage.setItem(CLAVE_RECORD, fichas); return true; }
    return false;
  }

  // Si no te llega ni para la apuesta mínima, otras 1000 de regalo
  function rescatar() {
    if (fichas >= MINIMO) return false;
    poner(INICIO);
    return true;
  }

  return {
    MINIMO: MINIMO,
    fichas: function () { return fichas; },
    poner: poner,
    record: record,
    rescatar: rescatar,
    huboRegalo: function () { const r = regalo; regalo = false; return r; },
  };
})();
// Al volver atrás con el navegador, la página puede tener fichas viejas: se carga de nuevo
window.addEventListener("pageshow", function (e) { if (e.persisted) location.reload(); });
