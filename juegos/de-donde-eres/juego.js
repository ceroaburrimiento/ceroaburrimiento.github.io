/* =========================================================
   ¿DE DÓNDE ERES?
   - 10 preguntas sobre cómo dices las cosas.
   - Cada respuesta da puntos a los países donde se dice así.
   - Al final, el país con más puntos y los porcentajes.
   ========================================================= */
const PAISES = {
  es: ["🇪🇸", "España"], mx: ["🇲🇽", "México"], ar: ["🇦🇷", "Argentina"], co: ["🇨🇴", "Colombia"],
  cl: ["🇨🇱", "Chile"], pe: ["🇵🇪", "Perú"], ve: ["🇻🇪", "Venezuela"], uy: ["🇺🇾", "Uruguay"],
};
// [emoji, pregunta, [[palabra, países que la usan], ...]]
const PREGUNTAS = [
  ["🍿", "¿Cómo llamas a esto?", [["Palomitas", "es mx"], ["Pochoclo", "ar"], ["Crispetas", "co"], ["Cabritas", "cl"], ["Canchita", "pe"], ["Cotufas", "ve"], ["Pop", "uy"]]],
  ["🚌", "¿Y a esto?", [["Autobús", "es ve"], ["Camión", "mx"], ["Colectivo / bondi", "ar"], ["Micro", "cl pe"], ["Buseta / bus", "co"], ["Ómnibus", "uy"]]],
  ["🥑", "¿Cómo se llama esta fruta?", [["Aguacate", "es mx co ve"], ["Palta", "ar cl pe uy"]]],
  ["🚗", "¿Cómo le dices?", [["Coche", "es"], ["Carro", "mx co ve pe"], ["Auto", "ar cl uy"]]],
  ["💻", "¿Y esto?", [["Ordenador", "es"], ["Computadora", "mx ar pe uy ve"], ["Computador", "co cl"]]],
  ["👦", "¿Cómo llamas a un niño?", [["Chaval / crío", "es"], ["Chamaco / escuincle", "mx"], ["Pibe / nene", "ar"], ["Pelado / chino", "co"], ["Cabro chico", "cl"], ["Chibolo", "pe"], ["Chamo / carajito", "ve"], ["Gurí / botija", "uy"]]],
  ["🧥", "¿Qué es esto?", [["Chaqueta", "es co ve cl"], ["Chamarra", "mx"], ["Campera", "ar uy"], ["Casaca", "pe"]]],
  ["🏊", "¿Dónde te bañas en verano?", [["Piscina", "es cl co ve pe"], ["Alberca", "mx"], ["Pileta", "ar uy"]]],
  ["🤩", "Algo te encanta. Dices: «¡Qué…!»", [["¡Qué guay!", "es"], ["¡Qué padre! / ¡Qué chido!", "mx"], ["¡Qué copado!", "ar"], ["¡Qué bacano!", "co"], ["¡Qué bacán!", "cl pe"], ["¡Qué chévere!", "ve co pe"], ["¡De más!", "uy"]]],
  ["👍", "Te proponen un plan y aceptas: «…»", [["Vale", "es"], ["Órale", "mx"], ["Dale", "ar uy ve"], ["Listo", "co"], ["Ya po / ya", "cl pe"]]],
];
const $ = (id) => document.getElementById(id);
let paso, puntos;
const mezclar = (l) => l.map((x) => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);

function empezar() {
  paso = 0; puntos = {};
  Object.keys(PAISES).forEach((k) => (puntos[k] = 0));
  $("resultado").hidden = true; $("pregunta").hidden = false;
  pintar();
}
function pintar() {
  const [emoji, texto, opciones] = PREGUNTAS[paso];
  $("progreso").textContent = "Pregunta " + (paso + 1) + " de " + PREGUNTAS.length;
  $("relleno").style.width = (paso / PREGUNTAS.length) * 100 + "%";
  $("emoji").textContent = emoji; $("enunciado").textContent = texto;
  const caja = $("opciones"); caja.textContent = "";
  mezclar(opciones).concat([["Ninguna de estas", ""]]).forEach(([palabra, paises]) => {
    const b = document.createElement("button");
    b.className = "boton opcion-dde" + (paises ? "" : " secundario");
    b.textContent = palabra;
    b.onclick = () => elegir(paises);
    caja.appendChild(b);
  });
  const p = $("pregunta"); p.classList.remove("entra"); void p.offsetWidth; p.classList.add("entra");
}
function elegir(paises) {
  Efectos.sonido("clic");
  const lista = paises ? paises.split(" ") : [];
  // Una palabra de un solo país pesa más que una que se dice en muchos
  lista.forEach((k) => (puntos[k] += 1 / Math.sqrt(lista.length)));
  paso++;
  if (paso < PREGUNTAS.length) pintar(); else final();
}
function final() {
  $("relleno").style.width = "100%";
  const pesos = Object.keys(puntos).map((k) => [k, Math.exp(0.9 * puntos[k])]);
  const total = pesos.reduce((s, x) => s + x[1], 0);
  const lista = pesos.map(([k, w]) => [k, Math.round((w / total) * 100)]).sort((a, b) => b[1] - a[1]);
  const [gana, pct] = lista[0];
  $("pregunta").hidden = true; $("resultado").hidden = false;
  $("progreso").textContent = "¡Ya lo tenemos!";
  $("bandera").textContent = PAISES[gana][0];
  $("pais").textContent = PAISES[gana][1] + " · " + pct + "%";
  const barras = $("barras"); barras.textContent = "";
  lista.slice(0, 4).forEach(([k, p], i) => {
    const fila = document.createElement("div"); fila.className = "fila-dde";
    fila.innerHTML = '<span class="nom-dde"></span><span class="barra-dde"><i></i></span><b></b>';
    fila.querySelector(".nom-dde").textContent = PAISES[k][0] + " " + PAISES[k][1];
    fila.querySelector("b").textContent = p + "%";
    barras.appendChild(fila);
    setTimeout(() => (fila.querySelector("i").style.width = Math.max(2, p) + "%"), 150 + i * 150);
  });
  Efectos.sonido("ganar"); Efectos.confeti(90);
  $("compartir").textContent = "Compartir resultado";
  $("compartir").onclick = () => {
    const texto = "Según ¿De dónde eres? soy " + pct + "% de " + PAISES[gana][1] + " " + PAISES[gana][0] + "\n" +
      lista.slice(1, 3).map(([k, p]) => PAISES[k][0] + " " + p + "%").join(" · ") + "\n¿Y tú? " + location.href.split("?")[0];
    if (navigator.share) navigator.share({ text: texto }).catch(function () {});
    else navigator.clipboard.writeText(texto).then(() => ($("compartir").textContent = "¡Copiado! Pégalo donde quieras"));
  };
  if (window.goatcounter && goatcounter.count) goatcounter.count({ path: "donde-" + gana, title: "De dónde eres: " + gana, event: true });
}
$("otra").onclick = empezar;
empezar();
