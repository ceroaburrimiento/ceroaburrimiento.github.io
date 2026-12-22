/* KARTS · Lo que se guarda (solo en este aparato), los premios y los tiempos de las medallas */
"use strict";
const memoria = { get: (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* sin memoria: se juega igual */ } } };
const DATOS = {
  d: { carreras: 0, ganadas: { facil: 0, normal: 0, dificil: 0 }, copas: {}, tiempos: {}, vistos: [], retos: 0, retoDia: 0, retoTiempo: 0, piloto: 0, coche: 0, nivel: "facil", circuito: "ciudad", ayuda: {} },
  abrir() { try { const g = JSON.parse(memoria.get("karts-datos") || "{}"); for (const k in g) if (k in this.d) this.d[k] = g[k]; } catch (e) { /* se empieza de cero */ } this.d.ganadas = { facil: 0, normal: 0, dificil: 0, ...this.d.ganadas }; if (!pilotoAbierto(this.d.piloto)) this.d.piloto = 0; if (!cocheAbierto(this.d.coche)) this.d.coche = 0; if (!NIVELES[this.d.nivel]) this.d.nivel = "facil"; },
  guardar() { memoria.set("karts-datos", JSON.stringify(this.d)); },
  // Se llama al acabar una carrera. Devuelve si el tiempo es récord
  carrera({ modo, nivel, puesto, clave, tiempo }) { const d = this.d; d.carreras++; if (modo !== "crono" && modo !== "reto" && puesto === 1) d.ganadas[nivel]++; let rec = false; if (modo === "crono" && (!d.tiempos[clave] || tiempo < d.tiempos[clave])) { d.tiempos[clave] = cent(tiempo) / 100; rec = true; } memoria.set("karts-victorias", d.ganadas.facil + d.ganadas.normal + d.ganadas.dificil); this.guardar(); return rec; },
  copa(id, nivel, puesto) { const c = this.d.copas[id] = this.d.copas[id] || {}; if (!c[nivel] || puesto < c[nivel]) c[nivel] = puesto; memoria.set("karts-copas", Object.values(this.d.copas).reduce((a, q) => a + Object.values(q).filter((p) => p === 1).length, 0)); this.guardar(); },
  mejorCopa(id, niveles = ["facil", "normal", "dificil"]) { const c = this.d.copas[id] || {}; return Math.min(...niveles.map((n) => c[n] || 99)); },
};
const deOtro = (clave) => Number(memoria.get(clave)) || 0, algunaDeOtro = (pre) => { try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k.startsWith(pre) && Number(localStorage.getItem(k)) > 0) return true; } } catch (e) { /* nada */ } return false; };
// Los cuatro pilotos secretos se ganan corriendo o jugando a otro juego de la web
const SECRETOS = {
  4: { q: "Gana una carrera en Normal", o: "o haz 100 puntos en Snake", juego: "snake", ok: () => DATOS.d.ganadas.normal + DATOS.d.ganadas.dificil > 0, ok2: () => deOtro("snake-record") >= 100 },
  5: { q: "Sube al podio de una copa", o: "o gana una partida de ¡Última!", juego: "ultima", ok: () => Math.min(DATOS.mejorCopa("neon"), DATOS.mejorCopa("espejo")) <= 3, ok2: () => deOtro("ultima-victorias") > 0 },
  6: { q: "Gana una copa en Normal", o: "o limpia un campo de Buscaminas", juego: "buscaminas", ok: () => Math.min(DATOS.mejorCopa("neon", ["normal", "dificil"]), DATOS.mejorCopa("espejo", ["normal", "dificil"])) === 1, ok2: () => algunaDeOtro("buscaminas-record-") },
  7: { q: "Gana una copa en Difícil", o: "o gana a la máquina al ajedrez", juego: "ajedrez", ok: () => Math.min(DATOS.mejorCopa("neon", ["dificil"]), DATOS.mejorCopa("espejo", ["dificil"])) === 1, ok2: () => deOtro("ajedrez-victorias") > 0 },
};
const GARAJE = { 1: { q: "Termina 2 carreras", ok: () => DATOS.d.carreras >= 2 }, 2: { q: "Termina 5 carreras", ok: () => DATOS.d.carreras >= 5 }, 3: { q: "Gana una copa", ok: () => Math.min(DATOS.mejorCopa("neon"), DATOS.mejorCopa("espejo")) === 1 } };
const ESPEJO = { q: "Sube al podio de la Copa Neón", ok: () => DATOS.mejorCopa("neon") <= 3 };
const pilotoAbierto = (i) => !SECRETOS[i] || SECRETOS[i].ok() || SECRETOS[i].ok2(), cocheAbierto = (i) => !GARAJE[i] || GARAJE[i].ok();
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
