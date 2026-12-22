/* =========================================================
   EDAD MENTAL
   Cinco pruebas; cada una se pasa a «años» y la edad es la media.
   - Reflejos: 3 intentos, media en milisegundos.
   - Memoria: números cada vez más largos (de 4 a 11 cifras).
   - Colores y cálculo: 20 segundos cada una.
   - Vista: 6 rondas buscando el emoji distinto.
   El cerebro va encendiendo una zona por cada prueba (dibujos.js).
   ========================================================= */
const L = typeof Idioma !== "undefined" ? Idioma.codigo : "es";
const T = {
  es: { fuerte: "💪 Tu fuerte", flojo: "🎯 A entrenar", nuevo: "🏆 ¡Tu cerebro más joven!", menos: "$1 años menos que la última vez", mas: "$1 años más que la última vez", igual: "Igual que la última vez", borra: "Borrar", va: "$1/3", racha: "¡Racha de $1!", intro: "5 pruebas rápidas: reflejos, memoria, colores, cálculo y vista", empezar: "Empezar", r1: "Prueba 1 · Reflejos: toca en cuanto se ponga VERDE", espera: "Espera…", toca: "¡TOCA!", pronto: "¡Demasiado pronto! Otra vez", toca0: "Toca para empezar", ms: "$1 ms", m1: "Prueba 2 · Memoria: recuerda el número", escribe: "Escríbelo y pulsa OK", ok: "OK", c1: "Prueba 3 · Colores: toca el color de la TINTA", colores: [["ROJO", "#ff4d6d"], ["AZUL", "#4dabff"], ["VERDE", "#3dff9a"], ["AMARILLO", "#ffd23d"]], seg: "$1 s", anos: "años", cifras: " cifras", partes: ["⚡ Reflejos", "🧠 Memoria", "🎨 Colores", "➗ Cálculo", "👀 Vista"], k1: "Prueba 4 · Cálculo: elige el resultado correcto", d1: "Prueba 5 · Vista: encuentra el emoji distinto", ronda: "$1 de 6", frase: ["¡Cerebro de niño! 🧒", "¡Cerebro joven! 🔥", "Cerebro en plena forma 💪", "Cerebro con experiencia 🧐", "Cerebro sabio 🦉"], comparte: "Mi edad mental es de $1 años 🧠\n¿Y la tuya?", copiar: "Compartir resultado", copiado: "¡Copiado! Pégalo donde quieras" },
  en: { fuerte: "💪 Your best", flojo: "🎯 Needs training", nuevo: "🏆 Your youngest brain yet!", menos: "$1 years younger than last time", mas: "$1 years older than last time", igual: "Same as last time", borra: "Delete", va: "$1/3", racha: "$1 in a row!", intro: "5 quick tests: reflexes, memory, colours, maths and eyesight", empezar: "Start", r1: "Test 1 · Reflexes: tap as soon as it turns GREEN", espera: "Wait…", toca: "TAP!", pronto: "Too soon! Try again", toca0: "Tap to start", ms: "$1 ms", m1: "Test 2 · Memory: remember the number", escribe: "Type it and press OK", ok: "OK", c1: "Test 3 · Colours: tap the colour of the INK", colores: [["RED", "#ff4d6d"], ["BLUE", "#4dabff"], ["GREEN", "#3dff9a"], ["YELLOW", "#ffd23d"]], seg: "$1 s", anos: "years", cifras: " digits", partes: ["⚡ Reflexes", "🧠 Memory", "🎨 Colours", "➗ Maths", "👀 Eyesight"], k1: "Test 4 · Maths: pick the right answer", d1: "Test 5 · Eyesight: find the odd emoji", ronda: "$1 of 6", frase: ["Kid brain! 🧒", "Young brain! 🔥", "Brain in top shape 💪", "Experienced brain 🧐", "Wise brain 🦉"], comparte: "My mental age is $1 🧠\nWhat's yours?", copiar: "Share result", copiado: "Copied! Paste it anywhere" },
  pt: { fuerte: "💪 Seu forte", flojo: "🎯 Para treinar", nuevo: "🏆 Seu cérebro mais jovem!", menos: "$1 anos a menos que da última vez", mas: "$1 anos a mais que da última vez", igual: "Igual à última vez", borra: "Apagar", va: "$1/3", racha: "Sequência de $1!", intro: "5 testes rápidos: reflexos, memória, cores, cálculo e visão", empezar: "Começar", r1: "Teste 1 · Reflexos: toque assim que ficar VERDE", espera: "Espere…", toca: "TOQUE!", pronto: "Cedo demais! De novo", toca0: "Toque para começar", ms: "$1 ms", m1: "Teste 2 · Memória: lembre o número", escribe: "Digite e aperte OK", ok: "OK", c1: "Teste 3 · Cores: toque na cor da TINTA", colores: [["VERMELHO", "#ff4d6d"], ["AZUL", "#4dabff"], ["VERDE", "#3dff9a"], ["AMARELO", "#ffd23d"]], seg: "$1 s", anos: "anos", cifras: " dígitos", partes: ["⚡ Reflexos", "🧠 Memória", "🎨 Cores", "➗ Cálculo", "👀 Visão"], k1: "Teste 4 · Cálculo: escolha o resultado certo", d1: "Teste 5 · Visão: ache o emoji diferente", ronda: "$1 de 6", frase: ["Cérebro de criança! 🧒", "Cérebro jovem! 🔥", "Cérebro em plena forma 💪", "Cérebro com experiência 🧐", "Cérebro sábio 🦉"], comparte: "Minha idade mental é de $1 anos 🧠\nE a sua?", copiar: "Compartilhar resultado", copiado: "Copiado! Cole onde quiser" },
  fr: { fuerte: "💪 Ton point fort", flojo: "🎯 À entraîner", nuevo: "🏆 Ton cerveau le plus jeune !", menos: "$1 ans de moins que la dernière fois", mas: "$1 ans de plus que la dernière fois", igual: "Comme la dernière fois", borra: "Effacer", va: "$1/3", racha: "Série de $1 !", intro: "5 tests rapides : réflexes, mémoire, couleurs, calcul et vue", empezar: "Commencer", r1: "Test 1 · Réflexes : touche dès que ça devient VERT", espera: "Attends…", toca: "TOUCHE !", pronto: "Trop tôt ! Recommence", toca0: "Touche pour commencer", ms: "$1 ms", m1: "Test 2 · Mémoire : retiens le nombre", escribe: "Écris-le et appuie sur OK", ok: "OK", c1: "Test 3 · Couleurs : touche la couleur de l'ENCRE", colores: [["ROUGE", "#ff4d6d"], ["BLEU", "#4dabff"], ["VERT", "#3dff9a"], ["JAUNE", "#ffd23d"]], seg: "$1 s", anos: "ans", cifras: " chiffres", partes: ["⚡ Réflexes", "🧠 Mémoire", "🎨 Couleurs", "➗ Calcul", "👀 Vue"], k1: "Test 4 · Calcul : choisis le bon résultat", d1: "Test 5 · Vue : trouve l'emoji différent", ronda: "$1 sur 6", frase: ["Cerveau d'enfant ! 🧒", "Cerveau jeune ! 🔥", "Cerveau en pleine forme 💪", "Cerveau expérimenté 🧐", "Cerveau sage 🦉"], comparte: "Mon âge mental est de $1 ans 🧠\nEt le tien ?", copiar: "Partager le résultat", copiado: "Copié ! Colle-le où tu veux" },
}[["en", "pt", "fr"].includes(L) ? L : "es"];
const CLAVE = "edad-mental-record", CLAVE_ULTIMA = "edad-mental-ultima";
const $ = (id) => document.getElementById(id);
const zona = $("zona"), msg = $("mensaje"), escena = $("escena"), ctx = Vida.lienzo(escena, 400, 210);
const ICONOS = T.partes.map((p) => p.split(" ")[0]);
let notas = [], record = Number(localStorage.getItem(CLAVE)) || 0, cara = "normal", alegre = 0, edadFinal, luz = null, teclas = null;
if (record) $("record").textContent = record;
const limitar = (x) => Math.max(7, Math.min(90, x));
const chispas = Vida.particulas(120);

