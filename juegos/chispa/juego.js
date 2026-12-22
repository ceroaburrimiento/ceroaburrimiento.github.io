/* =========================================================
   CHISPA CONTRA EL ABURRIMIENTO
   - Una orden de una palabra y unos 5 segundos para cumplirla.
   - Cada prueba superada devuelve color al pueblo. 3 vidas.
   - Cada 5 pruebas va más rápido; la número 10 es el jefe.
   - Al ganar al jefe empieza otro día, más difícil. Al salvar 3 pueblos
     llega el final: el Aburrimiento se hace amigo de Chispa y ganas una
     corona. Después se sigue sin fin, a por el récord.
   - Pegatinas: supera 3 veces una prueba y es tuya. Tocando una
     pegatina se entrena esa prueba (sin puntos ni récord).
   - Reto de hoy: las 12 pruebas y el jefe, iguales para todo el mundo
     (salen de la fecha). Un intento al día; los fallos no te echan.
     Tiene su ranking, y completar retos da ropa para Chispa.
   Dibujos en dibujos.js · pruebas en pruebas.js
   ========================================================= */

const CLAVE_RECORD = "chispa-record", CLAVE_PEGATINAS = "chispa-pegatinas", CLAVE_CORONA = "chispa-corona", PUEBLOS = 3, PARA_PEGATINA = 3;
const IDS = Object.keys(PRUEBAS);
const lienzo = document.getElementById("lienzo"), ctx = Vida.lienzo(lienzo, W, H);
const cartel = document.getElementById("cartel"), cartelTexto = document.getElementById("cartel-texto");

let estado = "inicio"; // "inicio", "jugando", "pausa", "fin"
let fase = "mundo";    // "mundo", "orden", "prueba", "resultado", "adios", "amigos"
let P = null, J = null, S = null, id = null, ft = 0, reloj = 0, finEn = 0, ultimaVida = 0;
let record = Number(localStorage.getItem(CLAVE_RECORD)) || 0;
let corona = Number(localStorage.getItem(CLAVE_CORONA)) || 0; // cuántas veces has llegado al final
let pegatinas = {}; try { pegatinas = JSON.parse(localStorage.getItem(CLAVE_PEGATINAS)) || {}; } catch (e) {}
// Reto de hoy: { dia, marcas: "110…" (1 bien, 0 mal), puntos, racha, mejor, seguidos, ultimo }
const CLAVE_RETO = "chispa-reto", CLAVE_RETOS = "chispa-retos", CLAVE_ROPA = "chispa-ropa", PASOS = IDS.length + 1, PRIMER_RETO = Date.UTC(2026, 11, 22) / 864e5;
const PRENDAS = [["bufanda", "Bufanda", 1], ["gafas", "Gafas de sol", 3], ["capa", "Capa", 7], ["chistera", "Chistera", 14]];
let retos = Number(localStorage.getItem(CLAVE_RETOS)) || 0, reto = null, ultimaNormal = 0;
function diaHoy() { if (typeof Ranking !== "undefined") { const h = Ranking.hoy(); return Date.UTC(h[0], h[1] - 1, h[2]) / 864e5; } const d = new Date(); return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5; }
function retoDeHoy() {
  if (!reto) { try { reto = JSON.parse(localStorage.getItem(CLAVE_RETO)); } catch (e) {} if (!reto || typeof reto !== "object") reto = {}; }
  const hoy = diaHoy(); if (reto.dia !== hoy || !/^[01]{0,13}$/.test(reto.marcas)) reto = { dia: hoy, marcas: "", puntos: 0, racha: 0, mejor: 0, seguidos: reto.ultimo >= hoy - 1 ? reto.seguidos || 0 : 0, ultimo: reto.ultimo || 0 };
  return reto;
}
const bien = function (m) { return m.split("1").length - 1; };
Chispa.ropa = (function () { const r = PRENDAS.find(function (p) { return p[0] === localStorage.getItem(CLAVE_ROPA) && retos >= p[2]; }); return r ? r[0] : ""; })();
const teclas = { x: 0, y: 0, izq: 0, der: 0, arr: 0, aba: 0 };

/* ---------- Música: bajo, ritmo y melodía hechos con código ---------- */
const Musica = (function () {
  const ACORDES = [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]], JEFES = [[57, 60, 64], [56, 59, 64], [53, 57, 60], [52, 56, 59]];
  const TEMA = [0, 2, 1, 2, 0, 1, 2, 1], hz = function (m) { return 440 * Math.pow(2, (m - 69) / 12); };
  let paso = 0, falta = 0;
  return {
    andar: function (dt, v, jefe) {
      falta -= dt; if (falta > 0 || !Efectos.nota) return; falta += 60 / (124 * Math.pow(v, 0.55)) / 2; if (falta < 0) falta = 0.1;
      const a = (jefe ? JEFES : ACORDES)[Math.floor(paso / 8) % 4], i = paso % 8;
      Efectos.nota(hz(a[0] - (i % 2 ? 12 : 24)), 0.14, { tipo: "triangle", volumen: 0.075 });
      if (i % 4 === 0) Efectos.nota(130, 0.09, { volumen: 0.13, hasta: 45 }); if (i % 4 === 2) Efectos.nota(2600, 0.03, { tipo: "square", volumen: 0.008 });
      if (Math.floor(paso / 32) % 2 || i % 2 === 0) Efectos.nota(hz(a[TEMA[i]] + 12), 0.1, { tipo: jefe ? "sawtooth" : "square", volumen: jefe ? 0.012 : 0.017 });
      paso++;
    },
    empezar: function () { paso = 0; falta = 0; },
  };
})();

