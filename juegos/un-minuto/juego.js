/* =========================================================
   ¿CUÁNTO ES UN MINUTO?
   - Empezar → cuentas de cabeza → Parar cuando creas que es 1 min.
   - La bolita gira a velocidad que cambia, para despistar.
   - Puntos para el ranking: 1000 menos las centésimas de error.
   ========================================================= */
const L = typeof Idioma !== "undefined" ? Idioma.codigo : "es";
const T = {
  es: { empezar: "Empezar", parar: "Parar", cuenta: "Cuenta de cabeza… y pulsa al minuto", te: "Te has pasado $1 s", corto: "Te has quedado corto por $1 s", clavado: "¡CLAVADO! 🤯", frases: ["¡Reloj suizo! 🎯", "¡Muy cerca! 🔥", "Nada mal 🙂", "Tu reloj interno va a su aire 😅", "¿Seguro que contabas? 😂"], record: " · ¡Nuevo récord! 🏆", comparte: "He parado en $1 intentando contar un minuto ⏱️\n¿Lo haces mejor?", copiado: "¡Copiado! Pégalo donde quieras", otra: "Otra vez" },
  en: { empezar: "Start", parar: "Stop", cuenta: "Count in your head… and tap at one minute", te: "You went $1 s over", corto: "You were $1 s short", clavado: "SPOT ON! 🤯", frases: ["Swiss watch! 🎯", "So close! 🔥", "Not bad 🙂", "Your inner clock does its own thing 😅", "Were you even counting? 😂"], record: " · New record! 🏆", comparte: "I stopped at $1 trying to count one minute ⏱️\nCan you do better?", copiado: "Copied! Paste it anywhere", otra: "Again" },
  pt: { empezar: "Começar", parar: "Parar", cuenta: "Conte de cabeça… e toque em um minuto", te: "Você passou $1 s", corto: "Faltaram $1 s", clavado: "NA MOSCA! 🤯", frases: ["Relógio suíço! 🎯", "Muito perto! 🔥", "Nada mal 🙂", "Seu relógio interno tem vontade própria 😅", "Você estava contando? 😂"], record: " · Novo recorde! 🏆", comparte: "Parei em $1 tentando contar um minuto ⏱️\nVocê faz melhor?", copiado: "Copiado! Cole onde quiser", otra: "De novo" },
  fr: { empezar: "Démarrer", parar: "Stop", cuenta: "Compte dans ta tête… et appuie à une minute", te: "Tu as dépassé de $1 s", corto: "Il t'a manqué $1 s", clavado: "PILE ! 🤯", frases: ["Montre suisse ! 🎯", "Très proche ! 🔥", "Pas mal 🙂", "Ton horloge interne fait ce qu'elle veut 😅", "Tu comptais vraiment ? 😂"], record: " · Nouveau record ! 🏆", comparte: "Je me suis arrêté à $1 en essayant de compter une minute ⏱️\nTu fais mieux ?", copiado: "Copié ! Colle-le où tu veux", otra: "Encore" },
}[L] || null;
const CLAVE = "un-minuto-record";
const $ = (id) => document.getElementById(id);
const boton = $("boton"), bola = $("bola"), msg = $("mensaje");
const num = (n, d) => n.toLocaleString(L === "en" ? "en-GB" : L, { minimumFractionDigits: d, maximumFractionDigits: d });
const TRAMO = 15; // la regla va de 45 a 75 segundos
const intentos = []; // los de esta visita, para ver si mejoras
let record = Number(localStorage.getItem(CLAVE)) || 0, t0 = 0, corriendo = false, angulo = 0, ultimo = 0;
if (record) $("record").textContent = "±" + num((1000 - record) / 100, 2) + " s";
boton.textContent = T.empezar;

