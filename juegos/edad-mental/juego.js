/* =========================================================
   EDAD MENTAL
   - Reflejos: 3 intentos, media en milisegundos.
   - Memoria: números cada vez más largos (de 4 a 11 cifras).
   - Colores: 20 segundos tocando el color de la tinta.
   - Cada prueba se pasa a "años" y la edad es la media.
   ========================================================= */
const L = typeof Idioma !== "undefined" ? Idioma.codigo : "es";
const T = {
  es: { intro: "5 pruebas rápidas: reflejos, memoria, colores, cálculo y vista", empezar: "Empezar", r1: "Prueba 1 · Reflejos: toca en cuanto se ponga VERDE", espera: "Espera…", toca: "¡TOCA!", pronto: "¡Demasiado pronto! Otra vez", toca0: "Toca para empezar", ms: "$1 ms", m1: "Prueba 2 · Memoria: recuerda el número", escribe: "Escríbelo y pulsa Enter", ok: "OK", c1: "Prueba 3 · Colores: toca el color de la TINTA", colores: [["ROJO", "#ff4d6d"], ["AZUL", "#4dabff"], ["VERDE", "#3dff9a"], ["AMARILLO", "#ffd23d"]], seg: "$1 s", anos: "años", cifras: " cifras", partes: ["⚡ Reflejos", "🧠 Memoria", "🎨 Colores", "➗ Cálculo", "👀 Vista"], k1: "Prueba 4 · Cálculo: elige el resultado correcto", d1: "Prueba 5 · Vista: encuentra el emoji distinto", ronda: "$1 de 6", frase: ["¡Cerebro de niño! 🧒", "¡Cerebro joven! 🔥", "Cerebro en plena forma 💪", "Cerebro con experiencia 🧐", "Cerebro sabio 🦉"], comparte: "Mi edad mental es de $1 años 🧠\n¿Y la tuya?", copiar: "Compartir resultado", copiado: "¡Copiado! Pégalo donde quieras" },
  en: { intro: "5 quick tests: reflexes, memory, colours, maths and eyesight", empezar: "Start", r1: "Test 1 · Reflexes: tap as soon as it turns GREEN", espera: "Wait…", toca: "TAP!", pronto: "Too soon! Try again", toca0: "Tap to start", ms: "$1 ms", m1: "Test 2 · Memory: remember the number", escribe: "Type it and press Enter", ok: "OK", c1: "Test 3 · Colours: tap the colour of the INK", colores: [["RED", "#ff4d6d"], ["BLUE", "#4dabff"], ["GREEN", "#3dff9a"], ["YELLOW", "#ffd23d"]], seg: "$1 s", anos: "years", cifras: " digits", partes: ["⚡ Reflexes", "🧠 Memory", "🎨 Colours", "➗ Maths", "👀 Eyesight"], k1: "Test 4 · Maths: pick the right answer", d1: "Test 5 · Eyesight: find the odd emoji", ronda: "$1 of 6", frase: ["Kid brain! 🧒", "Young brain! 🔥", "Brain in top shape 💪", "Experienced brain 🧐", "Wise brain 🦉"], comparte: "My mental age is $1 🧠\nWhat's yours?", copiar: "Share result", copiado: "Copied! Paste it anywhere" },
  pt: { intro: "5 testes rápidos: reflexos, memória, cores, cálculo e visão", empezar: "Começar", r1: "Teste 1 · Reflexos: toque assim que ficar VERDE", espera: "Espere…", toca: "TOQUE!", pronto: "Cedo demais! De novo", toca0: "Toque para começar", ms: "$1 ms", m1: "Teste 2 · Memória: lembre o número", escribe: "Digite e aperte Enter", ok: "OK", c1: "Teste 3 · Cores: toque na cor da TINTA", colores: [["VERMELHO", "#ff4d6d"], ["AZUL", "#4dabff"], ["VERDE", "#3dff9a"], ["AMARELO", "#ffd23d"]], seg: "$1 s", anos: "anos", cifras: " dígitos", partes: ["⚡ Reflexos", "🧠 Memória", "🎨 Cores", "➗ Cálculo", "👀 Visão"], k1: "Teste 4 · Cálculo: escolha o resultado certo", d1: "Teste 5 · Visão: ache o emoji diferente", ronda: "$1 de 6", frase: ["Cérebro de criança! 🧒", "Cérebro jovem! 🔥", "Cérebro em plena forma 💪", "Cérebro com experiência 🧐", "Cérebro sábio 🦉"], comparte: "Minha idade mental é de $1 anos 🧠\nE a sua?", copiar: "Compartilhar resultado", copiado: "Copiado! Cole onde quiser" },
  fr: { intro: "5 tests rapides : réflexes, mémoire, couleurs, calcul et vue", empezar: "Commencer", r1: "Test 1 · Réflexes : touche dès que ça devient VERT", espera: "Attends…", toca: "TOUCHE !", pronto: "Trop tôt ! Recommence", toca0: "Touche pour commencer", ms: "$1 ms", m1: "Test 2 · Mémoire : retiens le nombre", escribe: "Écris-le et appuie sur Entrée", ok: "OK", c1: "Test 3 · Couleurs : touche la couleur de l'ENCRE", colores: [["ROUGE", "#ff4d6d"], ["BLEU", "#4dabff"], ["VERT", "#3dff9a"], ["JAUNE", "#ffd23d"]], seg: "$1 s", anos: "ans", cifras: " chiffres", partes: ["⚡ Réflexes", "🧠 Mémoire", "🎨 Couleurs", "➗ Calcul", "👀 Vue"], k1: "Test 4 · Calcul : choisis le bon résultat", d1: "Test 5 · Vue : trouve l'emoji différent", ronda: "$1 sur 6", frase: ["Cerveau d'enfant ! 🧒", "Cerveau jeune ! 🔥", "Cerveau en pleine forme 💪", "Cerveau expérimenté 🧐", "Cerveau sage 🦉"], comparte: "Mon âge mental est de $1 ans 🧠\nEt le tien ?", copiar: "Partager le résultat", copiado: "Copié ! Colle-le où tu veux" },
}[["en", "pt", "fr"].includes(L) ? L : "es"];
const CLAVE = "edad-mental-record";
const $ = (id) => document.getElementById(id);
const zona = $("zona"), msg = $("mensaje");
let notas, record = Number(localStorage.getItem(CLAVE)) || 0;
if (record) $("record").textContent = record;
const limitar = (x) => Math.max(7, Math.min(90, x));