/* ---------- Dibujo: el cerebro del laboratorio ---------- */
let reloj = 0;
Lienzo.bucle((dt) => {
  reloj += dt / 60; alegre = Math.max(0, alegre - dt / 60); chispas.actualizar(dt);
  if (!escena.hidden) { ctx.clearRect(0, 0, 400, 210); const z = ICONOS.map((_, i) => i < notas.length); Cerebro.pintar(ctx, 200, 100, 74, { t: reloj, zonas: z, cara: alegre || edadFinal !== undefined ? "feliz" : cara, edad: edadFinal }); chispas.dibujar(ctx); }
  if (luz) { const c = luz.c; c.clearRect(0, 0, 400, 250); Bombilla.pintar(c, 200, 108, 58, { on: luz.on, mal: luz.mal, t: reloj }); }
});
function celebrar() { alegre = 0.7; if (!escena.hidden) chispas.explotar(200, 90, 12, "255,225,110", 5); }

function paso(n) {
  $("fase").textContent = n + "/5";
  $("pasos").innerHTML = ""; ICONOS.forEach((x, i) => { const e = document.createElement("li"); e.textContent = x; e.className = i < notas.length ? "hecho" : i === n - 1 ? "ahora" : ""; $("pasos").appendChild(e); });
}
function inicio() {
  notas = []; edadFinal = undefined; cara = "normal"; $("resultado").hidden = true; $("labo").hidden = zona.hidden = escena.hidden = false; paso(1);
  msg.textContent = T.intro;
  zona.innerHTML = '<button class="boton-gordo grande" id="vamos"></button>'; $("vamos").textContent = T.empezar;
  $("vamos").onclick = reflejos;
}