/* ---------- Partida ---------- */
function empezar(entreno, esReto) {
  const r = esReto ? retoDeHoy() : null; if (r && r.marcas.length >= PASOS) return;
  P = { n: 0, vidas: 3, puntos: 0, racha: 0, mejor: 0, superadas: 0, color: 0, veo: 0, dia: 0, bolsa: [], vistas: {}, fallos: {}, entreno: entreno || null, v: 1, nuevas: [] };
  Vida.quitarFinal(cartel); cartel.classList.remove("portada"); cartel.classList.add("oculto");
  fx.p.vaciar(); fx.t.vaciar(); estado = "jugando"; Musica.empezar(); Efectos.sonido("ya"); Efectos.ambiente("#ffb52e", 0.2);
  P.mundo = Mundo.crear(0); P.aviso = entreno ? "¡A entrenar!" : "¡Devuelve el color!"; P.gesto = "normal";
  if (r) { P.reto = r.dia; P.n = r.marcas.length; P.puntos = r.puntos; P.racha = r.racha; P.mejor = r.mejor; P.superadas = bien(r.marcas); P.color = P.veo = P.superadas * 0.075; P.orden = conDado(Dado(r.dia), function () { return mezclar(IDS); }); P.mundo = Mundo.crear(r.dia % 3); P.aviso = "¡Reto de hoy!"; }
  if (typeof Ranking !== "undefined" && !entreno) verRanking(r ? "reto" : "normal", true);
  irA("mundo", 1.5);
}
function irA(f, dura) { fase = f; ft = 0; P.hasta = dura; }

// En el reto cada prueba lleva sus propios dados: sale igual en todos los móviles
function crearPrueba(nivel, v) {
  if (!P.reto) return J.crear(nivel, v);
  const dado = Dado(P.reto * 100 + P.n), s = conDado(dado, function () { return J.crear(nivel, v); }); s.dado = dado; s.dadoRayo = Dado(P.reto * 100 + 77); return s;
}
function siguienteReto() {
  const p = P, nivel = Math.floor(p.n / 4); p.n++; p.v = 1 + nivel * 0.13; p.jefe = p.n === PASOS; id = p.jefe ? "jefe" : p.orden[p.n - 1]; J = p.jefe ? JEFE : PRUEBAS[id];
  S = crearPrueba(nivel, p.v); if (p.jefe) { p.vidas = 3; irA("orden", 1.8); Efectos.alarma(true); Efectos.sonido("jaque"); return; }
  irA("orden", 1.2 / Math.sqrt(p.v)); Efectos.sonido("carta");
}
// Se guarda prueba a prueba: si se cierra la página, se sigue donde estaba
function anotar(ok) {
  const p = P, r = reto; if (!p.reto || r.dia !== p.reto || r.marcas.length >= PASOS) return;
  r.marcas += ok ? "1" : "0"; r.puntos = p.puntos; r.racha = p.racha; r.mejor = p.mejor;
  if (r.marcas.length === PASOS) {
    r.seguidos = r.ultimo === r.dia - 1 ? (r.seguidos || 0) + 1 : 1; r.ultimo = r.dia; retos++; localStorage.setItem(CLAVE_RETOS, retos);
    const nueva = PRENDAS.find(function (q) { return q[2] === retos; }); if (nueva) { p.premio = nueva; ponerse(nueva[0]); }
  }
  localStorage.setItem(CLAVE_RETO, JSON.stringify(r));
}

function siguiente() {
  if (P.reto) { siguienteReto(); return; }
  const p = P; p.n++; const nivel = Math.floor((p.n - 1) / 5); p.v = Math.min(2.1, 1 + nivel * 0.13); p.jefe = !p.entreno && p.n % 10 === 0;
  if (p.jefe) { id = "jefe"; J = JEFE; S = J.crear(nivel, p.v); irA("orden", p.dia ? 1.1 : 1.8); Efectos.alarma(true); Efectos.sonido("jaque"); return; }
  if (p.entreno) id = p.entreno;
  else { if (!p.bolsa.length) { p.bolsa = mezclar(IDS); if (p.bolsa[0] === id) p.bolsa.push(p.bolsa.shift()); } id = p.bolsa.shift(); }
  const nueva = !p.vistas[id]; p.vistas[id] = true; J = PRUEBAS[id];
  S = J.crear(nivel, nueva ? p.v * 0.82 : p.v); // la primera vez, más lenta
  irA("orden", nueva ? 1.45 : 0.95 / Math.sqrt(p.v)); Efectos.sonido("carta");
}

function acabar(ok) {
  const p = P, queda = S.aguantar || S.sinBarra ? 0 : tope(1 - S.t / S.dura, 0, 1); S.ok = ok; Efectos.alarma(false);
  if (ok) {
    p.superadas++; p.racha++; p.mejor = Math.max(p.mejor, p.racha);
    const perfecta = queda > 0.5; let gana = (p.jefe ? (p.reto ? 200 + 100 * p.vidas : 500) : 100 + Math.round(queda * 50) + Math.min(50, (p.racha - 1) * 10)); p.puntos += gana; p.gana = gana;
    p.dice = p.jefe ? "¡DESPIERTO!" : S.nota || (perfecta ? "¡PERFECTO!" : uno(["¡BIEN!", "¡TOMA!", "¡GENIAL!", "¡ESO ES!"])); p.gesto = "celebra";
    if (!p.jefe) { p.sube = p.color; p.color = Math.min(0.9, p.color + (p.reto ? 0.075 : 0.1)); const c = (pegatinas[id] || 0) + 1; pegatinas[id] = c; localStorage.setItem(CLAVE_PEGATINAS, JSON.stringify(pegatinas)); if (c === PARA_PEGATINA) p.nuevas.push(id); if (c <= PARA_PEGATINA) pintarPegatina(id); }
    Efectos.sonido(p.jefe ? "ganar" : p.racha % 5 === 0 ? "combo" : perfecta ? "estrella" : "pareja", 2); Efectos.vibrar(25); irA("resultado", p.jefe ? 1.5 : 0.75);
  } else {
    p.racha = 0; if (!p.jefe) p.fallos[id] = (p.fallos[id] || 0) + 1; p.dice = S.porque || "¡Se acabó el tiempo!"; p.gesto = "triste";
    Efectos.sonido("fallo"); if (p.reto) Efectos.vibrar([60, 40, 60]); else perderVida(); irA("resultado", 1.25);
  }
  anotar(ok);
}
function perderVida() { P.vidas--; ultimaVida = reloj; Efectos.vibrar([60, 40, 60]); }