function inicio() {
  notas = []; $("resultado").hidden = true; zona.hidden = false; $("fase").textContent = "1/5";
  msg.textContent = T.intro;
  zona.innerHTML = '<button class="boton" id="vamos"></button>'; $("vamos").textContent = T.empezar;
  $("vamos").onclick = reflejos;
}

// Pantalla entre pruebas: lee qué toca y empieza cuando quieras
function preparado(texto, numero, empezar) {
  msg.textContent = texto; $("fase").textContent = numero + "/5";
  const [, dato] = notas[notas.length - 1];
  zona.innerHTML = '<p class="nota-previa"></p><button class="boton" id="vamos"></button>';
  zona.querySelector(".nota-previa").textContent = "✓ " + T.partes[notas.length - 1] + " · " + dato;
  $("vamos").textContent = T.empezar;
  $("vamos").disabled = true; setTimeout(() => { const b = $("vamos"); if (b) b.disabled = false; }, 450); // por si venías tocando rápido
  $("vamos").onclick = empezar;
}

// ---------- 1. Reflejos ----------
function reflejos() {
  msg.textContent = T.r1; $("fase").textContent = "1/5";
  zona.innerHTML = '<div class="panel-reflejos" id="panel" role="button" tabindex="0"></div>';
  const panel = $("panel"), tiempos = [];
  let estado = "parado", t0 = 0, espera;
  panel.textContent = T.toca0;
  function preparar() {
    estado = "espera"; panel.className = "panel-reflejos"; panel.textContent = T.espera;
    espera = setTimeout(() => { estado = "ya"; panel.className = "panel-reflejos ya"; panel.textContent = T.toca; t0 = performance.now(); }, 1200 + Math.random() * 2300);
  }
  panel.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    if (estado === "parado") return preparar();
    if (estado === "espera") { clearTimeout(espera); estado = "parado"; panel.textContent = T.pronto; Efectos.sonido("fallo"); return; }
    if (estado === "ya") {
      const ms = Math.round(performance.now() - t0); tiempos.push(ms);
      Efectos.sonido("tic"); estado = "parado"; panel.className = "panel-reflejos";
      panel.textContent = T.ms.replace("$1", ms) + "  (" + tiempos.length + "/3)";
      if (tiempos.length === 3) {
        const media = tiempos.reduce((s, x) => s + x, 0) / 3;
        notas.push([limitar(20 + (media - 250) / 7), Math.round(media) + " ms"]);
        setTimeout(() => preparado(T.m1, 2, memoria), 900);
      } else setTimeout(preparar, 700);
    }
  });
}