// Pantalla entre pruebas: lee qué toca y empieza cuando quieras
function preparado(texto, numero, empezar) {
  luz = teclas = null; escena.hidden = false; cara = "normal"; msg.textContent = texto; paso(numero); celebrar(); Efectos.sonido("pareja");
  const [, dato] = notas[notas.length - 1];
  zona.innerHTML = '<p class="nota-previa"></p><button class="boton-gordo grande" id="vamos"></button>';
  zona.querySelector(".nota-previa").textContent = "✓ " + T.partes[notas.length - 1] + " · " + dato;
  $("vamos").textContent = T.empezar;
  $("vamos").disabled = true; setTimeout(() => { const b = $("vamos"); if (b) b.disabled = false; }, 450); // por si venías tocando rápido
  $("vamos").onclick = empezar;
}

// Cuenta atrás con mecha. Si no miras la página, se para
function contar(segundos, alFinal) {
  let queda = segundos, antes = performance.now(), tic = 5;
  const id = setInterval(() => {
    const ahora = performance.now(); if (!document.hidden) queda -= (ahora - antes) / 1000; antes = ahora; queda = Math.max(0, queda);
    $("reloj").querySelector("span").textContent = T.seg.replace("$1", queda.toFixed(1)); const b = $("reloj").querySelector("i"); b.style.transform = "scaleX(" + queda / segundos + ")"; b.classList.toggle("poco", queda < 5);
    if (queda < tic && queda > 0) { tic--; Efectos.sonido("tic"); }
    if (!queda) { clearInterval(id); teclas = null; alFinal(); }
  }, 50);
}
const RELOJ = '<div class="mecha" id="reloj"><i></i><span></span></div>';
document.addEventListener("keydown", (e) => { if (teclas && !e.ctrlKey && !e.metaKey && !e.altKey && teclas(e.key)) e.preventDefault(); });

// ---------- 1. Reflejos ----------
function reflejos() {
  msg.textContent = T.r1; paso(1); escena.hidden = true;
  zona.innerHTML = '<div class="panel-reflejos" id="panel" role="button" tabindex="0"><canvas id="bombilla" aria-hidden="true"></canvas><b id="dice"></b><span class="puntitos" id="puntitos"><i></i><i></i><i></i></span></div>';
  const panel = $("panel"), dice = $("dice"), tiempos = []; luz = { c: Vida.lienzo($("bombilla"), 400, 250), on: false };
  let estado = "parado", t0 = 0, espera;
  dice.textContent = T.toca0;
  function preparar() {
    estado = "espera"; luz.on = luz.mal = false; panel.className = "panel-reflejos espera"; dice.textContent = T.espera;
    espera = setTimeout(() => { estado = "ya"; luz.on = true; panel.className = "panel-reflejos ya"; dice.textContent = T.toca; t0 = performance.now(); }, 1200 + Math.random() * 2300);
  }
  function pulsar() {
    if (estado === "parado") return preparar();
    if (estado === "espera") { clearTimeout(espera); estado = "parado"; luz.mal = true; panel.className = "panel-reflejos mal"; dice.textContent = T.pronto; Efectos.sonido("fallo"); return; }
    if (estado === "ya") {
      const ms = Math.round(performance.now() - t0); tiempos.push(ms); $("puntitos").children[tiempos.length - 1].className = "si";
      Efectos.sonido("estrella"); estado = "nada"; luz.on = false; panel.className = "panel-reflejos";
      dice.textContent = T.ms.replace("$1", ms) + "  (" + tiempos.length + "/3)";
      if (tiempos.length === 3) {
        const media = tiempos.reduce((s, x) => s + x, 0) / 3;
        notas.push([limitar(20 + (media - 250) / 7), Math.round(media) + " ms"]);
        setTimeout(() => preparado(T.m1, 2, memoria), 900);
      } else setTimeout(preparar, 700);
    }
  }
  panel.addEventListener("pointerdown", (e) => { e.preventDefault(); pulsar(); });
  teclas = (k) => { if (k !== " " && k !== "Enter") return false; pulsar(); return true; };
}

