/* =========================================================
   LIENZO: ayudas para los juegos que se dibujan en un <canvas>
   (Esquiva, Carriles, Corredor…)
     Lienzo.preparar(canvas, ancho, alto) → ctx nítido en pantallas retina
     Lienzo.aLogico(canvas, ancho, alto, x, y) → pasa un toque a coordenadas del juego
     Lienzo.calor(t) → color de "calor" [r,g,b] de 0 (azul) a 1 (rojo)
     Lienzo.bucle(fn) → llama a fn(dt, ahora) 60 veces por segundo
                        (dt = 1 en un fotograma normal)
   ========================================================= */

const Lienzo = (function () {
  const COLORES_CALOR = [
    [61, 169, 255],  // azul
    [163, 92, 255],  // morado
    [255, 138, 61],  // naranja
    [255, 59, 78],   // rojo
  ];

  function preparar(canvas, ancho, alto) {
    const escala = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = ancho * escala;
    canvas.height = alto * escala;
    const ctx = canvas.getContext("2d");
    ctx.setTransform(escala, 0, 0, escala, 0, 0);
    return ctx;
  }

  function aLogico(canvas, ancho, alto, x, y) {
    const caja = canvas.getBoundingClientRect();
    return {
      x: ((x - caja.left) * ancho) / caja.width,
      y: ((y - caja.top) * alto) / caja.height,
    };
  }

  function calor(t) {
    t = Math.max(0, Math.min(1, t));
    const tramo = t * (COLORES_CALOR.length - 1);
    const i = Math.min(COLORES_CALOR.length - 2, Math.floor(tramo));
    const f = tramo - i;
    const a = COLORES_CALOR[i];
    const b = COLORES_CALOR[i + 1];
    return [0, 1, 2].map(function (k) { return Math.round(a[k] + (b[k] - a[k]) * f); });
  }

  function rgba(color, alfa) {
    return "rgba(" + color.join(",") + "," + alfa + ")";
  }

  function bucle(fn) {
    let ultimo = performance.now();
    function fotograma(ahora) {
      const dt = Math.max(0, Math.min(3, (ahora - ultimo) / 16.667)); // si el móvil va lento, no da saltos enormes
      ultimo = ahora;
      fn(dt, ahora);
      requestAnimationFrame(fotograma);
    }
    requestAnimationFrame(fotograma);
  }

  return { preparar: preparar, aLogico: aLogico, calor: calor, rgba: rgba, bucle: bucle };
})();
