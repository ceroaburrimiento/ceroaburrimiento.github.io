/* KARTS · La carrera por dentro: conducir, derrapar, saltar, objetos, obstáculos y rivales. No dibuja nada. */
"use strict";
// Cada kart se mide sobre la pista: s = metros recorridos, x = metros a la derecha del centro, h = altura.
const G = { VMAX: 36, VTURBO: 45, VCOHETE: 50, LADO: 6.75, VUELTAS: 3, GRAV: 15, CARGAS: [.6, 1.4, 2.4], PREMIO: [.5, .85, 1.25], ANCHOCAJAS: [-4.6, -1.55, 1.55, 4.6] };
const NIVELES = { facil: .92, normal: 1.0, dificil: 1.037 };
const PUNTOS = [10, 8, 6, 5, 4, 3, 2, 1];
// Los puntos (1 a 5) de piloto + coche, convertidos en cómo corre
function ficha(piloto, coche) {
  const p = PILOTOS[piloto].st.map((v, j) => v + COCHES[coche].d[j]), [vel, ace, aga, peso] = p;
  return { p, vmax: 1 + (vel - 3) * .0105, acel: 1 + (ace - 3) * .17, giro: 1 + (aga - 3) * .055, carga: 1 + (aga - 3) * .06, curva: .035 * (1 - (aga - 3) * .30), der: .955 + (aga - 3) * .0085, premio: 1 + (ace - 3) * .05, masa: 1 + (peso - 3) * .24, aguante: 1 - (peso - 3) * .11 };
}
class Carrera {
  // o: { nivel, semilla, solo, piloto, coche, fuerza (rivales, para la copa), objetos }
  constructor(P, o = {}) {
    this.P = P; this.L = P.L; this.nom = o.nivel || "normal"; this.nivel = NIVELES[this.nom] + (P.suave || 0); this.t = 0; this.fase = "parrilla"; this.sucesos = []; this.r = azar(o.semilla || Math.floor(Math.random() * 1e6)); this.solo = !!o.solo; this.conObj = !o.solo && o.objetos !== false; this.grav = P.grav || G.GRAV; this.huecos = P.huecos || []; this.abierto = P.abierto || [];
    this.s0 = P.marcas.s0; this.meta = this.s0 + this.L * G.VUELTAS; this.k = []; const yo = o.piloto || 0, todos = parrilla(yo), fz = o.fuerza || Carrera.sorteo(this.r);
    for (let n = 0; n < (this.solo ? 1 : 8); n++) { const j = this.solo ? 0 : (n + 7) % 8, i = todos[n], coche = n ? PILOTOS[i].coche : o.coche || 0; this.k.push({ n, i, yo: !n, coche, color: n ? 0 : o.color || 0, fi: ficha(i, coche), s: this.s0 - 2.8 - j * 3.1, x: j % 2 ? 2.9 : -2.9, h: 0, vh: 0, v: 0, dir: 0, w: 0, vx: 0, giro: 0, der: 0, carga: 0, niv: -1, suelta: 0, turbo: 0, cohete: 0, aire: false, fuera: false, truco: 0, tr: 0, vis: 0, golpe: 0, tromp: 0, tromp0: 1, inm: 0, esc: 0, obj: null, rul: 0, sig: null, espera: 0, vuelta: 0, tv: [], fin: 0, base: n ? fz[i] : 1, carril: this.r(-1, 1), fas: this.r(0, 6), prox: this.r(4, 9), vista: this.r(.72, 1), parado: 0 }); }
    this.yo = this.k[0]; this.cajas = []; if (this.conObj) for (const s of P.cajas || []) for (const x of G.ANCHOCAJAS) this.cajas.push({ s, x, t: 0 });
    this.cruces = (this.solo && o.obstaculos === false ? [] : P.cruces || []).map((c, id) => ({ ...c, id: 500 + id, x: 0, vx: 0 })); this.bolas = []; this.minas = []; this.fichas = []; this.id = 0; this.ultimoGolpe = -9; this.mover(0);
  }
  static sorteo(r) { const l = [1.03, 1.018, 1.01, 1.002, .994, .986, .978, .99], o = []; PILOTOS.slice(0, RIVALES).forEach((_, i) => { o[i] = l.splice(Math.floor(r(0, l.length - 1e-6)), 1)[0]; }); return o; }
  di(q, k, d) { if (this.sucesos.length < 90) this.sucesos.push({ q, k, d }); }
  curva(s) { const N = this.P.N, a = ((s / this.L * N) % N + N) % N, i = Math.floor(a); return mez(this.P.k[i], this.P.k[(i + 1) % N], a - i); }
  enVuelta(s) { return ((s % this.L) + this.L) % this.L; }
  dista(a, b) { const d = a - b; return d - Math.round(d / this.L) * this.L; } // metros de b a a por el camino corto
  hueco(s) { const q = this.enVuelta(s); for (const h of this.huecos) if (q > h[0] && q < h[1]) return h; return null; }
  sinValla(s) { const q = this.enVuelta(s); return this.abierto.some(([a, b]) => q > a && q < b); }
  mover() { for (const c of this.cruces) { c.x = c.A * Math.sin(this.t * c.w + c.f); c.vx = c.A * c.w * Math.cos(this.t * c.w + c.f); } }
  salir(k, extra) { if (extra) { k.turbo = 1.1; k.v = 14; this.di("turbo", k, 2); } }
  ya(extra) { this.fase = "carrera"; this.t = 0; if (this.solo) this.yo.obj = "cohete"; this.k.forEach((k) => { if (!k.yo) k.v = this.r(2, 6); }); if (extra) this.salir(this.yo, true); }
  // m = { giro: -1..1 (derecha +), der: derrape apretado, freno, usa: lanzar el objeto }
  paso(dt, m) {
    if (this.fase === "parrilla") return; this.t += dt; this.mover(); const P = this.P;
    for (const k of this.k) {
      const cu = this.curva(k.s), auto = !k.yo || k.fin; if (k.inm > 0) k.inm -= dt; if (k.esc > 0 && (k.esc -= dt) <= 0) this.di("escudo-fin", k);
      if (k.parado > 0) { k.parado -= dt; k.v = 0; if (k.parado <= 0) { k.v = 16; k.inm = 1.6; } continue; }
      const o = auto ? this.piensa(k, dt, cu) : m, F = k.fi; if (this.conObj || this.solo) this.objetos(k, dt, o, auto);
      // Velocidad
      let vm = auto ? G.VMAX * (k.yo ? .82 : this.nivel * k.base) * (1 + (F.vmax - 1) * .25) * (k.goma || 1) * (1 - Math.min(.12, Math.abs(cu) * 3.2)) : G.VMAX * F.vmax * (k.der ? F.der : 1 - F.curva * Math.abs(k.giro));
      if (k.fin && !k.yo) vm *= .82; if (k.cohete > 0) k.cohete -= dt; if (k.turbo > 0) { k.turbo -= dt; vm = auto ? vm * (k.cohete > 0 ? 1.34 : 1.22) : k.cohete > 0 ? G.VCOHETE : G.VTURBO * (1 + (F.vmax - 1) * .6); }
      if (k.tromp > 0) { k.tromp -= dt; vm = 7; }
      k.v += (vm - k.v) * (1 - Math.exp(-dt * (k.tromp > 0 ? 3 : k.turbo > 0 ? 4.2 : k.v > vm ? 1.1 : .95 * F.acel))); if (!auto && o.freno && !k.aire) k.v = Math.max(5, k.v - 34 * dt); if (k.aire) k.v = Math.max(k.v, 33);
      const vr = Math.min(1, k.v / 13);
      // Girar y derrapar (solo quien juega; los rivales siguen su línea)
      if (!auto) {
        const suelo = k.h <= .01 && !k.fuera, libre = k.tromp <= 0, giro = libre ? o.giro : 0, der = o.der && libre, pulsa = der && !k.antes; k.antes = der;
        if (pulsa && suelo && !k.der) { k.vh = 2.7; k.h = .02; this.di("bote", k); }
        if (pulsa && k.aire && k.h > .8 && !k.truco) { k.truco = 1; k.tr = .62; this.di("truco", k); }
        if (der && !k.der && !k.aire && Math.abs(giro) > .25 && k.v > 17) { k.der = Math.sign(giro); k.carga = 0; k.niv = -1; this.di("derrape", k); }
        if (k.der && (!der || k.v < 13)) { if (k.niv >= 0 && k.v >= 13) { k.turbo = Math.max(k.turbo, G.PREMIO[k.niv] * F.premio); this.di("turbo", k, k.niv); } k.der = 0; k.niv = -1; k.suelta = .45; }
        const pide = Math.max(0, -cu * k.der * k.v * .86); // cuánto tuerce la curva hacia donde se derrapa
        if (k.der && k.h < .3) { k.carga += dt * (.28 + .72 * Math.min(1, pide / .26)) * (1 + .25 * giro * k.der) * F.carga; const n = k.carga > G.CARGAS[2] ? 2 : k.carga > G.CARGAS[1] ? 1 : k.carga > G.CARGAS[0] ? 0 : -1; if (n !== k.niv) { k.niv = n; this.di("carga", k, n); } } // en recta casi no carga
        k.giro += (giro - k.giro) * (1 - Math.exp(-dt * 13));
        const cru = k.dir * Math.sign(k.giro); let w = k.giro * 1.18 * F.giro * (cru > .16 ? Math.max(.25, 1 - (cru - .16) * 3.2) : 1); // cuanto más cruzado va, menos gira
        if (k.der) { // el derrape sigue la curva: la flecha la cierra y la contraria la abre
          const ab = k.giro * k.der; w = k.der * (.10 + pide * .96 + (ab > 0 ? .40 : .52) * F.giro * ab);
          const den = k.dir * k.der, hueco = G.LADO - .5 - k.x * k.der, tope = Math.min(.36, Math.max(.0, hueco * .06)); if (den > tope) w -= k.der * (den - tope) * 7; // no deja cruzarse de más ni echarse encima de la valla de dentro
        } else if (k.suelta > 0) k.suelta -= dt;
        k.w += (w * vr * (k.aire ? .3 : 1) - k.w) * (1 - Math.exp(-dt * 11));
        k.dir += k.w * dt + cu * k.v * Math.cos(k.dir) * dt * .86; if (!k.der && Math.abs(giro) < .15) k.dir -= k.dir * (k.suelta > 0 ? 4.5 : 2.1) * dt; k.dir = lim(k.dir, -1.0, 1.0);
        k.x += k.v * Math.sin(k.dir) * dt * .92; const ob = k.der ? k.der * (.44 + .16 * k.giro * k.der) : k.giro * .10; k.vis += (ob - k.vis) * (1 - Math.exp(-dt * 8));
        if (Math.abs(k.x) > G.LADO && !k.fuera) { if (this.sinValla(k.s)) { if (Math.abs(k.x) > 8.5 && k.h < .3) { k.fuera = true; k.vh = 1; k.h = .01; k.der = 0; k.niv = -1; this.di("fuera", k); } } else this.valla(k, dt); }
      } else {
        const vx = k.tromp > 0 ? 0 : lim((o.x - k.x) * 1.5, -6.5, 6.5); k.vx += (vx - k.vx) * (1 - Math.exp(-dt * 3.2)); k.x = lim(k.x + k.vx * dt, -6.6, 6.6); k.dir = Math.atan2(k.vx, Math.max(8, k.v)); const f = Math.abs(cu) > .011 && k.v > 24 && k.tromp <= 0; k.vis += ((f ? -Math.sign(cu) * .34 : 0) - k.vis) * (1 - Math.exp(-dt * 5)); k.der = f ? -Math.sign(cu) : 0; k.niv = f ? 0 : -1; k.giro += (lim(-cu * 18 + k.vx * .05, -1, 1) - k.giro) * (1 - Math.exp(-dt * 6));
      }
      if (k.golpe > 0) k.golpe -= dt; if (k.tr > 0) k.tr -= dt;
      // Avanzar, saltar y caer
      const antes = this.enVuelta(k.s); k.s += k.v * Math.cos(k.dir) / (1 + cu * k.x) * dt; const ahora = this.enVuelta(k.s);
      for (const [a, b] of this.huecos) if (antes <= a && ahora > a && ahora < b && !k.fuera) { k.aire = true; k.vh = (b - a) / 38 * this.grav * .56; k.h = Math.max(k.h, .02); k.truco = 0; k.der = 0; k.niv = -1; k.v = Math.max(k.v, 33); if (k.tromp > 0) k.tromp = 0; this.di("salto", k); }
      if (k.h > 0 || k.vh > 0 || k.aire || k.fuera) { k.vh -= (k.aire ? this.grav : 24) * dt; k.h += k.vh * dt; if (k.h <= 0 && !k.fuera && !this.hueco(k.s)) { k.h = 0; k.vh = 0; if (k.aire) { k.aire = false; this.di("cae", k); if (k.truco && k.tr <= 0) { k.turbo = Math.max(k.turbo, .95); this.di("turbo", k, 0); } } } else if (k.h < -8) this.rescata(k); }
      // Flechas de turbo
      if (k.h < .3 && !k.fuera && k.tromp <= 0) for (const [ps, px] of P.turbos) if (Math.abs(ahora - ps) < 3.2 && Math.abs(k.x - px) < 2.3 && k.turbo < .7) { k.turbo = .95; this.di("flecha", k); }
      this.peligros(k);
      // Vueltas
      const v = Math.floor((k.s - this.s0) / this.L); if (v > k.vuelta) { k.vuelta = v; const ex = this.t - (k.s - this.meta + (G.VUELTAS - v) * this.L) / Math.max(5, k.v); k.tv.push(ex); if (v >= G.VUELTAS && !k.fin) { k.fin = ex; k.der = 0; k.niv = -1; k.vx = k.v * Math.sin(k.dir); this.di("meta", k); } else { this.di("vuelta", k, v); if (this.solo && !k.obj) { k.obj = "cohete"; this.di("objeto", k, k.obj); } } }
    }
    this.vuela(dt); this.choques(dt); if (this.yo.fin && this.fase === "carrera") { this.fase = "fin"; this.puestoFinal = this.puesto(this.yo); }
  }
  valla(k, dt) { const s = Math.sign(k.x), f = Math.max(0, Math.sin(k.dir) * s); k.x = s * G.LADO; if (f > .02) { if (f > .16 && k.golpe <= 0) { k.v *= 1 - Math.min(.38, .06 + f * .85); k.golpe = .35; this.di("valla", k, f); if (f > .42) { k.der = 0; k.niv = -1; } } else { k.v -= 26 * dt; this.di("roce", k, s); } k.dir = -k.dir * .35 - s * .02; k.w *= .3; } }
  rescata(k) { const h = this.hueco(k.s); if (h) k.s = Math.floor(k.s / this.L) * this.L + h[1] + 5; k.x = 0; k.h = 0; k.vh = 0; k.dir = 0; k.v = 0; k.w = 0; k.parado = .8; k.aire = false; k.fuera = false; k.turbo = 0; k.cohete = 0; k.der = 0; k.niv = -1; k.corte = true; this.di("rescate", k); }
  /* ---------- Objetos ---------- */
  objetos(k, dt, o, auto) {
    if (k.rul > 0) { k.rul -= dt; if (k.rul <= 0) { k.obj = k.sig; k.espera = this.r(1.2, 4.5); this.di("objeto", k, k.obj); } }
    if (k.h < 1.5 && !k.fin && !k.fuera) for (const c of this.cajas) if (c.t <= 0 && Math.abs(k.x - c.x) < 1.45 && Math.abs(this.dista(k.s, c.s)) < 1.7) { c.t = 2; this.di("caja", k, c); if (!k.obj && k.rul <= 0) { k.rul = 1; k.sig = this.suerte(k); } }
    if (k.obj && k.tromp <= 0 && !k.fuera && !k.fin) { if (auto) { k.espera -= dt; if (k.espera <= 0 && this.conviene(k)) this.usar(k); } else if (o.usa) this.usar(k); }
  }
  suerte(k) { // cuanto más atrás, mejores objetos
    const p = this.puesto(k), f = (p - 1) / 7, l = { cohete: .6 + 3.4 * f, escudo: 2.4 - 1.4 * f, bola: p > 1 ? 2.2 : .25, mina: 2.4 - 1.9 * f, domino: 1.9 - 1.3 * f, carta: p > 2 ? .25 + 1.3 * f : 0 }; let t = 0; for (const q in l) t += l[q]; let u = this.r(0, t); for (const q in l) if ((u -= l[q]) <= 0) return q; return "cohete";
  }
  cercano(k, delante, tope = 1e9) { let m = null, d0 = tope; for (const o of this.k) { if (o === k || o.fin || o.parado > 0) continue; const d = (o.s - k.s) * (delante ? 1 : -1); if (d > 1.5 && d < d0) { d0 = d; m = o; } } return m; }
  conviene(k) { // ¿es buen momento para un rival?
    const cu = Math.abs(this.curva(k.s + 10)), paz = this.t - this.ultimoGolpe > { facil: 15, normal: 8, dificil: 5 }[this.nom]; if (this.hueco(k.s + 20) || k.aire) return false;
    if (k.obj === "cohete") return cu < .008; if (k.obj === "escudo") return true;
    if (k.obj === "bola") { const o = this.cercano(k, true, 42); return !!o && Math.abs(o.x - k.x) < 3 && (!o.yo || paz) || k.espera < -9; }
    if (k.obj === "carta") { const o = this.cercano(k, true); return !!o && (!o.yo || paz && this.nom !== "facil"); }
    const o = this.cercano(k, false, 30); return !!o && (!o.yo || paz) || k.espera < -7;
  }
  usar(k) {
    const q = k.obj; k.obj = null; this.di("usa", k, q);
    if (q === "cohete") { k.turbo = 1.75 * (k.yo ? 1 : .85); k.cohete = k.turbo; } else if (q === "escudo") k.esc = 9;
    else if (q === "bola") this.bolas.push({ id: ++this.id, s: k.s + 2.4, x: k.x + Math.sin(k.dir) * 1.2, v: Math.max(k.v, 30) + 27, de: k, t: 0 });
    else if (q === "mina") this.minas.push({ id: ++this.id, s: k.s - 3, x: k.x, de: k, t: 0 });
    else if (q === "domino") { const l = k.x >= 0 ? 1 : -1; this.fichas.push({ id: ++this.id, s: k.s - 4, x: l * 5.4, l, de: k, t: 0, vida: 2 }); }
    else if (q === "carta") { const o = this.cercano(k, true); if (!o) { k.obj = "carta"; this.sucesos.pop(); return; } if (o.esc > 0) { o.esc = 0; this.di("escudo-roto", o, k); return; } for (const c of ["s", "x", "h", "vh", "aire", "fuera"]) { const v = k[c]; k[c] = o[c]; o[c] = v; } k.corte = o.corte = true; for (const z of [k, o]) { z.der = 0; z.niv = -1; z.dir = 0; z.w = 0; z.vx = 0; z.inm = Math.max(z.inm, 1); } k.v = Math.max(k.v, o.v); o.v *= .8; this.di("cambio", k, o); if (o.yo) this.ultimoGolpe = this.t; }
  }
  // Le dan a un kart. Devuelve si le ha hecho efecto
  golpear(k, de, tipo, fuerza = 1) {
    if (k.inm > 0 || k.fin || k.parado > 0 || k.fuera) return false; if (k.esc > 0) { k.esc = 0; k.inm = .7; this.di("escudo-roto", k, de); return false; }
    k.tromp = k.tromp0 = 1.05 * fuerza * k.fi.aguante; k.v *= 1 - .7 * fuerza; k.der = 0; k.niv = -1; k.turbo = 0; k.cohete = 0; k.inm = k.tromp + 2; if (!k.aire) { k.vh = 4 * fuerza; k.h = Math.max(k.h, .02); } if (k.yo) this.ultimoGolpe = this.t; this.di("golpeado", k, { tipo, de }); return true;
  }
  tapa(f) { return f.l > 0 ? [f.x - 9, f.x + .8] : [f.x - .8, f.x + 9]; } // lo que ocupa la ficha caída
  vuela(dt) {
    for (const c of this.cajas) if (c.t > 0) c.t -= dt;
    for (const b of this.bolas) { b.t += dt; const o = this.presa(b), cu = this.curva(b.s); if (o) b.x += lim(o.x - b.x, -1, 1) * (b.de.yo ? 7.5 : 4.5) * dt; else b.x += lim(-cu * 120 - b.x, -1, 1) * 3 * dt; b.x = lim(b.x, -6.6, 6.6); b.s += b.v * dt / (1 + cu * b.x);
      for (const k of this.k) { if (k === b.de && b.t < 1.2 || k.h > 1.7) continue; if (Math.abs(this.dista(k.s, b.s)) < 1.9 && Math.abs(k.x - b.x) < 1.5) { b.fin = true; this.golpear(k, b.de, "bola"); this.di("choca", k, b); break; } }
      for (const l of [this.minas, this.fichas]) for (const q of l) if (!b.fin && Math.abs(this.dista(q.s, b.s)) < 1.8 && (l === this.minas ? Math.abs(q.x - b.x) < 1.5 : this.enFicha(q, b.x))) { b.fin = true; q.fin = true; this.di("estalla", null, { s: q.s, x: l === this.minas ? q.x : b.x, tipo: "mina" }); }
      if (b.t > 3.4) { b.fin = true; this.di("estalla", null, { s: b.s, x: b.x, tipo: "bola" }); } }
    for (const q of this.minas) { q.t += dt; if (q.t > 45) q.fin = true; } for (const f of this.fichas) { f.t += dt; if (f.t > 9.5 || f.vida <= 0) f.fin = true; } const vivo = (q) => !q.fin; if (this.bolas.some((q) => q.fin)) this.bolas = this.bolas.filter(vivo); if (this.minas.some((q) => q.fin)) this.minas = this.minas.filter(vivo); if (this.fichas.some((q) => q.fin)) { for (const f of this.fichas) if (f.fin) this.di("ficha-rota", null, f); this.fichas = this.fichas.filter(vivo); }
  }
  presa(b) { let m = null, d0 = 60; for (const o of this.k) { if (o === b.de || o.fin || o.parado > 0) continue; const d = this.dista(o.s, b.s); if (d > .5 && d < d0) { d0 = d; m = o; } } return m; }
  enFicha(f, x) { if (f.t < .75) return Math.abs(x - f.x) < 1.5; const [a, b] = this.tapa(f); return x > a - .7 && x < b + .7; }
  peligros(k) {
    if (k.h > 1.3 || k.fuera) return;
    for (const q of this.minas) if (!q.fin && (q.de !== k || q.t > 1.2) && Math.abs(this.dista(k.s, q.s)) < 1.7 && Math.abs(k.x - q.x) < 1.45) { q.fin = true; this.golpear(k, q.de, "mina"); this.di("estalla", k, { s: q.s, x: q.x, tipo: "mina" }); }
    for (const f of this.fichas) if (!f.fin && (f.de !== k || f.t > 1.2) && k.inm <= 0 && Math.abs(this.dista(k.s, f.s)) < 1.7 && this.enFicha(f, k.x)) { f.vida--; this.golpear(k, f.de, "domino", .75); }
    for (const c of this.cruces) if (k.inm <= 0 && Math.abs(this.dista(k.s, c.s)) < c.R + .9 && Math.abs(k.x - c.x) < c.R + .75) { if (!k.yo && !k.fin || k.yo) this.golpear(k, null, "cruce", .7); }
  }
  /* ---------- Rivales ---------- */
  piensa(k, dt, cu) { // van por dentro de las curvas, esquivan lo que ven y no se escapan demasiado
    const a = (this.curva(k.s + 14) + this.curva(k.s + 26)) / 2; let x = lim(-a * 300, -4.4, 4.4) + k.carril * 2.1 + Math.sin(this.t * .5 + k.fas) * 1.1;
    for (const o of this.k) if (o !== k) { const d = o.s - k.s; if (d > 0 && d < 11 && Math.abs(o.x - k.x) < 2.6 && o.v < k.v + 2) x += (k.x >= o.x ? 1 : -1) * 3.4 * (1 - d / 14); }
    if (this.conObj && !k.obj && k.rul <= 0) for (const s of this.P.cajas || []) { const d = this.dista(s, k.s); if (d > 2 && d < 40) { let m = 0, q = 99; for (const c of this.cajas) if (c.s === s && c.t < d / 34 && Math.abs(c.x - k.x - k.carril) < q) { q = Math.abs(c.x - k.x - k.carril); m = c.x; } if (q < 99) x = m; } }
    const ve = (id) => ((id * 7 + k.n * 13) % 10) / 10 < k.vista, aparta = (px, r) => { if (Math.abs(x - px) < r) x = px + (k.x >= px ? r : -r); if (Math.abs(x) > 6.3) x = px + (x > 0 ? -r : r); };
    for (const q of this.minas) { const d = this.dista(q.s, k.s); if (d > 0 && d < 30 && ve(q.id)) aparta(q.x, 2.6); } for (const f of this.fichas) { const d = this.dista(f.s, k.s); if (d > 0 && d < 34 && ve(f.id)) x = -f.l * 5.9; }
    for (const c of this.cruces) { const d = this.dista(c.s, k.s); if (d > 0 && d < 36 && (ve(c.id + Math.floor(this.t / 9)) || k.vista > .84)) aparta(c.A * Math.sin((this.t + d / Math.max(12, k.v)) * c.w + c.f), 3.1); }
    if (!k.yo) { const d = this.yo.s - k.s; k.goma = 1 + lim(d / 620, -.075, .075); k.prox -= dt; if (k.prox <= 0 && k.tromp <= 0) { k.prox = this.r(6, 12); k.turbo = Math.max(k.turbo, this.r(.5, 1.0)); } } else k.goma = 1;
    return { x: lim(x, -6, 6), giro: 0 };
  }
  choques() {
    const K = this.k; for (let i = 0; i < K.length; i++) for (let j = i + 1; j < K.length; j++) { const a = K[i], b = K[j]; if (Math.abs(a.h - b.h) > 1.3 || a.parado > 0 || b.parado > 0 || a.fuera || b.fuera) continue; const d = this.dista(a.s, b.s), e = a.x - b.x; if (Math.abs(d) > 2.9 || Math.abs(e) > 2.2) continue;
      const s = e >= 0 ? 1 : -1, l = (2.2 - Math.abs(e)), t = 2.9 - Math.abs(d), ma = a.fi.masa, mb = b.fi.masa, pa = mb / (ma + mb), pb = 1 - pa; // el que más pesa se aparta menos
      if (l < t * 1.1) { a.x = lim(a.x + s * l * pa, -G.LADO, G.LADO); b.x = lim(b.x - s * l * pb, -G.LADO, G.LADO); a.vx = Math.max(a.vx * s, 3 * pa) * s; b.vx = -Math.max(-b.vx * s, 3 * pb) * s; if (a.yo && !a.fin) a.dir = lim(a.dir + s * .10 * pa, -1, 1); } else { const [f, g, w] = d < 0 ? [a, b, pa] : [b, a, pb], q = f.v - g.v; f.s -= t * .5; if (q > 0) { f.v -= q * 1.4 * w * .75; g.v += q * .9 * w; } }
      if (a.cohete > 0 && b.inm <= 0) this.golpear(b, a, "cohete", .6); else if (b.cohete > 0 && a.inm <= 0 && (!a.yo || this.nom === "dificil")) this.golpear(a, b, "cohete", .5);
      if (a.yo && a.golpe <= 0) { a.golpe = .4; this.di("choque", a, b); } }
  }
  orden() { return [...this.k].sort((a, b) => (a.fin && b.fin ? a.fin - b.fin : a.fin ? -1 : b.fin ? 1 : b.s - a.s)); }
  puesto(k) { let p = 1; for (const o of this.k) if (o !== k && (o.fin && k.fin ? o.fin < k.fin : o.fin ? true : k.fin ? false : o.s > k.s)) p++; return p; }
  tiempoDe(k) { return k.fin || this.t + (this.meta - k.s) / (G.VMAX * this.nivel * k.base); }
  // ¿Viene algo por detrás hacia quien juega? Metros, o 0
  amenaza() { const k = this.yo; let m = 0; for (const b of this.bolas) if (b.de !== k) { const d = this.dista(k.s, b.s); if (d > 0 && d < 55 && Math.abs(b.x - k.x) < 3.4 && this.presa(b) === k) m = m ? Math.min(m, d) : d; } return m; }
}
// Conductor de pruebas: hace de persona, con más o menos maña (0 a 1). Sirve para comprobar que las carreras están igualadas.
function robot(c, mana) {
  const k = c.yo, cu = c.curva(k.s + 10 + 8 * mana); let obj = lim(-cu * 260 * mana, -4, 4);
  const aparta = (px, r) => { if (Math.abs(obj - px) < r) obj = px + (k.x >= px ? r : -r); if (Math.abs(obj) > 6) obj = px + (obj > 0 ? -r : r); };
  if (c.conObj && !k.obj && k.rul <= 0) for (const s of c.P.cajas || []) { const d = c.dista(s, k.s); if (d > 2 && d < 34) { let q = 99; for (const b of c.cajas) if (b.s === s && b.t < d / 36 && Math.abs(b.x - k.x) < q) { q = Math.abs(b.x - k.x); obj = b.x; } } }
  if (mana > .3) { for (const q of c.minas) { const d = c.dista(q.s, k.s); if (d > 0 && d < 34) aparta(q.x, 2.6); } for (const f of c.fichas) { const d = c.dista(f.s, k.s); if (d > 0 && d < 38) obj = -f.l * 5.6; } for (const q of c.cruces) { const d = c.dista(q.s, k.s); if (d > 0 && d < 40) aparta(q.A * Math.sin((c.t + d / Math.max(12, k.v)) * q.w + q.f), 3.2); } }
  const err = obj - k.x, qu = lim(err * .10, -.32, .32); let g = lim((qu - k.dir) * 3.4 - c.curva(k.s + 3) * k.v * .72, -1, 1); let der = !!k.der; const f = Math.abs(cu) > .012;
  if (!k.der) der = mana > .3 && f && k.v > 26 && k.h <= 0 && !k.antes; else { der = Math.abs(c.curva(k.s + 5)) > .008 && Math.abs(k.dir) < .75; if (Math.sign(-c.curva(k.s + 3)) !== k.der) der = false; }
  if (der && !k.der && Math.abs(g) < .3) g = -Math.sign(cu) * .5; if (k.aire && k.h > 1 && mana > .5) der = !k.antes || der; if (mana < 1) g = lim(g + Math.sin(c.t * 1.7) * .25 * (1 - mana), -1, 1);
  return { giro: g, der, freno: false, usa: !!k.obj && mana > .2 && c.conviene(k) };
}