// ---------- 2. Memoria ----------
function memoria() {
  if (notas.length !== 1) return; // evita empezarla dos veces
  msg.textContent = T.m1; paso(2); escena.hidden = true;
  let largo = 4, fallos = 0, mejor = 3;
  function cifras(n, clase) { const d = document.createElement("div"); d.className = "cifras " + (clase || ""); d.style.setProperty("--n", n.length); n.split("").forEach((x, i) => { const b = document.createElement("b"); b.textContent = x; b.style.setProperty("--i", i); d.appendChild(b); }); return d; }
  function ronda() {
    let n = String(1 + Math.floor(Math.random() * 9)), escrito = "", listo = false; teclas = null;
    while (n.length < largo) n += Math.floor(Math.random() * 10);
    zona.innerHTML = '<div class="memo"><div id="hueco"></div><p class="tiempo-mental" id="pista"></p></div><div class="tecladito" id="tecl"></div>';
    $("hueco").appendChild(cifras(n, "ver")); $("pista").textContent = "👀 " + largo + T.cifras;
    const pon = (x) => { if (listo) return; if (x === "<") escrito = escrito.slice(0, -1); else if (escrito.length < n.length) escrito += x; Efectos.sonido("letra"); pintar(); };
    const pintar = () => { $("hueco").replaceChildren(cifras(escrito.padEnd(n.length, " "), "escribe")); $("tecl").querySelector(".ok").classList.toggle("lista", escrito.length === n.length); };
    const enviar = () => {
      if (listo || !escrito) return; listo = true; teclas = null; const bien = escrito === n;
      if (bien) { mejor = largo; largo++; Efectos.sonido("ganar"); } else { fallos++; Efectos.sonido("fallo"); Efectos.vibrar(50); }
      $("hueco").replaceChildren(cifras(n, bien ? "bien" : "mal")); $("pista").textContent = bien ? "✓" : "✗ " + escrito;
      setTimeout(() => { if (fallos >= 2 || largo > 11) { notas.push([limitar(18 + (9 - mejor) * 8), mejor + T.cifras]); preparado(T.c1, 3, colores); } else ronda(); }, bien ? 650 : 1300);
    };
    ["1", "2", "3", "4", "5", "6", "7", "8", "9", "<", "0", T.ok].forEach((x) => { const b = document.createElement("button"); b.type = "button"; b.textContent = x === "<" ? "⌫" : x; b.className = "boton-gordo " + (x === T.ok ? "ok" : x === "<" ? "gris borra" : "gris"); if (x === "<") b.setAttribute("aria-label", T.borra); b.disabled = true; b.onclick = () => (x === T.ok ? enviar() : pon(x)); $("tecl").appendChild(b); });
    setTimeout(() => {
      $("tecl").querySelectorAll("button").forEach((b) => (b.disabled = false)); $("pista").textContent = T.escribe; pintar();
      teclas = (k) => { if (/^\d$/.test(k)) pon(k); else if (k === "Backspace") pon("<"); else if (k === "Enter") enviar(); else return false; return true; };
    }, 700 + largo * 320);
  }
  ronda();
}

// Marca bien o mal en la tarjeta y lleva la racha
function marcar(tarjeta, bien, racha) {
  tarjeta.classList.remove("bien", "mal"); void tarjeta.offsetWidth; tarjeta.classList.add(bien ? "bien" : "mal"); Efectos.sonido(bien ? (racha % 5 === 0 ? "combo" : "tic") : "fallo", 1); if (!bien) Efectos.vibrar(40);
  $("racha").textContent = bien && racha >= 3 ? T.racha.replace("$1", racha) : "\u00a0";
}