function trasResultado() {
  const p = P, rapido = Math.sqrt(p.v);
  if (p.reto && p.vidas > 0) {
    if (p.jefe) { p.color = p.colorFinal = 1; p.salvado = p.cierra = true; p.aviso = "¡Pueblo salvado!"; Efectos.confeti(120); irA("mundo", 2.4); return; }
    p.aviso = p.n + 1 === PASOS ? "¡Viene el jefe!" : p.n % 4 === 0 ? "¡MÁS RÁPIDO!" : ""; if (p.aviso) Efectos.sonido("poder"); irA("mundo", p.aviso ? 1.6 / rapido : 1.1 / rapido); return;
  }
  if (p.vidas <= 0) { p.gesto = "ko"; p.colorFinal = p.color; irA("adios", 1.7); Efectos.sonido("perder"); return; }
  if (p.jefe && S.ok) { p.color = 1; p.salvado = true; p.aviso = "¡Pueblo salvado!"; if (p.vidas < 3) { p.vidas++; p.aviso2 = "+1 vida"; } if (p.dia === PUEBLOS - 1) { corona++; p.corona = true; p.coronaNueva = corona === 1; localStorage.setItem(CLAVE_CORONA, corona); irA("amigos", 1e9); Efectos.sonido("record"); Efectos.confeti(160); return; } Efectos.confeti(90); irA("mundo", 2.8); return; }
  const acelera = p.n % 5 === 0; p.aviso = acelera ? "¡MÁS RÁPIDO!" : p.entreno ? "" : p.n + 1 === PUEBLOS * 10 ? "¡El último bostezo!" : (p.n + 1) % 10 === 0 ? "¡Viene el jefe!" : ""; if (acelera) Efectos.sonido("poder");
  irA("mundo", p.aviso ? 1.7 / rapido : 1.15 / rapido);
}
// Final del juego: se toca para seguir jugando sin fin
function seguir2() { if (ft < 6) return; P.salvado = true; trasMundo(); }
function trasMundo() {
  const p = P; p.aviso2 = ""; if (p.cierra) { terminar(); return; }
  if (p.salvado) { p.salvado = false; p.dia++; p.color = p.veo = 0; p.mundo = Mundo.crear(p.dia); p.aviso = p.dia === PUEBLOS ? "¡Quiere la revancha!" : "¡Ha vuelto, y más gris!"; p.gesto = "normal"; Efectos.sonido("maquina"); irA("mundo", 1.7); return; }
  siguiente();
}

function terminar() {
  const p = P; estado = "fin"; finEn = performance.now(); Efectos.alarma(false); Efectos.ambiente("#8a83c4", 0); cartel.classList.remove("oculto"); let nota;
  if (p.reto) { terminarReto(); return; }
  const peor = Object.keys(p.fallos).sort(function (a, b) { return p.fallos[b] - p.fallos[a]; })[0], falta = record - p.puntos;
  if (p.entreno) { cartelTexto.textContent = "Fin del entrenamiento"; nota = pegatinas[p.entreno] >= PARA_PEGATINA ? "¡Ya dominas esta prueba!" : "Supérala " + (PARA_PEGATINA - (pegatinas[p.entreno] || 0)) + " veces más y la pegatina es tuya"; }
  else {
    const nuevo = p.esRecord = p.puntos > record; if (nuevo) { record = p.puntos; localStorage.setItem(CLAVE_RECORD, record); Efectos.sonido("record"); Efectos.confeti(110); }
    cartelTexto.textContent = nuevo ? "¡Nuevo récord!" : p.corona ? "¡Partida de leyenda!" : p.dia ? "¡Qué partida!" : "El Aburrimiento gana… por ahora";
    nota = !p.corona && p.dia ? (p.dia === 1 ? "Has salvado 1 pueblo de 3" : "Has salvado 2 pueblos de 3") : p.nuevas.length ? "¡Pegatina nueva: " + T(PRUEBAS[p.nuevas[0]].nombre) + "!" : p.puntos && falta > 0 && falta < 400 ? "¡A solo " + falta + " puntos de tu récord!" : peor ? "Se te resiste: " + T(PRUEBAS[peor].nombre) : "";
  }
  const color = p.dia * 100 + Math.round(p.colorFinal * 100);
  Vida.final(cartel, { datos: p.entreno ? [["Superadas", p.superadas], ["Mejor racha", p.mejor]] : [["Puntos", p.puntos], ["Color devuelto", color + " %"], ["Mejor racha", p.mejor]], nota: nota, boton: "¡Otra vez!", alPulsar: function () { empezar(p.entreno); } });
  if (p.entreno) { const b = document.createElement("button"); b.type = "button"; b.className = "boton secundario vida-nota volver"; b.textContent = "Jugar la partida normal"; b.addEventListener("click", function (e) { e.stopPropagation(); empezar(); }); cartel.appendChild(b); return; }
  if (retoDeHoy().marcas.length < PASOS) botonFinal(reto.marcas ? "☀️ Seguir el reto" : "☀️ Reto de hoy", function () { empezar(null, true); });
  ultimaNormal = p.puntos; if (typeof Ranking !== "undefined" && p.puntos) { verRanking("normal", true); Ranking.mostrar("chispa", p.puntos); }
}
function botonFinal(texto, f) { const b = document.createElement("button"); b.type = "button"; b.className = "boton secundario vida-nota volver"; b.textContent = texto; b.addEventListener("click", function (e) { e.stopPropagation(); f(); }); cartel.appendChild(b); }
function terminarReto() {
  const p = P; p.esRecord = !!S.ok; if (p.premio || p.superadas === PASOS) { Efectos.sonido("record"); Efectos.confeti(120); }
  cartelTexto.textContent = p.superadas === PASOS ? "¡Reto perfecto!" : "¡Reto completado!";
  const sig = PRENDAS.find(function (q) { return q[2] > retos; }), faltan = sig ? sig[2] - retos : 0;
  Vida.final(cartel, { datos: [["Puntos", p.puntos], ["Superadas", p.superadas + "/" + PASOS], ["Días seguidos", reto.seguidos]], nota: p.premio ? "¡Premio para Chispa: " + T(p.premio[1]) + "!" : faltan === 1 ? "Mañana, ropa nueva para Chispa" : "Mañana sale otro reto", boton: "Jugar la partida normal", alPulsar: function () { empezar(); } });
  pintarReto(); if (typeof Ranking !== "undefined") { verRanking("reto", true); Ranking.mostrar("chispa-dia-" + p.reto, p.puntos); }
}