// ---------- 2. Memoria ----------
function memoria() {
  if (notas.length !== 1) return; // evita empezarla dos veces
  msg.textContent = T.m1; $("fase").textContent = "2/5";
  let largo = 4, fallos = 0, mejor = 3, hecho = false;
  function ronda() {
    let n = String(1 + Math.floor(Math.random() * 9));
    while (n.length < largo) n += Math.floor(Math.random() * 10);
    zona.innerHTML = '<div class="numero-memoria" id="num"></div>';
    $("num").textContent = n;
    setTimeout(() => {
      zona.innerHTML = '<form id="f"><input class="entrada-memoria" id="resp" inputmode="numeric" autocomplete="off" aria-label="Número"><p class="tiempo-mental" id="pista"></p><button class="boton">' + T.ok + "</button></form>";
      $("pista").textContent = T.escribe; $("resp").focus();
      $("f").onsubmit = (e) => {
        e.preventDefault();
        if (hecho) return;
        if ($("resp").value.replace(/\D/g, "") === n) { mejor = largo; largo++; Efectos.sonido("ganar"); }
        else { fallos++; Efectos.sonido("fallo"); }
        if (fallos >= 2 || largo > 11) { hecho = true; notas.push([limitar(18 + (9 - mejor) * 8), mejor + T.cifras]); return setTimeout(() => preparado(T.c1, 3, colores), 500); }
        ronda();
      };
    }, 700 + largo * 320);
  }
  ronda();
}

// ---------- 3. Colores ----------
function colores() {
  if (notas.length !== 2) return;
  msg.textContent = T.c1; $("fase").textContent = "3/5";
  zona.innerHTML = '<div class="tiempo-mental" id="reloj"></div><div class="palabra-color" id="pal"></div><div class="botones-color" id="bc"></div>';
  T.colores.forEach(([, col], i) => {
    const b = document.createElement("button"); b.style.background = col; b.style.color = col; b.setAttribute("aria-label", T.colores[i][0]);
    b.onclick = () => responder(i); $("bc").appendChild(b);
  });
  let bien = 0, mal = 0, tinta = 0;
  function nueva() {
    const palabra = Math.floor(Math.random() * 4);
    do tinta = Math.floor(Math.random() * 4); while (tinta === palabra);
    $("pal").textContent = T.colores[palabra][0]; $("pal").style.color = T.colores[tinta][1];
  }
  function responder(i) { if (i === tinta) { bien++; Efectos.sonido("tic"); } else { mal++; Efectos.sonido("fallo"); } nueva(); }
  const fin = performance.now() + 20000;
  const reloj = setInterval(() => {
    const q = Math.max(0, (fin - performance.now()) / 1000);
    $("reloj").textContent = T.seg.replace("$1", q.toFixed(1));
    if (q > 0) return;
    clearInterval(reloj);
    const neto = Math.max(0, bien - mal * 1.5);
    notas.push([limitar(20 + (22 - neto) * 2.5), bien + " ✓ · " + mal + " ✗"]);
    preparado(T.k1, 4, calculo);
  }, 50);
  nueva();
}

// ---------- 4. Cálculo ----------
function calculo() {
  if (notas.length !== 3) return;
  msg.textContent = T.k1; $("fase").textContent = "4/5";
  zona.innerHTML = '<div class="tiempo-mental" id="reloj"></div><div class="palabra-color" id="cuenta"></div><div class="botones-color" id="bk"></div>';
  let bien = 0, mal = 0, sol = 0;
  function nueva() {
    const tipo = Math.floor(Math.random() * 3);
    let a, b, txt;
    if (tipo === 0) { a = 12 + Math.floor(Math.random() * 60); b = 7 + Math.floor(Math.random() * 40); sol = a + b; txt = a + " + " + b; }
    else if (tipo === 1) { a = 30 + Math.floor(Math.random() * 60); b = 6 + Math.floor(Math.random() * 25); sol = a - b; txt = a + " − " + b; }
    else { a = 3 + Math.floor(Math.random() * 8); b = 3 + Math.floor(Math.random() * 8); sol = a * b; txt = a + " × " + b; }
    $("cuenta").textContent = txt; $("cuenta").style.color = "#fff";
    const opciones = new Set([sol]);
    while (opciones.size < 4) { const d = [1, 2, 10, 3, 9, 11][Math.floor(Math.random() * 6)] * (Math.random() < 0.5 ? -1 : 1); if (sol + d > 0) opciones.add(sol + d); }
    const caja = $("bk"); caja.textContent = "";
    [...opciones].sort(() => Math.random() - 0.5).forEach((n) => {
      const b = document.createElement("button"); b.className = "boton"; b.textContent = n;
      b.onclick = () => { if (n === sol) { bien++; Efectos.sonido("tic"); } else { mal++; Efectos.sonido("fallo"); } nueva(); };
      caja.appendChild(b);
    });
  }
  const fin = performance.now() + 20000;
  const reloj = setInterval(() => {
    const q = Math.max(0, (fin - performance.now()) / 1000);
    $("reloj").textContent = T.seg.replace("$1", q.toFixed(1));
    if (q > 0) return;
    clearInterval(reloj);
    const neto = Math.max(0, bien - mal * 1.5);
    notas.push([limitar(20 + (12 - neto) * 3), bien + " ✓ · " + mal + " ✗"]);
    preparado(T.d1, 5, distinto);
  }, 50);
  nueva();
}