// ---------- 3. Colores ----------
function colores() {
  if (notas.length !== 2) return;
  msg.textContent = T.c1; paso(3); escena.hidden = true;
  zona.innerHTML = RELOJ + '<div class="papel" id="papel"><div class="palabra-color" id="pal"></div></div><p class="racha-mental" id="racha">&nbsp;</p><div class="botones-color" id="bc"></div>';
  T.colores.forEach(([, col], i) => {
    const b = document.createElement("button"); b.className = "pintura"; b.style.setProperty("--p", col); b.setAttribute("aria-label", T.colores[i][0]);
    b.onclick = () => responder(i); $("bc").appendChild(b);
  });
  let bien = 0, mal = 0, tinta = 0, racha = 0;
  function nueva() {
    const palabra = Math.floor(Math.random() * 4), antes = tinta;
    do tinta = Math.floor(Math.random() * 4); while (tinta === palabra);
    $("pal").textContent = T.colores[palabra][0]; $("pal").style.color = T.colores[tinta][1]; if (antes === tinta) $("pal").style.rotate = Math.random() * 6 - 3 + "deg";
  }
  function responder(i) { const si = i === tinta; if (si) { bien++; racha++; } else { mal++; racha = 0; } marcar($("papel"), si, racha); nueva(); }
  teclas = (k) => { if (!/^[1-4]$/.test(k)) return false; responder(k - 1); return true; };
  contar(20, () => {
    const neto = Math.max(0, bien - mal * 1.5);
    notas.push([limitar(20 + (22 - neto) * 2.5), bien + " ✓ · " + mal + " ✗"]);
    preparado(T.k1, 4, calculo);
  });
  nueva();
}

// ---------- 4. Cálculo ----------
function calculo() {
  if (notas.length !== 3) return;
  msg.textContent = T.k1; paso(4); escena.hidden = true;
  zona.innerHTML = RELOJ + '<div class="pizarra" id="pizarra"><div class="palabra-color" id="cuenta"></div></div><p class="racha-mental" id="racha">&nbsp;</p><div class="botones-color" id="bk"></div>';
  let bien = 0, mal = 0, sol = 0, racha = 0;
  function responder(n) { const si = n === sol; if (si) { bien++; racha++; } else { mal++; racha = 0; } marcar($("pizarra"), si, racha); nueva(); }
  function nueva() {
    const tipo = Math.floor(Math.random() * 3);
    let a, b, txt;
    if (tipo === 0) { a = 12 + Math.floor(Math.random() * 60); b = 7 + Math.floor(Math.random() * 40); sol = a + b; txt = a + " + " + b; }
    else if (tipo === 1) { a = 30 + Math.floor(Math.random() * 60); b = 6 + Math.floor(Math.random() * 25); sol = a - b; txt = a + " − " + b; }
    else { a = 3 + Math.floor(Math.random() * 8); b = 3 + Math.floor(Math.random() * 8); sol = a * b; txt = a + " × " + b; }
    $("cuenta").textContent = txt;
    const opciones = new Set([sol]);
    while (opciones.size < 4) { const d = [1, 2, 10, 3, 9, 11][Math.floor(Math.random() * 6)] * (Math.random() < 0.5 ? -1 : 1); if (sol + d > 0) opciones.add(sol + d); }
    const caja = $("bk"); caja.textContent = "";
    [...opciones].sort(() => Math.random() - 0.5).forEach((n) => {
      const b = document.createElement("button"); b.className = "boton-gordo ambar"; b.textContent = n;
      b.onclick = () => responder(n);
      caja.appendChild(b);
    });
  }
  teclas = (k) => { if (!/^[1-4]$/.test(k)) return false; responder(Number($("bk").children[k - 1].textContent)); return true; };
  contar(20, () => {
    const neto = Math.max(0, bien - mal * 1.5);
    notas.push([limitar(20 + (12 - neto) * 3), bien + " ✓ · " + mal + " ✗"]);
    preparado(T.d1, 5, distinto);
  });
  nueva();
}

