/* =========================================================
   MOTOR DE AJEDREZ (las reglas y la máquina)
   - Casillas 0..63: fila 0 es la de arriba (la 8), columna 0 es la "a".
   - Piezas: P peón, N caballo, B alfil, R torre, Q dama, K rey.
     Mayúscula = blancas, minúscula = negras, "" = vacía.
   - Todas las reglas: enroque, captura al paso, coronación,
     jaque mate, ahogado, 50 movimientos, triple repetición y
     material insuficiente.
   - La máquina busca jugadas con "minimax alfa-beta".
   ========================================================= */

const Ajedrez = (function () {
  const VALOR = { P: 100, N: 320, B: 330, R: 500, Q: 900, K: 0 };

  // Tablas de posición (desde el punto de vista de las blancas, fila 0 = arriba)
  const TABLAS = {
    P: [0, 0, 0, 0, 0, 0, 0, 0, 50, 50, 50, 50, 50, 50, 50, 50, 10, 10, 20, 30, 30, 20, 10, 10, 5, 5, 10, 25, 25, 10, 5, 5,
      0, 0, 0, 20, 20, 0, 0, 0, 5, -5, -10, 0, 0, -10, -5, 5, 5, 10, 10, -20, -20, 10, 10, 5, 0, 0, 0, 0, 0, 0, 0, 0],
    N: [-50, -40, -30, -30, -30, -30, -40, -50, -40, -20, 0, 0, 0, 0, -20, -40, -30, 0, 10, 15, 15, 10, 0, -30, -30, 5, 15, 20, 20, 15, 5, -30,
      -30, 0, 15, 20, 20, 15, 0, -30, -30, 5, 10, 15, 15, 10, 5, -30, -40, -20, 0, 5, 5, 0, -20, -40, -50, -40, -30, -30, -30, -30, -40, -50],
    B: [-20, -10, -10, -10, -10, -10, -10, -20, -10, 0, 0, 0, 0, 0, 0, -10, -10, 0, 5, 10, 10, 5, 0, -10, -10, 5, 5, 10, 10, 5, 5, -10,
      -10, 0, 10, 10, 10, 10, 0, -10, -10, 10, 10, 10, 10, 10, 10, -10, -10, 5, 0, 0, 0, 0, 5, -10, -20, -10, -10, -10, -10, -10, -10, -20],
    R: [0, 0, 0, 0, 0, 0, 0, 0, 5, 10, 10, 10, 10, 10, 10, 5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5,
      -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, 0, 0, 0, 5, 5, 0, 0, 0],
    Q: [-20, -10, -10, -5, -5, -10, -10, -20, -10, 0, 0, 0, 0, 0, 0, -10, -10, 0, 5, 5, 5, 5, 0, -10, -5, 0, 5, 5, 5, 5, 0, -5,
      0, 0, 5, 5, 5, 5, 0, -5, -10, 5, 5, 5, 5, 5, 0, -10, -10, 0, 5, 0, 0, 0, 0, -10, -20, -10, -10, -5, -5, -10, -10, -20],
    K: [-30, -40, -40, -50, -50, -40, -40, -30, -30, -40, -40, -50, -50, -40, -40, -30, -30, -40, -40, -50, -50, -40, -40, -30, -30, -40, -40, -50, -50, -40, -40, -30,
      -20, -30, -30, -40, -40, -30, -30, -20, -10, -20, -20, -20, -20, -20, -20, -10, 20, 20, 0, 0, 0, 0, 20, 20, 20, 30, 10, 0, 0, 10, 30, 20],
    // Rey en el final: mejor en el centro
    K2: [-50, -40, -30, -20, -20, -30, -40, -50, -30, -20, -10, 0, 0, -10, -20, -30, -30, -10, 20, 30, 30, 20, -10, -30, -30, -10, 30, 40, 40, 30, -10, -30,
      -30, -10, 30, 40, 40, 30, -10, -30, -30, -10, 20, 30, 30, 20, -10, -30, -30, -30, 0, 0, 0, 0, -30, -30, -50, -30, -30, -30, -30, -30, -30, -50],
  };

  const CABALLO = [[-2, -1], [-2, 1], [-1, -2], [-1, 2], [1, -2], [1, 2], [2, -1], [2, 1]];
  const REY = [[-1, -1], [-1, 0], [-1, 1], [0, -1], [0, 1], [1, -1], [1, 0], [1, 1]];
  const RECTAS = [[-1, 0], [1, 0], [0, -1], [0, 1]];
  const DIAGONALES = [[-1, -1], [-1, 1], [1, -1], [1, 1]];

  function blanca(p) { return p !== "" && p === p.toUpperCase(); }
  function colorDe(p) { return p === "" ? null : blanca(p) ? "w" : "b"; }
  function tipo(p) { return p.toUpperCase(); }
  function f(i) { return i >> 3; }
  function c(i) { return i & 7; }
  function dentro(fi, co) { return fi >= 0 && fi < 8 && co >= 0 && co < 8; }

  function inicial() {
    const t = new Array(64).fill("");
    const fila = ["R", "N", "B", "Q", "K", "B", "N", "R"];
    for (let k = 0; k < 8; k++) {
      t[k] = fila[k].toLowerCase();
      t[8 + k] = "p";
      t[48 + k] = "P";
      t[56 + k] = fila[k];
    }
    const e = { t: t, turno: "w", enroque: { K: true, Q: true, k: true, q: true }, alPaso: -1, medio: 0, numero: 1, posiciones: {} };
    e.posiciones[clave(e)] = 1;
    return e;
  }

  function clave(e) {
    return e.t.map(function (p) { return p || "."; }).join("") + e.turno +
      (e.enroque.K ? "K" : "") + (e.enroque.Q ? "Q" : "") + (e.enroque.k ? "k" : "") + (e.enroque.q ? "q" : "") + e.alPaso;
  }

  // ¿La casilla "i" está atacada por el color "por"?
  function atacada(t, i, por) {
    const fi = f(i), co = c(i);
    // Peones
    const dirPeon = por === "w" ? 1 : -1; // el peón blanco ataca hacia arriba, así que viene de abajo
    for (const dc of [-1, 1]) {
      const ff = fi + dirPeon, cc = co + dc;
      if (dentro(ff, cc)) {
        const p = t[ff * 8 + cc];
        if (p === (por === "w" ? "P" : "p")) return true;
      }
    }
    // Caballos
    for (const d of CABALLO) {
      const ff = fi + d[0], cc = co + d[1];
      if (dentro(ff, cc) && t[ff * 8 + cc] === (por === "w" ? "N" : "n")) return true;
    }
    // Rey
    for (const d of REY) {
      const ff = fi + d[0], cc = co + d[1];
      if (dentro(ff, cc) && t[ff * 8 + cc] === (por === "w" ? "K" : "k")) return true;
    }
    // Líneas rectas (torre y dama) y diagonales (alfil y dama)
    const lineas = [[RECTAS, "R"], [DIAGONALES, "B"]];
    for (const par of lineas) {
      for (const d of par[0]) {
        let ff = fi + d[0], cc = co + d[1];
        while (dentro(ff, cc)) {
          const p = t[ff * 8 + cc];
          if (p) {
            if (colorDe(p) === por && (tipo(p) === par[1] || tipo(p) === "Q")) return true;
            break;
          }
          ff += d[0]; cc += d[1];
        }
      }
    }
    return false;
  }

  function casillaRey(t, color) {
    return t.indexOf(color === "w" ? "K" : "k");
  }

  function enJaque(e, color) {
    const r = casillaRey(e.t, color || e.turno);
    return r >= 0 && atacada(e.t, r, (color || e.turno) === "w" ? "b" : "w");
  }

  // Todas las jugadas "posibles" sin mirar si dejan al rey en jaque
  function pseudo(e, soloCapturas) {
    const t = e.t, yo = e.turno, el = yo === "w" ? "b" : "w";
    const lista = [];
    function anadir(de, a, extra) {
      const m = { de: de, a: a, pieza: t[de], captura: t[a] };
      if (extra) Object.assign(m, extra);
      lista.push(m);
    }
    for (let i = 0; i < 64; i++) {
      const p = t[i];
      if (!p || colorDe(p) !== yo) continue;
      const fi = f(i), co = c(i), ti = tipo(p);
      if (ti === "P") {
        const dir = yo === "w" ? -1 : 1;
        const filaInicio = yo === "w" ? 6 : 1;
        const filaFinal = yo === "w" ? 0 : 7;
        const coronar = function (de, a, extra) {
          if (f(a) === filaFinal) {
            ["Q", "R", "B", "N"].forEach(function (q) { anadir(de, a, Object.assign({ promo: yo === "w" ? q : q.toLowerCase() }, extra)); });
          } else anadir(de, a, extra);
        };
        const a1 = (fi + dir) * 8 + co;
        if (!soloCapturas && dentro(fi + dir, co) && !t[a1]) {
          coronar(i, a1);
          const a2 = (fi + 2 * dir) * 8 + co;
          if (fi === filaInicio && !t[a2]) anadir(i, a2, { doble: true });
        } else if (soloCapturas && dentro(fi + dir, co) && !t[a1] && fi + dir === filaFinal) {
          coronar(i, a1);
        }
        for (const dc of [-1, 1]) {
          const ff = fi + dir, cc = co + dc;
          if (!dentro(ff, cc)) continue;
          const a = ff * 8 + cc;
          if (t[a] && colorDe(t[a]) === el) coronar(i, a);
          else if (a === e.alPaso) anadir(i, a, { alPaso: true, captura: yo === "w" ? "p" : "P" });
        }
      } else if (ti === "N" || ti === "K") {
        for (const d of ti === "N" ? CABALLO : REY) {
          const ff = fi + d[0], cc = co + d[1];
          if (!dentro(ff, cc)) continue;
          const a = ff * 8 + cc;
          if (!t[a] ? !soloCapturas : colorDe(t[a]) === el) anadir(i, a);
        }
        // Enroques
        if (ti === "K" && !soloCapturas) {
          const base = yo === "w" ? 60 : 4;
          if (i === base && !atacada(t, i, el)) {
            const corto = yo === "w" ? "K" : "k", largo = yo === "w" ? "Q" : "q";
            if (e.enroque[corto] && !t[i + 1] && !t[i + 2] && t[i + 3] === (yo === "w" ? "R" : "r") &&
              !atacada(t, i + 1, el) && !atacada(t, i + 2, el)) anadir(i, i + 2, { enroque: "corto" });
            if (e.enroque[largo] && !t[i - 1] && !t[i - 2] && !t[i - 3] && t[i - 4] === (yo === "w" ? "R" : "r") &&
              !atacada(t, i - 1, el) && !atacada(t, i - 2, el)) anadir(i, i - 2, { enroque: "largo" });
          }
        }
      } else {
        const dirs = ti === "R" ? RECTAS : ti === "B" ? DIAGONALES : RECTAS.concat(DIAGONALES);
        for (const d of dirs) {
          let ff = fi + d[0], cc = co + d[1];
          while (dentro(ff, cc)) {
            const a = ff * 8 + cc;
            if (!t[a]) { if (!soloCapturas) anadir(i, a); }
            else { if (colorDe(t[a]) === el) anadir(i, a); break; }
            ff += d[0]; cc += d[1];
          }
        }
      }
    }
    return lista;
  }

  // Hace la jugada y devuelve la posición nueva (no cambia la de antes)
  function aplicar(e, m, sinHistorial) {
    const t = e.t.slice();
    const enroque = { K: e.enroque.K, Q: e.enroque.Q, k: e.enroque.k, q: e.enroque.q };
    t[m.a] = m.promo || t[m.de];
    t[m.de] = "";
    if (m.alPaso) t[m.a + (e.turno === "w" ? 8 : -8)] = "";
    if (m.enroque === "corto") { t[m.a - 1] = t[m.a + 1]; t[m.a + 1] = ""; }
    if (m.enroque === "largo") { t[m.a + 1] = t[m.a - 2]; t[m.a - 2] = ""; }
    // Perder el derecho a enrocar
    if (m.pieza === "K") { enroque.K = false; enroque.Q = false; }
    if (m.pieza === "k") { enroque.k = false; enroque.q = false; }
    [m.de, m.a].forEach(function (s) {
      if (s === 63) enroque.K = false;
      if (s === 56) enroque.Q = false;
      if (s === 7) enroque.k = false;
      if (s === 0) enroque.q = false;
    });
    const n = {
      t: t,
      turno: e.turno === "w" ? "b" : "w",
      enroque: enroque,
      alPaso: m.doble ? (m.de + m.a) / 2 : -1,
      medio: tipo(m.pieza) === "P" || m.captura ? 0 : e.medio + 1,
      numero: e.numero + (e.turno === "b" ? 1 : 0),
      posiciones: e.posiciones,
    };
    if (!sinHistorial) {
      n.posiciones = Object.assign({}, e.posiciones);
      const k = clave(n);
      n.posiciones[k] = (n.posiciones[k] || 0) + 1;
    }
    return n;
  }

  function legales(e) {
    const yo = e.turno;
    return pseudo(e).filter(function (m) { return !enJaque(aplicar(e, m, true), yo); });
  }

  function materialInsuficiente(t) {
    const piezas = t.filter(function (p) { return p && tipo(p) !== "K"; });
    if (!piezas.length) return true;
    if (piezas.length === 1 && (tipo(piezas[0]) === "B" || tipo(piezas[0]) === "N")) return true;
    return false;
  }

  // ¿Se acabó? Devuelve null o { tipo, ganador }
  function estadoFinal(e) {
    const hay = legales(e).length > 0;
    if (!hay) return enJaque(e) ? { tipo: "mate", ganador: e.turno === "w" ? "b" : "w" } : { tipo: "ahogado" };
    if (e.medio >= 100) return { tipo: "cincuenta" };
    if ((e.posiciones[clave(e)] || 0) >= 3) return { tipo: "repeticion" };
    if (materialInsuficiente(e.t)) return { tipo: "material" };
    return null;
  }

  /* ---------- Nombre de la jugada en español (Cf3, Axe5, O-O, e8=D+) ---------- */

  const LETRA = { N: "C", B: "A", R: "T", Q: "D", K: "R" };
  function casilla(i) { return "abcdefgh"[c(i)] + (8 - f(i)); }

  function nombreJugada(e, m) {
    let s;
    if (m.enroque) s = m.enroque === "corto" ? "O-O" : "O-O-O";
    else {
      const ti = tipo(m.pieza);
      if (ti === "P") {
        s = (m.captura ? "abcdefgh"[c(m.de)] + "x" : "") + casilla(m.a);
        if (m.promo) s += "=" + LETRA[tipo(m.promo)];
      } else {
        s = LETRA[ti];
        // Si otra pieza igual puede ir a la misma casilla, se dice de dónde sale
        const otras = legales(e).filter(function (o) { return o.pieza === m.pieza && o.a === m.a && o.de !== m.de; });
        if (otras.length) {
          if (otras.every(function (o) { return c(o.de) !== c(m.de); })) s += "abcdefgh"[c(m.de)];
          else s += casilla(m.de);
        }
        s += (m.captura ? "x" : "") + casilla(m.a);
      }
    }
    const n = aplicar(e, m, true);
    if (enJaque(n)) s += legales(n).length ? "+" : "#";
    return s;
  }

  /* ---------- La máquina ---------- */

  const MATE = 100000;

  function evaluar(e) {
    let total = 0;
    let piezasMayores = 0;
    for (let i = 0; i < 64; i++) {
      const p = e.t[i];
      if (p && tipo(p) !== "P" && tipo(p) !== "K") piezasMayores += VALOR[tipo(p)];
    }
    const final = piezasMayores <= 1800;
    for (let i = 0; i < 64; i++) {
      const p = e.t[i];
      if (!p) continue;
      const ti = tipo(p);
      const tabla = ti === "K" && final ? TABLAS.K2 : TABLAS[ti];
      const v = VALOR[ti] + (blanca(p) ? tabla[i] : tabla[(7 - f(i)) * 8 + c(i)]);
      total += blanca(p) ? v : -v;
    }
    return e.turno === "w" ? total : -total;
  }

  function ordenar(lista) {
    lista.forEach(function (m) {
      m.orden = (m.captura ? 10 * VALOR[tipo(m.captura)] - VALOR[tipo(m.pieza)] + 1000 : 0) + (m.promo ? 800 : 0);
    });
    return lista.sort(function (a, b) { return b.orden - a.orden; });
  }

  let nodos = 0, limite = 0;
  const TIEMPO_AGOTADO = {};

  function reloj() {
    if ((++nodos & 1023) === 0 && Date.now() > limite) throw TIEMPO_AGOTADO;
  }

  // Solo mira capturas al final, para no dejar piezas colgando
  function quietud(e, alfa, beta, prof) {
    reloj();
    const quieto = evaluar(e);
    if (quieto >= beta) return beta;
    if (quieto > alfa) alfa = quieto;
    if (prof <= 0) return alfa;
    const yo = e.turno;
    for (const m of ordenar(pseudo(e, true))) {
      const n = aplicar(e, m, true);
      if (enJaque(n, yo)) continue;
      const v = -quietud(n, -beta, -alfa, prof - 1);
      if (v >= beta) return beta;
      if (v > alfa) alfa = v;
    }
    return alfa;
  }

  function negamax(e, prof, alfa, beta, ply, conQuietud) {
    reloj();
    if (prof <= 0) return conQuietud ? quietud(e, alfa, beta, 4) : evaluar(e);
    const yo = e.turno;
    let hubo = false;
    for (const m of ordenar(pseudo(e))) {
      const n = aplicar(e, m, true);
      if (enJaque(n, yo)) continue;
      hubo = true;
      const v = -negamax(n, prof - 1, -beta, -alfa, ply + 1, conQuietud);
      if (v >= beta) return beta;
      if (v > alfa) alfa = v;
    }
    if (!hubo) return enJaque(e) ? -MATE + ply : 0;
    if (e.medio >= 100) return 0;
    return alfa;
  }

  // nivel: { profundidad, tiempo (ms), ruido, quietud }
  function mejorJugada(e, nivel) {
    const jugadas = ordenar(legales(e));
    if (!jugadas.length) return null;
    limite = Date.now() + nivel.tiempo;
    nodos = 0;
    let mejores = jugadas.map(function (m) { return { m: m, v: 0 }; });
    for (let prof = 1; prof <= nivel.profundidad; prof++) {
      try {
        const resultado = [];
        let alfa = -Infinity;
        for (const x of mejores) {
          const n = aplicar(e, x.m);
          // Repetir posición cuenta como tablas
          let v = (n.posiciones[clave(n)] || 0) >= 2 ? 0 : -negamax(n, prof - 1, -Infinity, nivel.ruido ? Infinity : -alfa, 1, nivel.quietud);
          v += nivel.ruido ? (Math.random() * 2 - 1) * nivel.ruido : 0;
          resultado.push({ m: x.m, v: v });
          if (v > alfa) alfa = v;
        }
        mejores = resultado.sort(function (a, b) { return b.v - a.v; });
        if (mejores[0].v > MATE - 1000) break; // ya ha visto un mate
      } catch (err) {
        if (err !== TIEMPO_AGOTADO) throw err;
        break;
      }
    }
    return mejores[0].m;
  }

  return {
    inicial: inicial,
    legales: legales,
    aplicar: aplicar,
    enJaque: enJaque,
    estadoFinal: estadoFinal,
    nombreJugada: nombreJugada,
    mejorJugada: mejorJugada,
    casillaRey: casillaRey,
    colorDe: colorDe,
    tipo: tipo,
    casilla: casilla,
    VALOR: VALOR,
  };
})();

if (typeof module !== "undefined") module.exports = Ajedrez;