/* ---------- Pausa ---------- */
function pausar() {
  if (estado === "jugando") { estado = "pausa"; cartelTexto.textContent = "Pausa"; Vida.quitarFinal(cartel); cartel.classList.remove("oculto"); teclas.x = teclas.y = teclas.izq = teclas.der = teclas.arr = teclas.aba = 0; }
  else if (estado === "pausa") { estado = "jugando"; cartel.classList.add("oculto"); }
}
Vida.botonPausa(pausar);
document.addEventListener("visibilitychange", function () { if (document.hidden && estado === "jugando") pausar(); });
cartel.addEventListener("click", function () { if (estado === "inicio") empezar(); else if (estado === "pausa") pausar(); else if (estado === "fin" && performance.now() - finEn > 550) empezar(P.entreno); });

/* ---------- Controles ---------- */
let dedo = null;
function dato(e) { const q = Lienzo.aLogico(lienzo, W, H, e.clientX, e.clientY); q.dx = dedo ? q.x - dedo.x : 0; q.dy = dedo ? q.y - dedo.y : 0; q.raton = e.pointerType === "mouse"; q.pulsado = !!dedo; return q; }
// Los toques solo cuentan durante la prueba; arrastrar vale desde que se ve la orden
function activa(toque) { return estado === "jugando" && S && S.ok === undefined && (fase === "prueba" || (!toque && fase === "orden")); }
lienzo.addEventListener("pointerdown", function (e) {
  if (dedo && dedo.id !== e.pointerId) { if (id === "rapido" && activa(true)) J.abajo(S, dato(e)); return; } // con dos dedos también vale
  if (estado === "jugando" && fase === "amigos") { seguir2(); return; }
  e.preventDefault(); const q = dato(e); dedo = { id: e.pointerId, x: q.x, y: q.y }; q.pulsado = true; q.dx = q.dy = 0; try { lienzo.setPointerCapture(e.pointerId); } catch (x) {}
  if (activa(true) && J.abajo) J.abajo(S, q);
});
lienzo.addEventListener("pointermove", function (e) {
  if (dedo && dedo.id !== e.pointerId) return; if (!dedo && e.pointerType !== "mouse") return;
  const q = dato(e); if (activa(false) && J.mueve) J.mueve(S, q); if (dedo) { dedo.x = q.x; dedo.y = q.y; }
});
function suelta(e) { if (!dedo || dedo.id !== e.pointerId) return; const q = dato(e); dedo = null; if (activa(false) && J.arriba) J.arriba(S, q); }
lienzo.addEventListener("pointerup", suelta); lienzo.addEventListener("pointercancel", suelta);

const MAPA = { ArrowLeft: "izq", a: "izq", ArrowRight: "der", d: "der", ArrowUp: "arr", w: "arr", ArrowDown: "aba", s: "aba", " ": "ok", Enter: "ok" };
document.addEventListener("keydown", function (e) {
  if (e.ctrlKey || e.metaKey || e.altKey || /INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName)) return;
  const k = MAPA[e.key] || MAPA[e.key.toLowerCase()] || (e.key >= "1" && e.key <= "4" ? e.key : null), enBoton = /BUTTON|A$/.test(document.activeElement.tagName);
  if ((e.key === "p" || e.key === "P" || e.key === "Escape") && !e.repeat) { pausar(); return; }
  if (!k || (enBoton && k === "ok")) return; if (k.length > 1) e.preventDefault(); if (e.repeat) return;
  if (k === "ok" && estado !== "jugando") { cartel.click(); return; }
  if (k === "ok" && fase === "amigos") { seguir2(); return; }
  if (k in teclas) teclas[k] = 1; teclas.x = teclas.der - teclas.izq; teclas.y = teclas.aba - teclas.arr;
  if (activa(true) && J.tecla) J.tecla(S, k);
});
document.addEventListener("keyup", function (e) { const k = MAPA[e.key] || MAPA[e.key.toLowerCase()]; if (k in teclas) teclas[k] = 0; teclas.x = teclas.der - teclas.izq; teclas.y = teclas.aba - teclas.arr; });

