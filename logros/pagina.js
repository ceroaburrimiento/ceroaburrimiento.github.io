/* Página de logros: pinta las medallas y los récords de cada juego */

Idioma.agregar({
  "Logros": "Achievements",
  "Logros y récords": "Achievements and records",
  "Juegos probados": "Games tried",
  "Días jugando": "Days played",
  "🏅 Medallas": "🏅 Medals",
  "🏆 Tus récords": "🏆 Your records",
  "Todo se guarda solo en este dispositivo. Sin cuentas ni registro.": "Everything is saved only on this device. No accounts, no sign-up.",
  "Aún sin jugar": "Not played yet",
  "Sin récord todavía": "No record yet",
  "Conseguido": "Unlocked",
}, [
  [/^Tu juego favorito: (.+) \((\d+) partidas?\)$/, function (j, n) { return "Your favourite game: " + j + " (" + n + (n === "1" ? " visit)" : " visits)"); }],
  [/^(\d+) partidas?$/, function (n) { return n + (n === "1" ? " visit" : " visits"); }],
]);

const total = Logros.LISTA.length;
// 1000000 → "1 M" (o "1M" en inglés), para que quepa en la medalla
const numero = function (n) {
  return new Intl.NumberFormat(Idioma.ingles ? "en" : "es", { notation: n >= 10000 ? "compact" : "standard", maximumFractionDigits: 1 }).format(n);
};
const conseguidos = Logros.total();
// Efecto 3 · "Number ticker" (idea de Magic UI): los números suben contando
function contar(id, hasta, sufijo) {
  const el = document.getElementById(id);
  const inicio = performance.now();
  const dura = 900;
  (function paso(ahora) {
    const t = Math.min(1, (ahora - inicio) / dura);
    const suave = 1 - Math.pow(1 - t, 3);
    el.textContent = Math.round(hasta * suave) + (sufijo || "");
    if (t < 1) requestAnimationFrame(paso);
  })(inicio);
}
contar("num-logros", conseguidos, "/" + total);
contar("num-juegos", Logros.juegosProbados(), "/" + JUEGOS.length);
contar("num-dias", Logros.diasJugados());
requestAnimationFrame(function () {
  document.getElementById("barra").style.width = Math.round((conseguidos / total) * 100) + "%";
});

let visitas = {};
try { visitas = JSON.parse(localStorage.getItem("visitas-juegos")) || {}; } catch (e) {}

function carpeta(juego) {
  return juego.enlace.split("/")[1];
}

// Juego favorito
const fav = JUEGOS.slice().sort(function (a, b) { return (visitas[carpeta(b)] || 0) - (visitas[carpeta(a)] || 0); })[0];
if (fav && visitas[carpeta(fav)]) {
  const n = visitas[carpeta(fav)];
  document.getElementById("favorito").textContent = "Tu juego favorito: " + fav.nombre + " (" + n + (n === 1 ? " partida)" : " partidas)");
}

// Medallas: primero las conseguidas
const medallasEl = document.getElementById("medallas");
Logros.LISTA.slice().sort(function (a, b) { return Logros.conseguido(b) - Logros.conseguido(a); }).forEach(function (l, i) {
  const ok = Logros.conseguido(l);
  const pr = Logros.progreso(l);
  const el = document.createElement("div");
  el.className = "medalla" + (ok ? " ok" : "");
  el.style.setProperty("--i", i);
  el.innerHTML =
    '<span class="medalla-icono">' + (ok ? l.icono : "🔒") + "</span>" +
    '<span class="medalla-nombre">' + l.nombre + "</span>" +
    '<span class="medalla-como">' + l.como + "</span>" +
    (ok ? '<span class="medalla-estado">Conseguido</span>'
      : pr ? '<span class="medalla-barra"><span style="width:' + Math.round((pr[0] / pr[1]) * 100) + '%"></span></span><span class="medalla-num">' + numero(pr[0]) + " / " + numero(pr[1]) + "</span>" : "");
  medallasEl.appendChild(el);
});

// Récords de cada juego
const recordsEl = document.getElementById("records");
JUEGOS.forEach(function (j) {
  const r = j.record ? j.record() : null;
  const n = visitas[carpeta(j)] || 0;
  const a = document.createElement("a");
  a.className = "record-fila" + (r ? "" : " vacio");
  a.href = "../" + j.enlace;
  a.style.setProperty("--color", j.color);
  a.innerHTML =
    '<span class="record-icono">' + j.icono + "</span>" +
    '<span class="record-nombre">' + j.nombre + "<small>" + (n ? n + (n === 1 ? " partida" : " partidas") : "Aún sin jugar") + "</small></span>" +
    '<span class="record-valor">' + (r ? (typeof recordEnIngles === "function" && Idioma.ingles ? recordEnIngles(r) : r) : "Sin récord todavía") + "</span>";
  recordsEl.appendChild(a);
});
