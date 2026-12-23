/* KARTS · Monedas, premio diario, misiones y tienda. Todo se gana corriendo y es de adorno: nada hace correr más. Los números son los del juego de Roblox */
"use strict";
const TIENDA = {
  // a y b: los dos colores · p: precio · arco: va cambiando de color · que: partículas
  COSAS: [
    { id: "f0", tipo: "fuego", n: "Normal", p: 0, a: "#ff8a2a", b: "#ff2d9e" }, { id: "f1", tipo: "fuego", n: "Esmeralda", p: 250, a: "#12c95a", b: "#d8ffb0" }, { id: "f2", tipo: "fuego", n: "Hielo", p: 400, a: "#4ac8ff", b: "#ffffff" }, { id: "f3", tipo: "fuego", n: "Oro", p: 650, a: "#ffa800", b: "#fff6c0" }, { id: "f4", tipo: "fuego", n: "Sombra", p: 900, a: "#5a24c0", b: "#ff5ad8" }, { id: "f5", tipo: "fuego", n: "Arcoíris", p: 1500, a: "#ff4a6a", b: "#4ac8ff", arco: 1 },
    { id: "e0", tipo: "estela", n: "Ninguna", p: 0 }, { id: "e1", tipo: "estela", n: "Menta", p: 200, a: "#2affb0", b: "#e0fff4" }, { id: "e2", tipo: "estela", n: "Estrellas", p: 500, a: "#ffd23a", b: "#fff6c0", que: "estrella" }, { id: "e3", tipo: "estela", n: "Confeti", p: 700, a: "#ff2d8e", b: "#24e0ff", que: "confeti" }, { id: "e4", tipo: "estela", n: "Nieve", p: 850, a: "#bfe8ff", b: "#ffffff", que: "nieve" }, { id: "e5", tipo: "estela", n: "Arcoíris", p: 1400, a: "#ff4a6a", b: "#4ac8ff", arco: 1 },
    { id: "l0", tipo: "llanta", n: "Del coche", p: 0 }, { id: "l1", tipo: "llanta", n: "Rubí", p: 150, a: "#ff2440", b: "#ff8a9a" }, { id: "l2", tipo: "llanta", n: "Lima", p: 150, a: "#8cff2a", b: "#e0ffb0" }, { id: "l3", tipo: "llanta", n: "Neón", p: 300, a: "#24e0ff", b: "#c8f8ff" }, { id: "l4", tipo: "llanta", n: "Chicle", p: 300, a: "#ff4fd8", b: "#ffd0f4" }, { id: "l5", tipo: "llanta", n: "Arcoíris", p: 1200, a: "#ff4a6a", b: "#4ac8ff", arco: 1 },
  ],
  TIPOS: { fuego: "Fuego del turbo", estela: "Estela del turbo", llanta: "Llantas de luz" },
  PUESTO: [50, 40, 32, 26, 22, 18, 15, 12], SOLO: 20, RECORD: 25, // corriendo solo (contrarreloj y reto) y por batir tu tiempo
  DIARIO: [25, 40, 60, 80, 100, 130, 200], // siete días seguidos; si se falta uno, vuelve a empezar
  MISIONES: [{ k: "corre", n: 3, t: "Termina 3 carreras", p: 60 }, { k: "podio", n: 2, t: "Queda 2 veces entre los 3 primeros", p: 70 }, { k: "usa", n: 10, t: "Usa 10 objetos", p: 60 }, { k: "gana", n: 1, t: "Gana una carrera", p: 80 }, { k: "record", n: 1, t: "Haz tu mejor tiempo en Contrarreloj", p: 80 }, { k: "corre", n: 5, t: "Termina 5 carreras", p: 90 }],
  SEMANALES: [{ k: "corre", n: 20, t: "Termina 20 carreras", p: 300 }, { k: "gana", n: 5, t: "Gana 5 carreras", p: 350 }, { k: "podio", n: 10, t: "Queda 10 veces entre los 3 primeros", p: 350 }, { k: "usa", n: 60, t: "Usa 60 objetos", p: 250 }, { k: "diaria", n: 8, t: "Completa 8 misiones del día", p: 400 }],
  de(id) { return this.COSAS.find((q) => q.id === id); },
  tuyo(q) { return !q.p || DATOS.d.tiene.includes(q.id); },
  puesto(tipo) { return this.de(DATOS.d[tipo]) || this.COSAS.find((q) => q.tipo === tipo); },
  // Tres distintas, las mismas para todos. Las del día cambian a medianoche (hora de España) y las de la semana, los lunes
  elige(lista, semilla) { const r = azar(semilla), l = [...lista], s = []; r(); while (s.length < 3) { const m = l.splice(Math.floor(r(0, l.length - .001)), 1)[0]; if (!s.some((q) => q.k === m.k)) s.push(m); } return s; },
  // Pone al día las misiones (si ha cambiado el día o la semana, empiezan de cero)
  hoy() { const d = DATOS.d, h = retoDeHoy().n, s = Math.floor((h + 3) / 7); if (d.misDia !== h) { d.misDia = h; d.mis = [0, 0, 0]; } if (d.misSem !== s) { d.misSem = s; d.sem = [0, 0, 0]; } return { h, dia: this.elige(this.MISIONES, h * 17 + 3), sem: this.elige(this.SEMANALES, s * 23 + 11) }; },
  // Al acabar una carrera. Devuelve lo ganado: [{ n: monedas, t: por qué }]
  carrera({ solo, puesto, rec, usos }) {
    const d = DATOS.d, q = this.hoy(), l = [{ n: (solo ? this.SOLO : this.PUESTO[puesto - 1] || 0) + (solo && rec ? this.RECORD : 0) }], pasa = { corre: 1, podio: !solo && puesto <= 3 ? 1 : 0, gana: !solo && puesto === 1 ? 1 : 0, record: solo && rec ? 1 : 0, usa: usos || 0, diaria: 0 };
    const apunta = (lista, van) => { let c = 0; lista.forEach((m, i) => { if (van[i] >= m.n) return; van[i] = Math.min(m.n, van[i] + pasa[m.k]); if (van[i] >= m.n) { c++; l.push({ n: m.p, t: m.t }); } }); return c; };
    pasa.diaria = apunta(q.dia, d.mis); apunta(q.sem, d.sem); d.monedas += l.reduce((a, x) => a + x.n, 0); DATOS.guardar(); return l;
  },
  hayDiario() { return DATOS.d.dia < retoDeHoy().n; },
  // Qué día de los siete toca ahora (o cuál fue el último, si ya se ha recogido)
  toca() { const d = DATOS.d, h = retoDeHoy().n; return !this.hayDiario() ? d.racha : d.dia === h - 1 ? d.racha % 7 + 1 : 1; },
  recoge() { if (!this.hayDiario()) return 0; const d = DATOS.d; d.racha = this.toca(); d.dia = retoDeHoy().n; const n = this.DIARIO[d.racha - 1]; d.monedas += n; DATOS.guardar(); return n; },
  compra(q) { const d = DATOS.d; if (this.tuyo(q) || d.monedas < q.p) return false; d.monedas -= q.p; d.tiene.push(q.id); return this.pon(q); },
  pon(q) { if (!this.tuyo(q)) return false; DATOS.d[q.tipo] = q.id; DATOS.guardar(); return true; },
  // Lo guardado puede venir roto o de otra versión: se deja en algo que valga
  repasa() { const d = DATOS.d, num = (v) => (Number.isFinite(v) && v > 0 ? Math.floor(v) : 0); for (const k of ["monedas", "dia", "racha", "misDia", "misSem"]) d[k] = num(d[k]); d.racha = Math.min(7, d.racha); d.tiene = Array.isArray(d.tiene) ? d.tiene.filter((id) => this.de(id)) : []; for (const k of ["mis", "sem"]) d[k] = Array.isArray(d[k]) && d[k].length === 3 ? d[k].map(num) : [0, 0, 0]; for (const t in this.TIPOS) { const q = this.de(d[t]); if (!q || q.tipo !== t || !this.tuyo(q)) d[t] = t[0] + "0"; } },
};
// Color de un adorno ahora mismo (el arcoíris va girando). s: segundo color
const arcoiris = (t) => [0, 2.1, 4.2].map((f) => Math.pow(.5 + .5 * Math.cos(t - f), 2.2));
const colorAd = (q, t, s) => (q.arco ? arcoiris(t * 4 + (s ? 2 : 0)) : hex(s ? q.b : q.a));
FX.huella = (k, dt, q, t) => {
  const quieto = !(k.v > 1), v = quieto ? por3(k.f, -7) : [0, 0, 0], c = colorAd(q, t), c2 = colorAd(q, t, 1);
  for (const a of [-1, 1]) { const p = M.punto(k.B, [a * .78, .12, -.98]); pa.echar({ k: 1, p, d: k.f, lar: quieto ? .14 : Math.max(.12, k.v * dt * 1.05), c: por3(c, 2.6), s: .07, v, vida: .34 }); pa.echar({ k: 1, p, d: k.f, lar: quieto ? .12 : Math.max(.1, k.v * dt * 1), c: por3(c2, 1.2), s: .016, v, vida: .22 }); }
  if (!q.que || rz() > 38 * dt) return; const p = M.punto(k.B, [R(.85), rz(.15, .6), -1.1]), v2 = sum3(sum3(quieto ? por3(k.f, -4) : por3(k.f, k.v * .5), k.u, rz(.3, 2)), k.r, R(1.6));
  if (q.que === "confeti") pa.echar({ k: 3, p, v: v2, c: por3(hex(NEONES[Math.floor(rz(0, 5.99))]), 1.5), s: rz(.05, .09), g: 3, gi: rz(5, 12), a: rz(0, 6), vida: rz(.5, .9) }); else pa.echar({ p, v: v2, c: por3(rz() < .5 ? c : c2, q.que === "nieve" ? 1.5 : 4), s: q.que === "nieve" ? rz(.05, .09) : rz(.08, .15), cr: -.5, g: q.que === "nieve" ? 1.2 : 0, vida: rz(.4, .8) });
};