/* ---------- Un fotograma ---------- */
function mover(dt) {
  ft += dt; const p = P; p.veo += (p.color - p.veo) * Math.min(1, dt * (fase === "mundo" ? 4 : 0)); Musica.andar(dt, p.v, p.jefe && fase !== "mundo");
  if (fase === "mundo") { if (ft >= p.hasta) trasMundo(); return; }
  if (fase === "amigos") { p.veo = 1; if (ft > 3.6 && !p.sono) { p.sono = true; Efectos.sonido("ganar"); Efectos.confeti(120); fx.p.explotar(200, 330, 40, "255,225,110", 11); } return; }
  if (fase === "orden") { if (J.pulsa) J.pulsa(S, dt, teclas); if (ft >= p.hasta) { irA("prueba", 0); p.tic = 0; } return; }
  if (fase === "adios") { p.color = Math.max(0, p.color - dt * 0.8); p.veo = p.color; if (ft >= p.hasta) terminar(); return; }
  if (S.ok === undefined && J.pulsa) J.pulsa(S, dt, teclas);
  J.mover(S, dt);
  if (fase === "prueba") {
    if (S.tocado) { S.tocado = false; Efectos.sonido("choque"); fx.temblor.dar(11); p.racha = 0; perderVida(); if (p.vidas <= 0) { S.porque = "¡Qué sueño!"; S.ok = false; anotar(false); irA("resultado", 1.2); p.dice = S.porque; Efectos.alarma(false); return; } }
    if (S.ok === undefined && S.t >= S.dura) S.ok = !!S.aguantar;
    if (S.ok !== undefined) { acabar(S.ok); return; }
    const q = 1 - S.t / S.dura; if (!S.sinBarra && q < 0.4) { p.tic -= dt; if (p.tic <= 0) { p.tic = 0.14 + q * 0.5; Efectos.sonido("tic"); } }
  } else if (ft >= p.hasta) trasResultado();
}

function vidas(c, x, y, r, sep) { for (let i = 0; i < 3; i++) { const viva = i < P.vidas, cae = i === P.vidas && reloj - ultimaVida < 0.6 && ultimaVida ? (reloj - ultimaVida) / 0.6 : 0; if (cae) { c.save(); c.globalAlpha = 1 - cae; Chispa.pintar(c, x + i * sep, y + cae * 40, r * (1 + cae), { t: 0.5, color: 0.2, cara: "ko", pies: false, brazos: false }); c.restore(); } else { if (!viva) c.globalAlpha = 0.45; Chispa.pintar(c, x + i * sep, y, r, { t: viva ? reloj + i : 0.5, color: viva ? 1 : 0, cara: viva ? "normal" : "duerme", pies: false, brazos: false }); c.globalAlpha = 1; } } }

// Las 13 pruebas del reto: verde, rojo o por hacer (la redonda es el jefe)
function marcas(c, x, y, sep, r, porFila) {
  for (let i = 0; i < PASOS; i++) { const m = reto.marcas[i], a = x + (i % porFila) * sep, b = y + Math.floor(i / porFila) * sep, ahora = i === reto.marcas.length; caja(c, a - r, b - r, r * 2, r * 2, i === PASOS - 1 ? r : r * 0.45, m === "1" ? "#3ddc7a" : m === "0" ? "#ff4f6d" : ahora ? "#ffe23f" : "#5a4f8c", r > 7 ? 4 : 3); }
}

function barra(c) {
  if (S.sinBarra) return; const q = tope(1 - S.t / S.dura, 0, 1), y = 580, x0 = 24, x = lerp(x0, 376, q), mal = q < 0.35; c.lineCap = "round";
  c.lineWidth = 17; c.strokeStyle = TINTA; c.beginPath(); c.moveTo(x0, y); c.lineTo(376, y); c.stroke(); c.lineWidth = 9; c.strokeStyle = "#5a4f8c"; c.stroke();
  c.strokeStyle = mal ? "#ff3f5f" : "#ffd23f"; c.beginPath(); c.moveTo(x0, y); c.lineTo(x, y); c.stroke(); Vida.luz(c, x, y, 28 + Math.sin(reloj * 40) * 5, "255,190,60", 1); bola(c, x, y, 7 + Math.sin(reloj * 50) * 1.5, "#fff", mal ? "#ff3f5f" : "#ff9a2e", 4);
  if (S.ok === undefined && fase === "prueba" && !S.sinBarra && Math.random() < 0.4) fx.p.lanzar({ x: x, y: y, vx: al(-1, 3), vy: al(-3, -0.5), color: "255,210,90", vida: 14, tam: 2, gravedad: 0.15 });
}

// El Aburrimiento despierta, cambia de color y se hace amigo de Chispa
function pintarAmigos(c, t) {
  P.mundo.pintar(c, t, 1, 200, 478); const k = suave((ft - 1.2) / 1.2), j = suave((ft - 2.2) / 1.2), s = Vida.reducido ? 0 : Math.abs(Math.sin(t * 4)) * 16 * j, xn = lerp(200, 268, j), yn = lerp(180, 372, j) - s;
  c.fillStyle = "rgba(255,240,190," + 0.5 * Math.max(0, 1 - Math.abs(ft - 2) * 2.5) + ")"; c.fillRect(0, 0, W, H);
  sombra(c, 122, 524, 48 - s); sombra(c, xn, 524, 70 * j);
  Nube.pintar(c, xn, yn + 50 * j, 78, { t: t, cara: k > 0.5 ? "feliz" : "dolor", sx: 1 + Math.sin(k * Math.PI) * 0.15 });
  Chispa.pintar(c, lerp(200, 122, j), 455 - s, 42, { t: t, cara: "celebra", corona: ft > 3.6 });
  if (ft > 2.8 && ft <= 3.6) Corona(c, 124, lerp(-30, 408, suave((ft - 2.8) / 0.8)), 21, 0.08);
  const q = tope((ft - 0.2) / 0.3, 0, 1); c.globalAlpha = q; Letra(c, T(ft < 2.2 ? "¡Está despierto!" : "¡Amigos para siempre!"), 200, 92, 44, "#ffe23f", 372); c.globalAlpha = 1;
  if (ft > 2.6) { c.globalAlpha = tope((ft - 2.6) / 0.4, 0, 1); Letra(c, T("Solo quería jugar con alguien"), 200, 142, 25, "#fff", 372); c.globalAlpha = 1; }
  if (ft > 4.4) { c.globalAlpha = tope((ft - 4.4) / 0.4, 0, 1); Letra(c, T(corona === 1 ? "¡Has ganado la corona!" : "¡Has vuelto a llegar al final!"), 200, 190, 28, "#7dff9a", 372); c.globalAlpha = 1; }
  if (ft > 6) { c.globalAlpha = 0.7 + Math.sin(t * 5) * 0.3; Letra(c, T("Toca para seguir sin fin"), 200, 572, 25, "#fff", 372); c.globalAlpha = 1; }
}

