/* KARTS · Dibujar un kart y sus efectos (lo usan el vídeo y el juego) */
"use strict";
const ESC = 1.28, pa = new Particulas(), rz = azar(77), R = (a = 1) => rz(-a, a), LUZN = NEONES.map(hex);
const temb = (t, k) => Math.sin(t * 37 * k) * .5 + Math.sin(t * 61 * k + 1.3) * .3 + Math.sin(t * 17 * k + 4) * .4;
/* ---------- Un kart ---------- */
// Mallas compartidas: Mco[variante de coche], Mru (rueda), Mpi[piloto], Mob[objeto]
const Mco = [], Mpi = [], Mob = {}; let Mru = null, Mcaja = null, Mcorona = null, Mpica = null;
function kart(w, k, cosas, karts) {
  const e = w.P.en(k.s, k.x, (k.y || 0)), yaw = (k.yaw || 0), f = sum3(por3(e.f, Math.cos(yaw)), e.r, Math.sin(yaw)); ponKart(k, e.p, uni(f), e.u, cosas, karts);
}
function ponKart(k, p0, f, u, cosas, karts) {
  const v = COCHES[k.coche || 0].v, rr = RUEDA[v], r = uni(cruz(f, u)), bote = (k.quieto ? .006 : .014) * Math.sin(k.s * 1.9 + k.i * 2 + (k.quieto ? T0 * 55 : 0)), n = cosas.length;
  let B = M.ejes(por3(r, -1), u, f, p0); B = M.de(B, M.rx(k.cab || 0), M.rz(k.lado || 0), M.escala(ESC)); const C = M.de(B, M.mueve(0, bote + (rr - 1) * .30, 0), M.rz((k.lado || 0) * .3 + (k.k || 0)), M.rx((k.mor || 0)));
  const [t, t2] = colorDe(k).map(hex), alto = v === 3 ? .05 : v === 1 ? -.05 : 0; cosas.push({ m: Mco[v], w: C, tinta: t, tinta2: t2, frena: k.frena || 0 }, { m: Mpi[k.i], w: M.de(C, M.mueve(0, .5 + alto, -.1), M.rz(-(k.giro || 0) * .35 + (k.lado || 0)), M.ry(-(k.mirar || 0)), M.mueve(0, -.5, .1)), tinta: t, tinta2: t2 });
  const L = k.ad && k.ad.llanta, cl = L && L.a ? colorAd(L, T0) : null, aro = cl ? { tinta: cl, tinta2: cl } : { tinta: t, tinta2: t2 };
  for (const a of [-1, 1]) for (const z of [.80, -.74]) cosas.push({ m: Mru, w: M.de(B, M.mueve(a * VIA[v], .345 * rr, z), M.ry(z > 0 ? -(k.giro || 0) : 0), M.rx(k.s / .345 / rr / ESC % TAU), M.escala(rr)), ...aro });
  if (k.fant) for (let q = n; q < cosas.length; q++) { cosas[q].fant = 1; cosas[q].sinSombra = true; }
  k.B = B; k.p = p0; k.f = f; k.r = r; k.u = u; if (!k.fant) karts.push({ p: p0, f, c: t2 });
}
// Reina deja coronas detrás (la cuenta sale del reloj: no hay nada que guardar)
function llevaCoronas(o, t, cosas) { for (let i = 0; i < 6; i++) { const q = t * 1.05 + i / 6, n = Math.floor(q), u = q - n, a = Math.sin(n * 12.9 + i * 78.2) * 43758.5, z = a - Math.floor(a), e = .27 * Math.sin(u * Math.PI); if (e > .04) cosas.push({ m: Mcorona, w: M.de(o.B, M.mueve((i % 2 ? 1 : -1) * (.25 + z * .75), .35 + z * .3 + u * .5, -1.35 - u * 1.7), M.ry(z * 6 + u * 7), M.escala(e)), sinSombra: true }); } }
// La entrada del As mientras se cuenta atrás: su pica dorada gira encima del kart
function llevaPica(o, t, cosas) { const e = Math.min(1, t / .35, (2.9 - t) / .5); if (e > .03) cosas.push({ m: Mpica, w: M.de(o.B, M.mueve(0, 2.5 + Math.sin(t * 3) * .08, -.1), M.ry(t * 4), M.escala(1.25 * e)) }); }
// El objeto que lleva cada uno, flotando detrás
function llevaObjeto(o, id, t, cosas) { cosas.push({ m: Mob[id], w: M.de(o.B, M.mueve(0, 1.02 + Math.sin(t * 4 + o.i) * .05, -1.72), M.ry(Math.sin(t * 1.7 + o.i) * .7 + Math.PI), M.escala(.62)) }); }
// Lo que hay por la pista: cajas, bolas, minas, fichas y obstáculos
function cosasPista(w, ca, t, g, cosas, lejos) {
  const P = w.P, y0 = ca.yo.s, cerca = (s, d = lejos) => { const q = ca.dista(s, y0); return q > -35 && q < d; };
  for (const c of ca.cajas) { if (!cerca(c.s)) continue; const k = c.t > 0 ? lim(1 - c.t * 2.5) : 1; if (k <= .02) continue; cosas.push({ m: Mcaja, w: M.de(P.marco(c.s, c.x, 1.18 + Math.sin(t * 2.4 + c.x) * .12), M.ry(t * 1.3 + c.x), M.rx(Math.sin(t * .9 + c.x) * .25), M.escala(k)) }); }
  for (const b of ca.bolas) if (cerca(b.s, 200)) cosas.push({ m: Mob.bola, w: M.de(P.marco(b.s, b.x, .95), M.rx(b.s / .95 % TAU), M.escala(1.9)) });
  for (const q of ca.minas) if (cerca(q.s)) cosas.push({ m: Mob.mina, w: M.de(P.marco(q.s, q.x, Math.max(.80, .80 + 2.4 * q.t * (1 - q.t * 2.2))), M.ry(t * 1.5), M.escala(1.75)) });
  for (const f of ca.fichas) if (cerca(f.s)) cosas.push({ m: Mob.domino, w: fichaEn(P, f) });
  for (const c of ca.cruces) if (cerca(c.s) && g.cruce) { const R = c.R; cosas.push({ m: g.cruce, w: M.de(P.marco(c.s, c.x, R * .98), M.rz(c.x / R * w.giraCruce), w.giraCruce < 1 ? M.rx(t * .7) : M.id()) }); }
}
// Una ficha gigante de pie que cae hacia dentro de la pista
function fichaEn(P, f) { const u = lim((f.t - .12) / .62), a = -Math.PI / 2 * u * u * (u < 1 ? 1 : 1 - .05 * Math.exp(-(f.t - .74) * 7) * Math.abs(Math.sin((f.t - .74) * 14))), sale = lim(f.t / .12), H = 9.8, g = 1.25, l = f.l, fuera = f.t > 8.8 ? lim((9.5 - f.t) / .7) : 1; return M.de(P.marco(f.s, f.x, 0), M.mueve(l * g / 2, 0, 0), M.rz(l * a), M.mueve(-l * g / 2, H / 2 * sale * fuera, 0), M.ry(l * Math.PI / 2), M.escala(3.6 / .6 * fuera, H / 1.16 * sale * fuera, g / .2 * fuera)); }
let T0 = 0;
/* ---------- Efectos ---------- */
const FX = {
  derrape(k, dt, nivel) { const c = [[.3, 1.6, 5], [5, 2.0, .25], [5, .5, 4.2]][nivel], n = Math.round(150 * dt + rz()); for (let i = 0; i < n; i++) for (const a of [-1, 1]) { const p = M.punto(k.B, [a * .80, .05, -.86]); pa.echar({ k: 1, p, v: sum3(sum3(sum3(por3(k.f, k.v * .62 + R(4)), k.r, a * rz(1, 6) + R(2)), k.u, rz(1.5, 7)), [R(1), 0, R(1)]), c, s: rz(.012, .03), g: 16, vida: rz(.15, .42) }); } for (const a of [-1, 1]) pa.echar({ p: M.punto(k.B, [a * .80, .10, -.88]), c: por3(c, .55), s: rz(.35, .6), vida: .05, v: por3(k.f, k.v) }); if (rz() < 40 * dt) for (const a of [-1, 1]) pa.echar({ k: 2, p: M.punto(k.B, [a * .8, .2, -1.1]), v: sum3(por3(k.f, k.v * .35), k.u, 1.2), c: [.10, .09, .14], o: .16, s: .4, cr: 3, vida: .7 }); },
  turbo(k, dt, c = [6, 1.6, .35], c2 = [c[2] * 6 + .5, 2.2, 7]) { for (const a of [-1, 1]) { const p = M.punto(k.B, [a * .30, .42, -1.28]); for (let i = 0; i < 3; i++) pa.echar({ p: sum3(p, k.f, -rz(0, .9)), c: por3(c, rz(.25, .6)), s: rz(.14, .30), cr: -.7, vida: rz(.05, .11), v: sum3(por3(k.f, k.v - rz(4, 16)), k.u, R(.6)) }); pa.echar({ k: 1, p: sum3(p, k.f, -.75), d: por3(k.f, -1), lar: rz(.7, 1.25), c: c2, s: .13, vida: .034, v: por3(k.f, k.v) }); if (rz() < 60 * dt) pa.echar({ k: 1, p, v: sum3(por3(k.f, k.v * .5), [R(3), rz(0, 3), R(3)]), c: [6, 2.4, .5], s: .018, g: 9, vida: .4 }); } },
  agua(k, dt) { if (rz() < 34 * dt) for (const a of [-1, 1]) pa.echar({ k: 2, p: M.punto(k.B, [a * .78, .10, -1.0]), v: sum3(sum3(por3(k.f, k.v * .55), k.u, rz(1, 2.4)), k.r, a * rz(.2, 1.2)), c: [.085, .075, .14], o: rz(.08, .17), s: .28, cr: 3.5, vida: rz(.35, .6), g: 3 }); },
  hierba(k, dt) { if (rz() < 26 * dt) for (const a of [-1, 1]) pa.echar({ k: 3, p: M.punto(k.B, [a * .8, .06, -.9]), v: sum3(sum3(por3(k.f, k.v * .5), k.u, rz(1.5, 4.5)), k.r, R(2)), c: [.10, .42, .06], s: .05, g: 11, gi: 12, a: rz(0, 6), vida: .6 }); },
  humo(k, dt, c = [.30, .28, .36], o = .13) { if (rz() < 55 * dt) for (const a of [-1, 1]) pa.echar({ k: 2, p: M.punto(k.B, [a * .8 + R(.1), .16, -.95]), v: sum3(sum3(por3(k.f, k.v * .2 - rz(1, 3)), k.u, rz(.5, 1.6)), k.r, R(1.2)), c, o, s: .4, cr: 3.4, vida: rz(.6, 1.1) }); },
  boom(p, v) { for (let i = 0; i < 170; i++) { const d = uni([R(), R() + .4, R()]); pa.echar({ k: 1, p, v: sum3(por3(d, rz(5, 24)), v), c: [[6, 1.2, .3], [6, 4, .8], [5, .6, 4], [.6, 3, 6]][i % 4], s: rz(.03, .07), g: 9, roce: 1.4, vida: rz(.4, 1.0) }); } for (let i = 0; i < 18; i++) pa.echar({ k: 2, p: sum3(p, [R(.6), R(.6), R(.6)]), v: sum3(por3([R(), R() + .3, R()], 4), v), c: [.30, .12, .22], o: .5, s: .7, cr: 3, vida: rz(.5, 1), roce: 2 }); pa.echar({ p, c: [6, 3.2, 1.8], s: 2.4, vida: .16, v }); for (let i = 0; i < 2; i++) pa.echar({ k: 4, p, c: [5, 2, 4], s: .6 + i * .5, cr: 7, vida: .5, v }); },
  polvo(k, dt) { if (rz() < 24 * dt) for (const a of [-1, 1]) pa.echar({ k: 2, p: M.punto(k.B, [a * .78, .10, -1.0]), v: sum3(sum3(por3(k.f, k.v * .5), k.u, rz(.6, 1.6)), k.r, a * rz(.2, 1)), c: [.34, .24, .15], o: rz(.05, .11), s: .26, cr: 3.2, vida: rz(.35, .6), g: 1 }); },
  estrellas(k, dt) { if (rz() < 30 * dt) for (const a of [-1, 1]) pa.echar({ p: M.punto(k.B, [a * .8, .12, -1.0]), v: sum3(sum3(por3(k.f, k.v * .55), k.u, rz(.4, 2)), k.r, R(1.4)), c: por3(LUZN[Math.floor(rz(0, 5))], 2.4), s: rz(.03, .07), vida: rz(.25, .6) }); },
  escudo(k, dt, t) { const c = sum3(k.p, k.u, .95); pa.echar({ k: 4, p: c, c: [.25, 1.5, 2.2], s: 1.95 + Math.sin(t * 9) * .06, vida: .034, v: por3(k.f, k.v) }); pa.echar({ p: c, c: [.03, .16, .26], s: 2.5, vida: .034, v: por3(k.f, k.v) }); if (rz() < 26 * dt) { const a = rz(0, TAU), b = rz(-.4, 1.2); pa.echar({ k: 1, p: sum3(c, [Math.cos(a) * 1.8 * Math.cos(b), Math.sin(b) * 1.8, Math.sin(a) * 1.8 * Math.cos(b)]), v: sum3(por3(k.f, k.v), [0, 2, 0]), c: [1, 4, 6], s: .03, g: -2, vida: .3 }); } },
  estela(p, v, c, dt) { if (rz() < 90 * dt) pa.echar({ p, v: por3(v, .2), c, s: rz(.18, .34), cr: -.6, vida: rz(.12, .25) }); },
  mareo(k, dt, t) { if (rz() < 30 * dt) { const a = t * 9 + (rz() < .5 ? 0 : Math.PI); pa.echar({ p: sum3(sum3(k.p, k.u, 2.35), [Math.cos(a) * .7, 0, Math.sin(a) * .7]), c: [4, 3, .5], s: .13, vida: .22, v: por3(k.f, k.v) }); } },
  // Lo que solo sueltan los difíciles: rayos (Trueno), brillos (Corona) y la luz de la entrada del As
  rayos(k, dt) { if (rz() < 26 * dt) for (const s of [-1, 1]) { let p = [s * rz(.45, .85), rz(.35, 1.3), -.6]; for (let i = 0; i < 4; i++) { const q = [p[0] + s * rz(-.1, .24), Math.max(.1, p[1] + R(.3)), p[2] - rz(.25, .5)], a = M.punto(k.B, p), b = M.punto(k.B, q), d = res3(b, a); pa.echar({ k: 1, p: por3(sum3(a, b), .5), d: uni(d), lar: largo(d) * .55, c: por3(hex(colorDe(k)[1]), 9), s: .035, vida: .07, fijo: 1, v: por3(k.f, k.v) }); p = q; } } },
  brillos(k, dt) { if (rz() < 12 * dt) pa.echar({ p: M.punto(k.B, [R(.8), rz(.4, 1.3), rz(-1, 1.2)]), c: [4, 3, 1], s: rz(.06, .12), cr: -.6, vida: rz(.2, .45), v: sum3(por3(k.f, k.v), k.u, .8) }); },
  entrada(k, dt) { for (let i = 0; i < 2; i++) { const a = rz(0, TAU), r = rz(1.1, 1.7); pa.echar({ k: 1, p: sum3(k.p, [Math.cos(a) * r, rz(0, 1), Math.sin(a) * r]), v: [0, rz(5, 10), 0], c: i ? [5, 3.4, .6] : [2, .8, 6], s: .035, g: -2, vida: rz(.3, .7) }); } if (rz() < 3 * dt) pa.echar({ k: 4, p: sum3(k.p, k.u, .3), c: [5, 3.4, .6], s: .6, cr: 5, vida: .6 }); },
  coge(p, v) { for (let i = 0; i < 60; i++) pa.echar({ k: 1, p: sum3(p, [R(.5), R(.5), R(.5)]), v: sum3(por3(uni([R(), R(), R()]), rz(3, 11)), v), c: por3(LUZN[i % 5], 7), s: .035, g: 6, vida: rz(.3, .7), roce: 1 }); pa.echar({ k: 4, p, c: [1, 4, 5], s: .5, cr: 5, vida: .35, v }); },
  confeti(p, n, a = 6, v = [0, 0, 0]) { for (let i = 0; i < n; i++) pa.echar({ k: 3, p: sum3(p, [R(a), R(a * .3), R(a)]), v: sum3([R(2.5), rz(-1, 2.5), R(2.5)], v), c: por3(hex(NEONES[i % 6]), 1.5), s: rz(.055, .11), g: 2.2, roce: .9, gi: rz(5, 12), a: rz(0, 6), vida: rz(2, 4) }); },
};
function lluvia(ojo, t, n = 520) { const o = [], r = azar(5); for (let i = 0; i < n; i++) { const a = r(0, 44), b = r(0, 44), c = r(0, 18), v = r(24, 34), y = ((c - t * v) % 18 + 18) % 18; const p = [Math.floor(ojo[0] / 44) * 44 + a, ojo[1] - 5 + y, Math.floor(ojo[2] / 44) * 44 + b]; if (p[0] - ojo[0] > 22) p[0] -= 44; if (p[0] - ojo[0] < -22) p[0] += 44; if (p[2] - ojo[2] > 22) p[2] -= 44; if (p[2] - ojo[2] < -22) p[2] += 44; if (largo(res3(p, ojo)) < 1.5) continue; o.push({ k: 1, p, d: [.10, -1, .06], lar: .36, s: .008, c: [.34, .38, .62], fijo: 1, v: [0, 0, 0] }); } return o; }

