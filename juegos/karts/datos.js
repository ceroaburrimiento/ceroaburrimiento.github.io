/* KARTS · Lo que se guarda (solo en este aparato), los premios y los tiempos de las medallas */
"use strict";
const memoria = { get: (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* sin memoria: se juega igual */ } } };
const DATOS = {
  d: { carreras: 0, ganadas: { facil: 0, normal: 0, dificil: 0 }, copas: {}, tiempos: {}, vistos: [], retos: 0, retoDia: 0, retoTiempo: 0, piloto: 0, coche: 0, color: 0, ganado: null, nivel: "facil", circuito: "ciudad", ayuda: {}, monedas: 0, tiene: [], fuego: "f0", estela: "e0", llanta: "l0", dia: 0, racha: 0, misDia: 0, mis: [0, 0, 0], misSem: 0, sem: [0, 0, 0] },
  abrir() { const antes = memoria.get("karts-datos"); try { const g = JSON.parse(antes || "{}"); for (const k in g) if (k in this.d) this.d[k] = g[k]; } catch (e) { /* se empieza de cero */ } this.d.ganadas = { facil: 0, normal: 0, dificil: 0, ...this.d.ganadas }; if (!Array.isArray(this.d.ganado)) { this.d.ganado = antes ? Object.keys(ANTES).filter((id) => this.d.vistos.includes(id) || ANTES[id]()) : []; this.guardar(); } TIENDA.repasa(); if (!COLORES[this.d.color]) this.d.color = 0; if (!pilotoAbierto(this.d.piloto)) this.d.piloto = 0; if (!cocheAbierto(this.d.coche)) this.d.coche = 0; if (!NIVELES[this.d.nivel]) this.d.nivel = "facil"; },
  guardar() { memoria.set("karts-datos", JSON.stringify(this.d)); },
  // Se llama al acabar una carrera. Devuelve si el tiempo es récord
  carrera({ modo, nivel, puesto, clave, tiempo }) { const d = this.d; d.carreras++; if (modo !== "crono" && modo !== "reto" && puesto === 1) d.ganadas[nivel]++; let rec = false; if (modo === "crono" && (!d.tiempos[clave] || tiempo < d.tiempos[clave])) { d.tiempos[clave] = cent(tiempo) / 100; rec = true; } memoria.set("karts-victorias", d.ganadas.facil + d.ganadas.normal + d.ganadas.dificil); this.guardar(); return rec; },
  copa(id, nivel, puesto) { const c = this.d.copas[id] = this.d.copas[id] || {}; if (!c[nivel] || puesto < c[nivel]) c[nivel] = puesto; memoria.set("karts-copas", Object.values(this.d.copas).reduce((a, q) => a + Object.values(q).filter((p) => p === 1).length, 0)); this.guardar(); },
  mejorCopa(id, niveles = ["facil", "normal", "dificil"]) { const c = this.d.copas[id] || {}; return Math.min(...niveles.map((n) => c[n] || 99)); },
};
const deOtro = (clave) => Number(memoria.get(clave)) || 0, algunaDeOtro = (pre) => { try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k.startsWith(pre) && Number(localStorage.getItem(k)) > 0) return true; } } catch (e) { /* nada */ } return false; };
// Lo que se gana corriendo (o, en cuatro pilotos, también jugando a otro juego de la web). va(): cuánto llevas y cuánto hace falta
const victorias = () => DATOS.d.ganadas.facil + DATOS.d.ganadas.normal + DATOS.d.ganadas.dificil, copasGanadas = (n) => Object.keys(COPAS).filter((id) => DATOS.mejorCopa(id, n) === 1).length;
const SECRETOS = {
  4: { q: "Gana 3 carreras en Normal", o: "o haz 150 puntos en Snake", juego: "snake", va: () => [DATOS.d.ganadas.normal + DATOS.d.ganadas.dificil, 3], ok2: () => deOtro("snake-record") >= 150 },
  5: { q: "Gana una copa", o: "o gana 3 partidas de ¡Última!", juego: "ultima", va: () => [copasGanadas(), 1], ok2: () => deOtro("ultima-victorias") >= 3 },
  6: { q: "Gana una copa en Normal", o: "o limpia un campo de Buscaminas", juego: "buscaminas", va: () => [copasGanadas(["normal", "dificil"]), 1], ok2: () => algunaDeOtro("buscaminas-record-") },
  7: { q: "Gana una copa en Difícil", o: "o gana 3 veces a la máquina al ajedrez", juego: "ajedrez", va: () => [copasGanadas(["dificil"]), 1], ok2: () => deOtro("ajedrez-victorias") >= 3 },
  8: { q: "Gana las dos copas en Difícil", va: () => [copasGanadas(["dificil"]), 2] },
  9: { q: "Consigue el oro en los cuatro circuitos de Contrarreloj", va: () => [Object.keys(MEDALLAS).filter((id) => [id, id + "-e"].some((c) => medalla(id, DATOS.d.tiempos[c]) === 3)).length, 4] },
};
const GARAJE = { 1: { q: "Termina 3 carreras", va: () => [DATOS.d.carreras, 3] }, 2: { q: "Termina 15 carreras", va: () => [DATOS.d.carreras, 15] }, 3: { q: "Gana 5 carreras", va: () => [victorias(), 5] }, 4: { q: "Termina 30 carreras", va: () => [DATOS.d.carreras, 30] }, 5: { q: "Gana 30 carreras", va: () => [victorias(), 30] } };
// Lo que se pedía hasta el 23-dic-2026: quien ya lo tenía ganado, se lo queda
const ANTES = {
  p4: () => DATOS.d.ganadas.normal + DATOS.d.ganadas.dificil > 0 || deOtro("snake-record") >= 100, p5: () => Math.min(DATOS.mejorCopa("neon"), DATOS.mejorCopa("espejo")) <= 3 || deOtro("ultima-victorias") > 0,
  p6: () => copasGanadas(["normal", "dificil"]) > 0 || algunaDeOtro("buscaminas-record-"), p7: () => copasGanadas(["dificil"]) > 0 || deOtro("ajedrez-victorias") > 0,
  c1: () => DATOS.d.carreras >= 2, c2: () => DATOS.d.carreras >= 5, c3: () => copasGanadas() > 0,
};
const ESPEJO = { q: "Sube al podio de la Copa Neón", ok: () => DATOS.mejorCopa("neon") <= 3 };
const cumple = (q) => { const [a, b] = q.va(); return a >= b; }, tuyo = (id) => (DATOS.d.ganado || []).includes(id) || DATOS.d.vistos.includes(id);
const pilotoAbierto = (i) => !SECRETOS[i] || tuyo("p" + i) || cumple(SECRETOS[i]) || !!(SECRETOS[i].ok2 && SECRETOS[i].ok2()), cocheAbierto = (i) => !GARAJE[i] || tuyo("c" + i) || cumple(GARAJE[i]);
// Premios que se acaban de conseguir y todavía no se han enseñado
function premiosNuevos() { const l = [], v = DATOS.d.vistos, mira = (id, ok, p) => { if (ok && !v.includes(id)) { v.push(id); l.push(p); } }; for (const i in SECRETOS) mira("p" + i, pilotoAbierto(+i), { foto: "p" + i, tit: "¡Nuevo piloto!", n: PILOTOS[i].n, q: "Ya puedes correr con este piloto", piloto: +i }); for (const i in GARAJE) mira("c" + i, cocheAbierto(+i), { foto: "c" + i, tit: "¡Nuevo coche!", n: COCHES[i].n, q: COCHES[i].q, coche: +i }); mira("espejo", ESPEJO.ok(), { foto: "m-espacio", tit: "¡Nueva copa!", n: "Copa Espejo", q: "Los cuatro circuitos, del revés", ancha: 1 }); if (l.length) DATOS.guardar(); return l; }
const COPAS = { neon: { n: "Copa Neón", e: 1 }, espejo: { n: "Copa Espejo", e: -1 } };
// Tiempos de las medallas de contrarreloj, en segundos: oro, plata, bronce
const MEDALLAS = { ciudad: [93, 97, 103], minigolf: [102, 107, 114], mesa: [87, 91, 96], espacio: [103, 110, 118] };
const medalla = (id, t) => { const m = MEDALLAS[id]; return !t ? 0 : t <= m[0] ? 3 : t <= m[1] ? 2 : t <= m[2] ? 1 : 0; };
const claveDe = (id, e) => id + (e < 0 ? "-e" : "");
const cent = (t) => Math.floor(t * 100 + 1e-4), hora = (t) => { const c = cent(t); return Math.floor(c / 6000) + ":" + (c % 6000 / 100).toFixed(2).padStart(5, "0"); };
// Reto de hoy: mismo circuito, piloto y coche para todo el mundo. Cambia cada día (hora de España)
function retoDeHoy() { let f; try { f = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Madrid", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date()).split("-").map(Number); } catch (e) { const d = new Date(); f = [d.getFullYear(), d.getMonth() + 1, d.getDate()]; } const n = Math.round(Date.UTC(f[0], f[1] - 1, f[2]) / 864e5), r = azar(n * 31 + 7); r(); return { n, circuito: CIRCUITOS[n % 4].id, espejo: Math.floor(n / 4) % 2 ? -1 : 1, piloto: Math.floor(r(0, 7.999)), coche: Math.floor(r(0, 3.999)) }; }
// Para el ranking: cuanto menos tiempo, más puntos (el ranking ordena de mayor a menor)
const puntosTiempo = (t) => Math.max(1, 60000 - cent(t));