function pintarMundo(c, t) {
  const p = P, k = tope(ft / 0.35, 0, 1); p.mundo.pintar(c, t, p.veo, 200, 478);
  const bien = p.gesto === "celebra", r = 86 - p.veo * 34, ny = 176 - (p.salvado ? ft * 120 : 0);
  if (fase === "adios") { Nube.pintar(c, 200, 230 + suave(ft) * 40, 90 + suave(ft) * 60, { t: t, cara: ft < 0.9 ? "bosteza" : "burla" }); Chispa.pintar(c, 200, 500, 32, { t: t, cara: "ko", color: Math.max(0, 0.6 - ft * 0.5), giro: suave(ft) * 0.35 }); return; }
  Nube.pintar(c, 200 + Math.sin(t * 0.8) * 26, ny, r, { t: t, cara: p.salvado ? "dolor" : bien ? "enfado" : p.gesto === "triste" ? "burla" : "bosteza", mira: 0 });
  const salta = bien ? Math.abs(Math.sin(ft * 8)) * 34 : 0; sombra(c, 200, 545, 34 * (1 - salta / 120));
  Chispa.pintar(c, 200, 492 - salta, 34, { t: t, cara: p.gesto, color: 0.4 + 0.2 * p.vidas, corona: corona > 0 });
  if (p.aviso) { const e = Vida.reducido ? 1 : 1 + Math.sin(Math.min(1, ft * 4) * Math.PI) * 0.25; c.save(); c.translate(200, 322); c.scale(e * k, e * k); c.rotate(-0.04); Letra(c, T(p.aviso), 0, 0, 44, "#ffe23f", 360); if (p.aviso2) Letra(c, T(p.aviso2), 0, 48, 32, "#7dff9a", 300); c.restore(); }
  else { Letra(c, T("Prueba"), 200, 292, 24, "#fff"); Letra(c, String(p.n + 1) + (p.reto ? "/" + PASOS : ""), 200, 338, 62 * (0.7 + 0.3 * k), "#ffe23f"); }
  if (p.reto) { Letra(c, T("Reto de hoy"), 90, 32, 21, "#fff", 150); marcas(c, 200 - 6 * 25, 577, 25, 9, 13); return; }
  if (!p.entreno) Letra(c, p.dia >= PUEBLOS ? T("Sin fin") : T("Pueblo") + " " + (p.dia + 1) + "/" + PUEBLOS, 90, 32, 21, "#fff", 150);
  vidas(c, 140, 590 - 14, 13, 60);
}

function pintarOrden(c, t) {
  J.pintar(S, c, t); const q = ft / P.hasta, entra = tope(ft / 0.16, 0, 1), sale = tope((q - 0.82) / 0.18, 0, 1), e = Vida.reducido ? 1 : (2.4 - 1.4 * suave(entra)) * (1 + sale * 0.5);
  c.fillStyle = "rgba(24,8,58," + 0.5 * entra * (1 - sale) + ")"; c.fillRect(0, 0, W, H); c.save(); c.globalAlpha = entra * (1 - sale); c.translate(200, 285); c.scale(e, e); c.rotate(-0.05);
  Letra(c, T(S.orden || J.orden), 0, 0, 82, P.jefe ? "#ffb0d0" : "#ffe23f", 368); c.restore();
  c.globalAlpha = tope((ft - 0.12) / 0.15, 0, 1) * (1 - sale); const pista = T(S.pista || J.pista); c.font = "900 22px 'Exo 2', sans-serif"; const an = Math.min(368, c.measureText(pista).width + 34); caja(c, 200 - an / 2, 352, an, 46, 23, "#fff", 5); Letra(c, pista, 200, 376, 22, TINTA, an - 26, "#fff"); c.globalAlpha = 1;
}

function pintarPortada(c, t) {
  const m = Mundo.crear(0); m.pintar(c, t, 0.2 + (Vida.reducido ? 0.1 : Math.sin(t * 0.7) * 0.1), 200, 478);
  sombra(c, 108, 398, 40); Chispa.pintar(c, 108, 332, 42, { t: t, cara: Math.sin(t * 0.8) > 0.2 ? "esfuerzo" : "normal", brazos: Math.sin(t * 0.8) > 0.2 ? "arriba" : true, mira: [1, -0.4], corona: corona > 0 });
  Nube.pintar(c, 284 + Math.sin(t * 0.6) * 10, 272, 62, { t: t, cara: Math.sin(t * 0.8) > 0.2 ? "bosteza" : "burla", mira: -1 });
  c.font = "900 84px 'Exo 2', sans-serif"; const letras = Array.from(T("CHISPA")), medio = (letras.length - 1) / 2, tam = Math.min(84, 84 * 350 / (c.measureText(letras.join("")).width + letras.length * 3)); c.font = "900 " + tam + "px 'Exo 2', sans-serif"; const an = letras.map(function (l) { return c.measureText(l).width + 3; }); let x = 200 - an.reduce(function (q, w) { return q + w; }, 0) / 2;
  const sitio = letras.map(function (l, i) { x += an[i]; return [x - an[i] / 2, 92 + Math.abs(i - medio) * 3 + (Vida.reducido ? 0 : Math.sin(t * 3 + i * 0.7) * 5)]; });
  ["#b3164f", ""].forEach(function (capa) { letras.forEach(function (l, i) { c.save(); c.translate(sitio[i][0], sitio[i][1]); c.rotate((i - medio) * 0.035); Letra(c, l, 0, capa ? 6 : 0, tam, capa || ["#ffe23f", "#ffd12e", "#ffb52e", "#ff9a2e", "#ff7a3c", "#ff5a5a"][Math.round(i * 5 / (letras.length - 1))], 0, capa ? TINTA : "rgba(0,0,0,0)"); c.restore(); }); });
  Letra(c, T("contra el Aburrimiento"), 200, 164, 29, "#fff", 340);
}

