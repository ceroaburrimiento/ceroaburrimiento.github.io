/* =========================================================
   GENERADOR DE SUDOKUS
   1. Rellena un tablero completo al azar (siguiendo las reglas).
   2. Va quitando números uno a uno, y solo deja quitar uno si
      el sudoku sigue teniendo UNA sola solución.
   Las casillas se numeran de 0 a 80 (fila * 9 + columna).
   ========================================================= */

const Sudoku = (function () {
  function caja(i) {
    return Math.floor(Math.floor(i / 9) / 3) * 3 + Math.floor((i % 9) / 3);
  }

  function barajar(lista) {
    for (let i = lista.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const t = lista[i];
      lista[i] = lista[j];
      lista[j] = t;
    }
    return lista;
  }

  // Resuelve el tablero. Devuelve cuántas soluciones encuentra (hasta "limite").
  // Si "alAzar" es true, prueba los números en orden aleatorio (para crear tableros).
  function resolver(tablero, limite, alAzar) {
    const filas = new Array(9).fill(0);
    const cols = new Array(9).fill(0);
    const cajas = new Array(9).fill(0);
    for (let i = 0; i < 81; i++) {
      const v = tablero[i];
      if (v) {
        const bit = 1 << v;
        filas[Math.floor(i / 9)] |= bit;
        cols[i % 9] |= bit;
        cajas[caja(i)] |= bit;
      }
    }
    let soluciones = 0;

    function paso() {
      // Busca la casilla vacía con menos opciones (así va mucho más rápido)
      let mejor = -1;
      let mejorLibres = 0;
      let menos = 10;
      for (let i = 0; i < 81; i++) {
        if (tablero[i]) continue;
        const usados = filas[Math.floor(i / 9)] | cols[i % 9] | cajas[caja(i)];
        let libres = 0;
        let n = 0;
        for (let v = 1; v <= 9; v++) {
          if (!(usados & (1 << v))) { libres |= 1 << v; n++; }
        }
        if (n < menos) {
          menos = n;
          mejor = i;
          mejorLibres = libres;
          if (n <= 1) break;
        }
      }
      if (mejor < 0) {
        soluciones++;
        return soluciones >= limite;
      }
      if (menos === 0) return false;

      let opciones = [];
      for (let v = 1; v <= 9; v++) if (mejorLibres & (1 << v)) opciones.push(v);
      if (alAzar) barajar(opciones);

      const f = Math.floor(mejor / 9);
      const c = mejor % 9;
      const k = caja(mejor);
      for (const v of opciones) {
        const bit = 1 << v;
        tablero[mejor] = v;
        filas[f] |= bit; cols[c] |= bit; cajas[k] |= bit;
        if (paso()) return true;
        filas[f] &= ~bit; cols[c] &= ~bit; cajas[k] &= ~bit;
        tablero[mejor] = 0;
      }
      return false;
    }

    paso();
    return soluciones;
  }

  // Crea un sudoku con más o menos "pistas" (números ya puestos)
  function crear(pistasObjetivo) {
    const solucion = new Array(81).fill(0);
    resolver(solucion, 1, true);

    const puzle = solucion.slice();
    let pistas = 81;
    const orden = barajar(Array.from({ length: 81 }, function (_, i) { return i; }));
    for (const i of orden) {
      if (pistas <= pistasObjetivo) break;
      const guardado = puzle[i];
      puzle[i] = 0;
      if (resolver(puzle.slice(), 2, false) !== 1) {
        puzle[i] = guardado; // si deja de tener una sola solución, no se quita
      } else {
        pistas--;
      }
    }
    return { puzle: puzle, solucion: solucion };
  }

  return { crear: crear, caja: caja, resolver: resolver };
})();