// ---------- 5. Vista: el emoji distinto ----------
const PAREJAS = [["😀", "😃"], ["🙂", "🙃"], ["😊", "☺️"], ["🐱", "🐯"], ["🍏", "🍎"], ["⭐", "🌟"], ["🌑", "🌚"], ["😐", "😑"], ["🌕", "🌝"], ["💙", "🩵"]];
function distinto() {
  if (notas.length !== 4) return;
  msg.textContent = T.d1; $("fase").textContent = "5/5";
  let ronda = 0, total = 0, t0 = 0;
  const parejas = PAREJAS.slice().sort(() => Math.random() - 0.5);
  zona.innerHTML = '<div class="tiempo-mental" id="reloj"></div><div class="rejilla-vista" id="rej"></div>';
  function nueva() {
    $("reloj").textContent = T.ronda.replace("$1", ronda + 1);
    const [normal, raro] = Math.random() < 0.5 ? parejas[ronda] : parejas[ronda].slice().reverse();
    const lado = ronda < 2 ? 4 : ronda < 4 ? 5 : 6, sitio = Math.floor(Math.random() * lado * lado);
    const rej = $("rej"); rej.textContent = ""; rej.style.gridTemplateColumns = "repeat(" + lado + ", 1fr)";
    for (let i = 0; i < lado * lado; i++) {
      const b = document.createElement("button"); b.textContent = i === sitio ? raro : normal;
      b.onclick = () => {
        if (i !== sitio) { total += 1500; Efectos.sonido("fallo"); b.classList.add("mal"); return; }
        total += performance.now() - t0; Efectos.sonido("tic"); ronda++;
        if (ronda < 6) return nueva();
        if (notas.length !== 4) return;
        const media = total / 6 / 1000;
        notas.push([limitar(20 + (media - 2.2) * 9), media.toFixed(1) + " s"]);
        final();
      };
      rej.appendChild(b);
    }
    t0 = performance.now();
  }
  nueva();
}

function final() {
  if (notas.length !== 5) return;
  zona.hidden = true; $("resultado").hidden = false;
  const edad = Math.round(notas.reduce((s, n) => s + n[0], 0) / notas.length);
  $("edad").innerHTML = edad + " <small></small>"; $("edad").querySelector("small").textContent = T.anos;
  msg.textContent = T.frase[edad < 14 ? 0 : edad < 25 ? 1 : edad < 40 ? 2 : edad < 60 ? 3 : 4];
  const partes = $("partes"); partes.textContent = "";
  notas.forEach(([a, dato], i) => {
    const fila = document.createElement("div"); fila.className = "fila-dde";
    fila.innerHTML = '<span class="nom-dde"></span><span class="barra-dde"><i></i></span><b></b>';
    fila.querySelector(".nom-dde").textContent = T.partes[i] + " · " + dato;
    fila.querySelector("b").textContent = Math.round(a);
    partes.appendChild(fila);
    setTimeout(() => (fila.querySelector("i").style.width = Math.round(a / 90 * 100) + "%"), 150 + i * 150);
  });
  if (!record || edad < record) { record = edad; localStorage.setItem(CLAVE, edad); $("record").textContent = edad; }
  Efectos.sonido("ganar"); Efectos.confeti(90);
  $("compartir").textContent = T.copiar;
  $("compartir").onclick = () => {
    const texto = T.comparte.replace("$1", edad) + " " + location.href.split("?")[0] + (L === "es" ? "" : "?idioma=" + L);
    if (navigator.share) navigator.share({ text: texto }).catch(function () {});
    else navigator.clipboard.writeText(texto).then(() => ($("compartir").textContent = T.copiado));
  };
}
$("otra").onclick = inicio;
inicio();