// Final: la nube se burla… o Chispa celebra si hay récord
function pintarFinal(c, t) {
  P.mundo.pintar(c, t, P.esRecord ? 1 : 0, 200, 300);
  if (P.esRecord) { Vida.luz(c, 200, 160, 190, "255,220,90", 0.7); Chispa.pintar(c, 200, 172 - Math.abs(Math.sin(t * 5)) * 16, 54, { t: t, cara: "celebra", corona: corona > 0 }); }
  else { Nube.pintar(c, 200, 140, 82, { t: t, cara: Math.sin(t) > 0.5 ? "bosteza" : "burla", mira: -0.6 }); Chispa.pintar(c, 88, 268, 24, { t: t, cara: "triste", color: 0.35, mira: [0.8, -0.8], corona: corona > 0 }); }
}

function pintar(c, t, dt) {
  c.save(); fx.temblor.aplicar(c, dt);
  if (!P) pintarPortada(c, t);
  else if (estado === "fin") pintarFinal(c, t);
  else if (fase === "amigos") pintarAmigos(c, t);
  else if (fase === "mundo" || fase === "adios") pintarMundo(c, t);
  else {
    if (fase === "orden") {
      const r = Vida.reducido ? 1 : tope(ft / 0.24, 0, 1); if (r < 1) { pintarMundo(c, t); c.save(); c.beginPath(); c.arc(200, 480, 20 + r * r * 560, 0, TAU); c.clip(); pintarOrden(c, t); c.restore(); c.lineWidth = 12; c.strokeStyle = "#ffe23f"; c.beginPath(); c.arc(200, 480, 20 + r * r * 560, 0, TAU); c.stroke(); } else pintarOrden(c, t);
    } else J.pintar(S, c, t);
    if (P.reto && !P.jefe) marcas(c, 20, 24, 15, 5.5, 7); else vidas(c, 30, 32, 12, 34); Letra(c, P.entreno ? T("Entreno") : String(P.puntos), 208, 32, 27, "#fff", 150); barra(c);
    if (fase === "resultado") { const k = tope(ft / 0.14, 0, 1), ok = S.ok; if (!ok) { c.fillStyle = "rgba(150,10,50," + 0.28 * (1 - tope(ft / 0.5, 0, 1)) + ")"; c.fillRect(0, 0, W, H); } c.save(); c.translate(200, ok ? 250 : 232); c.rotate(ok ? -0.06 : 0.04); c.scale(Vida.reducido ? 1 : 1.8 - 0.8 * suave(k), Vida.reducido ? 1 : 1.8 - 0.8 * suave(k)); c.globalAlpha = k; Letra(c, T(P.dice), 0, 0, 58, ok ? "#7dff9a" : "#ff8a9d", 370); if (ok && !P.entreno) Letra(c, "+" + P.gana, 0, 52, 34, "#ffe23f"); c.restore(); }
  }
  fx.p.dibujar(c); fx.t.dibujar(c, W); c.restore();
}

/* ---------- Pegatinas ---------- */
const album = document.getElementById("pegatinas");
IDS.forEach(function (n) {
  const b = document.createElement("button"); b.type = "button"; b.className = "pegatina"; b.dataset.id = n; b.innerHTML = '<canvas width="132" height="132"></canvas><span></span><small></small>';
  b.querySelector("span").textContent = PRUEBAS[n].nombre; b.addEventListener("click", function () { if (estado === "jugando") return; document.querySelector(".zona-lienzo").scrollIntoView({ block: "center", behavior: Vida.reducido ? "auto" : "smooth" }); b.blur(); empezar(n); }); album.appendChild(b);
});
function pintarPegatina(n) {
  const b = album.querySelector('[data-id="' + n + '"]'), k = Math.min(PARA_PEGATINA, pegatinas[n] || 0); b.classList.toggle("mia", k >= PARA_PEGATINA); b.querySelector("small").textContent = k >= PARA_PEGATINA ? "¡Conseguida!" : k + "/" + PARA_PEGATINA;
  document.getElementById("cuantas").textContent = IDS.filter(function (x) { return (pegatinas[x] || 0) >= PARA_PEGATINA; }).length + "/" + IDS.length;
}
// Se dibujan de una en una para no frenar la carga (y así los fondos ya quedan listos)
const FOTO = { para: [30, 235, 340, 0.8], salta: [15, 300, 220, 0.35], cambia: [30, 250, 330, 0.55], esquiva: [60, 260, 300, 0.9], busca: [20, 215, 360, 0], rodea: [60, 180, 290, 0], recuerda: [10, 255, 380, 0], ahora: [70, 80, 260, 0], ganale: [15, 105, 360, 0], mete: [60, 130, 330, 0], rapido: [45, 150, 310, 1], espanta: [50, 200, 300, 0] };
let pendientes = IDS.slice();
(function una() {
  const n = pendientes.shift(); if (!n) return; if (estado === "jugando" && fase === "prueba") { pendientes.unshift(n); setTimeout(una, 400); return; }
  const f = FOTO[n], s = PRUEBAS[n].crear(0, 1), g = Vida.dibujo(W, H, function (c) { for (let t = 0; t < f[3]; t += 1 / 60) { if (n === "esquiva") s.x = s.meta = 200; const antes = s.ok; PRUEBAS[n].mover(s, 1 / 60); s.ok = antes; } if (n === "rapido") { s.n = 6; s.lleno = 0.6; } PRUEBAS[n].pintar(s, c, 0.5); }, 1);
  const c = album.querySelector('[data-id="' + n + '"] canvas').getContext("2d"); c.drawImage(g.c, f[0], f[1], f[2], f[2], 0, 0, 132, 132); pintarPegatina(n); setTimeout(una, 30);
})();