// ---------- 5. Vista: el emoji distinto ----------
const PAREJAS = [["😀", "😃"], ["🙂", "🙃"], ["😊", "☺️"], ["🐱", "🐯"], ["🍏", "🍎"], ["⭐", "🌟"], ["🌑", "🌚"], ["😐", "😑"], ["🌕", "🌝"], ["💙", "🩵"]];
function distinto() {
  if (notas.length !== 4) return;
  msg.textContent = T.d1; paso(5); escena.hidden = true;
  let ronda = 0, total = 0, t0 = 0;
  const parejas = PAREJAS.slice().sort(() => Math.random() - 0.5);
  zona.innerHTML = '<div class="tiempo-mental" id="reloj"></div><div class="rejilla-vista" id="rej"></div>';
  function nueva() {
    $("reloj").textContent = "🔎 " + T.ronda.replace("$1", ronda + 1);
    const [normal, raro] = Math.random() < 0.5 ? parejas[ronda] : parejas[ronda].slice().reverse();
    const lado = ronda < 2 ? 4 : ronda < 4 ? 5 : 6, sitio = Math.floor(Math.random() * lado * lado);
    const rej = $("rej"); rej.textContent = ""; rej.style.gridTemplateColumns = "repeat(" + lado + ", 1fr)"; let hecha = false;
    for (let i = 0; i < lado * lado; i++) {
      const b = document.createElement("button"); b.textContent = i === sitio ? raro : normal;
      b.onclick = () => {
        if (hecha) return;
        if (i !== sitio) { total += 1500; Efectos.sonido("fallo"); Efectos.vibrar(40); b.classList.add("mal"); return; }
        hecha = true; total += performance.now() - t0; Efectos.sonido("estrella"); b.classList.add("bien"); ronda++;
        setTimeout(() => {
          if (ronda < 6) return nueva();
          const media = total / 6 / 1000;
          notas.push([limitar(20 + (media - 2.2) * 9), media.toFixed(1) + " s"]);
          final();
        }, 320);
      };
      rej.appendChild(b);
    }
    t0 = performance.now();
  }
  nueva();
}

function final() {
  if (notas.length !== 5) return;
  zona.hidden = true; escena.hidden = false; $("resultado").hidden = false; paso(6); $("fase").textContent = "5/5";
  const edad = Math.round(notas.reduce((s, n) => s + n[0], 0) / notas.length), ultima = Number(localStorage.getItem(CLAVE_ULTIMA)) || 0; edadFinal = edad;
  // La edad baja contando hasta la tuya
  $("edad").innerHTML = "<b></b> <small></small>"; $("edad").querySelector("small").textContent = T.anos; const n = $("edad").querySelector("b"), t0 = performance.now();
  if (Vida.reducido) n.textContent = edad; else (function baja() { const k = Math.min(1, (performance.now() - t0) / 1300); n.textContent = Math.round(90 + (edad - 90) * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(baja); })();
  msg.textContent = T.frase[edad < 14 ? 0 : edad < 25 ? 1 : edad < 40 ? 2 : edad < 60 ? 3 : 4];
  const partes = $("partes"); partes.textContent = "";
  notas.forEach(([a, dato], i) => {
    const fila = document.createElement("div"); fila.className = "fila-dde"; fila.style.setProperty("--z", ZONAS[i]);
    fila.innerHTML = '<span class="nom-dde"></span><span class="barra-dde"><i></i></span><b></b>';
    fila.querySelector(".nom-dde").textContent = T.partes[i] + " · " + dato;
    fila.querySelector("b").textContent = Math.round(a);
    partes.appendChild(fila);
    setTimeout(() => (fila.querySelector("i").style.width = Math.round(a / 90 * 100) + "%"), 150 + i * 150);
  });
  const orden = notas.map((x, i) => [x[0], i]).sort((a, b) => a[0] - b[0]), dif = edad - ultima;
  const nuevo = !record || edad < record; if (nuevo) { record = edad; localStorage.setItem(CLAVE, edad); $("record").textContent = edad; }
  $("consejo").textContent = T.fuerte + ": " + T.partes[orden[0][1]] + "\n" + T.flojo + ": " + T.partes[orden[4][1]];
  $("compara").textContent = nuevo ? T.nuevo : !ultima ? "" : !dif ? T.igual : (dif < 0 ? T.menos : T.mas).replace("$1", Math.abs(dif)); localStorage.setItem(CLAVE_ULTIMA, edad);
  Efectos.sonido(nuevo ? "record" : "ganar"); Efectos.confeti(90); $("labo").scrollIntoView({ block: "start", behavior: Vida.reducido ? "auto" : "smooth" });
  $("compartir").textContent = T.copiar;
  $("compartir").onclick = () => {
    const texto = T.comparte.replace("$1", edad) + " " + location.href.split("?")[0] + (L === "es" ? "" : "?idioma=" + L);
    if (navigator.share) navigator.share({ text: texto }).catch(function () {});
    else navigator.clipboard.writeText(texto).then(() => ($("compartir").textContent = T.copiado));
  };
}
$("otra").onclick = inicio;
inicio();
