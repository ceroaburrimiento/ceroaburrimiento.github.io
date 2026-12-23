/* KARTS · Los coches y sus pilotos (todo son piezas hechas con cuentas). Delante = +z */
"use strict";
const NEGRO = "#15151d", GRIS = "#5a6072";
// v: 0 Clásico, 1 Flecha (largo y bajo), 2 Canica (redondo), 3 Toro (ancho, con cuernos), 4 Trueno (en cuña, con rayos), 5 Corona (dorado)
function mallaCoche(v = 0) {
  const m = new Malla(), T = (...a) => M.mueve(...a), k01 = (z, a, b) => lim((z - a) / (b - a));
  const pint = () => m.pinta([1, 1, 1], 0, .93, 6), neon = (l = 3) => m.pinta([1, 1, 1], l, .6, 4), osc = (b = .55) => m.pinta(NEGRO, 0, b), cromo = () => m.pinta("#c9d2e6", 0, .95), blanco = () => m.pinta("#ffffff", 0, .9);
  const faro = (x, y, z, w = .17, h = .075) => { for (const s of [-1, 1]) { osc(.9).en(M.de(T(s * x, y, z), M.ry(s * .30), M.rx(-.25))).rbox(w + .07, h + .075, .12, .05); m.pinta([1, .95, .82], 9, .9).en(M.de(T(s * (x + .005), y, z + .05), M.ry(s * .30), M.rx(-.25))).rbox(w, h, .05, .024); } };
  const escape = (x, y, z, r = 1) => { for (const s of [-1, 1]) { cromo().en(M.de(T(s * x, y, z), M.rx(-Math.PI / 2 + .12), M.escala(r))).torno([[.0, -.22], [.085, -.22], [.085, .0], [.125, .08], [.135, .16], [.115, .17], [.095, .10], [.0, .06]], 18); m.pinta([1, .35, .08], 5, .5).en(M.de(T(s * x, y + .005, z - .10), M.rx(-Math.PI / 2 + .12), M.escala(r))).torno([[.0, .0], [.09, .02]], 14); } };
  // Lo común: suelo, asiento, motor, ejes y volante
  osc().en(T(0, .24, 0)).rbox(1.16, .14, 2.0, .06); osc(.35).en(M.de(T(0, .62, -.42), M.rx(-.18))).rbox(.66, .72, .16, .08); osc(.35).en(T(0, .36, -.10)).rbox(.62, .14, .66, .06); pint().en(M.de(T(0, .64, -.505), M.rx(-.18))).rbox(.72, .62, .10, .05);
  m.pinta(GRIS, 0, .8).en(T(0, .45, -.82)).rbox(.72, .34, .46, .07); for (let i = 0; i < 5; i++) m.pinta("#2a2d38", 0, .7).en(T(0, .64, -.68 - i * .07)).rbox(.58, .07, .03, .012); neon(2.2).en(T(0, .63, -.80)).rbox(.5, .015, .28, .006);
  for (const z of [.80, -.74]) m.pinta("#8b93a8", 0, .8).en(M.de(T(0, .30, z), M.rz(Math.PI / 2))).torno([[.0, -.72], [.035, -.72], [.035, .72], [.0, .72]], 10);
  m.pinta("#8b93a8", 0, .8).en(M.de(T(0, .62, .42), M.rx(-.95))).torno([[.02, -.28], [.02, .06]], 8); osc(.4).en(M.de(T(0, .70, .30), M.rx(-.55))).toro(.155, .026, 24, 8); pint().en(M.de(T(0, .70, .30), M.rx(-.55))).rbox(.26, .05, .03, .012); osc(.5).en(T(0, .27, -1.12)).rbox(1.2, .10, .16, .04);
  const pontones = (w, h, l, x, z, r) => { for (const s of [-1, 1]) { pint().en(T(s * x, .38, z)).rbox(w, h, l, r, (p) => { const k = lim((p[2] + l / 2) / l); return [p[0] * (1 - .22 * k) - s * .05 * k, p[1] * (1 - .28 * k) - .03 * k, p[2]]; }); osc(.9).en(M.de(T(s * (x - .025), .37, z + l / 2 - .005), M.rx(-.1))).rbox(w * .6, .15, .06, .03); neon(3.4).en(T(s * (x + w / 2 + .005), .34, z - .04)).rbox(.014, .035, l * .8, .006, (p) => { const k = lim((p[2] + l * .4) / (l * .8)); return [p[0] - s * .085 * k, p[1] - .02 * k, p[2]]; }); blanco().en(T(s * x, .38 + h / 2 + .005, z - .12)).rbox(.10, .02, l * .6, .01); } };
  const aleron = (y, w, z = -1.05) => { for (const s of [-1, 1]) osc(.8).en(M.de(T(s * .34, y - .22, z + .07), M.rx(-.22))).rbox(.04, .44, .16, .018); pint().en(M.de(T(0, y, z), M.rx(.16))).rbox(w, .05, .36, .024, (p) => [p[0], p[1] + Math.pow(Math.abs(p[0]) / (w / 2), 4) * .05, p[2]]); for (const s of [-1, 1]) { pint().en(T(s * w / 2, y + .02, z)).rbox(.045, .24, .44, .02); neon(3).en(T(s * (w / 2 + .028), y + .02, z)).rbox(.01, .04, .34, .004); } m.pinta([1, 1, 1], 1, .8, 9).en(T(0, y - .005, z - .188)).rbox(w * .8, .032, .03, .012); };
  const pilotosLuz = (y = .40, z = -.70) => { for (const s of [-1, 1]) m.pinta([1, 1, 1], 1, .8, 9).en(T(s * .56, y, z)).rbox(.18, .10, .05, .02); };
  if (v === 0) {
    pint().en(T(0, .40, .86)).rbox(1.02, .40, .98, .17, (p) => { const k = k01(p[2], -.49, .49); return [p[0] * (1 - .36 * k * k), p[1] * (1 - .50 * k) - .10 * k * k, p[2]]; }); blanco().en(T(0, .575, .84)).rbox(.26, .05, .86, .024, (p) => { const k = k01(p[2], -.43, .43); return [p[0] * (1 - .3 * k), p[1] - .20 * k * k - .012, p[2]]; });
    pint().en(T(0, .21, 1.36)).rbox(1.62, .07, .34, .033, (p) => [p[0], p[1] + Math.pow(Math.abs(p[0]) / .81, 3) * .07, p[2] - Math.pow(Math.abs(p[0]) / .81, 2) * .20]); for (const s of [-1, 1]) { pint().en(T(s * .81, .30, 1.17)).rbox(.05, .24, .36, .024); neon(3.2).en(T(s * .845, .30, 1.17)).rbox(.012, .05, .28, .005); } neon(2.6).en(T(0, .165, 1.37)).rbox(1.2, .02, .2, .01, (p) => [p[0], p[1], p[2] - Math.pow(Math.abs(p[0]) / .6, 2) * .10]);
    faro(.275, .42, 1.235); pontones(.36, .34, 1.16, .60, -.10, .13); escape(.30, .40, -1.10); aleron(1.02, 1.44); pilotosLuz();
  } else if (v === 1) { // Flecha
    pint().en(T(0, .37, 1.02)).rbox(.92, .34, 1.42, .14, (p) => { const k = k01(p[2], -.71, .71); return [p[0] * (1 - .74 * k), p[1] * (1 - .62 * k) - .12 * k * k, p[2]]; }); blanco().en(T(0, .52, .98)).rbox(.16, .05, 1.30, .02, (p) => { const k = k01(p[2], -.65, .65); return [p[0] * (1 - .55 * k), p[1] - .22 * k * k - .035 * k, p[2]]; });
    pint().en(T(0, .17, 1.58)).rbox(1.74, .05, .30, .022, (p) => [p[0], p[1] + Math.pow(Math.abs(p[0]) / .87, 3) * .05, p[2] - Math.pow(Math.abs(p[0]) / .87, 1.5) * .34]); pint().en(T(0, .25, 1.50)).rbox(1.5, .035, .16, .015, (p) => [p[0], p[1] + Math.pow(Math.abs(p[0]) / .75, 3) * .05, p[2] - Math.pow(Math.abs(p[0]) / .75, 1.5) * .28]); for (const s of [-1, 1]) { pint().en(T(s * .87, .28, 1.20)).rbox(.045, .26, .40, .02); neon(3.4).en(T(s * .90, .28, 1.20)).rbox(.012, .05, .32, .005); }
    neon(2.8).en(T(0, .13, 1.60)).rbox(1.1, .02, .14, .01, (p) => [p[0], p[1], p[2] - Math.pow(Math.abs(p[0]) / .55, 1.5) * .16]); faro(.24, .36, 1.12, .15, .05); pontones(.30, .28, 1.42, .58, -.12, .11); for (const s of [-1, 1]) pint().en(M.de(T(s * .56, .62, -.62), M.rx(-.12), M.rz(-s * .25))).rbox(.04, .30, .62, .018, (p) => [p[0], p[1] * (1 - .7 * k01(p[2], -.31, .31)), p[2]]);
    escape(.18, .46, -1.12, .92); escape(.36, .38, -1.08, .8); aleron(1.16, 1.60, -1.16); pint().en(M.de(T(0, .94, -1.02), M.rx(.10))).rbox(1.36, .035, .22, .016); pilotosLuz(.36);
  } else if (v === 2) { // Canica
    pint().en(T(0, .36, .80)).bola(.60, .92, .62, .98, 30); blanco().en(T(0, .37, .81)).bola(.605, .26, .625, .985, 24); for (const s of [-1, 1]) { pint().en(T(s * .56, .38, -.14)).bola(.40, .62, .62, 1.55, 22); blanco().en(T(s * .56, .385, -.14)).bola(.404, .20, .625, 1.555, 18); }
    { const p = []; for (let i = 0; i <= 44; i++) { const a = i / 44 * TAU, c = Math.cos(a), s = Math.sin(a), q = .55; p.push([Math.sign(c) * Math.pow(Math.abs(c), q) * .66, .235, .16 + Math.sign(s) * Math.pow(Math.abs(s), .75) * 1.30]); } m.pinta("#262636", 0, .5).en(M.id()).tubo(p, .085, 10); neon(3).en(T(0, .0, 0)).tubo(p.map((q) => [q[0] * 1.10, .235, .16 + (q[2] - .16) * 1.055]), .026, 6); }
    faro(.27, .42, 1.22, .13, .12); escape(.24, .42, -1.08, 1.05); for (const s of [-1, 1]) { pint().en(M.de(T(s * .46, .86, -.98), M.rz(-s * .22))).bola(.24, .30, 1.2, .95, 16); neon(3).en(M.de(T(s * .54, .86, -.98), M.rz(-s * .22), M.ry(Math.PI / 2))).toro(.15, .018, 20, 6); } pint().en(T(0, .80, -1.02)).rbox(.86, .05, .26, .024); m.pinta([1, 1, 1], 1, .8, 9).en(T(0, .795, -1.155)).rbox(.7, .032, .03, .012); pilotosLuz(.42, -.86);
  } else if (v === 4) { // Trueno
    const rayo = (mat, w, h, g) => { const p = [[.15, 1], [-.42, -.12], [-.03, -.12], [-.15, -1], [.42, .12], [.03, .12]].map(([x, y]) => [x * w, y * h]); m.en(mat); const F = (a, b, c, d) => { m.cuad([...a, g], [...b, g], [...c, g], [...d, g]); m.cuad([...a, -g], [...d, -g], [...c, -g], [...b, -g]); }; F(p[0], p[1], p[2], p[5]); F(p[2], p[3], p[4], p[5]); for (let i = 0; i < 6; i++) { const a = p[i], b = p[(i + 1) % 6]; m.cuad([...a, -g], [...b, -g], [...b, g], [...a, g]); } };
    pint().en(T(0, .40, .92)).rbox(1.0, .44, 1.34, .035, (p) => { const k = k01(p[2], -.67, .67); return [p[0] * (1 - .58 * k), p[1] * (1 - .72 * k) - .15 * k, p[2]]; });
    for (const s of [-1, 1]) { osc(.8).en(M.de(T(s * .27, .615, .62), M.rx(.17), M.ry(s * .16))).rbox(.13, .05, .5, .015); neon(3).en(M.de(T(s * .27, .642, .62), M.rx(.17), M.ry(s * .16))).rbox(.05, .02, .42, .006); }
    m.pinta("#ffffff", 0, .9); rayo(M.de(T(0, .535, 1.05), M.rx(-Math.PI / 2 + .29)), .22, .36, .022);
    for (const s of [-1, 1]) { pint().en(M.de(T(s * .46, .19, 1.36), M.ry(s * .42))).rbox(.92, .055, .34, .02); pint().en(M.de(T(s * .84, .33, 1.14), M.rz(-s * .18))).rbox(.045, .34, .44, .015, (p) => [p[0], p[1] * (1 - .55 * k01(p[2], -.22, .22)), p[2]]); neon(3.4).en(M.de(T(s * .87, .31, 1.12), M.rz(-s * .18))).rbox(.012, .05, .32, .005); neon(2.8).en(M.de(T(s * .46, .155, 1.38), M.ry(s * .42))).rbox(.8, .02, .24, .006); }
    faro(.29, .43, 1.20, .24, .045);
    for (const s of [-1, 1]) { pint().en(T(s * .60, .40, -.10)).rbox(.36, .36, 1.24, .03, (p) => { const k = k01(p[2], -.62, .62); return [p[0] * (1 - .5 * k), p[1] * (1 - .55 * k) - .05 * k, p[2]]; }); osc(.9).en(M.de(T(s * .66, .40, .30), M.ry(s * .28))).rbox(.05, .14, .34, .015); neon(3.4); rayo(M.de(T(s * .795, .40, -.36), M.ry(Math.PI / 2), M.rz(Math.PI / 2 * .9)), .20, .30, .012); }
    for (const s of [-1, 1]) { const b = M.de(T(s * .50, 1.0, -.98), M.rz(-s * .20), M.rx(-.22), M.ry(Math.PI / 2)); osc(.8); rayo(M.mul(b, T(0, 0, 0)), .52, .56, .022); neon(3.2); rayo(M.mul(b, T(0, 0, 0)), .38, .43, .034); }
    pint().en(M.de(T(0, .88, -1.06), M.rx(.18))).rbox(.96, .05, .30, .018, (p) => [p[0], p[1] - Math.abs(p[0]) * .16 + .04, p[2]]); m.pinta([1, 1, 1], 1, .8, 9).en(T(0, .855, -1.215)).rbox(.62, .032, .03, .01);
    escape(.30, .42, -1.10, 1.08); pilotosLuz(.40, -.72);
  } else if (v === 5) { // Corona
    const oro = () => m.pinta("#ffbe32", .06, .95), corona = (cx, cy, cz, R, h, n, joya, arco = 1, ini = 0) => { // aro con puntas y bolas
      const N = n * 8, P = (u, w) => { const a = (ini + u * arco) * TAU, q = u * n % 1, al = h * (.42 + .58 * Math.pow(Math.abs(q * 2 - 1), 1.1)), r = R * (1 + .16 * w * al / h); return [cx + Math.sin(a) * r, cy + al * w, cz - Math.cos(a) * r]; };
      oro().en(M.id()).sup((u, w) => { const k = Math.round(w * 4), g = k === 2 || k === 3 ? .03 : 0, p = P(u, k === 1 || k === 2 ? 1 : 0), a = (ini + u * arco) * TAU; return [p[0] - Math.sin(a) * g, p[1], p[2] + Math.cos(a) * g]; }, N, 4); // cerrada: por fuera, canto, por dentro y base
      const aro = []; for (let i = 0; i <= N; i++) aro.push(P(i / N, .06)); oro().tubo(aro, R * .055, 7);
      for (let i = 0; i <= (arco < 1 ? n : n - 1); i++) { const p = P(Math.min(.99999, i / n), 1), q = P(Math.min(.99999, (i + .5) / n), .5); oro().en(T(...p)).bola(R * .085, 1, 1, 1, 10); if (joya && i < n) { joya(i); m.en(T(...q)).bola(R * .06, 1, 1.2, 1, 8); } } };
    pint().en(T(0, .46, .84)).rbox(.98, .50, 1.02, .14, (p) => { const k = k01(p[2], -.51, .51); return [p[0] * (1 - .30 * k), p[1] * (1 - .14 * k) - .02 * k, p[2]]; });
    oro().en(T(0, .705, .82)).rbox(.17, .05, .96, .022, (p) => [p[0] * (1 - .25 * k01(p[2], -.48, .48)), p[1] - .055 * k01(p[2], -.48, .48), p[2]]);
    oro().en(T(0, .46, 1.35)).rbox(.62, .46, .08, .035, (p) => [p[0] * (1 + .18 * p[1]), p[1], p[2]]); osc(.9).en(T(0, .46, 1.385)).rbox(.50, .34, .04, .015); for (let i = -3; i <= 3; i++) oro().en(T(i * .068, .46, 1.405)).rbox(.024, .33, .03, .01);
    corona(0, .70, 1.26, .085, .10, 5);
    for (const s of [-1, 1]) { oro().en(M.de(T(s * .40, .50, 1.27), M.rx(Math.PI / 2))).torno([[0, -.16], [.10, -.10], [.145, .02], [.15, .06], [.125, .07]], 22); m.pinta([1, .95, .82], 9, .9).en(M.de(T(s * .40, .50, 1.325), M.rx(Math.PI / 2))).torno([[.125, 0], [.09, .03], [0, .04]], 18); }
    oro().en(T(0, .21, 1.36)).rbox(1.56, .09, .20, .04, (p) => [p[0], p[1], p[2] - Math.pow(Math.abs(p[0]) / .78, 2) * .18]); for (const s of [-1, 1]) oro().en(T(s * .78, .24, 1.17)).bola(.075, 1, 1, 1, 12); neon(2.6).en(T(0, .155, 1.36)).rbox(1.2, .02, .14, .008, (p) => [p[0], p[1], p[2] - Math.pow(Math.abs(p[0]) / .6, 2) * .10]);
    for (const s of [-1, 1]) { pint().en(T(s * .60, .39, -.10)).rbox(.36, .36, 1.16, .15); oro().en(T(s * .60, .565, -.10)).rbox(.07, .03, 1.0, .012); oro().en(T(s * .785, .30, -.10)).rbox(.03, .06, 1.06, .012); neon(3.4).en(T(s * .787, .42, -.10)).rbox(.014, .03, .86, .006); for (let i = 0; i < 3; i++) { m.pinta(["#ff2d6f", "#24c8ff", "#3ddc84"][i], .5, .95).en(T(s * .785, .355, -.42 + i * .32)).bola(.045, .5, 1, 1, 10); } }
    m.pinta("#a3123a", 0, .5).en(M.de(T(0, .64, -.335), M.rx(-.18))).rbox(.56, .60, .05, .024); for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) oro().en(M.de(T(0, .64, -.335), M.rx(-.18), T(a * .16, b * .17, .028))).bola(.02, 1, 1, .6, 6);
    corona(0, .74, -.64, .56, .46, 6, (i) => m.pinta(["#ff2d6f", "#24c8ff", "#3ddc84"][i % 3], .5, .95), .5, .75 - .5); 
    for (const s of [-1, 1]) oro().en(M.de(T(s * .40, .60, -.90), M.rx(-.12))).torno([[0, -.2], [.035, -.2], [.035, .2], [0, .2]], 10);
    m.pinta([1, 1, 1], 1, .8, 9).en(T(0, .60, -1.10)).rbox(.6, .04, .03, .012); escape(.28, .40, -1.10, 1.12); pilotosLuz(.42, -.72);
  } else { // Toro
    pint().en(T(0, .47, .80)).rbox(1.14, .52, .92, .10, (p) => { const k = k01(p[2], -.46, .46); return [p[0] * (1 - .08 * k), p[1] * (1 - .16 * k), p[2]]; }); for (const s of [-1, 1]) blanco().en(T(s * .17, .735, .78)).rbox(.13, .03, .86, .012, (p) => [p[0], p[1] - .045 * k01(p[2], -.43, .43), p[2]]); osc(.8).en(T(0, .76, .66)).rbox(.30, .12, .36, .05);
    for (const y of [.26, .46, .62]) m.pinta("#c9d2e6", 0, .95).en(M.de(T(0, y, 1.40), M.rz(Math.PI / 2))).torno([[0, -.62], [.045, -.62], [.045, .62], [0, .62]], 12); for (const x of [-.44, 0, .44]) m.pinta("#c9d2e6", 0, .95).en(T(x, .44, 1.42)).torno([[0, -.24], [.04, -.24], [.04, .24], [0, .24]], 10); osc(.7).en(T(0, .28, 1.24)).rbox(1.36, .16, .22, .06);
    for (const s of [-1, 1]) { const eje = (t) => [s * (.42 + .40 * Math.sin(t * 1.75)), .74 + .10 * t + .46 * t * t * t, 1.02 + .20 * Math.sin(t * 1.9)]; m.en(M.id()); for (const [a, b, c] of [[0, .74, "#f8efd8"], [.74, 1, "#3a2116"]]) m.pinta(c, .03, .7).sup((u, v) => { const t = a + (b - a) * v, p = eje(t), q = eje(t + .02), d = uni(res3(q, p)), x = uni(cruz(d, [0, 0, 1])), y = cruz(x, d), R = .105 * Math.pow(1 - t, .62) + .004, g = -s * u * TAU; return sum3(p, sum3(por3(x, Math.cos(g) * R), y, Math.sin(g) * R)); }, 14, 14); m.pinta("#c9d2e6", 0, .95).en(M.de(T(s * .40, .74, 1.02), M.rz(Math.PI / 2))).torno([[0, -.05], [.13, -.05], [.13, .05], [0, .05]], 16); } // cuernos
    faro(.36, .47, 1.27, .20, .13); for (const s of [-1, 1]) { pint().en(T(s * .66, .43, -.10)).rbox(.38, .44, 1.12, .09); neon(3.4).en(T(s * .855, .42, -.10)).rbox(.014, .05, .92, .006); blanco().en(T(s * .66, .655, -.10)).rbox(.12, .02, .9, .01); cromo().en(T(s * .56, .84, -.82)).torno([[0, -.4], [.085, -.4], [.085, .34], [.11, .40], [.09, .41], [.07, .34], [0, .3]], 16); m.pinta([1, .35, .08], 4, .5).en(T(s * .56, 1.19, -.82)).torno([[0, 0], [.07, .01]], 12); }
    escape(.26, .38, -1.10, 1.1); pint().en(M.de(T(0, .92, -1.02), M.rx(.12))).rbox(.92, .09, .34, .04); for (const s of [-1, 1]) osc(.8).en(T(s * .28, .74, -.98)).rbox(.06, .34, .14, .02); m.pinta([1, 1, 1], 1, .8, 9).en(T(0, .915, -1.20)).rbox(.74, .045, .03, .012); pilotosLuz(.48);
  }
  return m;
}
const RUEDA = [1, .97, .92, 1.17, 1, 1], VIA = [.76, .76, .76, .82, .76, .76]; // tamaño de las ruedas y separación, según el coche
function mallaRueda() {
  const m = new Malla(); m.m = M.rz(Math.PI / 2);
  m.pinta("#ffffff", 0, .4, 14).torno([[.18, -.15], [.27, -.165], [.325, -.13], [.345, -.07], [.345, .07], [.325, .13], [.27, .165], [.18, .15]], 32);
  for (let i = 0; i < 24; i++) for (const s of [-1, 1]) { const a = (i + (s > 0 ? .5 : 0)) / 24 * TAU; m.pinta("#26262f", 0, .3).en(M.de(M.rz(Math.PI / 2), M.ry(a), M.mueve(.346, s * .055, 0))).rbox(.022, .085, .042, .008); }
  for (const s of [-1, 1]) { m.pinta([1, 1, 1], 2.4, .6, 4).en(M.de(M.rz(Math.PI / 2), M.mueve(0, s * .152, 0), M.rx(Math.PI / 2))).toro(.205, .013, 32, 6); m.pinta("#c9d2e6", 0, .92).en(M.de(M.rz(Math.PI / 2), M.mueve(0, s * .10, 0))).torno([[.0, s * .055], [.05, s * .05], [.06, s * .02], [.19, s * .0]], 24); for (let i = 0; i < 5; i++) m.pinta([1, 1, 1], 0, .9, 6).en(M.de(M.rz(Math.PI / 2), M.ry(i / 5 * TAU), M.mueve(.115, s * .125, 0))).rbox(.16, .03, .055, .012); }
  return m;
}
function ojos(m, x, y, z, r, o = {}) { // dos ojos simpáticos
  for (const s of [-1, 1]) { const G = M.de(M.mueve(s * x, y, z), M.ry(s * (o.giro || .18)), M.rx(o.sube || 0)); m.pinta("#ffffff", .12, .8).en(G).bola(r, .82, 1.1, .42, 20); m.pinta("#170b2e", 0, .95).en(M.mul(G, M.mueve(-s * r * .10, -r * .02, r * .30))).bola(r * .60, .9, 1.1, .34, 16); m.pinta("#ffffff", 1.2, .8).en(M.mul(G, M.mueve(-r * .22, r * .28, r * .47))).bola(r * .17, 1, 1, .5, 8);
    if (o.cejas) m.pinta(o.cejas, 0, .4).en(M.de(M.mueve(s * x, y + r * 1.25, z + r * .15), M.ry(s * .2), M.rz(s * .38))).rbox(r * 1.5, r * .30, r * .28, r * .13); }
}
function sonrisa(m, y, z, w, col = "#3a1030") { const p = []; for (let i = 0; i <= 14; i++) { const a = mez(-1, 1, i / 14); p.push([a * w, y - (1 - a * a) * w * .55, z - a * a * w * .16]); } m.pinta(col, 0, .5).en(M.id()).tubo(p, w * .13, 8); }
// Cada piloto sentado: cabeza grande en el origen de cabeza (0, 1.18, -.12)
function mallaPiloto(tipo, col) {
  const m = new Malla(), Y = 1.20, Z = -.14, T = M.mueve;
  const piel = { chispa: "#ffc21c", dado: "#f4f4ff", peon: "#e9dcc0", golf: "#ffffff", mina: "#3b3f52", domino: "#f3f3ee", serpiente: "#37d45a", carta: "#f2203f" }[tipo];
  m.pinta(col, 0, .6).en(T(0, .66, -.17)).rbox(.44, .46, .34, .15, (p) => [p[0] * (1 - .18 * lim(p[1] * 2 + .5)), p[1], p[2]]); m.pinta("#ffffff", .1, .5).en(T(0, .68, .0)).rbox(.10, .34, .02, .01);
  for (const s of [-1, 1]) { const h = [s * .20, .80, -.12], c = [s * .33, .68, .08], w = [s * .15, .75, .27], p = []; for (let i = 0; i <= 10; i++) { const t = i / 10; p.push(sum3(sum3(por3(h, (1 - t) * (1 - t)), c, 2 * t * (1 - t)), w, t * t)); } m.pinta(col, 0, .6).en(M.id()).tubo(p, .068, 10); m.pinta("#ffffff", .06, .6).en(T(...w)).bola(.092, 1, 1, 1, 14); }
  if (tipo === "chispa") {
    const R = (a) => { const k = Math.pow((Math.cos(5 * a) + 1) / 2, 1.25); return .355 + .165 * k + .15 * k * Math.pow(Math.max(0, Math.cos(a)), 10); };
    m.pinta("#ffb80f", .34, .72).en(T(0, Y + .06, Z)).sup((u, v) => { const a = u * TAU, f = v * Math.PI, r = R(a) * Math.pow(Math.sin(f), .85); return [Math.sin(a) * r, Math.cos(a) * r, Math.cos(f) * .235]; }, 80, 26, [0, 0, 0]);
    ojos(m, .135, Y + .09, Z + .225, .108, { giro: .15 }); sonrisa(m, Y - .045, Z + .238, .085); for (const s of [-1, 1]) m.pinta("#ff5c86", .25, .4).en(M.de(T(s * .235, Y - .01, Z + .185), M.ry(s * .5))).bola(.05, 1, .65, .3, 12);
  } else if (tipo === "dado") {
    m.pinta(piel, 0, .8).en(M.de(T(0, Y + .02, Z), M.rz(.05))).rbox(.70, .70, .66, .13); const P = (l, G) => l.forEach(([x, y]) => m.pinta("#e01f4f", .1, .6).en(M.mul(M.mul(T(0, Y + .02, Z), G), T(x, y, .332))).bola(.062, 1, 1, .22, 14));
    P([[-.17, .17], [.17, -.17], [0, 0], [-.17, -.17], [.17, .17]], M.ry(Math.PI)); P([[-.15, .16], [.15, -.16], [0, 0]], M.de(M.ry(Math.PI / 2), T(0, 0, .02))); P([[-.15, .16], [.15, -.16]], M.de(M.ry(-Math.PI / 2), T(0, 0, .02))); P([[-.16, .18], [-.16, 0], [-.16, -.18], [.16, .18], [.16, 0], [.16, -.18]], M.de(M.rx(-Math.PI / 2), T(0, 0, .02)));
    ojos(m, .155, Y + .07, Z + .33, .115, { giro: .03, cejas: "#e01f4f" }); sonrisa(m, Y - .10, Z + .345, .10, "#8c1236");
  } else if (tipo === "peon") {
    m.pinta(piel, 0, .85).en(T(0, Y - .24, Z)).torno([[.0, .0], [.26, .0], [.275, .035], [.25, .075], [.15, .10], [.135, .15], [.23, .17], [.24, .20], [.20, .225], [.24, .28], [.285, .36], [.295, .44], [.27, .54], [.20, .63], [.10, .68], [.0, .69]], 40); m.pinta("#ffcf40", .1, .95).en(T(0, Y - .24, Z)).torno([[.155, .125], [.17, .145], [.155, .165]], 32);
    ojos(m, .115, Y + .19, Z + .25, .10, { giro: .3 }); sonrisa(m, Y + .055, Z + .275, .07);
  } else if (tipo === "golf") {
    const hoy = Array.from({ length: 150 }, (_, i) => { const y = 1 - (i + .5) / 75, r = Math.sqrt(1 - y * y), a = i * 2.399963; return [Math.cos(a) * r, y, Math.sin(a) * r]; });
    m.pinta(piel, .02, .8).en(T(0, Y + .02, Z)).sup((u, v) => { const a = u * TAU, b = (v - .5) * Math.PI, d = [Math.cos(a) * Math.cos(b), Math.sin(b), Math.sin(a) * Math.cos(b)]; let h = 0; for (const q of hoy) { const c = punto(d, q); if (c > .9945) h = Math.max(h, (c - .9945) / .0055); } return por3(d, .375 - .020 * Math.min(1, h * 1.6)); }, 110, 60, [0, 0, 0]);
    ojos(m, .135, Y + .08, Z + .325, .11, { giro: .28 }); sonrisa(m, Y - .08, Z + .365, .09); m.pinta(col, 0, .7).en(M.de(T(0, Y + .22, Z), M.rx(-.12))).torno([[.375, .0], [.35, .10], [.25, .19], [.12, .225], [.0, .23]], 36); m.pinta(col, 0, .7).en(M.de(T(0, Y + .235, Z + .36), M.rx(.12))).rbox(.50, .035, .34, .016, (p) => [p[0] * (1 - .35 * lim(p[2] / .17)), p[1] - p[0] * p[0] * .25, p[2]]);
  } else if (tipo === "mina") {
    m.pinta(piel, 0, .9).en(T(0, Y + .02, Z)).bola(.35, 1, 1, 1, 32); for (let i = 0; i < 14; i++) { const y = 1 - (i + .5) / 7, r = Math.sqrt(1 - y * y), a = i * 2.399963 + .7, d = [Math.cos(a) * r, y, Math.sin(a) * r]; if (d[2] > .45 && Math.abs(d[1]) < .62) continue; const x = uni(cruz(d, [0, .1, 1])); m.pinta("#8d93ab", 0, .9).en(M.mul(T(0, Y + .02, Z), M.ejes(x, d, cruz(x, d), por3(d, .33)))).torno([[.075, .0], [.06, .05], [.025, .13], [.0, .15]], 14); }
    m.pinta([1, .1, .1], 5, .8).en(T(0, Y + .40, Z)).bola(.06, 1, .8, 1, 14); ojos(m, .13, Y + .06, Z + .30, .105, { giro: .28, cejas: "#ff3b3b" }); sonrisa(m, Y - .09, Z + .335, .08, "#ff3b3b");
  } else if (tipo === "domino") {
    m.pinta(piel, 0, .85).en(T(0, Y + .12, Z)).rbox(.52, .90, .24, .07); const P = (z, l) => l.forEach(([x, y]) => m.pinta("#1a1a26", 0, .8).en(T(x, Y + .12 + y, Z + z)).bola(.052, 1, 1, .25, 12)); m.pinta("#1a1a26", 0, .6).en(T(0, Y + .12, Z)).rbox(.44, .022, .252, .008);
    P(-.121, [[-.14, .32], [.14, .12], [0, .22], [-.14, -.12], [.14, -.12], [-.14, -.32], [.14, -.32]]); P(.121, [[-.13, -.12], [.13, -.32], [0, -.22]]); ojos(m, .12, Y + .32, Z + .125, .10, { giro: .03 }); sonrisa(m, Y + .185, Z + .135, .07);
  } else if (tipo === "serpiente") {
    const p = []; for (let i = 0; i <= 26; i++) { const t = i / 26; p.push([Math.sin(t * 9) * .10 * (1 - t), .80 + t * .42, Z - .06 + Math.cos(t * 9) * .08 * (1 - t)]); } m.pinta(piel, .05, .75).en(M.id()).tubo(p, .15, 16); m.pinta(piel, .05, .75).en(T(0, Y + .14, Z + .07)).bola(.28, 1.05, .82, 1.2, 28); for (const s of [-1, 1]) m.pinta("#c8ff5a", .2, .6).en(T(s * .16, Y + .10, Z - .12)).bola(.07, .5, .9, 1, 12);
    ojos(m, .15, Y + .30, Z + .22, .115, { giro: .15 }); sonrisa(m, Y + .09, Z + .40, .11); m.pinta("#ff2f5e", .3, .6).en(M.de(T(0, Y + .02, Z + .47), M.rx(.25))).rbox(.05, .014, .20, .006);
  } else if (tipo === "reina") {
    const B = Y - .24; m.pinta("#ffe2f3", 0, .85).en(T(0, B, Z)).torno([[.0, .0], [.26, .0], [.275, .035], [.25, .075], [.15, .10], [.135, .15], [.23, .17], [.24, .20], [.20, .225], [.255, .29], [.295, .38], [.305, .47], [.29, .56], [.25, .61], [.0, .62]], 40); m.pinta("#ffcf40", .1, .95).en(T(0, B, Z)).torno([[.155, .125], [.17, .145], [.155, .165]], 32);
    m.pinta("#ffc52e", .1, .95).en(T(0, B + .565, Z)).torno([[.27, -.02], [.31, -.02], [.315, .0], [.315, .05], [.30, .07], [.27, .07]], 40);
    m.pinta("#ff3fa8", .1, .8).en(T(0, B + .60, Z)).torno([[.27, 0], [.26, .08], [.19, .16], [.07, .20], [0, .205]], 28); m.pinta("#ffc52e", .1, .95).en(T(0, B + .845, Z)).bola(.055, 1, 1, 1, 14);
    for (let i = 0; i < 8; i++) { const a = (i + .5) / 8 * TAU, x = Math.sin(a), z = Math.cos(a), base = [x * .295, B + .60, Z + z * .295], pt = [x * .385, B + .80, Z + z * .385], p = []; m.pinta("#ffc52e", .1, .95).en(M.id()); for (const e of [-1, 1]) { const q = a + e * .33, b = [Math.sin(q) * .30, B + .615, Z + Math.cos(q) * .30], d = [Math.sin(q) * .272, B + .615, Z + Math.cos(q) * .272], di = [x * .355, B + .80, Z + z * .355]; m.cuad(b, [x * .30, B + .615, Z + z * .30], pt, pt); m.cuad(d, [x * .272, B + .615, Z + z * .272], di, di); m.cuad(b, d, di, pt); } m.pinta("#ffc52e", .1, .95).en(T(...pt)).bola(.036, 1, 1, 1, 10); m.pinta(i % 2 ? "#24c8ff" : "#ff2d6f", .4, .95).en(T(x * .315, B + .59, Z + z * .315)).bola(.024, 1, 1, 1, 8); }
    ojos(m, .115, B + .43, Z + .26, .10, { giro: .3 }); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const a = .55 + i * .38, c = [s * .118, B + .435, Z + .275], f = (r) => [c[0] + s * Math.cos(a) * r, c[1] + Math.sin(a) * r, c[2] + .045 - r * .55]; m.pinta("#3a1030", 0, .5).en(M.id()).tubo([f(.08), f(.11), f(.14)], .012, 6); }
    sonrisa(m, B + .285, Z + .285, .06, "#d4145a"); for (const s of [-1, 1]) m.pinta("#ff7ab8", .2, .4).en(M.de(T(s * .20, B + .315, Z + .20), M.ry(s * .7))).bola(.042, 1, .65, .3, 10);
  } else if (tipo === "as") {
    const cv = (t) => { const s = Math.sin(t), y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t); return [.0242 * 16 * s * s * s, -.0258 * y]; }, C = [0, Y + .13, Z];
    m.pinta("#211a36", .03, .95).en(T(...C)).sup((u, v) => { const o = cv(u * TAU), f = v * Math.PI, k = Math.pow(Math.sin(f), .62); return [o[0] * k, o[1] * k, Math.cos(f) * .235]; }, 72, 24, [0, 0, 0]);
    m.pinta("#ffc52e", .15, .95).en(T(...C)).sup((u, w) => { const o = cv(u * TAU), l = Math.hypot(...o) || 1, b = w * TAU, k = 1.0 + Math.cos(b) * .036 / l; return [o[0] * k, o[1] * k, Math.sin(b) * .036]; }, 72, 8);
    m.pinta("#211a36", .03, .95).en(T(0, Y - .33, Z)).torno([[0, 0], [.17, 0], [.16, .03], [.085, .11], [.065, .24], [.06, .36]], 24); m.pinta("#ffc52e", .15, .95).en(T(0, Y - .33, Z)).torno([[.15, -.012], [.18, -.008], [.18, .018], [.15, .03]], 28);
    ojos(m, .135, Y + .10, Z + .195, .108, { giro: .12, cejas: "#ffc52e" }); sonrisa(m, Y - .035, Z + .225, .09, "#ffc52e");
    for (const s of [-1, 1]) m.pinta("#ffc52e", .1, .9).en(M.de(T(s * .17, .90, -.30), M.rz(-s * .45), M.ry(-s * .5))).rbox(.20, .30, .035, .015, (p) => [p[0] * (1 + p[1] * 1.2), p[1], p[2]]);
    m.pinta("#ffc52e", .15, .95).en(M.de(T(0, .70, .012), M.rx(Math.PI / 2))).torno([[0, 0], [.055, 0], [.055, .02], [0, .025]], 6);
  } else { // carta
    m.pinta(piel, .03, .85).en(M.de(T(0, Y + .14, Z), M.rx(-.05))).rbox(.62, .92, .10, .05); for (const s of [-1, 1]) { m.pinta("#ffffff", .03, .7).en(M.de(T(0, Y + .14, Z), M.rx(-.05), M.rz(-.5), T(0, 0, s * .047))).bola(.33, .72, 1.12, .045, 32); if (s < 0) m.pinta("#f2203f", .1, .7).en(M.de(T(0, Y + .14, Z - .062), M.rx(-.05), M.rz(.15))).toro(.12, .035, 28, 8); if (s < 0) m.pinta("#f2203f", .1, .7).en(M.de(T(0, Y + .14, Z - .062), M.rx(-.05), M.rz(-.75))).rbox(.05, .30, .05, .02); }
    ojos(m, .12, Y + .21, Z + .06, .105, { giro: .05, cejas: "#7a0c20" }); sonrisa(m, Y + .02, Z + .075, .09);
  }
  return m;
}
// st: velocidad, aceleración, agarre y peso (1 a 5). Los cuatro primeros están abiertos; los otros se ganan
const PILOTOS = [
  { n: "Chispa", tipo: "chispa", col: "#ffb300", neon: "#ffd23a", traje: "#ff2d6f", st: [3, 3, 3, 3], coche: 0 }, { n: "Dado", tipo: "dado", col: "#e3164a", neon: "#ff3d6e", traje: "#e3164a", st: [3, 4, 2, 3], coche: 0 },
  { n: "Hoyito", tipo: "golf", col: "#0ea84f", neon: "#39ff92", traje: "#0c9145", st: [2, 4, 4, 2], coche: 1 }, { n: "Doble Seis", tipo: "domino", col: "#0e6fe0", neon: "#38b6ff", traje: "#0d5fc0", st: [4, 2, 2, 4], coche: 2 },
  { n: "Ssseba", tipo: "serpiente", col: "#ff6a00", neon: "#c4ff3a", traje: "#ff7a14", st: [3, 3, 5, 2], coche: 3 }, { n: "Última", tipo: "carta", col: "#e8eaf4", neon: "#33f0ff", traje: "#f2203f", st: [3, 5, 3, 2], coche: 1 },
  { n: "Bum", tipo: "mina", col: "#20232f", neon: "#ff4422", traje: "#c02b1a", st: [4, 2, 2, 5], coche: 2 }, { n: "Peón", tipo: "peon", col: "#6a2bd9", neon: "#a96bff", traje: "#5a21c4", st: [5, 2, 3, 3], coche: 3 },
  { n: "Reina", tipo: "reina", col: "#e0219a", neon: "#ff9df5", traje: "#c2187f", st: [4, 4, 3, 3], coche: 4 }, { n: "As", tipo: "as", col: "#5b1fb8", neon: "#ffd23a", traje: "#5b1fb8", st: [5, 4, 3, 3], coche: 5 },
];
const RIVALES = 8; // en las carreras salen los ocho primeros; Reina y As solo los lleva quien los gana
// Con quién se corre: tú y los siete primeros que no sean tú
const parrilla = (yo) => [yo, ...PILOTOS.map((_, i) => i).filter((i) => i !== yo)].slice(0, RIVALES);
// Colores para el coche: [pintura, neón]. El 0 es el de cada piloto
const COLORES = [null, ["#ffb300", "#ffd23a"], ["#e3164a", "#ff3d6e"], ["#0ea84f", "#39ff92"], ["#0e6fe0", "#38b6ff"], ["#ff6a00", "#c4ff3a"], ["#e8eaf4", "#33f0ff"], ["#20232f", "#ff4422"], ["#6a2bd9", "#a96bff"], ["#e0219a", "#ff9df5"], ["#5b1fb8", "#ffd23a"]];
const COLNOM = ["El del piloto", "Amarillo", "Rojo", "Verde", "Azul", "Naranja", "Blanco", "Negro", "Morado", "Rosa", "Morado y oro"];
const colorDe = (k) => COLORES[k.color || 0] || [PILOTOS[k.i].col, PILOTOS[k.i].neon];
const COCHES = [
  { n: "Clásico", d: [0, 0, 0, 0], q: "Equilibrado: no cambia nada" }, { n: "Canica", v: 2, d: [-1, 0, 1, 0], q: "Ágil: más agarre, menos velocidad" },
  { n: "Toro", v: 3, d: [0, -1, 0, 1], q: "Pesado: aguanta los golpes, arranca lento" }, { n: "Flecha", v: 1, d: [1, 0, -1, 0], q: "Rápido: más velocidad, menos agarre" },
  { n: "Trueno", v: 4, d: [1, 1, -1, 0], q: "Eléctrico: más velocidad y salida, menos agarre" }, { n: "Corona", v: 5, d: [1, 1, 0, 0], q: "De lujo: más velocidad y salida, sin perder nada" },
].map((c, i) => ({ v: 0, ...c, i }));
// Los adornos de los difíciles: la corona que suelta Reina y la pica de la entrada del As
function mallaCorona() {  const c=new Malla(),P=(k,al)=>{const a=k*TAU,r=.42*(1+.16*al);return[Math.sin(a)*r,al*.5-.2,Math.cos(a)*r];};c.pinta("#ffbe32",.5,.95);c.sup((u,w)=>{const k=Math.round(w*4),g=k===2||k===3?.05:0,q=u*5%1,h=.42+.58*Math.abs(q*2-1),p=P(u,k===1||k===2?h:0),a=u*TAU;return[p[0]-Math.sin(a)*g,p[1],p[2]-Math.cos(a)*g];},30,4);const l=[];for(let i=0;i<=30;i++)l.push(P(i/30,.05));c.tubo(l,.05,6);for(let i=0;i<5;i++)c.en(M.mueve(...P(i/5,1.04))).bola(.075,1,1,1,8);return c; }
function mallaPica() { 
  const e=new Malla(),cv=(t)=>{const s=Math.sin(t);return[.0242*16*s*s*s,-.0258*(13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t))];};e.pinta("#ffbe32",.5,.95).sup((u,v)=>{const o=cv(u*TAU),f=v*Math.PI,k=Math.pow(Math.sin(f),.5);return[o[0]*k,o[1]*k,Math.cos(f)*.09];},48,8,[0,0,0]);e.en(M.mueve(0,-.42,0)).torno([[0,0],[.17,0],[.08,.1],[.05,.3]],16);return e; }