/* ---------- Panel del reto, armario y qué ranking se ve ---------- */
const irReto = document.getElementById("ir-reto"), retoJugar = document.getElementById("reto-jugar"), armario = document.getElementById("ropa"), cual = document.getElementById("cual-ranking");
function pintarReto() {
  const r = retoDeHoy(), hecho = r.marcas.length >= PASOS; document.getElementById("reto-num").textContent = "nº " + Math.max(1, r.dia - PRIMER_RETO + 1);
  document.getElementById("reto-marcas").innerHTML = IDS.concat("jefe").map(function (x, i) { return '<i class="' + (x === "jefe" ? "jefe " : "") + (r.marcas[i] === "1" ? "bien" : r.marcas[i] === "0" ? "mal" : "") + '"></i>'; }).join("");
  document.getElementById("reto-estado").textContent = hecho ? "Hoy: " + r.puntos + " puntos. ¡Mañana hay otro!" : r.seguidos ? "Días seguidos: " + r.seguidos + ". ¡No lo dejes hoy!" : "";
  irReto.hidden = retoJugar.hidden = hecho; irReto.textContent = r.marcas ? "☀️ Seguir el reto" : "☀️ Reto de hoy"; retoJugar.textContent = r.marcas ? "Seguir el reto" : "Jugar el reto";
  PRENDAS.forEach(function (q) { const b = armario.querySelector('[data-ropa="' + q[0] + '"]'), mia = retos >= q[2], puesta = Chispa.ropa === q[0]; b.disabled = !mia; b.classList.toggle("mia", mia); b.classList.toggle("puesta", puesta); b.setAttribute("aria-pressed", puesta); b.querySelector("small").textContent = puesta ? "Puesta" : mia ? "Ponérsela" : "Retos: " + retos + "/" + q[2]; });
}
function ponerse(q) { Chispa.ropa = q; localStorage.setItem(CLAVE_ROPA, q); }
PRENDAS.forEach(function (q) {
  const b = document.createElement("button"); b.type = "button"; b.className = "pegatina"; b.dataset.ropa = q[0]; b.innerHTML = '<canvas width="132" height="132"></canvas><span></span><small></small>'; b.querySelector("span").textContent = q[1];
  const c = b.querySelector("canvas").getContext("2d"); c.fillStyle = "#3a2a78"; c.fillRect(0, 0, 132, 132); Chispa.pintar(c, 66, q[0] === "chistera" ? 80 : 64, 32, { t: 0.5, ropa: q[0] });
  b.addEventListener("click", function () { ponerse(Chispa.ropa === q[0] ? "" : q[0]); Efectos.sonido("clic"); pintarReto(); }); armario.appendChild(b);
});
function jugarReto(e) { e.stopPropagation(); if (estado === "jugando") return; document.querySelector(".zona-lienzo").scrollIntoView({ block: "center", behavior: Vida.reducido ? "auto" : "smooth" }); this.blur(); empezar(null, true); }
irReto.addEventListener("click", jugarReto); retoJugar.addEventListener("click", jugarReto);
function verRanking(q, alJugar) {
  if (typeof Ranking === "undefined") return; const r = alJugar && reto ? reto : retoDeHoy(), esReto = q === "reto";
  cual.querySelectorAll("button").forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.cual === q); });
  Ranking.elegir(esReto ? "chispa-dia-" + r.dia : "chispa", T(esReto ? "Reto de hoy" : "Partida normal"));
  if (alJugar) return; // si queda una puntuación sin subir, se puede subir aquí
  if (esReto && r.marcas.length >= PASOS && r.puntos) Ranking.mostrar("chispa-dia-" + r.dia, r.puntos, true); else if (!esReto && ultimaNormal) Ranking.mostrar("chispa", ultimaNormal, true);
}
cual.addEventListener("click", function (e) { const b = e.target.closest("button"); if (b) verRanking(b.dataset.cual); });
// Los rankings de días pasados ya no hacen falta
Object.keys(localStorage).forEach(function (k) { const m = /^ranking-(?:mio|sem)-chispa-dia-(\d+)$/.exec(k); if (m && +m[1] < diaHoy()) localStorage.removeItem(k); });
document.addEventListener("visibilitychange", function () { if (!document.hidden && estado !== "jugando" && estado !== "pausa" && reto && reto.dia !== diaHoy()) { pintarReto(); verRanking("reto"); } });
pintarReto(); verRanking("reto");

document.getElementById("record").textContent = record;
Lienzo.bucle(function (dt) {
  const s = dt / 60; Vida.medir(dt);
  if (estado !== "pausa") { reloj += s; if (estado === "jugando") mover(s); fx.p.actualizar(dt); fx.t.actualizar(dt); }
  pintar(ctx, reloj, estado === "pausa" ? 0 : dt); if (estado === "fin") document.getElementById("record").textContent = record;
});
