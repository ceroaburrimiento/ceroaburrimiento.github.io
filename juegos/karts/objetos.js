/* KARTS · Los seis objetos: el mismo dibujo en el marcador, detrás del coche y en la pista */
"use strict";
const OBJETOS = [
  { id: "cohete", n: "Cohete", q: "Un acelerón muy fuerte", col: "#ff6a2b" }, { id: "escudo", n: "Escudo", q: "Te protege de un golpe", col: "#24e0ff" }, { id: "bola", n: "Bola de billar", q: "Sale rodando y golpea al de delante", col: "#ffffff" },
  { id: "mina", n: "Mina", q: "La dejas detrás: quien la toca, explota", col: "#ff3d4d" }, { id: "domino", n: "Ficha de dominó", q: "Cae detrás de ti y corta el paso", col: "#ffe9b0" }, { id: "carta", n: "Carta de cambio", q: "Te cambia el sitio con el de delante", col: "#ffc52e" },
];
const objeto = (id) => OBJETOS.find((o) => o.id === id);
// Medidas: alrededor de 1 metro, centrados, mirando hacia +z
function mallaObjeto(id) {
  const m = new Malla(), T = M.mueve;
  if (id === "cohete") {
    m.pinta("#f4f5fb", .04, .85).en(M.id()).torno([[0, -.42], [.17, -.42], [.215, -.30], [.23, -.05], [.21, .14], [.165, .30]], 28); m.pinta("#ff3348", .05, .85).torno([[.166, .30], [.10, .46], [.045, .56], [0, .60]], 28); m.pinta("#ff3348", .05, .8).torno([[.218, -.24], [.232, -.20], [.234, -.14], [.226, -.13]], 28); m.pinta("#3a3d4c", 0, .8).torno([[0, -.52], [.13, -.52], [.10, -.42], [0, -.42]], 20);
    for (const s of [-1, 1]) { m.pinta("#ff3348", .05, .8).en(T(s * .27, -.34, 0)).rbox(.24, .34, .055, .025, (p) => [p[0], p[1] - s * p[0] * .75, p[2]]); m.en(T(0, -.34, s * .27)).rbox(.055, .34, .24, .025, (p) => [p[0], p[1] - s * p[2] * .75, p[2]]); }
    for (const s of [-1, 1]) { m.pinta("#ffc52e", .1, .9).en(T(0, .10, s * .205)).toro(.088, .024, 22, 8); m.pinta("#2bb8ff", .5, .95).en(T(0, .10, s * .205)).bola(.082, 1, 1, .32, 16); }
    m.pinta([1, .55, .10], 4, .5).en(T(0, -.66, 0)).bola(.105, 1, 1.7, 1, 14); m.pinta([1, .92, .55], 6, .5).en(T(0, -.60, 0)).bola(.06, 1, 1.5, 1, 10);
  } else if (id === "escudo") {
    const f = (w, h, d, r, z, c, l, b) => m.pinta(c, l, b).en(T(0, .02, z)).rbox(w, h, d, r, (p) => { const v = lim(p[1] / h + .5), k = v > .55 ? 1 : Math.pow(v / .55, .55); return [p[0] * k, p[1], p[2] + (1 - Math.pow(p[0] / (w / 2), 2)) * .05]; });
    f(.96, 1.12, .17, .06, 0, "#e9eefc", .05, .95); f(.80, .96, .19, .05, .01, "#1597ff", .22, .9); m.pinta("#0d5fd0", .15, .9).en(T(0, .02, .012)).rbox(.40, .95, .20, .03, (p) => { const v = lim(p[1] / .95 + .5), k = v > .55 ? 1 : Math.pow(v / .55, .55); return [p[0] * k + .20 * k, p[1], p[2] + .035]; });
    const R = (a) => .13 + .13 * Math.pow((Math.cos(5 * a) + 1) / 2, 1.3); for (const s of [-1, 1]) m.pinta("#ffd23a", .5, .85).en(T(0, .10, s * .10 + .05)).sup((u, v) => { const a = u * TAU, q = v * Math.PI, r = R(a) * Math.pow(Math.sin(q), .8); return [Math.sin(a) * r, Math.cos(a) * r, Math.cos(q) * .07]; }, 50, 12, [0, 0, 0]);
  } else if (id === "bola") {
    m.pinta("#14141c", .02, .98).en(M.id()).bola(.5, 1, 1, 1, 34); for (const g of [0, Math.PI]) { const G = M.mul(M.ry(g), T(0, .04, 0)); m.pinta("#ffffff", .30, .85).en(M.mul(G, T(0, 0, .405))).bola(.27, 1, 1, .40, 26); m.pinta("#14141c", 0, .6).en(M.mul(G, T(0, .068, .505))).toro(.058, .024, 22, 8); m.en(M.mul(G, T(0, -.072, .502))).toro(.074, .026, 22, 8); }
  } else if (id === "mina") {
    m.pinta("#3a3f55", .02, .9).en(M.id()).bola(.36, 1, 1, 1, 28); m.pinta("#ff3d4d", .25, .7).en(M.id()).torno([[.352, -.07], [.375, -.05], [.375, .05], [.352, .07]], 30); const d0 = [[0, 1, 0], [0, -1, 0]]; for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; d0.push([Math.cos(a), 0, Math.sin(a)]); if (i < 4) for (const s of [-1, 1]) { const b = i / 4 * TAU + .4; d0.push(uni([Math.cos(b), s * .95, Math.sin(b)])); } }
    for (const d of d0) { if (d[1] > .99) continue; const x = uni(cruz(d, Math.abs(d[1]) > .9 ? [1, 0, 0] : [0, 1, 0])); m.pinta("#aeb4cb", 0, .92).en(M.ejes(x, d, cruz(x, d), por3(d, .34))).torno([[.075, 0], [.055, .06], [.02, .17], [0, .185]], 12); } m.pinta("#aeb4cb", 0, .9).en(T(0, .35, 0)).torno([[.10, 0], [.10, .05], [0, .06]], 16); m.pinta([1, .08, .10], 6, .8).en(T(0, .43, 0)).bola(.085, 1, .9, 1, 14);
  } else if (id === "domino") {
    m.pinta("#fbf7ea", .06, .88).en(M.id()).rbox(.60, 1.16, .20, .07); for (const s of [-1, 1]) { m.pinta("#22222c", 0, .6).en(T(0, 0, s * .101)).rbox(.50, .028, .02, .008); for (const [y, l, c] of [[.29, [[-1, 1], [1, 1], [-1, 0], [1, 0], [-1, -1], [1, -1]], "#1b1b26"], [-.29, [[-1, 1], [1, 1], [0, 0], [-1, -1], [1, -1]], "#d8163c"]]) for (const [a, b] of l) m.pinta(c, .03, .8).en(T(a * .15, y + b * .15, s * .098)).bola(.062, 1, 1, .3, 14); }
  } else { // carta de cambio: dos flechas que se cruzan
    m.pinta("#ffffff", .08, .85).en(M.id()).rbox(.80, 1.14, .09, .04); for (const s of [-1, 1]) { m.pinta("#ffb400", .16, .85).en(T(0, 0, s * .028)).rbox(.69, 1.03, .05, .022); for (const q of [-1, 1]) { const c = q > 0 ? "#e3164a" : "#1660d8", G = T(q * .145 * s, 0, s * .062), up = q > 0 ? 1 : -1; m.pinta(c, .10, .7).en(M.mul(G, T(0, -up * .07, 0))).rbox(.115, .46, .03, .012); m.pinta(c, .10, .7).en(M.mul(G, T(0, up * .245, 0))).rbox(.30, .24, .03, .012, (p) => [p[0] * lim(.5 - up * p[1] / .24, .04, 1), p[1], p[2]]); } }
  }
  return m;
}