// La bolita: velocidad que cambia sin parar para que no sirva de reloj
function girar(t) {
  const dt = ultimo ? (t - ultimo) / 1000 : 0; ultimo = t;
  const v = 1.3 + Math.sin(t / 1300) * 0.9 + Math.sin(t / 470) * 0.5;
  angulo += v * dt * (corriendo ? 1 : 0.25);
  bola.style.left = 50 + 50 * Math.sin(angulo) + "%"; bola.style.top = 50 - 50 * Math.cos(angulo) + "%";
  requestAnimationFrame(girar);
}
requestAnimationFrame(girar);

boton.onclick = () => {
  if (!corriendo) {
    corriendo = true; t0 = performance.now();
    boton.textContent = T.parar; boton.classList.add("corriendo");
    msg.textContent = T.cuenta; $("resultado").hidden = true;
    Efectos.sonido("clic");
    return;
  }
  corriendo = false;
  const s = (performance.now() - t0) / 1000, err = s - 60, abs = Math.abs(err);
  boton.textContent = T.otra; boton.classList.remove("corriendo");
  const puntos = Math.max(0, 1000 - Math.round(abs * 100));
  const nuevo = puntos > record;
  if (nuevo) { record = puntos; localStorage.setItem(CLAVE, puntos); $("record").textContent = "±" + num(abs, 2) + " s"; }
  $("resultado").hidden = false;
  $("error").textContent = msg.textContent = "\u00a0"; $("compartir").parentNode.style.visibility = "hidden";
  pintarRegla(null);
  boton.disabled = true; // si tocas dos veces sin querer, no empieza otra partida
  contar(s, () => { boton.disabled = false; $("compartir").parentNode.style.visibility = ""; ensenar(s, err, abs, puntos, nuevo); });
};

// El tiempo sube hasta pararse en el tuyo: un segundo de intriga
function contar(s, fin) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) { $("tiempo").textContent = num(s, 2) + " s"; return fin(); }
  const inicio = performance.now(), dura = 1100; let tic = 0;
  (function paso() {
    const f = Math.min(1, (performance.now() - inicio) / dura), v = s * (1 - Math.pow(1 - f, 3));
    $("tiempo").textContent = num(v, 2) + " s";
    if (Math.floor(v / 6) > tic && f < 1) { tic = Math.floor(v / 6); Efectos.sonido("tic"); }
    f < 1 ? setTimeout(paso, 16) : fin();
  })();
}

// La regla: el 60 en el centro, tu marca, y en gris las de antes
function pintarRegla(s) {
  const caja = $("regla"), sitio = (x) => 50 + Math.max(-1, Math.min(1, (x - 60) / TRAMO)) * 47 + "%";
  caja.textContent = "";
  [45, 60, 75].forEach((n) => { const b = document.createElement("b"); b.textContent = n; b.style.left = sitio(n); caja.appendChild(b); });
  intentos.concat(s === null ? [] : [s]).forEach((x, i, l) => {
    const m = document.createElement("i"); m.style.left = sitio(x);
    if (s !== null && i === l.length - 1) m.className = "tuya";
    caja.appendChild(m);
  });
}

function ensenar(s, err, abs, puntos, nuevo) {
  pintarRegla(s); intentos.push(s); if (intentos.length > 6) intentos.shift();
  $("error").textContent = abs < 0.05 ? T.clavado : (err > 0 ? T.te : T.corto).replace("$1", num(abs, 2));
  msg.textContent = T.frases[abs < 1 ? 0 : abs < 3 ? 1 : abs < 7 ? 2 : abs < 15 ? 3 : 4] + (nuevo ? T.record : "");
  Efectos.sonido(abs < 3 ? "ganar" : abs < 7 ? "tic" : "fallo");
  if (abs < 2) Efectos.confeti(abs < 0.5 ? 160 : 80);
  $("compartir").onclick = () => {
    const texto = T.comparte.replace("$1", num(s, 2) + " s") + "\n" + location.href.split("?")[0];
    if (navigator.share) navigator.share({ text: texto }).catch(function () {});
    else navigator.clipboard.writeText(texto).then(() => ($("compartir").textContent = T.copiado));
  };
  if (typeof Ranking !== "undefined") Ranking.mostrar("un-minuto", puntos);
}
